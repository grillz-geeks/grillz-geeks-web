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

export const clientNotifications: MockNotification[] = [];

export const adminNotifications: MockNotification[] = [];
