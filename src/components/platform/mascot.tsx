import Image from "next/image";

/**
 * Mascote da sidebar, com legenda escrita à mão (fonte Caveat) — parte do
 * visual novo da plataforma aprovado pela Thais (ver CLAUDE.md).
 */
export function Mascot({ caption = "let's make smiles!" }: { caption?: string }) {
  return (
    <div className="flex items-end gap-2">
      <Image src="/brand/mascot.png" alt="" width={48} height={50} className="shrink-0" />
      <p className="font-caveat text-lg leading-none text-(--navy) -rotate-6">{caption}</p>
    </div>
  );
}
