import { notFound } from "next/navigation";
import { BackToProjectsLink } from "@/components/client-area/back-to-projects-link";
import { ProjectDetailTabs } from "@/components/client-area/project-detail-tabs";
import { ProjectStatusBadge } from "@/components/client-area/project-status-badge";
import { getMockProject, mockProjects } from "@/lib/mock/projects";

export function generateStaticParams() {
  return mockProjects.map((project) => ({ id: project.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getMockProject(id);
  return { title: project?.name ?? "Project" };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = getMockProject(id);

  if (!project) {
    notFound();
  }

  return (
    <>
      <div>
        <BackToProjectsLink label="Back to my projects" />
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginTop: 8 }}>
          <h1 className="page-title">{project.name}</h1>
          <ProjectStatusBadge status={project.status} />
        </div>
      </div>

      <ProjectDetailTabs project={project} />
    </>
  );
}
