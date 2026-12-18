import { AccountProfileForm } from "@/components/client-area/account-profile-form";
import { LanguagePicker } from "@/components/client-area/language-picker";
import { MeasurementsEditor } from "@/components/client-area/measurements-editor";
import { PasswordCard } from "@/components/client-area/password-card";
import { TeamSection } from "@/components/client-area/team-section";
import { getTeamMembers } from "@/lib/account/account-actions";
import { defaultMeasurementProfiles } from "@/lib/mock/measurements";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Account details" };

export default async function ClientAccountPage() {
  let userEmail: string | undefined;
  let fullName: string | undefined;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userEmail = user?.email;
    if (user) {
      const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();
      fullName = profile?.full_name ?? undefined;
    }
  }

  const teamMembers = await getTeamMembers();

  return (
    <>
      <h1 className="page-title">Account details</h1>

      <AccountProfileForm initialName={fullName ?? ""} email={userEmail ?? ""} />

      <PasswordCard />

      <div className="card">
        <div className="card-header">
          <p className="card-title">Language</p>
          <p className="card-description">
            The platform is in English by default. Pick another language and we translate the screen
            automatically (powered by Google Translate — not reviewed by a human, so quality varies by
            language).
          </p>
        </div>
        <div className="card-content">
          <LanguagePicker />
        </div>
      </div>

      <MeasurementsEditor initialProfiles={defaultMeasurementProfiles} />

      <div className="card">
        <div className="card-header">
          <p className="card-title">Team</p>
          <p className="card-description">People who can also approve budgets and designs for this account.</p>
        </div>
        <TeamSection initial={teamMembers} />
      </div>
    </>
  );
}
