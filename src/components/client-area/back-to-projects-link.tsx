"use client";

import { CaretLeft } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";

export function BackToProjectsLink({ label }: { label: string }) {
  return (
    <Link href="/app/projects" className="btn btn-ghost btn-sm" style={{ marginLeft: -8 }}>
      <CaretLeft className="icon" />
      {label}
    </Link>
  );
}
