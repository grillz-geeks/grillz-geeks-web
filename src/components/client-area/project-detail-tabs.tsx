"use client";

import { useState } from "react";
import {
  CheckCircle,
  DownloadSimple,
  File,
  FileImage,
  FilePdf,
  Trash,
} from "@phosphor-icons/react/dist/ssr";
import { Badge } from "@/components/platform/badge";
import { ListEmptyState } from "@/components/platform/list-empty-state";
import type { ApprovalStatus, MockProject } from "@/lib/mock/projects";

type Tab = "overview" | "documents";

function extensionOf(name: string) {
  return name.split(".").pop()?.toLowerCase() ?? "";
}

function DocIcon({ name }: { name: string }) {
  const ext = extensionOf(name);
  if (ext === "pdf") return <FilePdf className="icon" style={{ fontSize: 18 }} />;
  if (ext === "jpg" || ext === "jpeg" || ext === "png") return <FileImage className="icon" style={{ fontSize: 18 }} />;
  return <File className="icon" style={{ fontSize: 18 }} />;
}

/**
 * Abas do detalhe de projeto — markup e classes literais do artefato
 * atualizado da Área do cliente (.tabs-list / .tabs-trigger / .card /
 * .timeline / .arch-row / .divide-y / .doc-row), ver
 * src/app/app/client-theme.css.
 *
 * Aprovação é por arcada (campo "approvals" do mock, não mais uma
 * lista genérica de "tasks") e documentos têm um fluxo de "pedir
 * exclusão" em vez de apagar na hora — igual ao artefato: clicar na
 * lixeira manda um pedido pro time da Grillz Geeks aprovar, não
 * apaga o arquivo de verdade.
 */
export function ProjectDetailTabs({ project }: { project: MockProject }) {
  const [tab, setTab] = useState<Tab>("overview");
  const [approvals, setApprovals] = useState(project.approvals);
  const [documents, setDocuments] = useState(project.documents);

  function setApprovalStatus(id: string, status: ApprovalStatus) {
    setApprovals((current) => current.map((approval) => (approval.id === id ? { ...approval, status } : approval)));
  }

  function requestDeletion(id: string) {
    setDocuments((current) => current.map((doc) => (doc.id === id ? { ...doc, status: "pendingDeletion" as const } : doc)));
  }

  return (
    <div>
      <div className="tabs-list">
        <button className={`tabs-trigger${tab === "overview" ? " active" : ""}`} onClick={() => setTab("overview")}>
          Overview
        </button>
        <button className={`tabs-trigger${tab === "documents" ? " active" : ""}`} onClick={() => setTab("documents")}>
          Documents
        </button>
      </div>

      {tab === "overview" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 16 }}>
          <div className="card">
            <div className="card-header">
              <p className="card-title">Briefing</p>
            </div>
            <p className="text-sm muted">{project.briefing}</p>
          </div>

          <div className="card">
            <div className="card-header">
              <p className="card-title">Timeline</p>
            </div>
            <ul className="timeline">
              {project.timeline.map((event, index) => (
                <li className="timeline-item" key={event.date}>
                  <div className="timeline-dot-col">
                    <div className="timeline-dot" />
                    {index < project.timeline.length - 1 && <div className="timeline-line" />}
                  </div>
                  <div className="timeline-body">
                    <p className="timeline-label">{event.label}</p>
                    <p className="timeline-date">{event.date}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="card">
            <div className="card-header">
              <p className="card-title">Approvals</p>
              <p className="card-description">Approve or request changes separately for each arch.</p>
            </div>
            {approvals.length === 0 ? (
              <p className="text-sm muted">No pending approvals for this project right now.</p>
            ) : (
              approvals.map((approval) => (
                <div className="arch-row" key={approval.id}>
                  <div className="arch-label">
                    <span className="badge badge-outline">{approval.arch}</span>
                    <span className="text-sm">{approval.label}</span>
                  </div>
                  {approval.status === "approved" ? (
                    <Badge>
                      <CheckCircle className="icon" />
                      Approved
                    </Badge>
                  ) : approval.status === "changesRequested" ? (
                    <Badge variant="destructive">Changes requested</Badge>
                  ) : (
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="btn btn-sm btn-default" onClick={() => setApprovalStatus(approval.id, "approved")}>
                        Approve
                      </button>
                      <button className="btn btn-sm btn-outline" onClick={() => setApprovalStatus(approval.id, "changesRequested")}>
                        Request changes
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "documents" && (
        <div className="card p0" style={{ marginTop: 16 }}>
          {documents.length === 0 ? (
            <ListEmptyState icon={File} title="No documents released for download yet." />
          ) : (
            <>
              <ul className="divide-y">
                {documents.map((doc) => (
                  <li className="doc-row" key={doc.id}>
                    <div className="doc-thumb">
                      <DocIcon name={doc.name} />
                    </div>
                    <span className="doc-name">{doc.name}</span>
                    <button className="btn btn-sm btn-ghost">
                      <DownloadSimple className="icon" />
                      Download
                    </button>
                    {doc.status === "pendingDeletion" ? (
                      <Badge variant="outline">Deletion requested</Badge>
                    ) : (
                      <button className="btn btn-sm btn-ghost" title="Request deletion" onClick={() => requestDeletion(doc.id)}>
                        <Trash className="icon" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              <p className="text-xs muted" style={{ padding: "0 16px 14px" }}>
                Deleting a document needs the Grillz Geeks team to approve it — clicking the trash icon sends a request, it
                does not delete right away.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
