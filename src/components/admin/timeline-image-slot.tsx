import { ImageSquare, PencilSimple, Trash } from "@phosphor-icons/react/dist/ssr";

/**
 * Espaço para foto de referência de um evento da timeline — classes
 * literais do artefato (.timeline-image / .img-actions). Por enquanto
 * é só um placeholder visual (sem upload de verdade) — os botões de
 * editar/apagar ainda não fazem nada.
 */
export function TimelineImageSlot() {
  return (
    <div className="timeline-image">
      <ImageSquare className="icon" style={{ fontSize: 22 }} />
      <div className="img-actions">
        <button type="button" aria-label="Edit image">
          <PencilSimple className="icon" style={{ fontSize: 13 }} />
        </button>
        <button type="button" aria-label="Delete image">
          <Trash className="icon" style={{ fontSize: 13 }} />
        </button>
      </div>
    </div>
  );
}
