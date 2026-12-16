/**
 * Estado do fluxo "New order" — porte literal da máquina de estados
 * `NP`/`npDraw`/`npWire` do artefato Área do cliente aprovado (telas
 * start/describe/design/batch/confirm/sent). Ver new-order-flow.tsx.
 */
import type { DesignEstimate } from "./design-estimate";

export type NewOrderScreen = "start" | "describe" | "design" | "batch" | "confirm" | "sent";

export type BatchProjectSource = "design" | "description" | "import";

export type BatchProject = {
  id: string;
  name: string;
  status: "to-review" | "reviewed";
  teeth: number;
  spec: string;
  metal?: string;
  finish?: string;
  stones?: string;
  refs: number;
  note?: string;
  src: BatchProjectSource;
  est: DesignEstimate | null;
  /** Snapshot leve do desenho (quando src === "design") — só pra miniatura do card no lote. */
  art?: { top: number[]; bot: number[]; metal: string; stones: boolean };
};

export type DescribeDraft = { spec: string; refs: number };

export type NewOrderState = {
  screen: NewOrderScreen;
  mode: "describe" | "import" | "design";
  batch: BatchProject[];
  batchNumber: number;
  tab: "all" | "to-review" | "reviewed";
  confirmChecked: boolean;
  describeStep: 2 | 3;
  draft: DescribeDraft;
};

export const INITIAL_NEW_ORDER_STATE: NewOrderState = {
  screen: "start",
  mode: "describe",
  batch: [],
  batchNumber: 1,
  tab: "all",
  confirmChecked: false,
  describeStep: 2,
  draft: { spec: "", refs: 0 },
};

export type NewOrderAction =
  | { type: "go"; screen: NewOrderScreen }
  | { type: "start"; mode: "describe" | "import" | "design" }
  | { type: "describe-next" }
  | { type: "describe-back" }
  | { type: "set-spec"; spec: string }
  | { type: "add-describe-ref" }
  | { type: "add-project"; project: Omit<BatchProject, "id" | "status"> }
  | { type: "remove-project"; index: number }
  | { type: "mark-reviewed"; index: number; reviewed: boolean }
  | { type: "rename-project"; index: number; name: string }
  | { type: "add-note"; index: number; note: string }
  | { type: "add-reference"; index: number }
  | { type: "set-tab"; tab: NewOrderState["tab"] }
  | { type: "import-files"; count: number }
  | { type: "set-confirm"; checked: boolean }
  | { type: "send" }
  | { type: "reset" };

function batchCode(batchNumber: number, index: number): string {
  return `GG-${String(batchNumber).padStart(4, "0")}-${String(index + 1).padStart(2, "0")}`;
}

export function projectCode(state: NewOrderState, index: number): string {
  return batchCode(state.batchNumber, index);
}

export function newOrderReducer(state: NewOrderState, action: NewOrderAction): NewOrderState {
  switch (action.type) {
    case "go":
      return { ...state, screen: action.screen };
    case "start": {
      if (action.mode === "describe") return { ...state, mode: "describe", screen: "describe", describeStep: 2, draft: { spec: "", refs: 0 } };
      if (action.mode === "import") return { ...state, mode: "import", screen: "batch" };
      return { ...state, mode: "design", screen: "design" };
    }
    case "describe-next": {
      if (state.describeStep === 2) return { ...state, describeStep: 3 };
      const name = `Project ${state.batch.length + 1}`;
      const project: BatchProject = {
        id: `b${Date.now()}`,
        name,
        status: "to-review",
        teeth: 0,
        spec: state.draft.spec.trim(),
        refs: state.draft.refs,
        src: "description",
        est: null,
      };
      return { ...state, batch: [...state.batch, project], screen: "batch", tab: "all", describeStep: 2, draft: { spec: "", refs: 0 } };
    }
    case "describe-back":
      return { ...state, describeStep: 2 };
    case "set-spec":
      return { ...state, draft: { ...state.draft, spec: action.spec } };
    case "add-describe-ref":
      return { ...state, draft: { ...state.draft, refs: state.draft.refs + 1 } };
    case "add-project": {
      const project: BatchProject = { ...action.project, id: `b${Date.now()}`, status: "to-review" };
      return { ...state, batch: [...state.batch, project], screen: "batch", tab: "all" };
    }
    case "remove-project":
      return { ...state, batch: state.batch.filter((_, i) => i !== action.index) };
    case "mark-reviewed": {
      const batch = state.batch.map((p, i) => (i === action.index ? { ...p, status: action.reviewed ? ("reviewed" as const) : ("to-review" as const) } : p));
      return { ...state, batch };
    }
    case "rename-project": {
      const batch = state.batch.map((p, i) => (i === action.index ? { ...p, name: action.name } : p));
      return { ...state, batch };
    }
    case "add-note": {
      const batch = state.batch.map((p, i) => (i === action.index ? { ...p, note: action.note } : p));
      return { ...state, batch };
    }
    case "add-reference": {
      const batch = state.batch.map((p, i) => (i === action.index ? { ...p, refs: p.refs + 1 } : p));
      return { ...state, batch };
    }
    case "set-tab":
      return { ...state, tab: action.tab };
    case "import-files": {
      const base = state.batch.length;
      const added: BatchProject[] = Array.from({ length: action.count }, (_, i) => ({
        id: `b${Date.now()}-${i}`,
        name: `Project ${base + i + 1}`,
        status: "to-review",
        teeth: 0,
        spec: "",
        refs: 1,
        src: "import",
        est: null,
      }));
      return { ...state, batch: [...state.batch, ...added], tab: "all" };
    }
    case "set-confirm":
      return { ...state, confirmChecked: action.checked };
    case "send":
      return { ...state, screen: "sent" };
    case "reset":
      return { ...INITIAL_NEW_ORDER_STATE, batchNumber: state.batchNumber + 1 };
    default:
      return state;
  }
}

export function totalTeeth(state: NewOrderState): number {
  return state.batch.reduce((sum, p) => sum + p.teeth, 0);
}

export function volumeDiscount(state: NewOrderState): number {
  return totalTeeth(state) >= 10 ? 0.1 : 0;
}

export function money(n: number): string {
  return "R$" + Math.round(n).toLocaleString("en-US");
}
