import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { readStore } from "@/lib/store";
import { AdminDashboard } from "@/components/admin-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const data = await readStore();
  return <AdminDashboard initialData={data} adminEmail={session.email} />;
}
