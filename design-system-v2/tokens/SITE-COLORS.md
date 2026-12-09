# Cores compartilhadas do site

A fonte editável é `site-colors.json`. Layout e documentação usam os mesmos tokens após o build:

```sh
python3 design-system-v2/build.py
```

Edite `$value` da cor desejada. Os componentes sRGB usam valores entre 0 e 1. Preserve `sourceRGBA`: esse identificador mantém a ligação com as declarações originais do layout. Tokens com alpha referenciam sua cor-base; aliases semânticos referenciam os tokens primitivos.

O compilador resolve cores de CSS, estilos de componentes internos, SVG e cores de interface desenhadas por JavaScript. Os estilos-fonte são preservados; o build aplica a conexão na saída gerada. O espelho `foundations/layout-colors.css` e os relatórios são gerados, não fontes editáveis.

Imagens, materiais 3D, referências históricas, o wireframe separado, o invólucro original do iframe e seletores exclusivos do administrativo ficam fora da migração de cores do site.

Verificação: `node scripts/site-colors.test.mjs`.
