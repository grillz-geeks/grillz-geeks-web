/**
 * Dados fictícios de pagamentos, só para visualizar a tela de
 * Pagamentos. Nada aqui é real — substituir quando a integração com
 * o Stripe existir de verdade.
 */

export type PaymentStatus = "paid" | "due" | "overdue";

export type MockPayment = {
  id: string;
  projectId: string;
  projectName: string;
  amount: number;
  currency: "BRL";
  status: PaymentStatus;
  dueDate: string;
  paidAt?: string;
};

export const mockPayments: MockPayment[] = [
  {
    id: "test-payment",
    projectId: "test-order",
    projectName: "Test Order",
    amount: 180,
    currency: "BRL",
    status: "due",
    dueDate: "2026-12-22",
  },
];
