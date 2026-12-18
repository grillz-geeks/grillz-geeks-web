import { CaretLeft } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ClientDetailTabs } from "@/components/admin/client-detail-tabs";
import { SegmentBadge } from "@/components/admin/segment-badge";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getClient } from "@/lib/clients/clients-data";
import { getOrders } from "@/lib/orders/orders-data";
import { clientStats } from "@/lib/mock/admin";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = await getClient(id);
  return { title: client ? client.name : "Client not found" };
}

export default async function AdminClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const currentUser = await getCurrentUser();
  if (currentUser?.role !== "admin") redirect("/admin");

  const { id } = await params;
  const [client, orders] = await Promise.all([getClient(id), getOrders()]);
  if (!client) notFound();

  const stats = clientStats(client, orders);

  return (
    <>
      <div>
        <Link href="/admin/clients" className="btn btn-ghost btn-sm" style={{ marginLeft: -8 }}>
          <CaretLeft className="icon" />
          Back to clients
        </Link>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginTop: 8 }}>
          <h1 className="page-title">{client.name}</h1>
          <SegmentBadge segment={client.segment} />
        </div>
        <p className="muted">{client.email}</p>
      </div>

      <ClientDetailTabs client={client} stats={stats} />
    </>
  );
}
