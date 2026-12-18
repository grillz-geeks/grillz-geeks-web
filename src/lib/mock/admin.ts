/**
 * Dados fictícios, só para dar vida às telas da Área administrativa
 * antes de existir integração de verdade com o banco de dados. Nada
 * aqui é real — substituir quando a Área administrativa for ligada ao
 * Supabase.
 */
import type { ArchMetal } from "@/lib/ggx/mouth";

export type OrderStage =
  | "newRequest"
  | "inDesign"
  | "awaitingApproval"
  | "needsRevision"
  | "delivered"
  | "archived";

export const ORDER_STAGES: { value: OrderStage; label: string }[] = [
  { value: "newRequest", label: "New requests" },
  { value: "inDesign", label: "In design" },
  { value: "awaitingApproval", label: "Awaiting approval" },
  { value: "needsRevision", label: "Needs revision" },
  { value: "delivered", label: "Delivered" },
  { value: "archived", label: "Archived" },
];

export type OrderPaymentStatus = "paid" | "pending" | "overdue";
export type OrderSegment = "single" | "recurrent";

export type MockOrderItem = {
  id: string;
  label: string;
  notes?: string;
};

export type MockOrder = {
  id: string;
  orderNumber: string;
  client: string;
  project: string;
  stage: OrderStage;
  priority: "urgent" | "normal";
  paymentStatus: OrderPaymentStatus;
  paymentAmount: number;
  receivedAt: string;
  dueDate: string;
  paidAt?: string;
  segment: OrderSegment;
  collaboratorId: string | null;
  collaboratorPercentage: number | null;
  clientNote?: string;
  items: MockOrderItem[];
  timeline: { date: string; label: string }[];
};

export const mockOrders: MockOrder[] = [
  {
    id: "test-order",
    orderNumber: "GG-TEST-001",
    client: "Test Client",
    project: "Test Order",
    stage: "inDesign",
    priority: "normal",
    paymentStatus: "pending",
    paymentAmount: 180,
    receivedAt: "2026-12-14",
    dueDate: "2026-12-22",
    segment: "single",
    collaboratorId: "test-collaborator",
    collaboratorPercentage: 30,
    items: [{ id: "test-order-item-1", label: "Top 10 — Plain caps" }],
    timeline: [{ date: "2026-12-14", label: "Request received" }],
  },
  {
    id: "test-order-2",
    orderNumber: "GG-TEST-002",
    client: "Test Client",
    project: "Test Order (delivered)",
    stage: "delivered",
    priority: "normal",
    paymentStatus: "paid",
    paymentAmount: 220,
    receivedAt: "2026-12-01",
    dueDate: "2026-12-08",
    paidAt: "2026-12-08",
    segment: "single",
    collaboratorId: "test-collaborator",
    collaboratorPercentage: 30,
    items: [{ id: "test-order-2-item-1", label: "Top 10 — Iced out" }],
    timeline: [
      { date: "2026-12-01", label: "Request received" },
      { date: "2026-12-08", label: "Delivered" },
    ],
  },
];

export function getMockOrder(id: string) {
  return mockOrders.find((order) => order.id === id);
}

/** Uma peça (arcada) de um orçamento, pra miniatura 3D em .bq-prev (ver src/lib/ggx/mouth.tsx). */
export type BudgetPiece = { side: "top" | "bottom"; teeth: number; metal: ArchMetal; stones?: boolean };

export type MockBudgetRequest = {
  id: string;
  client: string;
  summary: string;
  value: number;
  receivedAt: string;
  source: "site" | "manual";
  status: "pending" | "approved" | "rejected";
  pieces?: BudgetPiece[];
};

export const mockBudgetRequests: MockBudgetRequest[] = [
  {
    id: "test-budget-request",
    client: "Test Client",
    summary: "Full top grillz, plain caps, yellow gold.",
    value: 180,
    receivedAt: "2026-12-15",
    source: "manual",
    status: "pending",
    pieces: [{ side: "top", teeth: 10, metal: "gold" }],
  },
];

export type MockActivity = {
  id: string;
  label: string;
  timestamp: string;
};

export const mockRecentActivity: MockActivity[] = [
  { id: "test-activity-1", label: "Test Client submitted a new order.", timestamp: "2026-12-14" },
];

export type MockClient = {
  id: string;
  name: string;
  email: string;
  phone: string;
  segment: OrderSegment;
  firstContact: string;
  notes: string;
};

export const mockClients: MockClient[] = [
  {
    id: "test-client",
    name: "Test Client",
    email: "test.client@example.com",
    phone: "+1 555-0100",
    segment: "single",
    firstContact: "2026-12-14",
    notes: "",
  },
];

export function getMockClient(id: string) {
  return mockClients.find((client) => client.id === id);
}

export function ordersForClient(name: string, orders: MockOrder[] = mockOrders) {
  return orders.filter((order) => order.client === name);
}

export function clientStats(client: MockClient, orders: MockOrder[] = mockOrders) {
  const clientOrders = ordersForClient(client.name, orders);
  const totalSpent = clientOrders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((sum, o) => sum + o.paymentAmount, 0);
  const balanceDue = clientOrders
    .filter((o) => o.paymentStatus !== "paid")
    .reduce((sum, o) => sum + o.paymentAmount, 0);
  const lastActivity = clientOrders
    .map((o) => o.receivedAt)
    .sort()
    .at(-1);
  return {
    totalOrders: clientOrders.length,
    totalSpent,
    balanceDue,
    lastActivity: lastActivity ?? "—",
    orders: clientOrders,
  };
}

export type MockCollaborator = {
  id: string;
  name: string;
  email: string;
  /** % por segmento — ver Company → Pricing → Collaborator %. null = usa o padrão daquele segmento. */
  percentageSingle: number | null;
  percentageRecurrent: number | null;
  /** Capacidade em dentes simultâneos (pedidos em andamento). null = usa DEFAULT_COLLABORATOR_CAPACITY. */
  capacity?: number | null;
};

export const DEFAULT_COLLABORATOR_PERCENTAGE_SINGLE = 30;
export const DEFAULT_COLLABORATOR_PERCENTAGE_RECURRENT = 30;
export const DEFAULT_COLLABORATOR_CAPACITY = 30;

export const mockCollaborators: MockCollaborator[] = [
  {
    id: "test-collaborator",
    name: "Test Collaborator",
    email: "test.collaborator@example.com",
    percentageSingle: null,
    percentageRecurrent: null,
    capacity: null,
  },
];

export function collaboratorCapacity(collaborator: MockCollaborator) {
  return collaborator.capacity ?? DEFAULT_COLLABORATOR_CAPACITY;
}

/**
 * Pedidos que nascem "aguardando aceite" no artefato aprovado — os demais
 * já atribuídos entram como aceitos. Fica aqui (fora de um arquivo "use
 * client") porque tanto a tela do pedido (order-workspace.tsx) quanto o
 * Dashboard do colaborador (my-tasks-board.tsx, Server Component) usam a
 * mesma lista.
 */
export const SEED_PENDING_ACCEPT_IDS: string[] = [];

export function getMockCollaborator(id: string) {
  return mockCollaborators.find((c) => c.id === id);
}

/**
 * Ponte provisória entre a pessoa logada (Supabase) e os dados fictícios
 * de colaborador: casa pelo email. Enquanto não existir um vínculo de
 * verdade (ex: coluna collaborator_id em profiles), quem logar com um
 * cargo "employee" mas email sem correspondência aqui não vê nenhum
 * pedido atribuído — é esperado nesta fase.
 */
export function getMockCollaboratorByEmail(email: string) {
  return mockCollaborators.find((c) => c.email === email);
}

/** % do colaborador num pedido — separada por segmento (ver Company → Pricing → Collaborator %). */
export function collaboratorPercentage(collaborator: MockCollaborator, segment: OrderSegment) {
  return segment === "single"
    ? collaborator.percentageSingle ?? DEFAULT_COLLABORATOR_PERCENTAGE_SINGLE
    : collaborator.percentageRecurrent ?? DEFAULT_COLLABORATOR_PERCENTAGE_RECURRENT;
}

export function ordersForCollaborator(id: string) {
  return mockOrders.filter((order) => order.collaboratorId === id);
}

export function collaboratorOwedAmount(id: string) {
  return ordersForCollaborator(id)
    .filter((o) => o.stage === "delivered" || o.stage === "archived")
    .reduce((sum, o) => sum + (o.paymentAmount * (o.collaboratorPercentage ?? 0)) / 100, 0);
}

export type MockCollaboratorPayout = { status: "pending" | "paid"; paidAt?: string };

export const mockCollaboratorPayouts: Record<string, MockCollaboratorPayout> = {};

export function billableOrders() {
  return mockOrders.filter((order) => order.paymentAmount > 0);
}

export type MockInvoiceFiles = { invoiceFile: string | null; proofFile: string | null };

export const mockInvoiceFiles: Record<string, MockInvoiceFiles> = {};

export type ToothPricingRow = {
  id: string;
  category: string;
  style: string;
  description: string;
  price: number;
  priceMax?: number;
};

export const TOOTH_PRICING_SINGLE: ToothPricingRow[] = [
  { id: "1", category: "Basic styles", style: "Plain", description: "Regular plain caps. Standard thickness: 0.8 mm.", price: 18 },
  { id: "2", category: "Basic styles", style: "Open Face", description: "Regular plain caps. Standard thickness: 0.8 mm.", price: 18 },
  { id: "3", category: "Basic styles", style: "Bar", description: "Plain side bar (straight or curved).", price: 18 },
  { id: "4", category: "Basic styles", style: "Filler", description: "Plain vertical bar (gap filler).", price: 18 },
  { id: "5", category: "Simple customs", style: "Lettering", description: "Plain or enamel letters.", price: 28 },
  { id: "6", category: "Simple customs", style: "Logo", description: "Simple design on full cap, open face, or floating logo.", price: 28 },
  { id: "7", category: "Simple customs", style: "Flame", description: "Plain flame cap.", price: 28 },
  { id: "8", category: "Simple customs", style: "Tribal", description: "Plain free-form tribal design.", price: 28 },
  { id: "9", category: "Complex customs", style: "Stone Inlay", description: "Plain cap with space for opal or other stone inlay. Bezel can be added.", price: 20 },
  { id: "10", category: "Complex customs", style: "Single Stone", description: "Large stone bezel set, floating or over a plain cap.", price: 20 },
  { id: "11", category: "Complex customs", style: "Iced Out", description: "Regular honeycomb pavé. Standard stone size: 1.3 mm.", price: 38 },
  { id: "12", category: "Complex customs", style: "Iced Out Solitaire", description: "Large stone with bezel on top of an iced-out cap.", price: 38 },
  { id: "13", category: "Complex customs", style: "Iced out stone inlay", description: "Plain cap with space for opal or other stones. Bezel optional.", price: 55 },
  { id: "14", category: "Complex customs", style: "Mosaic Setting", description: "Mixed-size pavé stone setting. Specify the range of stone sizes to be used.", price: 45 },
  { id: "15", category: "Complex customs", style: "Sculpted", description: "Sculptural pieces. Price varies according to complexity.", price: 40, priceMax: 80 },
  { id: "16", category: "Complex customs", style: "Filigree Ornaments", description: "Highly detailed ornamental designs. Price varies according to complexity.", price: 60, priceMax: 80 },
];

export const TOOTH_PRICING_RECURRENT: ToothPricingRow[] = [
  { id: "1", category: "Basic styles", style: "Plain", description: "Regular plain caps. Standard thickness: 0.8 mm.", price: 15 },
  { id: "2", category: "Basic styles", style: "Open Face", description: "Regular plain caps. Standard thickness: 0.8 mm.", price: 15 },
  { id: "3", category: "Basic styles", style: "Bar", description: "Plain side bar (straight or curved).", price: 15 },
  { id: "4", category: "Basic styles", style: "Filler", description: "Plain vertical bar (gap filler).", price: 15 },
  { id: "5", category: "Simple customs", style: "Lettering", description: "Plain or enamel letters.", price: 24 },
  { id: "6", category: "Simple customs", style: "Logo", description: "Simple design on full cap, open face, or floating logo.", price: 24 },
  { id: "7", category: "Simple customs", style: "Flame", description: "Plain flame cap.", price: 24 },
  { id: "8", category: "Simple customs", style: "Tribal", description: "Plain free-form tribal design.", price: 24 },
  { id: "9", category: "Complex customs", style: "Stone Inlay", description: "Plain cap with space for opal or other stone inlay. Bezel can be added.", price: 17 },
  { id: "10", category: "Complex customs", style: "Single Stone", description: "Large stone bezel set, floating or over a plain cap.", price: 17 },
  { id: "11", category: "Complex customs", style: "Iced Out", description: "Regular honeycomb pavé. Standard stone size: 1.3 mm.", price: 28 },
  { id: "12", category: "Complex customs", style: "Iced Out Solitaire", description: "Large stone with bezel on top of an iced-out cap.", price: 28 },
  { id: "13", category: "Complex customs", style: "Iced out stone inlay", description: "Plain cap with space for opal or other stones. Bezel optional.", price: 47 },
  { id: "14", category: "Complex customs", style: "Mosaic Setting", description: "Mixed-size pavé stone setting. Specify the range of stone sizes to be used.", price: 38 },
  { id: "15", category: "Complex customs", style: "Sculpted", description: "Sculptural pieces. Price varies according to complexity.", price: 34, priceMax: 68 },
  { id: "16", category: "Complex customs", style: "Filigree Ornaments", description: "Highly detailed ornamental designs. Price varies according to complexity.", price: 51, priceMax: 68 },
];

export const STAGE_SLA_SINGLE: Record<string, string> = {
  newRequest: "1 business day",
  inDesign: "3 business days",
  awaitingApproval: "2 business days",
  needsRevision: "2 business days",
};

export const STAGE_SLA_RECURRENT: Record<string, string> = {
  newRequest: "Same day",
  inDesign: "1 business day",
  awaitingApproval: "1 business day",
  needsRevision: "1 business day",
};
