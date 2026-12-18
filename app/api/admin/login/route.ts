import { clearFailures, failureDelay, lockedFor, recordFailure } from "@/lib/rateLimit";
import { clientAddress, isSameOrigin } from "@/lib/requestSecurity";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const fail = (error: string, status: number) => Response.json({ ok: false, error }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail("Sign in request refused.", 403);
  if (!getSupabaseConfig() || !process.env.ADMIN_EMAIL) return fail("Authentication is not configured.", 503);

  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > 4_096) return fail("Sign in request is too large.", 413);

  const body = await request.json().catch(() => null) as { email?: unknown; password?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || password.length > 200) {
    return fail("Enter your email and password.", 400);
  }

  const keys = [`login:${email}`, `login-ip:${clientAddress(request)}`];
  const wait = lockedFor(...keys);
  if (wait) return fail(`Too many failed attempts. Try again in ${wait} minute${wait === 1 ? "" : "s"}.`, 429);

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    recordFailure(...keys);
    await failureDelay();
    return fail("Email or password is incorrect.", 401);
  }

  clearFailures(...keys);
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
