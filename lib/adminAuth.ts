import { getConfiguredAdminEmail, getSupabaseConfig } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AdminAccess =
  | { status: "granted"; email: string }
  | { status: "mfa-required"; email: string }
  | { status: "signed-out" }
  | { status: "forbidden" }
  | { status: "unconfigured" };

export async function getAdminAccess(): Promise<AdminAccess> {
  if (!getSupabaseConfig()) return { status: "unconfigured" };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims as Record<string, unknown> | undefined;
  if (error || !claims) return { status: "signed-out" };

  const email = typeof claims.email === "string" ? claims.email.toLowerCase() : "";
  const configuredEmail = getConfiguredAdminEmail();
  if (!email || !configuredEmail || email !== configuredEmail) return { status: "forbidden" };

  if (claims.aal !== "aal2") return { status: "mfa-required", email };
  return { status: "granted", email };
}
