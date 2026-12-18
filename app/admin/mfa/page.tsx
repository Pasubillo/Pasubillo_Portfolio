import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminMfaForm } from "@/components/AdminMfaForm";
import { LogoMark } from "@/components/LogoMark";
import { getAdminAccess } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export default async function AdminMfaPage() {
  const access = await getAdminAccess();
  if (access.status === "granted") redirect("/admin");
  if (access.status === "signed-out") redirect("/admin/login");
  if (access.status === "forbidden") redirect("/admin/login?error=forbidden");
  if (access.status === "unconfigured") redirect("/admin/login?error=configuration");

  return (
    <main className="admin-auth-page">
      <section className="admin-auth-card" aria-labelledby="admin-mfa-title">
        <div className="admin-auth-brand"><LogoMark title="Rod logo" /><div><strong>ROD IAN PASUBILLO</strong><span>TWO-FACTOR SECURITY</span></div></div>
        <div className="admin-auth-heading"><p>SECOND VERIFICATION</p><h1 id="admin-mfa-title">Protect the content editor.</h1><span>Use Google Authenticator, Microsoft Authenticator, Authy, or another TOTP app.</span></div>
        <AdminMfaForm email={access.email} />
        <Link className="admin-auth-back" href="/admin/login">← Use a different account</Link>
      </section>
    </main>
  );
}
