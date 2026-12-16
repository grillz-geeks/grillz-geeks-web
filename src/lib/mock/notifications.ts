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
    id: "test-notification-client",
    kind: "info",
    title: "Welcome to Grillz Geeks",
    body: "This is a test notification.",
    time: "2026-12-15",
    group: "new",
  },
];

export const adminNotifications: MockNotification[] = [
  {
    id: "test-notification-admin",
    kind: "assign",
    title: "Order assigned",
    body: "Test Order (GG-TEST-001) assigned to Test Collaborator.",
    time: "2026-12-15",
    group: "new",
  },
];
