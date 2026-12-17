/**
 * Carga atual de um colaborador (quantos dentes ele tem em pedidos ainda
 * não entregues/arquivados) — porte de `loadOf` do artefato Admin
 * aprovado. Usado pelo aviso de "acima da capacidade" no card de divisão
 * do pedido por dente.
 */
import { collaboratorCapacity, mockOrders, type MockCollaborator } from "./admin";
import { briefOf } from "./order-brief";

export function teethLoadOf(collaborator: MockCollaborator) {
  const n = mockOrders
    .filter((order) => order.stage !== "delivered" && order.stage !== "archived" && order.collaboratorId === collaborator.id)
    .reduce((sum, order) => sum + briefOf(order).teeth, 0);
  const cap = collaboratorCapacity(collaborator);
  return { teeth: n, capacity: cap, over: n > cap };
}
