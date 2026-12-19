import Image from "next/image";

const SRC = {
  gauge: "/sprites/icons3d/gauge.png",
  team: "/sprites/icons3d/team.png",
  history: "/sprites/icons3d/history.png",
  documentLines: "/sprites/icons3d/document-lines.png",
  building: "/sprites/icons3d/building.png",
  check: "/sprites/icons3d/check.png",
  documentFlip: "/sprites/icons3d/document-flip.png",
  warning: "/sprites/icons3d/warning.png",
  cube: "/sprites/icons3d/cube.png",
  calendar: "/sprites/icons3d/calendar.png",
  bell: "/sprites/icons3d/bell.png",
  bellNotif: "/sprites/icons3d/bell-notif.png",
  bug: "/sprites/icons3d/bug.png",
} as const;

export type Icon3DName = keyof typeof SRC;

/**
 * Ícones 3D (renders fornecidos pela Thais) usados no lugar dos ícones
 * 2D do Phosphor em alguns pontos da plataforma. Cada PNG já foi
 * recortado/centralizado no próprio arquivo (ver public/sprites/icons3d/),
 * então aqui só precisa de object-fit: contain dentro de um quadrado.
 *
 * `size` (px) fixa o tamanho do ícone em vez de preencher 100% do pai —
 * usado quando o ícone precisa ficar menor que a caixa/círculo que o
 * contém (ex: ícone de 24px dentro de um círculo de 32px).
 */
export function Icon3D({ name, className, size }: { name: Icon3DName; className?: string; size?: number }) {
  return (
    <Image
      src={SRC[name]}
      alt=""
      width={64}
      height={64}
      className={className}
      style={size ? { width: size, height: size, objectFit: "contain" } : { width: "100%", height: "100%", objectFit: "contain" }}
    />
  );
}
