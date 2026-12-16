/**
 * Dados fictícios de notificações, só para dar vida ao painel de
 * notificações (.notifpanel, ver task #30). Nada aqui é real — nenhuma
 * notificação de verdade existe ainda, e o estado de "lido" não é
 * salvo em lugar nenhum (volta ao normal a cada recarregamento).
 */

export type NotificationKind =
  | "moved"
  | "upload"
  | "edit"
  | "comment"
  | "assign"
  | "approval"
  | "done"
  | "paid"
  | "late"
  | "money"
  | "budget"
  | "info";

export type MockNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  time: string;
  group: "new" | "earlier";
  action?: string;
  href?: string;
};

export const clientNotifications: MockNotification[] = [
  {
    id: "c1",
    kind: "approval",
    title: "Your 3D model is ready to review",
    body: "Grillz infinito — topo e fundo · comment or ask for changes",
    time: "2h ago",
    group: "new",
    action: "Read update",
    href: "/app/projects/anel-infinity",
  },
  {
    id: "c2",
    kind: "money",
    title: "Payment overdue",
    body: "R$450.00 is waiting to be paid",
    time: "5h ago",
    group: "new",
    action: "Go to payments",
    href: "/app/payments",
  },
  {
    id: "c3",
    kind: "moved",
    title: "Your 3D model is ready",
    body: "Loja Exemplo — coleção cápsula · adjustments are underway",
    time: "Yesterday",
    group: "earlier",
    href: "/app/projects/loja-exemplo-colecao",
  },
  {
    id: "c4",
    kind: "comment",
    title: "New message from the studio",
    body: "Felipe replied to your note on the finishing details",
    time: "Yesterday",
    group: "earlier",
    href: "/app/projects/loja-exemplo-colecao",
  },
  {
    id: "c5",
    kind: "budget",
    title: "We received your budget request",
    body: "Primeiro contato — a definir estilo · we will reply with a quote soon",
    time: "3 days ago",
    group: "earlier",
    href: "/app/projects/primeiro-contato",
  },
  {
    id: "c6",
    kind: "done",
    title: "Your project is complete",
    body: "Grillz de aniversário · hope you love it!",
    time: "2 months ago",
    group: "earlier",
    href: "/app/projects/grillz-aniversario",
  },
  {
    id: "c7",
    kind: "paid",
    title: "Payment confirmed",
    body: "Thank you, we received your payment",
    time: "2 months ago",
    group: "earlier",
    href: "/app/payments",
  },
];

export const adminNotifications: MockNotification[] = [
  {
    id: "a1",
    kind: "budget",
    title: "New budget request",
    body: "Carla Mendes · 2 peças — topo e fundo, zircônias",
    time: "1h ago",
    group: "new",
    action: "Review request",
    href: "/admin",
  },
  {
    id: "a2",
    kind: "approval",
    title: "Client is reviewing a design",
    body: "#1235 · Ana Infinito — Grillz infinito — topo e fundo",
    time: "3h ago",
    group: "new",
    href: "/admin/production/1235",
  },
  {
    id: "a3",
    kind: "late",
    title: "Payment overdue",
    body: "#1220 · Loja Exemplo — R$450.00 past due since 10/15",
    time: "6h ago",
    group: "new",
    action: "Go to invoices",
    href: "/admin/finance",
  },
  {
    id: "a4",
    kind: "assign",
    title: "New order assigned to you",
    body: "#1234 · Loja Exemplo — Coleção cápsula",
    time: "Yesterday",
    group: "earlier",
    href: "/admin/production/1234",
  },
  {
    id: "a5",
    kind: "comment",
    title: "Client sent a new message",
    body: "#1220 · Loja Exemplo asked to adjust the finishing",
    time: "Yesterday",
    group: "earlier",
    href: "/admin/production/1220",
  },
  {
    id: "a6",
    kind: "moved",
    title: "New request received",
    body: "#1236 · Marina Primeiro Contato — no briefing yet",
    time: "2 days ago",
    group: "earlier",
    href: "/admin/production/1236",
  },
  {
    id: "a7",
    kind: "done",
    title: "Order delivered",
    body: "#1198 · Pedro — Grillz de aniversário",
    time: "2 months ago",
    group: "earlier",
    href: "/admin/production/1198",
  },
];
