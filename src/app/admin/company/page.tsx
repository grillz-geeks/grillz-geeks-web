import { redirect } from "next/navigation";
import { CompanyView } from "@/components/admin/company-view";
import { getCurrentUser } from "@/lib/auth/current-user";

export const metadata = { title: "Company" };

export default async function AdminCompanyPage() {
  const currentUser = await getCurrentUser();
  if (currentUser?.role !== "admin") redirect("/admin");

  return <CompanyView />;
}
