import { NewProjectForm } from "@/components/client-area/new-project-form";

export const metadata = { title: "New project" };

export default function NewProjectPage() {
  return (
    <>
      <div>
        <h1 className="page-title">New project</h1>
        <p className="text-sm muted" style={{ marginTop: 4 }}>
          Tell us about the project so we can prepare a budget.
        </p>
      </div>
      <NewProjectForm />
    </>
  );
}
