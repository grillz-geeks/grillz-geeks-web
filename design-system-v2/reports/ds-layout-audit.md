# O que está no DS, no layout e conectado

Atualização: 05/12/2026. Site público, pedido e configurador.

## Como ler

**Conectado** significa que o layout e a demonstração do DS usam a mesma implementação. Não significa que todas as ações estejam funcionando: problemas de funcionamento aparecem em uma seção separada.
**Falta documentar** não significa necessariamente falta conectar. Um formulário pode usar código compartilhado do DS e ainda não ter uma página que explique sua composição completa.
**Código ainda no layout** não significa código duplicado. A cena 3D é demonstrada pelo DS usando o arquivo original de src/components.
**Só no DS** abaixo significa que não foi comprovado uso daquela implementação no layout; não é prova de ausência de um elemento visual parecido.

## Visão geral

| Categoria | Itens | Significado |
|---|---|---|
| Conectados | 55 | Documentados; site e demo usam o mesmo código. |
| Conectados — fonte ainda no layout | 2 | Documentados e reutilizados pelo DS; arquivo oficial ainda em src/. |
| Só no DS | 4 | Exemplos do catálogo sem aplicação comprovada no site. |
| Conectados no código — falta documentar | 11 | Código compartilhado; composição ainda sem documentação completa. |
| Só no layout — composição sem documentação completa | 5 | Composição permanece no controlador do layout; peças básicas podem estar conectadas. |
| Legados — decidir se permanecem | 2 | Renderers antigos; confirmar uso antes de conectar ou documentar. |
| Admin — fora do escopo | 6 | Não são pendências do site público. |

Os 67 registros do catálogo e as 18 composições/subestados adicionais têm tamanhos e escopos diferentes. Não somar as categorias como uma contagem de “novos componentes necessários”. Dois registros (Cena 3D e Viewer) reutilizam a mesma cena.

## O que ainda precisa de conexão?

- **Radio card, Checkbox card, Breadcrumb e Toast do catálogo:** aplicação no site não comprovada. Conectar somente se forem necessários; não precisa adicionar esses elementos ao site apenas para usar o DS.
- **Composições ainda no layout:** estão listadas abaixo com o que falta. Primeiro decidir quais permanecem, depois compartilhar o renderer e documentar o conjunto quando fizer sentido.
- **Lightbox específico de B2B:** o código é compartilhado, mas sua ligação com o Lightbox padrão ainda precisa ser conferida.
- **Cena 3D / Viewer:** já conectados à demo. Mover o arquivo para o DS é uma padronização de fonte oficial, não uma conexão ausente.
- **Contact e demais composições com código compartilhado:** a pendência principal é documentação completa, não refazer a conexão das peças.

## Conectados

| Item | Onde existe | Documentado no DS? | DS e layout usam o mesmo código? | O que falta fazer |
|---|---|---|---|---|
| Button | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| CTA bar fixa | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Text field | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Textarea | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Select | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Option pill | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Radio button | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Checkbox | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Switch | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Segmented control | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Dropzone | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| File chip | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Footer | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Header | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Language menu | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Tabs | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Stepper | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Big Numbers | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Card de escolha | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Card de projeto | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Card de curso | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Tag | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Table | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Work card | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Accordion / FAQ | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Feedback result | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Tooltip e walkthrough | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Alert | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Drawer lateral | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Lightbox | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Skeleton | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Grid | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Container | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Section | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Identificação empresarial | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Galeria de About | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Formulário guiado · Describe it | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Metais e quilates | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Acabamentos e pedras | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Campos especiais dos estilos | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Transições entre telas | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Blocos editoriais | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Composição de case | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Cursores personalizados | DS e layout | Sim | Sim para CAD/Drag/View; sticker Academy é simulação sinalizada | Não tratar a simulação do sticker como aplicação ativa na Academy. |
| Made by students | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Carrossel de depoimentos | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Seletor de dentes e arcadas | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Painel de estilos | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Loading | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Controle de som | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Card de destaque | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Hero | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Menu de ações do projeto | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Action bar | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |
| Paginação | DS e layout | Sim | Sim — mesma implementação | Nenhuma conexão pendente; manter build e prévias atualizados. |

## Conectados — fonte ainda no layout

| Item | Onde existe | Documentado no DS? | DS e layout usam o mesmo código? | O que falta fazer |
|---|---|---|---|---|
| Cena 3D da arcada | DS e layout | Sim | Sim — mesma implementação | Opcional: mover a fonte oficial da cena para o DS. A demo já usa o código real; não existe uma segunda cena. |
| Viewer 3D e ferramentas | DS e layout | Sim | Sim — mesma implementação | Opcional: mover a fonte oficial da cena para o DS. A demo já usa o código real; não existe uma segunda cena. |

## Só no DS

| Item | Onde existe | Documentado no DS? | DS e layout usam o mesmo código? | O que falta fazer |
|---|---|---|---|---|
| Radio card | Só no DS — uso no layout não comprovado | Sim | Não comprovada | Conectar somente se houver necessidade no layout; não é obrigatório usar todo o catálogo. |
| Checkbox card | Só no DS — uso no layout não comprovado | Sim | Não comprovada | Conectar somente se houver necessidade no layout; não é obrigatório usar todo o catálogo. |
| Breadcrumb / eyebrow | Só no DS — uso no layout não comprovado | Sim | Não comprovada | Conectar somente se houver necessidade no layout; não é obrigatório usar todo o catálogo. |
| Toast | Só no DS — uso no layout não comprovado | Sim | Não comprovada | Conectar somente se houver necessidade no layout; não é obrigatório usar todo o catálogo. |

## Conectados no código — falta documentar

| Item | Onde existe | Documentado no DS? | DS e layout usam o mesmo código? | O que falta fazer |
|---|---|---|---|---|
| Contact e candidatura comercial | Layout e código compartilhado no DS | Parcial — peças documentadas, composição incompleta | Sim no código; falta documentação completa | Documentar composição, motivos, volume, consentimento, validação e envio; preservar campos/Dropzone já documentados. |
| Confirmação de envio de Contact | Layout e código compartilhado no DS | Não como composição | Sim no código; falta documentação completa | Documentar confirmação, protocolo e próximos passos junto ao formulário. |
| Composições comerciais B2B | Layout e código compartilhado no DS | Parcial — peças documentadas, composição incompleta | Sim no código; falta documentação completa | Separar hero comercial, entregáveis e processo; mapear os componentes existentes, sem duplicar o FAQ. |
| Calculadora e apresentação de volume da página B2B | Layout e código compartilhado no DS | Parcial — peças documentadas, composição incompleta | Sim no código; falta documentação completa | Documentar interações da calculadora e distinguir faixas comerciais do resumo de preços do pedido. |
| Visualização de mídia específica de B2B | Layout e código compartilhado no DS | Não como composição | Código compartilhado; integração com Lightbox padrão ainda não comprovada | Conferir ligação com GGOverlay: o template mantém svc-lb próprio; padronizar antes de registrar outra variação. |
| CTA editorial de encerramento das páginas | Layout e código compartilhado no DS | Parcial — peças documentadas, composição incompleta | Sim no código; falta documentação completa | Registrar composição e variantes de encerramento, além dos botões/Section já documentados. |
| Abertura e apresentação comercial da página do curso | Layout e código compartilhado no DS | Parcial — peças documentadas, composição incompleta | Sim no código; falta documentação completa | Cards, módulos, blocos editoriais e barra de matrícula têm docs; conferir hero e apresentação do curso como composição distinta. |
| Detalhe dos projetos encontrados em um arquivo | Layout e código compartilhado no DS | Parcial — peças documentadas, composição incompleta | Sim no código; falta documentação completa | A linha de arquivo está documentada; complementar a lista/painel de projetos e a ligação para o projeto. |
| Revisão e confirmação do lote antes de encaminhar | Layout e código compartilhado no DS | Parcial — peças documentadas, composição incompleta | Sim no código; falta documentação completa | Tabela e CTA não cobrem o fluxo inteiro; confirmar permanência deste estado após a retirada de carrinho/revisão de orçamento. |
| Conclusão do encaminhamento do lote | Layout e código compartilhado no DS | Não como composição | Sim no código; falta documentação completa | Resolver textos/ação de carrinho remanescentes antes de documentar a conclusão. |
| Seleção do alvo das escolhas (todos ou parte dos dentes) | Layout e código compartilhado no DS | Parcial — peças documentadas, composição incompleta | Sim no código; falta documentação completa | Complementar documentação de escopo e estados mistos nos painéis do configurador. |

## Só no layout — composição sem documentação completa

| Item | Onde existe | Documentado no DS? | DS e layout usam o mesmo código? | O que falta fazer |
|---|---|---|---|---|
| Abertura e composição da listagem Works | Layout | Parcial — peças documentadas, composição incompleta | Peças conectadas; composição ainda no layout | Work cards e carrossel estão cobertos; decidir se título, contexto e CTA precisam de composição própria. |
| Revisão de campos extraídos da importação | Layout | Não como composição | Peças conectadas; composição ainda no layout | Documentar campos extraídos, avisos/confiança e ações de revisão. Extrair renderer se a composição for mantida. |
| Referência/nome do pedido no início do configurador | Layout | Parcial — peças documentadas, composição incompleta | Peças conectadas; composição ainda no layout | Campo básico documentado; falta a composição da etapa anterior à seleção de dentes. |
| Composição completa da etapa 6/6 do configurador | Layout | Parcial — peças documentadas, composição incompleta | Peças conectadas; composição ainda no layout | Tabela, barra e cabeçalho são cobertos; documentar composição completa somente após confirmar o destino da ação de checkout. |
| Solicitação de orçamento personalizado | Layout | Não como composição | Peças conectadas; composição ainda no layout | Confirmar permanência e limites frente à área logada; depois documentar ou remover. Não confundir com quoteReview já retirado. |

## Legados — decidir se permanecem

| Item | Onde existe | Documentado no DS? | DS e layout usam o mesmo código? | O que falta fazer |
|---|---|---|---|---|
| Rotas públicas antigas: CAD, Como funciona, FAQ, Depoimentos e Enroll | Layout | Não — legado a decidir | Não tratar como fluxo atual sem validar uso | Renderers ainda existem; validar quais rotas são alcançáveis pelo fluxo vigente antes de documentar. Algumas são placeholders, não os componentes atuais. |
| Estado antigo de fluxo de orçamento encerrado | Layout | Não — legado a decidir | Não tratar como fluxo atual sem validar uso | Confirmar uso e destino; não documentar automaticamente como fluxo vigente. |

## Admin — fora do escopo

| Item | Onde existe | Documentado no DS? | DS e layout usam o mesmo código? | O que falta fazer |
|---|---|---|---|---|
| Sidebar admin | Catálogo / área administrativa | Sim | Fora desta auditoria do site | Auditar separadamente com o dashboard. |
| Avatar | Catálogo / área administrativa | Sim | Fora desta auditoria do site | Auditar separadamente com o dashboard. |
| Progress / tracker | Catálogo / área administrativa | Sim | Fora desta auditoria do site | Auditar separadamente com o dashboard. |
| SLA bar | Catálogo / área administrativa | Sim | Fora desta auditoria do site | Auditar separadamente com o dashboard. |
| Sparkline | Catálogo / área administrativa | Sim | Fora desta auditoria do site | Auditar separadamente com o dashboard. |
| Timeline | Catálogo / área administrativa | Sim | Fora desta auditoria do site | Auditar separadamente com o dashboard. |

## Cadastro a corrigir

O cadastro interno do DS não altera o funcionamento do componente. Os achados abaixo são informações desatualizadas ou cobertura incompleta do registro.

| Item | O que corrigir |
|---|---|
| manifest-drift | cursor, student-work, testimonials e viewer estão marcados prepared no manifesto apesar de possuírem demos da implementação original. |
| loader-registry | home-loader.css/js são links corretos para o DS, mas não estão em shared/sources.json; o teste atual não cobre esses dois links. |

## Funcionamento a revisar

Estes são problemas observados ou possíveis inconsistências do fluxo. Continuam pendentes mesmo quando o componente está documentado e conectado.

| Item | Prioridade | O que foi encontrado |
|---|---|---|
| cart-residue | alta | industryBatchCompletion ainda diz projetos adicionados ao carrinho e oferece Ir para o carrinho; navigate(cart) chama a integração Stripe ainda indisponível. |
| snapshot | alta | Captura PNG validada em arquivo; download pelo navegador embutido não foi confirmado e falhou nos testes anteriores. Não considerar resolvido pela existência da documentação. |
| enamel-catalog | media | Campo Enamel possui renderer e demo, mas o catálogo atual não oferece essa opção como estilo; a cena em catalogMode normaliza estilos desconhecidos para Polished/Solid. Revisar cobertura funcional e texto da documentação. |

## Organização dos arquivos

Cena documentada e reutilizada pelo DS, mas fonte canônica continua em src/components/artisan-scene.js; não há segunda cena no DS.

## Evidências das composições pendentes

| Item | Fontes |
|---|---|
| Contact e candidatura comercial | design-system-v2/shared/renderers/forms/contact.template.js:1 |
| Confirmação de envio de Contact | design-system-v2/shared/renderers/forms/contact.template.js:59 |
| Composições comerciais B2B | design-system-v2/shared/renderers/services/services.template.js:1 |
| Calculadora e apresentação de volume da página B2B | design-system-v2/shared/renderers/services/services.template.js:57 |
| Visualização de mídia específica de B2B | design-system-v2/shared/renderers/services/services.template.js:34 |
| Abertura e composição da listagem Works | src/frame.html:3013 |
| CTA editorial de encerramento das páginas | design-system-v2/shared/closing-cta.js:2 |
| Abertura e apresentação comercial da página do curso | design-system-v2/shared/academy.js:490 |
| Revisão de campos extraídos da importação | src/frame.html:2138; src/frame.html:2137 |
| Detalhe dos projetos encontrados em um arquivo | design-system-v2/shared/renderers/dropzone/uploadProjectsMarkup.template.js:1 |
| Revisão e confirmação do lote antes de encaminhar | design-system-v2/shared/renderers/data/industryBatchReview.template.js:1 |
| Conclusão do encaminhamento do lote | design-system-v2/shared/renderers/feedback/industryBatchCompletion.template.js:1 |
| Referência/nome do pedido no início do configurador | src/frame.html:2583 |
| Seleção do alvo das escolhas (todos ou parte dos dentes) | design-system-v2/shared/renderers/selection/targetChips.template.js:1; design-system-v2/shared/renderers/forms/scope.template.js:1 |
| Composição completa da etapa 6/6 do configurador | src/frame.html:2425 |
| Solicitação de orçamento personalizado | src/frame.html:2636 |
| Rotas públicas antigas: CAD, Como funciona, FAQ, Depoimentos e Enroll | src/frame.html:3015; src/frame.html:3016; src/frame.html:3017; src/frame.html:3018; src/frame.html:3019 |
| Estado antigo de fluxo de orçamento encerrado | src/frame.html:3012 |

## Arquivos do layout: de onde o código vem

| Arquivo lido pelo layout | Fonte oficial | Aponta para o mesmo arquivo? | Incluído no registro/teste de fontes? |
|---|---|---|---|
| src/components/academy.css | design-system-v2/shared/academy.css | Sim — link simbólico | Sim |
| src/components/academy.js | design-system-v2/shared/academy.js | Sim — link simbólico | Sim |
| src/components/artisan-scene.js | src/components/artisan-scene.js | Arquivo local | Não |
| src/components/big-numbers.css | design-system-v2/shared/big-numbers.css | Sim — link simbólico | Sim |
| src/components/big-numbers.js | design-system-v2/shared/big-numbers.js | Sim — link simbólico | Sim |
| src/components/business-identity.css | design-system-v2/shared/business-identity.css | Sim — link simbólico | Sim |
| src/components/business-identity.js | design-system-v2/shared/business-identity.js | Sim — link simbólico | Sim |
| src/components/cases-carousel.css | design-system-v2/shared/cases-carousel.css | Sim — link simbólico | Sim |
| src/components/cases-carousel.js | design-system-v2/shared/cases-carousel.js | Sim — link simbólico | Sim |
| src/components/closing-cta.js | design-system-v2/shared/closing-cta.js | Sim — link simbólico | Sim |
| src/components/demo-orders-build.mjs | src/components/demo-orders-build.mjs | Arquivo local | Não |
| src/components/dental-preview-masks.js | src/components/dental-preview-masks.js | Arquivo local | Não |
| src/components/design-system-bridge.css | design-system-v2/shared/design-system-bridge.css | Sim — link simbólico | Sim |
| src/components/footer.css | design-system-v2/shared/footer.css | Sim — link simbólico | Sim |
| src/components/footer.js | design-system-v2/shared/footer.js | Sim — link simbólico | Sim |
| src/components/gg-button.js | design-system-v2/shared/gg-button.js | Sim — link simbólico | Sim |
| src/components/hero-grillz-motion.js | design-system-v2/shared/hero-grillz-motion.js | Sim — link simbólico | Sim |
| src/components/hero-grillz.css | design-system-v2/shared/hero-grillz.css | Sim — link simbólico | Sim |
| src/components/home-hero.css | design-system-v2/shared/home-hero.css | Sim — link simbólico | Sim |
| src/components/home-loader.css | design-system-v2/shared/home-loader.css | Sim — link simbólico | Não |
| src/components/home-loader.js | design-system-v2/shared/home-loader.js | Sim — link simbólico | Não |
| src/components/icon-button.js | design-system-v2/shared/icon-button.js | Sim — link simbólico | Sim |
| src/components/link.css | design-system-v2/shared/link.css | Sim — link simbólico | Sim |
| src/components/link.js | design-system-v2/shared/link.js | Sim — link simbólico | Sim |
| src/components/media-cursor.css | design-system-v2/shared/media-cursor.css | Sim — link simbólico | Sim |
| src/components/navigation.css | design-system-v2/shared/navigation.css | Sim — link simbólico | Sim |
| src/components/page-blueprint.css | design-system-v2/shared/page-blueprint.css | Sim — link simbólico | Sim |
| src/components/page-blueprint.js | design-system-v2/shared/page-blueprint.js | Sim — link simbólico | Sim |
| src/components/selected-work.css | design-system-v2/shared/selected-work.css | Sim — link simbólico | Sim |
| src/components/selected-work.js | design-system-v2/shared/selected-work.js | Sim — link simbólico | Sim |
| src/components/selection-controls.css | design-system-v2/shared/selection-controls.css | Sim — link simbólico | Sim |
| src/components/selection-controls.js | design-system-v2/shared/selection-controls.js | Sim — link simbólico | Sim |
| src/components/sound.css | design-system-v2/shared/sound.css | Sim — link simbólico | Sim |
| src/components/sound.js | design-system-v2/shared/sound.js | Sim — link simbólico | Sim |

demo-orders-build.mjs e dental-preview-masks.js são infraestrutura/dados auxiliares, não componentes visuais independentes.

## Templates compartilhados

| Arquivo | Incluído pelo controlador? |
|---|---|
| design-system-v2/shared/renderers/buybar/orderSummaryBar.template.js | Sim |
| design-system-v2/shared/renderers/data/batchItemPriceMarkup.template.js | Sim |
| design-system-v2/shared/renderers/data/industryBatchReview.template.js | Sim |
| design-system-v2/shared/renderers/data/industryPricingDetails.template.js | Sim |
| design-system-v2/shared/renderers/data/industrySummaryDetails.template.js | Sim |
| design-system-v2/shared/renderers/data/summaryTable.template.js | Sim |
| design-system-v2/shared/renderers/dropzone/batchUpload.template.js | Sim |
| design-system-v2/shared/renderers/dropzone/industryFilePicker.template.js | Sim |
| design-system-v2/shared/renderers/dropzone/industryUploadEmpty.template.js | Sim |
| design-system-v2/shared/renderers/dropzone/industryUploadUI.template.js | Sim |
| design-system-v2/shared/renderers/dropzone/styleLogoUpload.template.js | Sim |
| design-system-v2/shared/renderers/dropzone/uploadFileRow.template.js | Sim |
| design-system-v2/shared/renderers/dropzone/uploadFileStatus.template.js | Sim |
| design-system-v2/shared/renderers/dropzone/uploadPanelMarkup.template.js | Sim |
| design-system-v2/shared/renderers/dropzone/uploadProjectsMarkup.template.js | Sim |
| design-system-v2/shared/renderers/feedback/industryBatchCompletion.template.js | Sim |
| design-system-v2/shared/renderers/feedback/industryPrototypeBadge.template.js | Sim |
| design-system-v2/shared/renderers/feedback/notify.template.js | Sim |
| design-system-v2/shared/renderers/forms/batchField.template.js | Sim |
| design-system-v2/shared/renderers/forms/contact.template.js | Sim |
| design-system-v2/shared/renderers/forms/ideaField.template.js | Sim |
| design-system-v2/shared/renderers/forms/scope.template.js | Sim |
| design-system-v2/shared/renderers/project/batchBulkActions.template.js | Sim |
| design-system-v2/shared/renderers/project/batchCardCounts.template.js | Sim |
| design-system-v2/shared/renderers/project/batchEmpty.template.js | Sim |
| design-system-v2/shared/renderers/project/batchGeneralEmpty.template.js | Sim |
| design-system-v2/shared/renderers/project/batchMoreMenu.template.js | Sim |
| design-system-v2/shared/renderers/project/batchPagination.template.js | Sim |
| design-system-v2/shared/renderers/project/batchProjectList.template.js | Sim |
| design-system-v2/shared/renderers/project/projectDrawerTabs.template.js | Sim |
| design-system-v2/shared/renderers/project/renderProjectDrawer.template.js | Sim |
| design-system-v2/shared/renderers/selection/artisanOptionRow.template.js | Sim |
| design-system-v2/shared/renderers/selection/choices.template.js | Sim |
| design-system-v2/shared/renderers/selection/segmentedControl.template.js | Sim |
| design-system-v2/shared/renderers/selection/targetChips.template.js | Sim |
| design-system-v2/shared/renderers/services/services.template.js | Sim |
| design-system-v2/shared/renderers/steps/artisanConfigStepIcon.template.js | Sim |
| design-system-v2/shared/renderers/steps/artisanConfigStepper.template.js | Sim |

## Rotas inventariadas

| ID | Caminho | Escopo | Observação |
|---|---|---|---|
| identity | /custom-grillz/identify | site |  |
| wholesaleApply | /wholesale/apply | site |  |
| home | /home | site |  |
| b2b | /services/b2b | site |  |
| cad | /services/b2b/cad | legado_ou_alias |  |
| b2bcases | /services/b2b/cases | legado_ou_alias |  |
| how | /services/b2b/how-it-works | legado_ou_alias |  |
| b2bcontact | /services/b2b/contact | legado_ou_alias |  |
| b2c | /services/b2c | legado_ou_alias | b2c redireciona para artisan |
| faq | /services/faq | legado_ou_alias |  |
| works | /works | site |  |
| case | /works/:slug | site |  |
| custom | /custom-grillz | site |  |
| artisan | /services/b2c/custom-grillz | site |  |
| industry | /services/b2b/custom-grillz | site |  |
| academy | /academy | site |  |
| courses | /academy/courses | site |  |
| course | /academy/courses/ultimate-cad-grillz-course | site |  |
| ipad | /academy/courses/ipad-course | site |  |
| testimonials | /academy/testimonials | legado_ou_alias |  |
| enroll | /academy/enroll | legado_ou_alias |  |
| about | /about | site |  |
| contact | /contact | site |  |
| projects | /app/projects | area_logada_fora_escopo |  |
| project | /app/projects/:id | area_logada_fora_escopo |  |
| newproject | /app/projects/new | area_logada_fora_escopo | newproject é alias de entrada do pedido |
| account | /app/account | area_logada_fora_escopo |  |
| notifications | /app/notifications | area_logada_fora_escopo |  |
| support | /app/support | area_logada_fora_escopo |  |
| admin | /admin | admin_fora_escopo |  |
| adminquotes | /admin/quotes | admin_fora_escopo |  |
| production | /admin/production | admin_fora_escopo |  |
| clients | /admin/clients | admin_fora_escopo |  |
| client | /admin/clients/:id | admin_fora_escopo |  |
| adminprojects | /admin/projects | admin_fora_escopo |  |
| adminproject | /admin/projects/:id | admin_fora_escopo |  |
| finance | /admin/finance | admin_fora_escopo |  |
| quote | Configurador / Request custom quote | site |  |
| closed | Configurador / Fluxo encerrado | legado_ou_alias |  |

## Telas removidas e escopo

Login, cadastro, recuperação, carrinho, checkout simulado e quoteReview foram retirados do site. Não devem voltar automaticamente à documentação. Entradas para dashboard e Stripe ainda precisam das integrações correspondentes.
Área logada e admin têm renderers históricos e precisam de auditoria própria; não foram classificados como pendências do site público.

## O que foi verificado e o que não foi

- Teste scripts/shared-components.test.mjs passou: templates, fragmentos e links registrados mantêm a integração.
- Foram verificadas 43 inclusões de templates; todos os renderers de shared/renderers estão referenciados.
- Todas as fontes declaradas no catálogo existem. Existência de arquivo não comprova cada comportamento.
- Rotas foram verificadas no código, sem comprovar que todos os caminhos antigos estejam acessíveis no menu atual.
- Esta atualização reorganiza a auditoria; não corrige os problemas funcionais listados.
- Não foi executada uma validação visual/funcional integral de todos os estados, breakpoints e serviços externos.

## Ordem sugerida

1. Resolver resíduos de carrinho, destino do orçamento e Snapshot; decidir quais fluxos antigos permanecem.
2. Corrigir o cadastro de conexão e incluir o loader no teste de fontes.
3. Documentar Contact/candidatura e sua confirmação.
4. Completar revisão de extração e conclusão do lote.
5. Completar B2B e escopos do configurador; compartilhar composições locais que forem mantidas.
