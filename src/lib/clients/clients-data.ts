/**
 * Lista de clientes — derivada dos pedidos reais (getOrders()), não de
 * uma tabela própria de clientes (ainda não existe). Correção do
 * PLAT-002 do QA: antes esta página lia só `mockClients`, por isso um
 * cliente com pedido real pago aparecia com "Total spent R$0,00".
 *
 * Quando um nome de cliente também existe em `mockClients`, usamos o
 * contato (email/telefone/notas) de lá como complemento — ainda não
 * existe nenhuma fonte real pra esses campos, então não inventamos
 * valor nenhum pra um cliente que só exista nos pedidos reais (ficam
 * vazios/"—" até existir uma tabela própria de clientes).
 */
import { getOrders } from "@/lib/orders/orders-data";
import { getMockClient, mockClients, type MockClient, type MockOrder } from "@/lib/mock/admin";

function slugify(name: string) {
  return (
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "client"
  );
}

function clientFromOrders(id: string, name: string, orders: MockOrder[]): MockClient {
  const mock = getMockClient(id) ?? mockClients.find((c) => c.name === name);
  if (mock) return mock;

  const sorted = [...orders].sort((a, b) => a.receivedAt.localeCompare(b.receivedAt));
  return {
    id,
    name,
    email: "—",
    phone: "—",
    segment: sorted.at(-1)?.segment ?? "single",
    firstContact: sorted[0]?.receivedAt ?? "—",
    notes: "",
  };
}

/** Todos os clientes com pelo menos um pedido real (ou o mock, no fallback). */
export async function getClients(): Promise<MockClient[]> {
  const orders = await getOrders();
  const byName = new Map<string, MockOrder[]>();
  for (const order of orders) {
    const list = byName.get(order.client) ?? [];
    list.push(order);
    byName.set(order.client, list);
  }

  return Array.from(byName.entries()).map(([name, clientOrders]) => {
    const id = mockClients.find((c) => c.name === name)?.id ?? slugify(name);
    return clientFromOrders(id, name, clientOrders);
  });
}

/** Um cliente por id, com os pedidos reais já filtrados pro nome dele. */
export async function getClient(id: string): Promise<MockClient | undefined> {
  const clients = await getClients();
  return clients.find((c) => c.id === id);
}
