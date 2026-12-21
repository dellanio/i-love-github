<div align="center">

<img src="octocat-cartografo.png" alt="Ilustração do Octocat cartógrafo" width="180" />

# I Love GitHub

**Atlas náutico interativo com 469 repositórios curados do GitHub distribuídos em 12 países fictícios, empacotado em um único arquivo HTML autônomo**

[![No ar](https://img.shields.io/badge/No%20ar-ilovegithub.dellanio.com-1f5b55.svg?style=flat)](https://ilovegithub.dellanio.com)
[![Formato](https://img.shields.io/badge/Formato-HTML%20Único%20(4.49%20MB)-8c5a2b.svg?style=flat)](#build-e-testes-automatizados)
[![Acervo](https://img.shields.io/badge/Acervo-469%20Repos%20%7C%2012%20Países-2f6b5f.svg?style=flat)](#arquitetura-e-fluxo-de-dados)
[![Stack](https://img.shields.io/badge/Stack-JS%20Puro%20%7C%20CSS%20%7C%20Python%203.10+-3776AB.svg?style=flat)](#arquitetura-e-fluxo-de-dados)
[![Testes](https://img.shields.io/badge/Chromium%20Headless-15%2F15%20Checks-2e7d32.svg?style=flat)](#build-e-testes-automatizados)

*Navegue do Octocat cartógrafo central até 12 regiões temáticas, leia o problema resolvido e o resumo do README de cada projeto e explore tudo sem backend nem dependências de build.*

[English (README.md)](README.md)

</div>

---

## Capturas de tela

<div align="center">
  <table>
    <tr>
      <td align="center" colspan="2"><b>Carta central: Octocat cartógrafo, 12 placas de madeira com distâncias em milhas e barquinho</b></td>
    </tr>
    <tr>
      <td align="center" colspan="2">
        <img src="docs/screenshots/world-center.png" alt="Carta náutica central do I Love GitHub" width="840" />
      </td>
    </tr>
    <tr>
      <td align="center"><b>Interior de um país: grade 4x4 paginada com ícones e Problema/Objetivo</b></td>
      <td align="center"><b>Ficha do repositório: Resumo do README, tecnologia, favoritos e link no GitHub</b></td>
    </tr>
    <tr>
      <td align="center">
        <img src="docs/screenshots/country-grid.png" alt="Grade 4x4 paginada dentro de um país" width="420" />
      </td>
      <td align="center">
        <img src="docs/screenshots/repo-card.png" alt="Ficha de detalhe com Resumo do README" width="420" />
      </td>
    </tr>
  </table>
</div>

---

## O problema

Listas de favoritos e estrelas no GitHub crescem rapidamente até virarem centenas de links difíceis de revisar. Com o tempo:
- Encontrar uma ferramenta pela dor que ela resolve exige abrir dezenas de abas no GitHub;
- Projetos da mesma área ficam misturados em listas planas, sem agrupamento visual;
- Aplicativos de favoritos exigem conta, banco de dados e manutenção para algo que é, na prática, um catálogo pessoal de referência.

## A solução

O **I Love GitHub** reúne um catálogo curado de **469 repositórios ativos do GitHub** em um único arquivo HTML portátil (`i-love-github.html`), desenhado como uma carta náutica interativa:

1. **12 países fictícios:** os repositórios ficam organizados por domínio (Ecossistema Hermes, Skills e Claude Code, Agentes e orquestração, Vídeo/áudio/motion, Jogos/3D/VFX, Segurança e engenharia reversa, Memória/OCR/Second Brain, Modelos locais/IA/GPU, Infra/dev/self-hosted, Design e interfaces, Scraping e automação, Catálogos e utilitários).
2. **Navegação náutica guiada:** 12 placas de madeira ao redor do centro mostram o total de projetos e a distância em milhas até cada país. Ao clicar em uma placa, o barquinho navega pelo mar com áudio sintético opcional (Web Audio API) e enquadra a grade 4x4 do destino.
3. **Cartões orientados a problema e resumo do README:** cada cartão exibe o bloco **Problema/Objetivo** e o ícone do repositório; ao clicar, abre a ficha com o **Resumo do README**, tecnologia principal, botão de favorito e link direto para o GitHub.
4. **Portabilidade sem backend:** CSS, JavaScript, ícones SVG, catálogo JSON, ilustração central e 6 feras marinhas em WebP entram embutidos no mesmo HTML.

## Recursos principais

- **Grade 4x4 paginada por país:** até 16 cartões por página dentro de cada território, com botões de página anterior, próxima e numeração direta.
- **Parallax na costa e no centro:** os quatro cantos costeiros e a gravura central se deslocam em planos diferentes durante pan e zoom, com opção de desligar o efeito e respeito a `prefers-reduced-motion`.
- **Busca imediata (`Ctrl+K` / `Cmd+K`):** pesquisa por nome, slug, tecnologia e descrição dentro do painel **Explorar**.
- **Favoritos e importação local:** marque repositórios ou cole novas URLs do GitHub (uma por linha, com `| resumo` opcional), salvos no `localStorage` do navegador.
- **Áudio náutico sintético:** efeitos de vento, casco e mar gerados em tempo real via Web Audio API, com botão de ligar/desligar na barra inferior (sem arquivos de áudio externos).
- **Teclado e toque:** setas, `+`/`-`, `Home`, `Tab`, `Enter` e `Escape` funcionam no desktop; telas móveis (`<= 740px`) mantêm a carta náutica completa, o Octocat central, o barquinho, as 12 placas de madeira, navegação marítima animada, pan com 1 dedo, pinch-to-zoom com 2 dedos e ilhas paginadas em 1x5.

## Arquitetura e fluxo de dados

O script `src/montar.py` lê os arquivos editáveis e empacota todos os recursos (data URIs em base64 + CSS, JS e JSON inline) no arquivo `i-love-github.html`:

```text
src/catalogo.json (469 repos, 12 países) ─────┐
src/base.html + src/atlas.css + src/atlas.js ─┼──▶ python src/montar.py ──▶ i-love-github.html (4.49 MB)
src/icones.svg + src/feras/*.webp ────────────┤
octocat-cartografo.png ───────────────────────┘
```

| Arquivo | Papel |
|---|---|
| `src/catalogo.json` | 12 países e 469 repositórios (`name`, `slug`, `tech`, `desc`, `readme`, `icon`, `avatar`). |
| `src/base.html` | Esqueleto da página, camadas de `#world`, ficha `#card`, diálogo `#importer` e fallback `<noscript>`. |
| `src/atlas.css` | Layout em tela cheia, grades 4x4 dos países, placas de madeira, feras marinhas e modo responsivo. |
| `src/atlas.js` | Câmera pan/zoom, parallax, navegação do barquinho, áudio Web Audio API, paginação, busca e `localStorage`. |
| `src/icones.svg` | Ícones vetoriais das categorias e controles. |
| `src/feras/*.webp` | 6 ilustrações de feras marinhas distribuídas pelos oceanos. |
| `src/montar.py` | Empacotador em Python puro que gera `i-love-github.html`. |
| `src/verificar-mundo.cjs` | Suíte automatizada em Chromium headless com 15 validações. |

## Instalação

Para navegar no atlas online não é preciso instalar nada. Para gerar o HTML localmente, basta o Python 3.10+:

```bash
git clone https://github.com/dellanio/i-love-github.git
cd i-love-github
python src/montar.py
```

Não é necessário rodar `npm install`, empacotador JS nem servidor para gerar ou abrir o atlas.

## Como usar

- **Online:** acesse [https://ilovegithub.dellanio.com](https://ilovegithub.dellanio.com).
- **Localmente:** depois da [instalação](#instalação), abra `i-love-github.html` no navegador.

## Limitações honestas

- **Curadoria estática, sem sincronização ao vivo:** os 469 repositórios e os resumos de README são fotografias curadas em `src/catalogo.json`. A página não consulta a API do GitHub para atualizar estrelas, commits ou repositórios arquivados.
- **Estado do usuário apenas no navegador atual:** favoritos e links adicionados em **Explorar** ficam somente no `localStorage` do navegador onde foram salvos. Limpar os dados do navegador ou trocar de dispositivo não sincroniza essas alterações.
- **Ícones externos:** logos e avatares dos repositórios são carregados das URLs registradas em `src/catalogo.json`. Sem internet ou com bloqueio de imagens externas, os cartões usam fallback sem quebrar o layout.
- **Paginação adaptada no celular:** em telas `<= 740px`, cada país alterna da grade 4x4 (16 cartões/página) para coluna única (5 cartões/página) dentro da ilha, preservando legibilidade, feras marinhas e navegação pelo mapa.
- **Tamanho do arquivo único:** por embutir a ilustração central em PNG e as 6 feras em WebP, `i-love-github.html` tem cerca de **4,44 MB** sem compressão (entregue com gzip via HTTP).

## Segurança e privacidade

- **Sem backend, sem telemetria e sem cookies:** toda a interação roda localmente no navegador.
- **Requisições externas restritas a ícones e cliques explícitos:** a verificação automatizada confirma zero scripts ou chamadas de API externas no carregamento, apenas tags `<img>` dos ícones/avatares.
- Detalhes completos em [docs/PRIVACY.md](docs/PRIVACY.md).

## Build e testes automatizados

Requisitos: Python 3.10+ para gerar o HTML; Node.js 22+ e Google Chrome ou Microsoft Edge para a verificação automatizada.

```bash
python src/montar.py
node src/verificar-mundo.cjs
```

O script `src/verificar-mundo.cjs` executa Chromium headless via DevTools Protocol e valida **15 critérios**, incluindo:
- Renderização dos 469 repositórios em 12 países (páginas 4x4) com ícones e texto `Problema/Objetivo`;
- 12 placas de madeira sem corte de texto e 12 feras marinhas carregadas e animadas;
- Ausência de sobreposição entre territórios e parallax ativo sem frestas nas bordas;
- Navegação do barquinho em coordenadas válidas, áudio Web Audio API, enquadramento na chegada (`>= 78%`), paginação, ficha com `Resumo do README`, botão de retorno ao centro e alternância de som;
- Layout mobile `390x844` sem rolagem horizontal;
- Zero erros de console, exceções não tratadas ou requisições externas fora de imagens.

## Histórico de versões

Veja [docs/CHANGELOG.md](docs/CHANGELOG.md) para o resumo das mudanças por versão.
