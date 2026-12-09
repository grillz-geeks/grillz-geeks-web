# Implementações compartilhadas do site

As implementações desta pasta são a fonte canônica dos componentes existentes. Os arquivos compatíveis em `src/components/` são links simbólicos para estes arquivos, não cópias. Alterar qualquer um desses caminhos altera a mesma implementação.

- Cards de escolha/projeto: `../cards/*.template.js` e `../cards/*-card.css`.
- Loader da Home: `home-loader.css` e `home-loader.js`; o layout lê os mesmos arquivos pelos links em `src/components/`.
- Curso: `academy.js` e `academy.css`.
- Work cards: `selected-work.*` e `cases-carousel.*`.
- Demais renderers integrados à aplicação: `renderers/`.
- Campos: `../fields/`.
- Botões, links, footer, controles: módulos deste diretório e `../components.template.css`.
- Tags, alertas e acordeons: suas pastas próprias no DS.

Os templates são inseridos pelo build no escopo original do controlador, preservando dados, funções auxiliares e eventos. Fragmentos CSS mantêm sua posição original na cascata. Não remova os identificadores `@fragment` nem os marcadores `GG_SHARED_*` da integração.

Execute `python3 design-system-v2/build.py` para atualizar layout e documentação. As prévias dos cards usam o build real, sem renderers paralelos.

`components.json` registra as fontes por componente e distingue implementações do site, exemplos preparados e itens administrativos fora do escopo. Componentes preparados ainda sem aplicação pública não são divulgados como conectados.
