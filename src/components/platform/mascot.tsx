/**
 * Mascote da sidebar (.mascot, classe literal do artefato aprovado).
 * O artefato tem uma regra CSS pra uma legenda manuscrita (.mascot .cap,
 * fonte Caveat) mas ela não é usada no HTML final de nenhum dos dois
 * artefatos aprovados — por isso não renderizamos nenhuma legenda aqui.
 */
export function Mascot() {
  return (
    <div className="mascot" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element -- imagem decorativa pequena, sem necessidade de otimização do next/image */}
      <img alt="" src="/brand/mascot.png" />
    </div>
  );
}
