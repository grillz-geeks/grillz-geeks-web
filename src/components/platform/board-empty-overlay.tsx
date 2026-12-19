import type { ComponentType, ReactNode } from "react";

/**
 * Empty state de página inteira pra quando um quadro (kanban/process
 * board) não tem NENHUM dado pra mostrar (ex: colaborador sem pedidos
 * atribuídos, cliente sem nenhum projeto ainda). Em vez de um bloco
 * `ListEmptyState` isolado, mostra a estrutura real e vazia do quadro
 * (colunas, "0" em cada uma) como pano de fundo, com um véu branco 40%
 * por cima e o ícone + texto flutuando centralizados.
 *
 * `children` é o quadro de verdade, já renderizado com zero pedidos —
 * só decorativo aqui (sem interação, fora da leitura de tela).
 */
export function BoardEmptyOverlay({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="bd-empty">
      <div className="bd-empty-board" aria-hidden="true">
        {children}
      </div>
      <div className="bd-empty-veil" />
      <div className="bd-empty-content">
        <span className="bd-empty-icon">
          <Icon className="icon" />
        </span>
        <p className="bd-empty-title">{title}</p>
        {description ? <p className="bd-empty-desc">{description}</p> : null}
      </div>
    </div>
  );
}
