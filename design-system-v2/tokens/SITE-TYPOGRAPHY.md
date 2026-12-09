# Tipografia do layout

`site-typography.json` registra os valores reais das declarações do site. A referência é o layout, sem normalização automática pela escala genérica anterior do DS.

Edite `$value` e execute `python3 design-system-v2/build.py`. Não altere `$extensions.gg.layout.sourceValue` ou `property`: essas chaves mantêm a conexão com a fonte original. Valores idênticos da mesma propriedade compartilham token. As famílias referenciam os tokens display, sans, mono, CAD e handwritten. Expressões CSS, clamps e variáveis locais são preservados.

A conexão é aplicada pelo build a CSS, inline styles, CSS em strings/templates JavaScript, Shadow DOM e atributos tipográficos SVG. Valores estáticos de fontes de canvas são resolvidos no build. Expressões com variáveis locais recebem sua definição junto ao elemento para preservar a resolução e a herança.

Herança CSS, cálculos de ajuste ao espaço feitos em JavaScript e recursos tipográficos em imagens/materiais mantêm seus comportamentos originais. Seletores administrativos exclusivos, o invólucro original do iframe e artefatos de demonstração não são migrados.

`reports/site-typography-connection.json` registra fontes e seletores; `reports/site-typography-built.json` registra os arquivos efetivamente processados pelo build. A documentação exibe os valores e as aplicações em Fundamentos → Tipografia.

Validação: `node scripts/site-typography.test.mjs` e `node scripts/site-colors.test.mjs`.

## Ajuste óptico da Code Pro Black LC

Os tokens `gg.font.display.tracking.large` (+0,025 em), `gg.font.display.tracking.text` (+0,030 em) e `gg.font.display.word.spacing` (+0,020 em) controlam o espaçamento aprovado. O compilador aplica essa política aos títulos e às regras que declaram a família display, incluindo fallbacks e fontes em shorthand. O kerning nativo usa `normal`. A compressão negativa anterior permanece no inventário de origem, mas é substituída nesses consumidores de Black LC. Textos em outras famílias mantêm seus valores.
