import { getAdminAccess } from "@/lib/adminAuth";
import { clearFailures, failureDelay, lockedFor, recordFailure } from "@/lib/rateLimit";
import { clientAddress, isSameOrigin } from "@/lib/requestSecurity";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (error: string, status: number) => Response.json({ ok: false, error }, { status, headers: { "Cache-Control": "no-store" } });

function qrDataUrl(raw: string) {
  if (!raw.startsWith("data:image/svg+xml")) return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(raw.trim())}`;
  const svg = raw.trim().replace(/^data:image\/svg\+xml[^,]*,/i, "").trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

async function prepareMfa() {
  const supabase = await createSupabaseServerClient();
  const { data: factors, error } = await supabase.auth.mfa.listFactors();
  if (error) return fail("Unable to load authenticator settings.", 502);

  const verified = factors.totp.find((factor) => factor.status === "verified");
  if (verified) return Response.json({ ok: true, mode: "challenge", factorId: verified.id }, { headers: { "Cache-Control": "no-store" } });

  for (const factor of factors.all) {
    if (factor.factor_type === "totp" && factor.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: factor.id });
  }

  const { data, error: enrollError } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "Pasubillo Portfolio Admin" });
  if (enrollError || !data) return fail("Unable to start two-factor setup.", 502);

  return Response.json({
    ok: true,
    mode: "enroll",
    factorId: data.id,
    qrCode: qrDataUrl(data.totp.qr_code),
    secret: data.totp.secret,
  }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail("Verification request refused.", 403);
  const access = await getAdminAccess();
  if (access.status !== "mfa-required") return fail(access.status === "granted" ? "Two-factor authentication is already complete." : "Sign in again.", access.status === "granted" ? 409 : 401);

  const body = await request.json().catch(() => null) as { action?: unknown; factorId?: unknown; code?: unknown } | null;
  if (body?.action === "prepare") return prepareMfa();
  if (body?.action !== "verify") return fail("Unknown verification action.", 400);

  const factorId = typeof body?.factorId === "string" ? body.factorId : "";
  const code = typeof body?.code === "string" ? body.code.replace(/\s/g, "") : "";
  if (!/^[0-9a-f-]{36}$/i.test(factorId) || !/^\d{6}$/.test(code)) return fail("Enter the six-digit code from your authenticator app.", 400);

  const keys = [`mfa:${access.userId}`, `mfa-ip:${clientAddress(request)}`];
  const wait = lockedFor(...keys);
  if (wait) return fail(`Too many wrong codes. Try again in ${wait} minute${wait === 1 ? "" : "s"}.`, 429);

  const supabase = await createSupabaseServerClient();
  const { data: factors } = await supabase.auth.mfa.listFactors();
  if (!factors?.all.some((factor) => factor.id === factorId && factor.factor_type === "totp")) return fail("Authenticator setup expired. Refresh and try again.", 400);

  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) {
    recordFailure(...keys);
    await failureDelay();
    return fail("That code was not accepted. Wait for a new code and try again.", 401);
  }

  clearFailures(...keys);
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
