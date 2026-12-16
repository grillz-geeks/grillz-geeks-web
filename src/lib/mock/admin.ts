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
  segment: OrderSegment;
  collaboratorId: string | null;
  collaboratorPercentage: number | null;
  clientNote?: string;
  items: MockOrderItem[];
  timeline: { date: string; label: string }[];
};

export const mockOrders: MockOrder[] = [
  {
    id: "1234",
    orderNumber: "#1234",
    client: "Example Store",
    project: "Capsule collection",
    stage: "inDesign",
    priority: "urgent",
    paymentStatus: "paid",
    paymentAmount: 4200,
    receivedAt: "2026-10-05",
    dueDate: "2026-11-10",
    segment: "recurrent",
    collaboratorId: "jean",
    collaboratorPercentage: 35,
    clientNote: "Client asked to prioritize — collection launch on 11/10.",
    items: [
      { id: "1", label: "Top — 18k gold, smooth finish" },
      { id: "2", label: "Bottom — 18k gold, smooth finish" },
    ],
    timeline: [
      { date: "2026-10-05", label: "Budget approved" },
      { date: "2026-10-10", label: "Production started" },
      { date: "2026-10-25", label: "In design — second revision" },
    ],
  },
  {
    id: "1235",
    orderNumber: "#1235",
    client: "Ana Infinito",
    project: "Infinity grillz — top & bottom",
    stage: "awaitingApproval",
    priority: "normal",
    paymentStatus: "pending",
    paymentAmount: 850,
    receivedAt: "2026-10-18",
    dueDate: "2026-11-15",
    segment: "single",
    collaboratorId: "paula",
    collaboratorPercentage: 30,
    items: [{ id: "1", label: "Full grillz — silver, mirror finish" }],
    timeline: [
      { date: "2026-10-18", label: "Briefing received" },
      { date: "2026-10-22", label: "First sketch sent" },
      { date: "2026-10-28", label: "Awaiting client approval" },
    ],
  },
  {
    id: "1236",
    orderNumber: "#1236",
    client: "Marina Primeiro Contato",
    project: "First contact — style to be defined",
    stage: "newRequest",
    priority: "normal",
    paymentStatus: "pending",
    paymentAmount: 0,
    receivedAt: "2026-10-30",
    dueDate: "—",
    segment: "single",
    collaboratorId: null,
    collaboratorPercentage: null,
    clientNote: "No briefing defined yet, just loose references.",
    items: [],
    timeline: [{ date: "2026-10-30", label: "Request received" }],
  },
  {
    id: "1198",
    orderNumber: "#1198",
    client: "Pedro",
    project: "Birthday grillz",
    stage: "delivered",
    priority: "normal",
    paymentStatus: "paid",
    paymentAmount: 1200,
    receivedAt: "2026-08-01",
    dueDate: "2026-09-12",
    segment: "single",
    collaboratorId: "thiago",
    collaboratorPercentage: 30,
    items: [{ id: "1", label: "Single piece — rose gold, center stone" }],
    timeline: [
      { date: "2026-08-01", label: "Budget approved" },
      { date: "2026-08-20", label: "Production completed" },
      { date: "2026-09-12", label: "Delivered" },
    ],
  },
  {
    id: "1189",
    orderNumber: "#1189",
    client: "Studio B2B Example",
    project: "Summer launch campaign",
    stage: "delivered",
    priority: "normal",
    paymentStatus: "paid",
    paymentAmount: 5400,
    receivedAt: "2026-07-10",
    dueDate: "2026-08-22",
    segment: "recurrent",
    collaboratorId: "jean",
    collaboratorPercentage: 35,
    items: [
      { id: "1", label: "Top — 18k gold" },
      { id: "2", label: "Bottom — 18k gold" },
      { id: "3", label: "Single piece — silver" },
    ],
    timeline: [
      { date: "2026-07-10", label: "Budget approved" },
      { date: "2026-08-05", label: "Production completed" },
      { date: "2026-08-22", label: "Delivered" },
    ],
  },
  {
    id: "1156",
    orderNumber: "#1156",
    client: "Rafael Souza",
    project: "Solo grillz — silver",
    stage: "delivered",
    priority: "normal",
    paymentStatus: "paid",
    paymentAmount: 650,
    receivedAt: "2026-06-02",
    dueDate: "2026-06-28",
    segment: "single",
    collaboratorId: "paula",
    collaboratorPercentage: 30,
    items: [{ id: "1", label: "Top — silver, matte finish" }],
    timeline: [
      { date: "2026-06-02", label: "Budget approved" },
      { date: "2026-06-20", label: "Production completed" },
      { date: "2026-06-28", label: "Delivered" },
    ],
  },
  {
    id: "1220",
    orderNumber: "#1220",
    client: "Example Store",
    project: "Finish adjustment",
    stage: "needsRevision",
    priority: "urgent",
    paymentStatus: "overdue",
    paymentAmount: 450,
    receivedAt: "2026-10-01",
    dueDate: "2026-10-15",
    segment: "recurrent",
    collaboratorId: "paula",
    collaboratorPercentage: 30,
    clientNote: "Asked to adjust the top's finish.",
    items: [{ id: "1", label: "Top — finish adjustment" }],
    timeline: [
      { date: "2026-10-01", label: "Budget approved" },
      { date: "2026-10-12", label: "Design sent for approval" },
      { date: "2026-10-20", label: "Client requested a revision" },
    ],
  },
  {
    id: "1090",
    orderNumber: "#1090",
    client: "Studio B2B Example",
    project: "Winter launch collection",
    stage: "archived",
    priority: "normal",
    paymentStatus: "paid",
    paymentAmount: 3800,
    receivedAt: "2026-03-02",
    dueDate: "2026-04-10",
    segment: "recurrent",
    collaboratorId: "jean",
    collaboratorPercentage: 35,
    items: [
      { id: "1", label: "Top — silver" },
      { id: "2", label: "Bottom — silver" },
    ],
    timeline: [
      { date: "2026-03-02", label: "Budget approved" },
      { date: "2026-04-10", label: "Delivered" },
      { date: "2026-04-20", label: "Archived" },
    ],
  },
  {
    id: "1078",
    orderNumber: "#1078",
    client: "Marina Oliveira",
    project: "Solo grillz — gold",
    stage: "archived",
    priority: "normal",
    paymentStatus: "paid",
    paymentAmount: 980,
    receivedAt: "2026-02-10",
    dueDate: "2026-03-01",
    segment: "single",
    collaboratorId: "paula",
    collaboratorPercentage: 30,
    items: [{ id: "1", label: "Top — 18k gold" }],
    timeline: [
      { date: "2026-02-10", label: "Budget approved" },
      { date: "2026-03-01", label: "Delivered" },
      { date: "2026-03-15", label: "Archived" },
    ],
  },
  {
    id: "1240",
    orderNumber: "#1240",
    client: "Bianca Torres",
    project: "Double grillz — top & bottom, rose gold",
    stage: "newRequest",
    priority: "normal",
    paymentStatus: "pending",
    paymentAmount: 0,
    receivedAt: "2026-11-05",
    dueDate: "—",
    segment: "single",
    collaboratorId: null,
    collaboratorPercentage: null,
    clientNote: "Wants something similar to a reference she emailed.",
    items: [],
    timeline: [{ date: "2026-11-05", label: "Request received" }],
  },
  {
    id: "1241",
    orderNumber: "#1241",
    client: "Example Store",
    project: "Stock replenishment — silver line",
    stage: "inDesign",
    priority: "normal",
    paymentStatus: "pending",
    paymentAmount: 2100,
    receivedAt: "2026-10-29",
    dueDate: "2026-11-20",
    segment: "recurrent",
    collaboratorId: "thiago",
    collaboratorPercentage: 30,
    items: [
      { id: "1", label: "Top — silver, smooth finish" },
      { id: "2", label: "Bottom — silver, smooth finish" },
    ],
    timeline: [
      { date: "2026-10-29", label: "Budget approved" },
      { date: "2026-11-02", label: "Production started" },
    ],
  },
  {
    id: "1242",
    orderNumber: "#1242",
    client: "Studio B2B Example",
    project: "Presentation kit — 3 pieces",
    stage: "awaitingApproval",
    priority: "urgent",
    paymentStatus: "paid",
    paymentAmount: 3100,
    receivedAt: "2026-10-27",
    dueDate: "2026-11-12",
    segment: "recurrent",
    collaboratorId: "jean",
    collaboratorPercentage: 35,
    items: [
      { id: "1", label: "Top — 18k gold" },
      { id: "2", label: "Bottom — 18k gold" },
      { id: "3", label: "Single piece — silver" },
    ],
    timeline: [
      { date: "2026-10-27", label: "Budget approved" },
      { date: "2026-11-01", label: "First sketch sent" },
      { date: "2026-11-06", label: "Awaiting client approval" },
    ],
  },
  {
    id: "1243",
    orderNumber: "#1243",
    client: "Carla Mendes",
    project: "Double grillz — top & bottom, cubic zirconia",
    stage: "needsRevision",
    priority: "normal",
    paymentStatus: "pending",
    paymentAmount: 1800,
    receivedAt: "2026-10-20",
    dueDate: "2026-11-08",
    segment: "single",
    collaboratorId: "ingrid",
    collaboratorPercentage: 25,
    clientNote: "Asked to change the size of the cubic zirconia stones.",
    items: [
      { id: "1", label: "Top — 18k gold, cubic zirconia" },
      { id: "2", label: "Bottom — 18k gold, cubic zirconia" },
    ],
    timeline: [
      { date: "2026-10-20", label: "Budget approved" },
      { date: "2026-10-30", label: "Design sent for approval" },
      { date: "2026-11-04", label: "Client requested a revision" },
    ],
  },
  {
    id: "1199",
    orderNumber: "#1199",
    client: "Bianca Torres",
    project: "Solo grillz — gold",
    stage: "delivered",
    priority: "normal",
    paymentStatus: "paid",
    paymentAmount: 900,
    receivedAt: "2026-09-01",
    dueDate: "2026-09-20",
    segment: "single",
    collaboratorId: "ingrid",
    collaboratorPercentage: 25,
    items: [{ id: "1", label: "Top — 18k gold" }],
    timeline: [
      { date: "2026-09-01", label: "Budget approved" },
      { date: "2026-09-15", label: "Production completed" },
      { date: "2026-09-20", label: "Delivered" },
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
    id: "1",
    client: "Carla Mendes",
    summary: "2 pieces — top & bottom, cubic zirconia",
    value: 1800,
    receivedAt: "2026-11-02",
    source: "site",
    status: "pending",
    pieces: [
      { side: "top", teeth: 8, metal: "gold", stones: true },
      { side: "bottom", teeth: 8, metal: "gold", stones: true },
    ],
  },
  {
    id: "2",
    client: "Studio B2B Example",
    summary: "4-piece collection for a campaign",
    value: 6200,
    receivedAt: "2026-11-01",
    source: "manual",
    status: "pending",
    pieces: [
      { side: "top", teeth: 6, metal: "gold" },
      { side: "bottom", teeth: 6, metal: "gold" },
      { side: "top", teeth: 8, metal: "silver" },
      { side: "bottom", teeth: 8, metal: "silver" },
    ],
  },
  {
    id: "3",
    client: "Rafael Souza",
    summary: "1 piece — top, silver",
    value: 650,
    receivedAt: "2026-10-31",
    source: "site",
    status: "pending",
    pieces: [{ side: "top", teeth: 6, metal: "silver" }],
  },
  {
    id: "4",
    client: "Bianca Torres",
    summary: "Double grillz — top & bottom, rose gold",
    value: 2400,
    receivedAt: "2026-10-30",
    source: "site",
    status: "pending",
    pieces: [
      { side: "top", teeth: 8, metal: "rose" },
      { side: "bottom", teeth: 8, metal: "rose" },
    ],
  },
  {
    id: "5",
    client: "Example Store",
    summary: "Stock replenishment — silver line",
    value: 2100,
    receivedAt: "2026-10-29",
    source: "manual",
    status: "approved",
    pieces: [
      { side: "top", teeth: 6, metal: "silver" },
      { side: "bottom", teeth: 6, metal: "silver" },
      { side: "top", teeth: 8, metal: "silver" },
    ],
  },
  {
    id: "6",
    client: "Pedro",
    summary: "Single piece — rose gold",
    value: 780,
    receivedAt: "2026-10-26",
    source: "site",
    status: "rejected",
    pieces: [{ side: "top", teeth: 6, metal: "rose" }],
  },
];

export type MockActivity = {
  id: string;
  label: string;
  timestamp: string;
};

export const mockRecentActivity: MockActivity[] = [
  { id: "1", label: "Order #1220 — client requested a revision", timestamp: "2026-11-03 09:12" },
  { id: "2", label: "Order #1198 marked as delivered", timestamp: "2026-11-02 16:40" },
  { id: "3", label: "New budget request received via the site — Carla Mendes", timestamp: "2026-11-02 11:05" },
  { id: "4", label: "Order #1234 — second revision sent to client", timestamp: "2026-10-25 14:30" },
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
  { id: "loja-exemplo", name: "Example Store", email: "contato@lojaexemplo.com", phone: "(11) 98888-0001", segment: "recurrent", firstContact: "2026-09-30", notes: "Recurring client, B2B orders for collection launches." },
  { id: "ana-infinito", name: "Ana Infinito", email: "ana.infinito@email.com", phone: "(21) 97777-0002", segment: "single", firstContact: "2026-10-18", notes: "Prefers mirror finish and minimalist pieces." },
  { id: "marina-primeiro-contato", name: "Marina Primeiro Contato", email: "marina@email.com", phone: "(31) 96666-0003", segment: "single", firstContact: "2026-10-30", notes: "No briefing defined yet, just loose references." },
  { id: "pedro", name: "Pedro", email: "pedro@email.com", phone: "(41) 95555-0004", segment: "single", firstContact: "2026-08-01", notes: "Already received one order (birthday grillz)." },
  { id: "studio-b2b-example", name: "Studio B2B Example", email: "contato@studiob2b.com", phone: "(11) 94444-0005", segment: "recurrent", firstContact: "2026-07-10", notes: "B2B partner, recurring campaign orders." },
  { id: "rafael-souza", name: "Rafael Souza", email: "rafael.souza@email.com", phone: "(51) 93333-0006", segment: "single", firstContact: "2026-06-02", notes: "Happy client, already recommended the store to others." },
  { id: "marina-oliveira", name: "Marina Oliveira", email: "marina.oliveira@email.com", phone: "(61) 92222-0007", segment: "single", firstContact: "2026-02-10", notes: "" },
  { id: "carla-mendes", name: "Carla Mendes", email: "carla.mendes@email.com", phone: "(71) 91111-0008", segment: "single", firstContact: "2026-10-20", notes: "Came through the site, already ordered two pieces with cubic zirconia." },
  { id: "bianca-torres", name: "Bianca Torres", email: "bianca.torres@email.com", phone: "(81) 90000-0009", segment: "single", firstContact: "2026-09-01", notes: "Likes combining rose gold with a matte finish." },
];

export function getMockClient(id: string) {
  return mockClients.find((client) => client.id === id);
}

export function ordersForClient(name: string) {
  return mockOrders.filter((order) => order.client === name);
}

export function clientStats(client: MockClient) {
  const orders = ordersForClient(client.name);
  const totalSpent = orders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((sum, o) => sum + o.paymentAmount, 0);
  const balanceDue = orders
    .filter((o) => o.paymentStatus !== "paid")
    .reduce((sum, o) => sum + o.paymentAmount, 0);
  const lastActivity = orders
    .map((o) => o.receivedAt)
    .sort()
    .at(-1);
  return { totalOrders: orders.length, totalSpent, balanceDue, lastActivity: lastActivity ?? "—", orders };
}

export type MockCollaborator = {
  id: string;
  name: string;
  email: string;
  /** null = usa DEFAULT_COLLABORATOR_PERCENTAGE */
  percentage: number | null;
  /** Capacidade em dentes simultâneos (pedidos em andamento). null = usa DEFAULT_COLLABORATOR_CAPACITY. */
  capacity?: number | null;
};

export const DEFAULT_COLLABORATOR_PERCENTAGE = 30;
export const DEFAULT_COLLABORATOR_CAPACITY = 30;

export const mockCollaborators: MockCollaborator[] = [
  { id: "jean", name: "Jean Lima", email: "jean@grillzgeeks.com", percentage: 35, capacity: 20 },
  { id: "paula", name: "Paula Nogueira", email: "paula@grillzgeeks.com", percentage: null, capacity: 10 },
  { id: "thiago", name: "Thiago Alves", email: "thiago@grillzgeeks.com", percentage: null },
  { id: "ingrid", name: "Ingrid Castro", email: "ingrid@grillzgeeks.com", percentage: 25 },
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
export const SEED_PENDING_ACCEPT_IDS = ["1242", "1220", "1243"];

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

export function collaboratorPercentage(collaborator: MockCollaborator) {
  return collaborator.percentage ?? DEFAULT_COLLABORATOR_PERCENTAGE;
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

export const mockCollaboratorPayouts: Record<string, MockCollaboratorPayout> = {
  jean: { status: "pending" },
  paula: { status: "paid", paidAt: "2026-10-15" },
  thiago: { status: "pending" },
  ingrid: { status: "pending" },
};

export function billableOrders() {
  return mockOrders.filter((order) => order.paymentAmount > 0);
}

export type MockInvoiceFiles = { invoiceFile: string | null; proofFile: string | null };

export const mockInvoiceFiles: Record<string, MockInvoiceFiles> = {
  "1234": { invoiceFile: "invoice-1234.pdf", proofFile: "proof-1234.pdf" },
  "1235": { invoiceFile: "invoice-1235.pdf", proofFile: null },
  "1198": { invoiceFile: "invoice-1198.pdf", proofFile: "proof-1198.pdf" },
  "1189": { invoiceFile: "invoice-1189.pdf", proofFile: "proof-1189.pdf" },
  "1156": { invoiceFile: "invoice-1156.pdf", proofFile: "proof-1156.pdf" },
  "1220": { invoiceFile: null, proofFile: null },
  "1090": { invoiceFile: "invoice-1090.pdf", proofFile: "proof-1090.pdf" },
  "1078": { invoiceFile: "invoice-1078.pdf", proofFile: "proof-1078.pdf" },
  "1241": { invoiceFile: "invoice-1241.pdf", proofFile: null },
  "1242": { invoiceFile: "invoice-1242.pdf", proofFile: "proof-1242.pdf" },
  "1199": { invoiceFile: "invoice-1199.pdf", proofFile: "proof-1199.pdf" },
};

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
