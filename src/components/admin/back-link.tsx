import { CaretLeft } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="btn btn-ghost btn-sm" style={{ marginLeft: -8 }}>
      <CaretLeft className="icon" />
      {label}
    </Link>
  );
}
