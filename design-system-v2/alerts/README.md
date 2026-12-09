# Grillz Geeks — Alerts

Biblioteca aprovada para integração no design system. Abra `index.html` para ver as 24 combinações salvas, sem depender do servidor local.

- Status: `info`, `warning`, `success`, `error`.
- Superfícies: `elevated` (fundo branco, grade e sombra) e `contextual` (fundo colorido, sem sombra).
- Cenários: título e descrição com ações; sem ações; descrição curta com link, sem título (`compact: true`).
- Ícones outline de 22px dentro de bolinha branca de 42px nas duas superfícies.
- Ações: link à esquerda, botão à direita, espaçamento de 16px. Fechamento opcional.
- Paleta: azul #0c2266 / #d6e8ff; amarelo #efb941 / #fff0ca; sucesso #267b72 / #dcefeb; erro #b42f25 / #f8e1df.

## Uso

Carregue `alerts.css` e `alerts.js`. Renderize dentro de `#gg2` com a tipografia da marca.

```js
ggAlert({
  variant: 'warning',
  surface: 'contextual',
  title: 'Special requests',
  message: 'Special requests in notes may require a quote after a GG review.',
  dismissible: false
});
```

Ações recebem `label`, `kind: 'link' | 'button'` e `href` ou `id`. Botões emitem a identificação por `data-alert-action`; a aplicação conecta o comportamento. O fechamento é delegado automaticamente. As ações da galeria são demonstrativas.

`iconTone: 'inverse'` está disponível como proposta alternativa; o padrão aprovado permanece com bolinha branca.

## Fonte compartilhada com o layout

`alerts.css` e `alerts.js` são a fonte única. O build do layout (`node scripts/build.mjs`) injeta ambos no slot `ALERT_ASSETS` de `src/frame.html`. O build do catálogo (`python3 design-system-v2/build.py`) incorpora os mesmos arquivos e adapta apenas o escopo CSS dos exemplos. Não mantenha cópias do renderer ou dos estilos em `frame.html` ou `business-identity.css`.

Após alterar esta biblioteca, execute os dois builds para atualizar o layout e o catálogo locais.
