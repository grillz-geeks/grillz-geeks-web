import { NewOrderFlow } from "@/components/client-area/new-order-flow";

export const metadata = { title: "New order" };

/**
 * Fluxo "New order" — cada tela controla seu próprio cabeçalho
 * (.np-h/.np-sub), porte literal do artefato (ver new-order-flow.tsx),
 * por isso não existe um <h1> fixo aqui como havia no formulário antigo.
 */
export default function NewProjectPage() {
  return <NewOrderFlow />;
}
