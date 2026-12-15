'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const cp = require('child_process');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('url');

const root = path.resolve(__dirname, '..');
const htmlUrl = pathToFileURL(path.join(root, 'i-love-github.html')).href;
const chromeCandidates = [
  process.env.CHROME_BIN,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean);
const exe = chromeCandidates.find(p => fs.existsSync(p));
assert(exe, 'Navegador Chromium/Chrome/Edge não encontrado.');

const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ilgh-world-'));
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function launch() {
  const chrome = cp.spawn(exe, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--autoplay-policy=no-user-gesture-required',
    '--remote-debugging-port=0',
    '--user-data-dir=' + userDataDir,
    '--window-size=1600,900',
    'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] });

  let stderr = '';
  const wsUrl = await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('Timeout DevTools: ' + stderr)), 15000);
    chrome.stderr.on('data', chunk => {
      stderr += chunk.toString('utf8');
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) { clearTimeout(t); resolve(m[1]); }
    });
    chrome.once('exit', code => { clearTimeout(t); reject(new Error('Chrome saiu ' + code + ': ' + stderr)); });
  });

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  let seq = 0, sid = null;
  const pend = new Map(), err = [], consoleErr = [], remote = [];
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id) {
      const p = pend.get(m.id);
      if (p) { pend.delete(m.id); m.error ? p.reject(new Error(JSON.stringify(m.error))) : p.resolve(m.result); }
    } else if (m.method === 'Runtime.exceptionThrown') {
      err.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    } else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') {
      consoleErr.push(m.params.entry.text);
    } else if (m.method === 'Network.requestWillBeSent' && /^https?:/.test(m.params.request.url)) {
      remote.push({ url: m.params.request.url, type: m.params.type });
    }
  });

  function rpc(method, params = {}, session = sid) {
    return new Promise((resolve, reject) => {
      const id = ++seq;
      pend.set(id, { resolve, reject });
      const msg = { id, method, params };
      if (session) msg.sessionId = session;
      ws.send(JSON.stringify(msg));
    });
  }

  const { targetId } = await rpc('Target.createTarget', { url: 'about:blank' }, null);
  const attached = await rpc('Target.attachToTarget', { targetId, flatten: true }, null);
  sid = attached.sessionId;
  for (const m of ['Page.enable', 'Runtime.enable', 'Network.enable', 'Log.enable']) await rpc(m);

  async function ev(expression) {
    const o = await rpc('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (o.exceptionDetails) throw new Error(o.exceptionDetails.exception?.description || o.exceptionDetails.text);
    return o.result.value;
  }
  async function dim(w, h, mobile = false) {
    await rpc('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
    await sleep(100);
  }
  async function move(x, y) {
    await rpc('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await sleep(60);
  }
  async function clickAt(x, y) {
    await rpc('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await rpc('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await rpc('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    await sleep(80);
  }
  async function shot(relPath) {
    const r = await rpc('Page.captureScreenshot', { format: 'png', fromSurface: true });
    const destino = path.join(root, relPath);
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, Buffer.from(r.data, 'base64'));
  }

  return { chrome, ws, rpc, ev, dim, move, clickAt, shot, err, consoleErr, remote };
}

async function run() {
  const b = await launch();
  const logs = [];
  const check = (name, ok) => {
    assert(ok, 'FALHOU: ' + name);
    logs.push(name);
    console.log('OK:', name);
  };
  try {
    await b.dim(1600, 900);
    await b.rpc('Page.navigate', { url: htmlUrl });
    for (let i = 0; i < 60; i++) {
      await sleep(80);
      if (await b.ev('document.readyState==="complete" && repos.length === 403 && document.querySelectorAll(".leaf").length > 0')) break;
    }
    await sleep(150);

    // Captura inicial do centro (Octocat + 12 placas de madeira + barquinho)
    await b.shot('verificacao/mundo-centro.png');

    check('403 repositórios distribuídos em 12 países (máx. 16 por página 4x4) com ícone URL, Problema/Objetivo e tema marinho',
      await b.ev(`(() => {
        const countries = [...document.querySelectorAll('.region.country')];
        const allOk = countries.every(c => {
          const cards = [...c.querySelectorAll('.leaf')];
          return cards.length >= 1 && cards.length <= 16 && cards.every(el => {
            const g = el.querySelector('.leaf-goal')?.textContent.trim() || '';
            const im = el.querySelector('.leaf-icon');
            return el.offsetHeight >= 140 && g.startsWith('Problema/Objetivo:') && g.length >= 42 && !!el.querySelector('.leaf-crest') && !!im && /^https:\/\//.test(im.getAttribute('src') || '');
          });
        });
        const own = repos.filter(r => ['dellanio','planoplus'].includes(r.slug.split('/')[0].toLowerCase())).map(r => r.slug).sort();
        const uniqueSlugs = new Set(repos.map(r => r.slug.toLowerCase()));
        return repos.length === 403 && uniqueSlugs.size === 403 && own.join(',') === 'dellanio/bot-room,dellanio/cmdwatch,dellanio/memory-bridge' && countries.length === 12 && document.querySelectorAll('.region.country .country-land').length === 12 && allOk;
      })()`));

    check('12 placas de madeira visíveis no centro com distância em milhas, sem truncamento, e botão Voltar oculto',
      await b.ev(`(() => {
        const signs = [...document.querySelectorAll('.signpost')];
        const allInView = signs.length === 12 && signs.every(s => { const r = s.getBoundingClientRect(); const lbl = s.querySelector('.sign-label'); const mi = s.querySelector('.sign-miles'); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight && lbl.scrollWidth <= lbl.clientWidth + 1 && /\\d+\\s+milhas/.test(mi?.textContent || ''); });
        const boat = document.getElementById('boat').getBoundingClientRect();
        const boatInView = boat.left > 0 && boat.right < innerWidth && boat.top > 0 && boat.bottom < innerHeight;
        return allInView && boatInView && document.getElementById('back-center').hidden;
      })()`));

    check('Cada um dos 12 países tem uma fera náutica AAA carregada, animada e enfeites oceânicos presentes',
      await b.ev(`(() => {
        const imgs = [...document.querySelectorAll('.region.country .sea-beast img.beast-art')];
        return imgs.length === 12 && imgs.every(el => el.complete && el.naturalWidth >= 500 && getComputedStyle(el).animationName !== 'none') && document.querySelectorAll('.ocean-ornament').length === 4;
      })()`));

    check('Países estão espalhados pelo mundo sem sobreposição entre territórios',
      await b.ev(`(() => {
        const regs = [...document.querySelectorAll('.region.country')].map(el => ({
          l: el.offsetLeft, t: el.offsetTop, r: el.offsetLeft + el.offsetWidth, b: el.offsetTop + el.offsetHeight
        }));
        const noOverlap = regs.every((a, i) => !regs.some((b, j) => j > i && a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t));
        const awayFromCenter = regs.every(r => {
          const cx = (r.l + r.r) / 2, cy = (r.t + r.b) / 2;
          return Math.hypot(cx - W / 2, cy - H / 2) > 1300;
        });
        return noOverlap && awayFromCenter;
      })()`));

    check('Nós arrastáveis e rotas deformáveis foram removidos',
      await b.ev(`!document.querySelector('.route-hit') && !document.getElementById('free-leaves') && !document.getElementById('reset-layout')`));

    // Parallax nos 4 cantos + Octocat
    await b.move(1400, 760);
    await sleep(80);
    check('Parallax ativo no Octocat e nos 4 cantos sem frestas',
      await b.ev(`(() => {
        const m = el => { const t = getComputedStyle(el).transform; if (!t || t === 'none') return [0,0]; const p = t.match(/matrix\\(([^)]+)\\)/)[1].split(',').map(Number); return [p[4], p[5]]; };
        const p = m(document.getElementById('plate'));
        const cs = ['nw','ne','sw','se'].map(k => ({ k, xy: m(document.querySelector('.coast.'+k)), r: document.querySelector('.coast.'+k).getBoundingClientRect() }));
        return p[0] > 1 && cs.every(c => c.xy[0] < -1 && c.xy[1] < -1) &&
          cs[0].r.left <= 0 && cs[0].r.top <= 0 && cs[3].r.right >= innerWidth && cs[3].r.bottom >= innerHeight;
      })()`));

    // Clicar na placa de madeira 0 -> barco navega até Arquipélago de Hermes + som + botão Voltar
    const sign0 = await b.ev(`(() => { const r = document.querySelectorAll('.signpost')[0].getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
    await b.clickAt(sign0[0], sign0[1]);
    await sleep(350);
    check('Durante navegação o barco se move em coordenadas válidas no mar e áudio náutico é criado',
      await b.ev(`document.getElementById('boat').classList.contains('sailing') && Number.isFinite(boatPos.x) && Number.isFinite(boatPos.y) && Math.hypot(boatPos.x - homeBoatPoint().x, boatPos.y - homeBoatPoint().y) > 20 && !!audioCtx`));

    // Espera o barco chegar ao porto do país 0
    for (let i = 0; i < 40; i++) {
      await sleep(100);
      if (await b.ev(`!voyageRaf && dockedCountry === 0`)) break;
    }
    await sleep(120);
    await b.shot('verificacao/mundo-pais.png');

    check('Barco aportou no país 0 em zoom confortável (>= 78%), enquadrou 4x4 e exibiu botão Voltar',
      await b.ev(`dockedCountry === 0 && zoom >= 0.78 && document.querySelectorAll('.region.country')[0].classList.contains('docked') && !document.getElementById('back-center').hidden && Math.hypot(boatPos.x - portOf(0).x, boatPos.y - portOf(0).y) < 3`));

    // Testar paginação interna do país 0 (página 1 -> página 2)
    const firstBefore = await b.ev(`document.querySelector('.region.country[data-country="0"] .leaf-name').textContent`);
    await b.ev(`document.querySelectorAll('.region.country[data-country="0"] .pager-btn')[2].click()`);
    await sleep(80);
    const firstAfter = await b.ev(`document.querySelector('.region.country[data-country="0"] .leaf-name').textContent`);
    check('Paginação 4x4 troca os cards exibidos dentro do país sem sair do lugar',
      firstAfter !== firstBefore && await b.ev(`countryPages[0] === 1 && document.querySelectorAll('.region.country[data-country="0"] .leaf').length === Math.min(16, data[0].repos.length - 16)`));
    await b.ev(`document.querySelectorAll('.region.country[data-country="0"] .pager-btn')[1].click()`);
    await sleep(60);

    // Clicar em uma caixa dentro do país abre o popup com resumo do README e ícone, sem exibir Origem do Second Brain
    const leafPos = await b.ev(`(() => { const r = document.querySelector('.region.country[data-country="0"] .leaf').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
    await b.clickAt(leafPos[0], leafPos[1]);
    check('Clicar em um repositório do país abre ficha com Resumo do README, ícone e link, sem campo Origem',
      await b.ev(`!card.hidden && !document.getElementById('card-source') && !document.getElementById('card-readme-wrap').hidden && document.getElementById('card-readme').textContent.length >= 120 && !document.getElementById('card-icon').hidden && document.getElementById('card-desc').textContent.length > 20 && document.getElementById('card-link').href.startsWith('https://github.com/')`));
    await b.ev('closeCard()');

    // Clicar no botão Voltar ao centro -> barco navega de volta ao Octocat
    const backPos = await b.ev(`(() => { const r = document.getElementById('back-center').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })()`);
    await b.clickAt(backPos[0], backPos[1]);
    for (let i = 0; i < 40; i++) {
      await sleep(100);
      if (await b.ev(`!voyageRaf && dockedCountry === -1`)) break;
    }
    await sleep(120);
    check('Botão Voltar ao centro navega o barco de volta ao Octocat e oculta o botão',
      await b.ev(`dockedCountry === -1 && Math.abs(panX) < 2 && Math.abs(panY) < 2 && Math.abs(zoom - 1) < 0.01 && document.getElementById('back-center').hidden && Math.hypot(boatPos.x - homeBoatPoint().x, boatPos.y - homeBoatPoint().y) < 3`));

    // Toggle de som náutico
    await b.ev('document.getElementById("sound").click()');
    check('Botão #sound alterna áudio náutico desligado/ligado',
      await b.ev(`soundOn === false && document.getElementById('sound').getAttribute('aria-pressed') === 'false'`));
    await b.ev('document.getElementById("sound").click()');

    // Captura da visão geral do mapa-múndi (14% zoom)
    await b.ev('zoomTo(0.14)');
    await sleep(120);
    await b.shot('verificacao/mundo-geral.png');

    // Mobile 390x844 com visão completa do Octocat, barquinho, 12 placas e navegação real
    await b.dim(390, 844, true);
    await b.ev('reset()');
    await sleep(220);
    await b.shot('verificacao/mobile-centro.png');
    check('Mobile 390x844 exibe Octocat, barquinho e 12 placas de madeira sem rolagem horizontal',
      await b.ev(`(() => {
        const boat = document.getElementById('boat').getBoundingClientRect();
        const signs = [...document.querySelectorAll('.signpost')];
        const visibleSigns = signs.filter(s => { const r = s.getBoundingClientRect(); return r.width > 120 && r.height > 20 && r.left >= 0 && r.right <= innerWidth + 2 && r.bottom <= innerHeight; });
        return document.documentElement.scrollWidth <= innerWidth && boat.width > 30 && boat.top > 0 && boat.right <= innerWidth && visibleSigns.length === 12;
      })()`));

    await b.ev(`document.querySelector('.signpost').click()`);
    for (let i = 0; i < 40; i++) {
      await sleep(100);
      if (await b.ev(`!voyageRaf && dockedCountry === 0`)) break;
    }
    await sleep(180);
    await b.shot('verificacao/mobile-pais.png');
    check('Mobile 390x844 navega o barquinho até o país 0, enquadra ilha com fera e exibe botão Voltar',
      await b.ev(`dockedCountry === 0 && !document.getElementById('back-center').hidden && document.querySelectorAll('.region.country[data-country="0"] .leaf').length === 5 && getComputedStyle(document.querySelector('.region.country[data-country="0"] .sea-beast')).display !== 'none'`));

    const unexpectedRemote = b.remote.filter(r => r.type !== 'Image');
    if (unexpectedRemote.length) console.log('UNEXPECTED NON-IMAGE REMOTE:', unexpectedRemote.slice(0, 10));
    check('Apenas imagens de ícones dos repositórios em requisições externas (zero scripts/APIs)', unexpectedRemote.length === 0);
    if (b.err.length || b.consoleErr.length) console.log('CONSOLE/ERR:', { err: b.err, consoleErr: b.consoleErr });
    check('Zero erros de console ou exceções', b.err.length === 0 && b.consoleErr.length === 0);
    console.log('TOTAL PASSOU:', logs.length);
  } finally {
    b.ws.close();
    b.chrome.kill();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

run().catch(e => {
  console.error(e.message || e);
  process.exit(1);
});
