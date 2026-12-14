# I ♥ GitHub

Atlas náutico interativo que organiza **403 repositórios do GitHub** em **12 países fictícios**, com navegação por placas de madeira, barquinho à vela com áudio marítimo sintético (Web Audio API), feras marinhas animadas e fichas detalhadas de cada projeto.

Publicado em: https://ilovegithub.dellanio.com

## Problema e solução

Listas longas de links e pastas de favoritos tornam difícil enxergar padrões entre ferramentas, encontrar um repositório por problema resolvido e revisitar referências técnicas. O **I ♥ GitHub** compila tudo em um único arquivo HTML autônomo em formato de carta náutica explorável:

- **12 regiões temáticas (países)** espalhadas pelo mapa-múndi, com paginação em grade 4×4 dentro de cada país.
- **Placas de madeira e barquinho navegável** a partir do Octocat cartógrafo central, com transições suaves, sons náuticos opcionais e parallax nas bordas costeiras.
- **Resumo orientado a problema e README** diretamente nos cartões e no painel lateral, além de ícone/avatar de cada repositório.
- **Busca instantânea (`Ctrl+K` / `⌘K`)**, favoritos locais (`localStorage`) e importação de novos links via interface.
- **Arquivo único autocontido (`i-love-github.html`)**: toda a arte, CSS, JS, ícones SVG e catálogo ficam embutidos no HTML final (imagens externas apenas para ícones/avatares opcionais).

## Estrutura do projeto

- `src/catalogo.json` — Catálogo das 12 categorias e 403 repositórios (`name`, `slug`, `tech`, `desc` de problema/objetivo, `readme` resumido, `icon`, `avatar`).
- `src/base.html` — Estrutura HTML da carta, painel de ficha técnica, importador de links e fallback `<noscript>`.
- `src/atlas.css` — Estilos da carta náutica, países, cartões 4×4, placas de madeira, feras marinhas e modo responsivo.
- `src/atlas.js` — Motor de câmera (pan/zoom), parallax, navegação do barquinho, sintetizador náutico (Web Audio API), busca, paginação e favoritos.
- `src/icones.svg` — Ícones vetoriais das categorias e emblemas.
- `src/feras/*.webp` — Ilustrações das feras marinhas que guardam as regiões.
- `src/montar.py` — Empacotador que gera o arquivo autônomo `i-love-github.html`.
- `src/verificar-mundo.cjs` — Verificação automatizada em Chromium headless (`--remote-debugging-pipe`) garantindo zero erros de console e carregamento dos 12 países.
- `octocat-cartografo.png` — Ilustração central da carta náutica.

## Como gerar o HTML

Requer Python 3.10+:

```bash
python src/montar.py
```

O comando gera `i-love-github.html` na raiz do projeto, pronto para abrir localmente no navegador ou servir como `index.html` em qualquer hospedagem estática.

## Verificação automatizada

Com Google Chrome ou Microsoft Edge e Node.js instalados:

```bash
python src/montar.py
node src/verificar-mundo.cjs
```

## Limitações honestas

- **Favoritos e links importados pelo usuário** ficam armazenados apenas no `localStorage` do navegador atual e não são sincronizados entre dispositivos.
- **Ícones de repositórios** são carregados das URLs registradas no catálogo; sem acesso à internet, os cards usam fallback local sem quebrar a navegação.
- A visualização completa em mapa-múndi é otimizada para desktop/tablet; em telas estreitas (`<= 740px`), o layout alterna automaticamente para lista navegável.
