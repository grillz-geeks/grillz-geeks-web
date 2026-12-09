# Spacing e dimensões do site

O inventário `layout-spacing.json` é gerado por `scripts/layout-spacing.mjs` a partir dos estilos de origem do site e dos componentes compartilhados. As declarações incluem regras responsivas e sobrescritas; não equivalem à cascata final em cada tela. A escala recorrente conta apenas valores positivos em px encontrados em margin, padding e gap, sem arredondamento.

`layout-spacing-measured.json` contém uma captura de medidas renderizadas em Home, com o viewport identificado. Alturas e larguras dependentes de conteúdo não são prescrições universais. Refazer a medição quando esse cenário mudar.

Atualização: `python3 design-system-v2/build.py --docs-only`. O layout e sua saída dist não são alterados. Tokens existentes são identificados pelas referências CSS reais; valores diretos não são apresentados como centralizados no DS.

Escopo: interface pública, CSS e strings CSS dos componentes. Materiais 3D, imagens, wireframe histórico, documentos de demonstração e seletores exclusivos do administrativo ficam fora da auditoria. Cálculos de dimensões executados em JavaScript não são reduzidos a constantes.

## Filtro de uso no site

A lista de arquivos vem das chamadas `read(...)` de `scripts/build.mjs`. Para `components.css`, o inventário usa somente os mesmos recortes de Button/CAD/Accordion/Header link e seleção realmente importados pelo site, em vez da biblioteca inteira. Controles de depuração, seletor histórico de backgrounds e administração são excluídos. Uma medida recorrente permanece documentada se ainda tiver ao menos uma ocorrência no escopo público. O inventário de declarações não implica que todas sejam ativas simultaneamente na cascata.
