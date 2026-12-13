# I ♥ GitHub (i-love-gh)

Atlas náutico dos repositórios do GitHub que o Dellanio coleciona no second brain:
448 repos em 12 categorias, cada categoria um país fictício numa carta de navegação,
com placas de madeira, barquinho que veleja até o país escolhido, maré de transição
e porto de cards grandes com todos os detalhes.

Site publicado: https://i-love-gh.cloudzyro.app

## Estrutura

- `src/catalogo.json` — categorias e repositórios (nome, slug, tecnologia, descrição, nota de origem no second brain)
- `src/base.html` — esqueleto da página (mapa, porto da categoria, maré, placas, barco)
- `src/atlas.css` — estilos do atlas, dos países, das placas e do porto
- `src/atlas.js` — mapa, câmera, navegação do barco, busca, favoritos, importação de links
- `src/icones.svg` — ícones das categorias
- `src/montar.py` — monta o HTML autônomo final
- `octocat-cartografo.png` — arte do Octocat cartógrafo (logomarca central)

## Como montar

```bash
python3 src/montar.py   # gera i-love-github.html (arquivo único, ~3,9 MB)
```

## Como publicar

1. Copie `i-love-github.html` para `site/index.html` e zipe: `cd site && zip ../i-love-github-site.zip index.html`
2. No Cloudzyro (conta planoplusdev@gmail.com, workspace Plano Plus), abra o site
   existente **i-love-gh** e use **Upload a new version** com o zip. Não crie site novo.

## Fluxo de trabalho

O Dellanio desenvolve uma versão local e devolve o código; a Metanfetamina baixa,
monta, testa no navegador e publica no Cloudzyro. Uma atualização semanal (segundas)
varre o second brain em busca de repositórios novos e adiciona ao catálogo.
