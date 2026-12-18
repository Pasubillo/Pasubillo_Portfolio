import { redirect } from "next/navigation";
import { AdminEditor } from "@/components/AdminEditor";
import { PortfolioProvider } from "@/components/PortfolioProvider";
import { getAdminAccess } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const access = await getAdminAccess();

  if (access.status === "signed-out") redirect("/admin/login");
  if (access.status === "mfa-required") redirect("/admin/mfa");
  if (access.status === "forbidden") redirect("/admin/login?error=forbidden");
  if (access.status === "unconfigured") redirect("/admin/login?error=configuration");

  return (
    <PortfolioProvider>
      <AdminEditor adminEmail={access.email} />
    </PortfolioProvider>
  );
}
