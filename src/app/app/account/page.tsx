import { LanguagePicker } from "@/components/client-area/language-picker";
import { MeasurementsEditor } from "@/components/client-area/measurements-editor";
import { PasswordCard } from "@/components/client-area/password-card";
import { TeamSection } from "@/components/client-area/team-section";
import { defaultMeasurementProfiles } from "@/lib/mock/measurements";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Account details" };

/**
 * Os formulários de perfil e senha ainda não salvam de verdade — a
 * ideia aqui é só a tela. "Add" (time) também é só visual por
 * enquanto (ver src/components/client-area/team-section.tsx).
 */
export default async function ClientAccountPage() {
  const userEmail = isSupabaseConfigured()
    ? (await (await createClient()).auth.getUser()).data.user?.email
    : undefined;

  return (
    <>
      <h1 className="page-title">Account details</h1>

      <div className="card">
        <div className="card-header">
          <p className="card-title">Profile</p>
        </div>
        <div className="card-content">
          <div className="field">
            <label className="label" htmlFor="account-name">Name</label>
            <input id="account-name" className="input" name="name" />
          </div>
          <div className="field">
            <label className="label" htmlFor="account-email">Email</label>
            <input id="account-email" className="input" name="email" type="email" defaultValue={userEmail ?? ""} disabled />
          </div>
          <button type="button" className="btn btn-default" style={{ width: "fit-content" }}>
            Save changes
          </button>
        </div>
      </div>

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
        <TeamSection />
      </div>
    </>
  );
}
