import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/admin";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=${encodeURIComponent("/admin")}`);
  }
  if (!isAdminEmail(session.user.email)) {
    redirect("/");
  }

  return (
    <AdminShell>
      <AdminDashboard />
    </AdminShell>
  );
}
