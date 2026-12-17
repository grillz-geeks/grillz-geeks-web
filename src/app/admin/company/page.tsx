import { redirect } from "next/navigation";
import { CompanyView } from "@/components/admin/company-view";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getCompanySettings, fallbackCompanySettings } from "@/lib/company/company-data";
import { ORDER_STAGES } from "@/lib/mock/admin";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata = { title: "Company" };

const PROCESS_STAGES = ORDER_STAGES.filter((s) => s.value !== "delivered" && s.value !== "archived");

export default async function AdminCompanyPage() {
  const currentUser = await getCurrentUser();
  if (currentUser?.role !== "admin") redirect("/admin");

  const settings = isSupabaseConfigured()
    ? await getCompanySettings(await createClient(), PROCESS_STAGES)
    : fallbackCompanySettings(PROCESS_STAGES);

  return <CompanyView initial={settings} />;
}
