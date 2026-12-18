import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { LogoMark } from "@/components/LogoMark";
import { getAdminAccess } from "@/lib/adminAuth";
import { getSupabaseConfig } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const access = await getAdminAccess();
  if (access.status === "granted") redirect("/admin");
  if (access.status === "mfa-required") redirect("/admin/mfa");

  const { error } = await searchParams;
  const configured = Boolean(getSupabaseConfig() && process.env.ADMIN_EMAIL);
  const errorMessage = error === "forbidden"
    ? "This Supabase account is not the configured portfolio administrator."
    : error === "configuration" || !configured
      ? "Add the Supabase URL, publishable key, and ADMIN_EMAIL to .env.local before signing in."
      : "";

  return (
    <main className="admin-auth-page">
      <section className="admin-auth-card" aria-labelledby="admin-login-title">
        <div className="admin-auth-brand"><LogoMark title="Rod logo" /><div><strong>ROD IAN PASUBILLO</strong><span>SECURE PORTFOLIO ADMIN</span></div></div>
        <div className="admin-auth-heading"><p>AUTHORIZED ACCESS ONLY</p><h1 id="admin-login-title">Sign in to manage the portfolio.</h1><span>Email, password, and authenticator verification are required.</span></div>
        {errorMessage && <p className="admin-auth-error" role="alert">{errorMessage}</p>}
        <AdminLoginForm configured={configured} />
        <Link className="admin-auth-back" href="/">← Return to portfolio</Link>
      </section>
    </main>
  );
}
