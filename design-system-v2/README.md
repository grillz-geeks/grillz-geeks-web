# GG Design System · 1.0

Biblioteca independente para orientar a UI final. **Não altera nem migra o protótipo.** Abra `index.html` diretamente no navegador. Não precisa de servidor, internet, bundler ou fontes externas.

## Entregáveis

- `audit.md`: inventário completo, fontes, frequências, decisões antigo → novo e contextos.
- `tokens/tokens.json`: fonte canônica DTCG 2025.10, aliases e composites.
- `tokens/tokens.css`: custom properties geradas da fonte canônica.
- `components.css`: componentes BEM com prefixo `gg-`, estados reais e forçados.
- `components.manifest.json`: propriedades, slots, bindings de tokens por parte CSS, teclado e evidências de origem.
- `index.html`: documentação com CSS, dados e JavaScript incorporados; cada componente tem matriz completa, anatomia, uso, acessibilidade, motion, snippet e demonstração.
- `reports/`: inventários completos, contraste, validação e integridade de escopo.

`components.template.css`, `documentation.css`, `documentation.js` e `index.template.html` são fontes da documentação; o HTML final não depende delas em runtime.

## Arquitetura dos tokens

1. `gg.*`: primitivos, sem papel de produto. Espaços são múltiplos de 4px. Tipografia e geometria óptica não precisam seguir a escala de spacing.
2. `color.*`, `type.*`, `motion.*`, `density.*`: semânticos. O contrato do modo público é o padrão; `admin.*` contém somente os overrides semânticos necessários.
3. `button.*`, `field.*`, `overlay.*`, `buybar.*`, `skeleton.*`: exceções de componente que justificam uma API própria.

Sombras são composites DTCG. Tipografias são composites com dimensão-base para Figma. As escalas fluidas ficam em `$extensions.gg.css.fluid`, já que `clamp()` não é um valor DTCG de dimension. O CSS emitido inclui clamp. Números de grid que geram `fr` usam metadata CSS; os valores DTCG continuam tipados como number.

DTCG não padroniza um tipo "mode". O grupo `admin` no JSON é um set de overrides. O gerador o transforma em `[data-gg-mode="admin"]`, sobrescrevendo somente as propriedades semânticas correspondentes. Referências de componentes continuam apontando para as semânticas e atualizam junto.

`color.accent.$root` é a referência DTCG da cor-base do grupo accent; o CSS conserva `--gg-color-accent`. O sibling `color.accent.subtle` permanece separado. Isso evita um nó inválido que seria ao mesmo tempo token e grupo.

## Tokens Studio / Figma

Use o formato DTCG no Tokens Studio. Os arquivos `tokens/studio/` estão separados por set:

1. Importe `primitives.json` como **primitives**.
2. Importe `semantic.json` como **semantic**.
3. Importe `components.json` como **components**.
4. Importe `admin.json` como **admin**.
5. Tema Site: primitives + semantic + components. Tema Admin: mesmos sets + admin por último (override).

O JSON canônico também pode ser inspecionado/importado como biblioteca única; o grupo `admin` sozinho não cria automaticamente um tema no plugin. Nenhum acesso ou importação foi feito em um arquivo Figma. Compatibilidade foi verificada estruturalmente; a aplicação a text styles/variables depende das capacidades e versão do plugin.

Fontes: [DTCG 2025.10](https://www.designtokens.org/tr/2025.10/format/) e [Tokens Studio — token format](https://github.com/tokens-studio/tokens-studio-for-figma-plugin-docs/blob/main/manage-settings/token-format.md).

## CSS e componentização

Classes: `.gg-button`, `.gg-button__circle`, `.gg-button--primary`, `.gg-button--sm`. Estados forçados: `.is-hover`, `.is-focus`, `.is-pressed`, `.is-selected`, `.is-disabled`, `.is-loading`, `.is-error`, `.is-success`.

Valores visuais de CSS (cor, tamanho, raio, sombra, duração, easing, pesos, tracking, elevação) são referências de tokens. Palavras estruturais de CSS (`grid`, `flex`, `solid`, `auto`, `inherit`, etc.), unidades aritméticas de conversão (`*1%`, `*1deg`) e coordenadas de paths SVG não são tokens de aparência. Media queries exigem valores literais no CSS; são compilados dos tokens de breakpoint, não mantidos como valores independentes. Indicadores e progressos recebem dimensões calculadas da geometria real ou do valor do usuário em runtime.

Controles nativos mantêm comportamento de teclado e aparência nativa onde apropriado (select, checkbox, radio); o accent e a caixa ao redor usam tokens. Não há tentativa de recriar um listbox sem sua complexidade de acessibilidade.

Importação futura em um app: carregar `tokens.css`, depois `components.css`, escopar o modo com `data-gg-mode`. Não carregar `documentation.css` no produto. O JS da documentação implementa demonstrações e não é uma dependência obrigatória de todos os componentes.

## Acessibilidade e motion

- Texto pequeno ≥4,5:1; limites de controles/foco ≥3:1 nos backgrounds suportados. `reports/contrast.json` inclui as razões exatas dos pares, estados inversos e tintas compostas.
- Bordas decorativas não são usadas como único limite de campo ou botão.
- Estados disabled mantêm texto legível, sem reduzir opacidade do componente inteiro.
- Foco visível, labels nativos, identificação de erro, roving tabindex em tabs/segmentos e radio nativo em radio cards.
- Drawer/lightbox usam `<dialog>.showModal()`: top layer, fechamento com Escape, contenção de foco nativa e retorno ao gatilho.
- Toast não expira na demonstração; erros de campo permanecem junto ao campo.
- Reduced motion elimina transições e animações. Estado selecionado, indicador e conteúdo continuam visíveis.
- Não houve teste humano com leitor de tela. Verificação automática e contraste são evidência parcial, não certificação de conformidade WCAG.

## Contexto e copy

Site: inglês, editorial, espaçoso. Admin: português, compacto, operacional. O seletor muda superfícies, densidade e copy dos exemplos; documentação permanece em português. Um token não deve depender do idioma. A Grillz Geeks atende empresas; a biblioteca não introduz fluxo de consumidor final.

## Regerar e validar

```sh
python3 design-system/build.py
node design-system/validate.cjs
```

O build lê as fontes do protótipo e escreve **somente em design-system/**. Não executa `scripts/build.mjs`, não escreve em `src/` ou `dist/` e não publica nada. A validação usa Playwright + Chrome instalado; pode usar a dependência já fornecida pelo ambiente Codex, sem instalação.

Qualquer mudança de primitivo deve regenerar CSS, HTML e relatório de contraste. Mudança de nome público de token/variante exige versão principal e plano de migração; nova variante compatível é versão secundária; correção sem mudança de API é patch. Tokens antigos não devem ser removidos antes de mapear seus consumidores na migração futura.
