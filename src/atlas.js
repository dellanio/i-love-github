'use strict';
const $=id=>document.getElementById(id), $map=$('map-view'), $list=$('list-view'), view=$('viewport'), world=$('world'), groupsEl=$('groups'), card=$('card'), boatEl=$('boat'), signEl=$('signposts'), backBtn=$('back-center');
const data=JSON.parse($('catalog').textContent), beasts=JSON.parse($('beasts').textContent), mq=matchMedia('(max-width:740px)'), rm=matchMedia('(prefers-reduced-motion:reduce)');
const read=(key,def)=>{try{return JSON.parse(localStorage.getItem('ilgh.'+key))??def}catch{return def}};
const keep=(key,value)=>{try{localStorage.setItem('ilgh.'+key,JSON.stringify(value));return true}catch{return false}};
const slugRx=/^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9._-]+$/i;
const extra=read('links',[]), savedArr=read('favorites',[]), saved=new Set(Array.isArray(savedArr)?savedArr:[]);
const personal=Array.isArray(extra)?extra.filter(r=>r&&Number.isInteger(r.g)&&data[r.g]&&slugRx.test(r.slug)&&typeof r.desc==='string'):[];
for(const r of personal){if(!data.some(g=>g.repos.some(x=>x.slug.toLowerCase()===r.slug.toLowerCase())))data[r.g].repos.push({name:r.slug.split('/')[1],slug:r.slug,tech:'Link pessoal',desc:r.desc,source:'Minha biblioteca'})}
let repos=[];function assign(){repos=data.flatMap((g,i)=>g.repos.map(r=>{r.g=i;return r}))}assign();
const idx=n=>String(n+1).padStart(2,'0'), norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const ns='http://www.w3.org/2000/svg';
function svg(kind,attrs){const s=document.createElementNS(ns,kind);for(const [k,v] of Object.entries(attrs||{}))s.setAttribute(k,v);return s}
function icon(id){const s=svg('svg',{'aria-hidden':'true'});s.append(svg('use',{href:'#'+id}));return s}
const nameOf=i=>data[i].name;
for(const [i,g] of data.entries()){for(const id of ['jump','filter','import-group'])$(id).add(new Option(idx(i)+'  '+g.name,String(i)))}

/* Identidades cartográficas fictícias, feras guardiãs e posições espalhadas no oceano mundial */
const COUNTRIES=[
 {title:'Arquipélago de Hermes',pos:[-2980,-1740],seed:11,beast:['beast-kraken','pos-sw','anim-breach',false,4.8],islets:[[56,140,26],[952,585,22],[140,660,18]],peaks:[[145,58],[820,645]]},
 {title:'Costa do Traço',pos:[-3100,-340],seed:23,beast:['beast-dragon','pos-sw','anim-sway',false,4.2],islets:[[42,560,24],[945,120,20]],peaks:[[860,55],[155,645]]},
 {title:'Ilha da Cadência',pos:[-2920,960],seed:37,beast:['beast-serpent','pos-nw','anim-sway',false,5.0],islets:[[954,230,24],[44,440,20],[880,662,17]],peaks:[[210,56],[790,646]]},
 {title:'Terras de Silício',pos:[-2960,2180],seed:53,beast:['beast-leviathan','pos-nw','anim-breach',false,5.4],islets:[[55,115,22],[944,545,25]],peaks:[[760,56],[175,642]]},
 {title:'Península Voxel',pos:[-980,2060],seed:67,beast:['beast-turtle','pos-sw','anim-paddle',false,5.8],islets:[[46,245,24],[952,470,22],[500,668,18]],peaks:[[250,55],[760,644]]},
 {title:'Atol das Cartas',pos:[-980,-1960],seed:83,beast:['beast-narwhal','pos-nw','anim-breach',false,4.5],islets:[[945,160,25],[58,530,21]],peaks:[[720,56],[230,646]]},
 {title:'República das Skills',pos:[2980,-1740],seed:97,beast:['beast-serpent','pos-se','anim-sway',true,4.7],islets:[[48,175,26],[954,530,23],[830,665,18]],peaks:[[240,56],[810,646]]},
 {title:'Estreito dos Crawlers',pos:[980,-1960],seed:113,beast:['beast-dragon','pos-ne','anim-breach',true,4.3],islets:[[948,470,22],[52,190,20]],peaks:[[690,56],[250,645]]},
 {title:'Império dos Agentes',pos:[3100,-340],seed:131,beast:['beast-leviathan','pos-ne','anim-breach',true,5.3],islets:[[956,160,24],[44,530,22],[180,664,17]],peaks:[[200,56],[820,645]]},
 {title:'Cabo da Infra',pos:[2920,960],seed:149,beast:['beast-turtle','pos-se','anim-paddle',true,5.6],islets:[[48,140,23],[952,580,25]],peaks:[[770,56],[220,644]]},
 {title:'Fortaleza Reversa',pos:[2960,2180],seed:167,beast:['beast-kraken','pos-se','anim-breach',true,4.9],islets:[[948,220,24],[48,500,22]],peaks:[[190,56],[810,646]]},
 {title:'Continente da Memória',pos:[980,2060],seed:191,beast:['beast-narwhal','pos-se','anim-sway',true,4.6],islets:[[50,210,23],[950,490,24],[490,666,18]],peaks:[[740,56],[240,645]]}
];
const PAGE_SIZE=16, MARINE_CRESTS=['helm','anchor','shell','wave-crest','bussola'];
let countryPages=data.map(()=>0);
function bearingLabel(dx,dy){
 const dirs=['L','SE','S','SO','O','NO','N','NE'];
 const a=Math.atan2(dy,dx);
 return dirs[((Math.round(a/(Math.PI/4)))+8)%8];
}
function nauticalMiles(i){const c=COUNTRIES[i%COUNTRIES.length];return Math.round(Math.hypot(c.pos[0],c.pos[1])/10)}
function buildBeastEl(i){
 const cfg=COUNTRIES[i%COUNTRIES.length],[id,posCls,animCls,flip,dur]=cfg.beast;
 const wrap=node('div','sea-beast '+posCls+' '+animCls+(flip?' flip':''));
 wrap.setAttribute('aria-hidden','true');
 wrap.style.setProperty('--bdur',dur+'s');
 wrap.style.setProperty('--bdelay',(-((i*0.63)%dur)).toFixed(2)+'s');
 const inner=node('div','beast-flip');
 const water=svg('svg',{class:'beast-water',viewBox:'0 0 200 26'});
 water.append(svg('ellipse',{class:'beast-wake',cx:'100',cy:'13',rx:'88',ry:'9'}));
 const img=node('img','beast-art');
 img.src=beasts[id]||'';img.alt='';img.decoding='async';img.draggable=false;
 inner.append(water,img);wrap.append(inner);return wrap;
}

function coastPoints(seed,scaleX=1,scaleY=1){
 const pts=[],n=48,cx=500,cy=350;
 const f1=(seed%4)+3,f2=(seed%5)+5,f3=(seed%3)+8,p1=seed*.71,p2=seed*1.37,p3=seed*2.13;
 for(let k=0;k<n;k++){
  const a=k/n*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);
  const superRx=Math.pow(Math.abs(ca),0.54)*Math.sign(ca);
  const superRy=Math.pow(Math.abs(sa),0.54)*Math.sign(sa);
  const jag=Math.sin(a*f1+p1)*28+Math.cos(a*f2+p2)*19+Math.sin(a*f3+p3)*12;
  const rx=(448+jag)*scaleX,ry=(298+jag*.78)*scaleY;
  pts.push([+(cx+superRx*rx).toFixed(1),+(cy+superRy*ry).toFixed(1)]);
 }
 return pts;
}
function smoothClosed(pts){
 const n=pts.length;let d='';
 for(let i=0;i<n;i++){
  const p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n];
  const mx1=(p0[0]+p1[0])/2,my1=(p0[1]+p1[1])/2;
  const mx2=(p1[0]+p2[0])/2,my2=(p1[1]+p2[1])/2;
  if(i===0)d+='M '+mx1.toFixed(1)+' '+my1.toFixed(1);
  d+=' Q '+p1[0]+' '+p1[1]+' '+mx2.toFixed(1)+' '+my2.toFixed(1);
 }
 return d+' Z';
}
function buildCountrySvg(i){
 const cfg=COUNTRIES[i%COUNTRIES.length];
 const s=svg('svg',{class:'country-map',viewBox:'0 0 1000 700',preserveAspectRatio:'none','aria-hidden':'true'});
 const outer=smoothClosed(coastPoints(cfg.seed,1.085,1.095));
 const mid=smoothClosed(coastPoints(cfg.seed,1.045,1.05));
 const main=smoothClosed(coastPoints(cfg.seed,1,1));
 const wash=smoothClosed(coastPoints(cfg.seed+7,.96,.95));
 const inner=smoothClosed(coastPoints(cfg.seed,.945,.935));
 s.append(
  svg('path',{class:'country-shallow',d:outer}),
  svg('path',{class:'country-ripple outer',d:outer}),
  svg('path',{class:'country-ripple',d:mid}),
  svg('path',{class:'country-land',d:main}),
  svg('path',{class:'country-wash',d:wash}),
  svg('path',{class:'country-inner-shore',d:inner})
 );
 for(const [ix,iy,ir] of cfg.islets){
  s.append(svg('path',{class:'country-islet',d:`M ${ix-ir} ${iy} q ${ir*.6} ${-ir*.9} ${ir*1.3} ${-ir*.2} q ${ir*.9} ${ir*.5} ${-ir*.2} ${ir*.95} q ${-ir*.9} ${ir*.2} ${-ir*1.1} ${-ir*.75} Z`}));
 }
 for(const [mx,my] of cfg.peaks){
  s.append(svg('path',{class:'country-deco',d:`M ${mx-22} ${my+8} l 11 -16 l 11 16 m -12 -14 l 4 14 M ${mx+2} ${my+8} l 9 -12 l 9 12 M ${mx-34} ${my+8} l 8 -10 l 8 10`}));
 }
 return s;
}

/* Motor de sons náuticos sintetizados offline (Web Audio API) */
let audioCtx=null,soundOn=read('sound',true)!==false,activeAudioNodes=[];
function soundUI(){
 const b=$('sound');if(!b)return;
 b.setAttribute('aria-pressed',String(soundOn));
 b.title=soundOn?'Desativar sons náuticos':'Ativar sons náuticos';
 b.querySelector('use').setAttribute('href',soundOn?'#sound-on':'#sound-off');
}
function stopAudio(){
 for(const fn of activeAudioNodes){try{fn()}catch{}}
 activeAudioNodes=[];
}
function ensureAudio(){
 if(!soundOn)return null;
 const Ctx=window.AudioContext||window.webkitAudioContext;
 if(!Ctx)return null;
 if(!audioCtx)audioCtx=new Ctx();
 if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
 return audioCtx;
}
function playBell(ctx,when,baseFreq,vol){
 const partials=[1,2.01,2.76,4.07],decays=[1.3,.8,.55,.35];
 partials.forEach((p,k)=>{
  const osc=ctx.createOscillator(),g=ctx.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(baseFreq*p,when);
  g.gain.setValueAtTime(0.0001,when);
  g.gain.linearRampToValueAtTime(vol/(k+1),when+0.012);
  g.gain.exponentialRampToValueAtTime(0.0001,when+decays[k]);
  osc.connect(g);g.connect(ctx.destination);
  osc.start(when);osc.stop(when+decays[k]+0.05);
  activeAudioNodes.push(()=>{try{osc.stop()}catch{}});
 });
}
function playNauticalVoyage(durationSec,isReturn){
 stopAudio();
 const ctx=ensureAudio();if(!ctx)return;
 const now=ctx.currentTime,dur=Math.max(0.45,durationSec);
 /* Sino de bordo duplo na partida */
 playBell(ctx,now+0.02,isReturn?587:698,0.055);
 playBell(ctx,now+0.24,isReturn?523:784,0.045);
 /* Rangido suave da madeira do casco */
 const creak=ctx.createOscillator(),cg=ctx.createGain();
 creak.type='triangle';creak.frequency.setValueAtTime(148,now+0.05);
 creak.frequency.exponentialRampToValueAtTime(92,now+0.42);
 cg.gain.setValueAtTime(0.0001,now+0.05);
 cg.gain.linearRampToValueAtTime(0.03,now+0.12);
 cg.gain.exponentialRampToValueAtTime(0.0001,now+0.45);
 creak.connect(cg);cg.connect(ctx.destination);
 creak.start(now+0.05);creak.stop(now+0.48);
 activeAudioNodes.push(()=>{try{creak.stop()}catch{}});
 /* Ondas do mar e vento nas velas (ruído filtrado com LFO) */
 const len=Math.floor(ctx.sampleRate*(dur+0.4)),buf=ctx.createBuffer(1,len,ctx.sampleRate),ch=buf.getChannelData(0);
 let last=0;
 for(let i=0;i<len;i++){last=(last+0.04*(Math.random()*2-1))/1.04;ch[i]=last*3.2}
 const src=ctx.createBufferSource();src.buffer=buf;
 const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.setValueAtTime(280,now);bp.Q.value=0.9;
 const lfo=ctx.createOscillator(),lfoGain=ctx.createGain();
 lfo.frequency.value=1.2;lfoGain.gain.value=160;lfo.connect(lfoGain);lfoGain.connect(bp.frequency);
 const ng=ctx.createGain();
 ng.gain.setValueAtTime(0.0001,now);
 ng.gain.linearRampToValueAtTime(0.095,now+0.28);
 ng.gain.setValueAtTime(0.085,now+Math.max(0.32,dur-0.25));
 ng.gain.exponentialRampToValueAtTime(0.0001,now+dur+0.35);
 src.connect(bp);bp.connect(ng);ng.connect(ctx.destination);
 src.start(now);lfo.start(now);src.stop(now+dur+0.38);lfo.stop(now+dur+0.38);
 activeAudioNodes.push(()=>{try{src.stop();lfo.stop()}catch{}});
 /* Sino suave de chegada ao porto */
 if(dur>0.6)playBell(ctx,now+dur-0.08,isReturn?659:880,0.045);
}

let tab='map', favorites=false, zoom=1, panX=0, panY=0, base=1, W=6400, H=4400, manualMotion=read('motion',true)!==false;
let contentBounds=null, anchor=null, record=null, pinned=false, closeTimer=0, guardFocus=false, regionEls=[], signBtns=[], drag=null, frame=0, lastPar=[0,0], suppressClick=0;
let boatPos={x:3415,y:2425}, boatFacing=1, dockedCountry=-1, voyageRaf=0, activeRouteKey=null;
function say(t){$('live').textContent=t}
const vignette=$('plate'),paper=$('paper-field'),coasts=[...paper.querySelectorAll('.coast')];
$('atlas-print').setAttribute('href',vignette.getAttribute('src'));
function gridAt(x,y,step){const grid=paper.querySelector('.gridlines');grid.style.backgroundSize=step+'px '+step+'px';grid.style.backgroundPosition=(x%step)+'px '+(y%step)+'px'}
function motionOn(){return manualMotion&&!rm.matches}
function motionUI(){const on=motionOn();$('motion').setAttribute('aria-pressed',String(on));$('motion').querySelector('span').textContent=on?'Parallax ligado':'Parallax desligado';$('motion').disabled=rm.matches;$('motion').title=rm.matches?'Reduzido pela preferência de movimento do sistema':'Alternar o efeito de profundidade';if(!on){lastPar=[0,0];vignette.style.setProperty('--px','0px');vignette.style.setProperty('--py','0px');$('hub').style.setProperty('--px','0px');$('hub').style.setProperty('--py','0px');coasts.forEach(c=>c.style.transform='none')}}
function par(x,y){if(!motionOn())return;lastPar=[x,y];if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(!motionOn())return;const [a,b]=lastPar;vignette.style.setProperty('--px',(6*a)+'px');vignette.style.setProperty('--py',(6*b)+'px');$('hub').style.setProperty('--px',(2*a)+'px');$('hub').style.setProperty('--py',(2*b)+'px');const ct='translate3d('+(-10*a)+'px,'+(-10*b)+'px,0)';coasts.forEach(c=>c.style.transform=ct)})}
$('motion').onclick=()=>{manualMotion=!manualMotion;keep('motion',manualMotion);motionUI()};rm.addEventListener('change',motionUI);motionUI();
$('sound').onclick=()=>{soundOn=!soundOn;keep('sound',soundOn);if(!soundOn)stopAudio();soundUI();say(soundOn?'Sons náuticos ligados':'Sons náuticos desligados')};soundUI();

function closeCard(restore=false){clearTimeout(closeTimer);const old=anchor;if(old)old.setAttribute('aria-expanded','false');card.hidden=true;anchor=null;record=null;pinned=false;if(restore&&old?.isConnected){guardFocus=true;old.focus({preventScroll:true});guardFocus=false}}
function laterClose(){clearTimeout(closeTimer);if(!pinned)closeTimer=setTimeout(()=>{if(!card.matches(':hover')&&!card.contains(document.activeElement)&&anchor!==document.activeElement)closeCard()},220)}
function placeCard(){if(!anchor||card.hidden)return;const a=anchor.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight,p=9;
let x=a.right+8,y=a.top-h*.23;if(x+w>innerWidth-p)x=a.left-w-8;if(x<p){x=a.left;y=a.bottom+6;if(y+h>innerHeight-p)y=a.top-h-6}
if(mq.matches){x=(innerWidth-w)/2;y=innerHeight-h-10}card.style.left=Math.max(p,Math.min(x,innerWidth-w-p))+'px';card.style.top=Math.max(p,Math.min(y,innerHeight-h-p))+'px'}
function saveUI(){if(!record)return;const v=saved.has(record.slug);$('save').setAttribute('aria-pressed',String(v));$('save').setAttribute('aria-label',v?'Remover dos favoritos':'Adicionar aos favoritos');$('save').title=$('save').getAttribute('aria-label')}
function setRepoIcon(imgEl,r){
 const u=r.icon||r.avatar||'';
 if(!u){imgEl.hidden=true;return}
 imgEl.hidden=false;imgEl.dataset.fallback=r.avatar&&r.avatar!==u?r.avatar:'';
 imgEl.onerror=()=>{const fb=imgEl.dataset.fallback;if(fb){imgEl.dataset.fallback='';imgEl.src=fb}else imgEl.hidden=true};
 imgEl.src=u;
}
function openCard(el,r,lock=false){if(guardFocus)return;if(pinned&&!lock&&el!==anchor)return;clearTimeout(closeTimer);if(anchor&&anchor!==el)anchor.setAttribute('aria-expanded','false');anchor=el;record=r;pinned=lock||pinned;anchor.setAttribute('aria-expanded','true');
$('card-group').textContent=idx(r.g)+' / '+nameOf(r.g);$('card-title').textContent=r.name;$('card-slug').textContent=r.slug;$('card-desc').textContent=r.desc;
const rmTxt=r.readme||'';$('card-readme').textContent=rmTxt;$('card-readme-wrap').hidden=!rmTxt;
setRepoIcon($('card-icon'),r);
$('card-tech').textContent=r.tech;$('card-link').href='https://github.com/'+r.slug;card.hidden=false;saveUI();placeCard()}
card.onpointerenter=()=>clearTimeout(closeTimer);card.onpointerleave=laterClose;card.onfocusin=()=>clearTimeout(closeTimer);card.onfocusout=e=>{if(!card.contains(e.relatedTarget)&&e.relatedTarget!==anchor&&!pinned)laterClose()};
$('close-card').onclick=()=>closeCard(true);
function bind(b,r){b.type='button';b.dataset.slug=r.slug;b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','card');b.setAttribute('aria-label',r.name+', ver ficha');b.classList.toggle('saved',saved.has(r.slug));
b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openCard(b,r,true);document.getElementById('card-link').focus({preventScroll:true})}};b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!drag)openCard(b,r)};b.onpointerleave=laterClose;b.onfocus=()=>{if(!guardFocus&&!drag){if(pinned&&anchor!==b)closeCard();openCard(b,r)}};b.onblur=e=>{if(!card.contains(e.relatedTarget)&&!pinned)laterClose()};b.onclick=e=>{if(e.detail!==0&&Date.now()<suppressClick)return;openCard(b,r,true);if(e.detail===0)$('card-link').focus({preventScroll:true})}}
function updateFav(){const count=repos.filter(r=>saved.has(r.slug)).length;$('fav-count').textContent=count;$('favorites').setAttribute('aria-pressed',String(favorites));document.querySelectorAll('[data-slug]').forEach(e=>e.classList.toggle('saved',saved.has(e.dataset.slug)))}
$('save').onclick=()=>{if(!record)return;const slug=record.slug;const had=saved.delete(slug);if(!had)saved.add(slug);const persisted=keep('favorites',[...saved]);saveUI();updateFav();say(persisted?(had?'Favorito removido':'Favorito salvo'):'Favoritos disponíveis apenas nesta sessão');if(favorites&&had){closeCard();renderLists()}};

/* Placas de madeira ao lado do Octocat */
function plankSvg(left){
 const s=svg('svg',{class:'plank-bg',viewBox:'0 0 374 48',preserveAspectRatio:'none','aria-hidden':'true'});
 const d=left?'M 22 3 H 368 Q 372 3 372 7 V 41 Q 372 45 368 45 H 22 L 4 24 Z':'M 6 3 H 352 L 370 24 L 352 45 H 6 Q 2 45 2 41 V 7 Q 2 3 6 3 Z';
 const hi=left?'M 25 7 H 366':'M 8 7 H 349';
 const g1=left?'M 28 17 q 95 -2 190 1 t 140 -1':'M 14 17 q 95 -2 190 1 t 140 -1';
 const g2=left?'M 34 34 q 100 2 200 -1 t 124 1':'M 18 34 q 100 2 200 -1 t 124 1';
 const nx=left?356:18;
 s.append(
  svg('path',{class:'plank-fill',d}),
  svg('path',{class:'plank-hi',d:hi}),
  svg('path',{class:'plank-grain',d:g1}),
  svg('path',{class:'plank-grain',d:g2}),
  svg('circle',{class:'plank-nail',cx:nx,cy:12,r:2.3}),
  svg('circle',{class:'plank-nail',cx:nx,cy:36,r:2.3})
 );
 return s;
}
function drawSignposts(){
 signEl.replaceChildren();signBtns=[];
 const leftCluster=node('div','sign-cluster left'),rightCluster=node('div','sign-cluster right');
 leftCluster.append(node('div','sign-pole'));rightCluster.append(node('div','sign-pole'));
 const tilts=[-1.8,1.2,-1.1,1.6,-1.4,0.9,1.5,-1.2,1.1,-1.7,1.3,-0.9];
 const shifts=[-10,0,-14,-4,-12,0,10,0,14,4,12,0];
 data.forEach((g,i)=>{
  const left=i<6,cfg=COUNTRIES[i%COUNTRIES.length],miles=nauticalMiles(i),dir=bearingLabel(cfg.pos[0],cfg.pos[1]);
  const btn=node('button','signpost '+g.color);
  btn.type='button';btn.style.setProperty('--tilt',tilts[i%tilts.length]+'deg');
  btn.style.setProperty('--shift',shifts[i%shifts.length]+'px');
  btn.title='Navegar para '+g.name+' ('+cfg.title+', '+dir+' · '+miles+' milhas náuticas)';
  btn.setAttribute('aria-label','Navegar de barco para '+g.name+', '+miles+' milhas náuticas a '+dir);
  btn.append(plankSvg(left));
  const ico=node('span','sign-ico');ico.append(icon(g.icon));
  const txt=node('span','sign-text');
  txt.append(node('span','sign-label',g.name),node('span','sign-miles',dir+' · '+miles+' milhas'));
  btn.append(ico,txt,node('span','sign-count',String(g.repos.length)));
  btn.onclick=()=>sailTo(i);
  (left?leftCluster:rightCluster).append(btn);
  signBtns.push(btn);
 });
 signEl.append(leftCluster,rightCluster);
}

function pageSize(){return mq.matches?5:16}
/* 12 países fictícios com grade 4x4 paginada (desktop) ou 1x5 (mobile) e temática marinha */
function renderCountryPage(i){
 const sec=regionEls[i],g=data[i];if(!sec||!g)return;
 const ps=pageSize(),total=g.repos.length,pages=Math.max(1,Math.ceil(total/ps));
 const page=Math.max(0,Math.min(pages-1,countryPages[i]||0));
 countryPages[i]=page;
 sec.classList.toggle('paged',pages>1);
 const leaves=sec.querySelector('.leaves'),pager=sec.querySelector('.country-pager');
 leaves.replaceChildren();
 const start=page*ps,end=Math.min(total,start+ps);
 for(let k=start;k<end;k++){
  const r=g.repos[k],b=node('button','leaf');
  const lh=node('span','leaf-head');
  if(r.icon||r.avatar){
   const im=node('img','leaf-icon');im.alt='';im.loading='lazy';im.decoding='async';im.referrerPolicy='no-referrer';
   setRepoIcon(im,r);lh.append(im);
  }
  const crest=icon(MARINE_CRESTS[(i+k)%MARINE_CRESTS.length]);crest.classList.add('leaf-crest');
  lh.append(node('span','leaf-name',r.name),crest);
  const goal=node('span','leaf-goal');
  goal.append(node('strong',null,'Problema/Objetivo:'),document.createTextNode(' '+r.desc));
  b.append(lh,goal);
  bind(b,r);leaves.append(b);
 }
 pager.replaceChildren();
 pager.hidden=pages<=1;
 if(pages>1){
  const prev=node('button','pager-btn','‹ Anterior');prev.type='button';prev.disabled=page===0;
  prev.onclick=()=>{closeCard();countryPages[i]=page-1;renderCountryPage(i);say(g.name+', página '+(page)+' de '+pages)};
  pager.append(prev);
  for(let p=0;p<pages;p++){
   const pb=node('button','pager-btn'+(p===page?' active':''),String(p+1));pb.type='button';
   pb.setAttribute('aria-label','Página '+(p+1)+' de '+g.name);
   if(p===page)pb.setAttribute('aria-current','page');
   pb.onclick=()=>{closeCard();countryPages[i]=p;renderCountryPage(i);say(g.name+', página '+(p+1)+' de '+pages)};
   pager.append(pb);
  }
  const next=node('button','pager-btn','Próxima ›');next.type='button';next.disabled=page===pages-1;
  next.onclick=()=>{closeCard();countryPages[i]=page+1;renderCountryPage(i);say(g.name+', página '+(page+2)+' de '+pages)};
  pager.append(next,node('span','pager-info',(start+1)+'–'+end+' de '+total));
 }
}
function drawGroups(){
 groupsEl.replaceChildren();regionEls=[];
 data.forEach((g,i)=>{
  const sec=node('section','region country '+g.color);
  sec.dataset.country=String(i);
  sec.setAttribute('aria-label',g.name);
  sec.append(buildCountrySvg(i),buildBeastEl(i));
  const head=node('button','regionhead');head.type='button';head.title='Navegar para '+g.name;head.setAttribute('aria-label',head.title);
  const seal=node('span','seal');seal.append(icon(g.icon));
  const banner=node('span','country-banner',COUNTRIES[i]?.title||'');
  head.append(seal,node('span','num',idx(i)),node('span','gname',g.name),banner);
  head.onclick=()=>sailTo(i);
  const leaves=node('div','leaves');
  const pager=node('nav','country-pager');pager.setAttribute('aria-label','Paginação de '+g.name);
  sec.append(head,leaves,pager);groupsEl.append(sec);regionEls.push(sec);
  renderCountryPage(i);
 });
}

function homeBoatPoint(){return mq.matches?{x:W/2+225,y:H/2-58}:{x:W/2+205,y:H/2+215}}
function countryCenter(i){const s=regionEls[i];return s?{x:s.offsetLeft+s.offsetWidth/2,y:s.offsetTop+s.offsetHeight/2}:{x:W/2,y:H/2}}
function portOf(i){
 const s=regionEls[i];if(!s)return homeBoatPoint();
 const cc=countryCenter(i),dx=W/2-cc.x,dy=H/2-cc.y,dist=Math.hypot(dx,dy)||1;
 const hw=s.offsetWidth/2+76,hh=s.offsetHeight/2+66;
 const t=Math.min(hw/(Math.abs(dx)||.001),hh/(Math.abs(dy)||.001));
 return{x:cc.x+dx*t,y:cc.y+dy*t};
}
function routeControl(a,b){
 const mx=(a.x+b.x)/2,my=(a.y+b.y)/2,dx=b.x-a.x,dy=b.y-a.y;
 const bend=Math.min(260,Math.hypot(dx,dy)*0.16);
 const nx=-dy/(Math.hypot(dx,dy)||1),ny=dx/(Math.hypot(dx,dy)||1);
 const dir=(a.x+b.x>=W)?1:-1;
 return{x:mx+nx*bend*dir,y:my+ny*bend*dir};
}
function quadPoint(a,c,b,t){const u=1-t;return{x:u*u*a.x+2*u*t*c.x+t*t*b.x,y:u*u*a.y+2*u*t*c.y+t*t*b.y}}
function renderBoat(){
 if(!boatEl)return;
 boatEl.style.left=boatPos.x+'px';boatEl.style.top=boatPos.y+'px';
 boatEl.style.transform='scaleX('+boatFacing+')';
}
function syncBackButton(){
 const away=dockedCountry>=0||Math.hypot(panX,panY)>460||Math.abs(zoom-1)>0.45;
 backBtn.hidden=!away;
}

function drawRoutes(trailPath){
 const R=$('routes');R.setAttribute('viewBox','0 0 '+W+' '+H);
 const cx=W/2,cy=H/2,home=homeBoatPoint();
 const els=[svg('ellipse',{class:'route-orbit',cx,cy,rx:270,ry:222})];
 /* Linhas de rumo náuticas discretas a partir da rosa central */
 for(let k=0;k<12;k++){
  const ang=k/12*Math.PI*2;
  els.push(svg('line',{class:'compass-rhumb',x1:cx+Math.cos(ang)*270,y1:cy+Math.sin(ang)*222,x2:cx+Math.cos(ang)*4200,y2:cy+Math.sin(ang)*3200}));
 }
 /* Enfeites oceânicos: rosas dos ventos, ondulações gravadas e coordenadas náuticas */
 for(const [rx,ry,sz] of [[-1280,-1020,126],[1280,-1020,126],[-1280,1040,126],[1280,1040,126]]){
  els.push(svg('use',{class:'ocean-ornament',href:'#compass-rose-big',x:cx+rx-sz/2,y:cy+ry-sz/2,width:sz,height:sz,opacity:'.62'}));
 }
 for(const [wx,wy] of [[-780,-560],[780,-560],[-860,620],[860,620],[-1860,-940],[1860,-940],[-1860,1360],[1860,1360],[0,-1180],[0,1180]]){
  els.push(svg('path',{class:'ocean-waves',d:`M ${cx+wx-42} ${cy+wy} q 14 -6 28 0 t 28 0 t 28 0 M ${cx+wx-26} ${cy+wy+11} q 13 -5 26 0 t 26 0`}));
 }
 for(const [lx,ly,txt] of [[0,-1340,'20° N · Mar do Norte'],[0,1360,'20° S · Águas Austrais'],[-1480,0,'45° O · Poente'],[1480,0,'45° L · Levante']]){
  const t=svg('text',{class:'ocean-coord',x:cx+lx,y:cy+ly,'text-anchor':'middle'});t.textContent=txt;els.push(t);
 }
 regionEls.forEach((s,i)=>{
  const p=portOf(i),ctrl=routeControl(home,p);
  const d=`M ${home.x.toFixed(1)} ${home.y.toFixed(1)} Q ${ctrl.x.toFixed(1)} ${ctrl.y.toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  els.push(svg('path',{class:'sea-lane'+(activeRouteKey===i?' active':''),'data-country':String(i),d}));
  els.push(svg('circle',{class:'country-port',cx:p.x,cy:p.y,r:6}));
 });
 if(trailPath)els.push(svg('path',{class:'sail-trail',d:trailPath}));
 R.replaceChildren(...els);
}

function spawnWake(x,y){
 const R=$('routes');if(!R)return;
 const ring=svg('circle',{class:'wake-ring',cx:x.toFixed(1),cy:y.toFixed(1),r:'5'});
 R.append(ring);
 const t0=performance.now();
 function grow(now){
  const p=Math.min(1,(now-t0)/900);
  ring.setAttribute('r',(5+p*28).toFixed(1));
  ring.setAttribute('opacity',(.48*(1-p)).toFixed(2));
  if(p<1)requestAnimationFrame(grow);else ring.remove();
 }
 requestAnimationFrame(grow);
}

function updateDockedUI(){
 regionEls.forEach((s,i)=>s.classList.toggle('docked',i===dockedCountry));
 signBtns.forEach((b,i)=>b.classList.toggle('active',i===dockedCountry));
 syncBackButton();
}

function stopVoyage(){if(voyageRaf){cancelAnimationFrame(voyageRaf);voyageRaf=0;boatEl.classList.remove('sailing')}}

function sailAlong(destPt,targetCam,onArrive,isReturn,routeIdx){
 stopVoyage();closeCard();
 const startPt={...boatPos},ctrl=routeControl(startPt,destPt);
 const startCam={panX,panY,zoom};
 const dist=Math.hypot(destPt.x-startPt.x,destPt.y-startPt.y);
 const dur=rm.matches||dist<25?0:Math.max(1350,Math.min(2300,900+dist*0.48));
 activeRouteKey=routeIdx;
 playNauticalVoyage(dur/1000,isReturn);
 if(!dur){
  boatPos={...destPt};boatFacing=destPt.x>=startPt.x?1:-1;renderBoat();
  zoom=targetCam.zoom;panX=targetCam.panX;panY=targetCam.panY;
  drawRoutes();camera();onArrive?.();return;
 }
 boatEl.classList.add('sailing');
 const t0=performance.now();let lastWake=0;
 const samples=[`M ${startPt.x.toFixed(1)} ${startPt.y.toFixed(1)}`];
 function step(now){
  const raw=Math.min(1,(now-t0)/dur);
  const e=raw<0.5?4*raw*raw*raw:1-Math.pow(-2*raw+2,3)/2;
  const pt=quadPoint(startPt,ctrl,destPt,e);
  if(Math.abs(pt.x-boatPos.x)>0.3)boatFacing=pt.x>=boatPos.x?1:-1;
  boatPos=pt;renderBoat();
  /* Câmera segue o barco e enquadra o destino no trecho final */
  const camZoom=startCam.zoom+(targetCam.zoom-startCam.zoom)*e;
  const followPanX=(W/2-pt.x)*base*camZoom,followPanY=(H/2-pt.y)*base*camZoom;
  const blend=Math.min(1,Math.max(0,(e-0.55)/0.45));
  const easeBlend=blend*blend*(3-2*blend);
  zoom=camZoom;
  panX=followPanX+(targetCam.panX-followPanX)*easeBlend;
  panY=followPanY+(targetCam.panY-followPanY)*easeBlend;
  camera();
  if(now-lastWake>95){
   lastWake=now;
   samples.push(`L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
   drawRoutes(samples.join(' '));
   spawnWake(pt.x-boatFacing*22,pt.y+12);
  }
  if(raw<1){voyageRaf=requestAnimationFrame(step)}
  else{
   voyageRaf=0;boatEl.classList.remove('sailing');
   boatPos={...destPt};renderBoat();
   zoom=targetCam.zoom;panX=targetCam.panX;panY=targetCam.panY;
   drawRoutes();camera();onArrive?.();
  }
 }
 voyageRaf=requestAnimationFrame(step);
}

function sailTo(i){
 if(i===''||i==null){sailHome();return}
 i=Number(i);const s=regionEls[i];if(!s)return;
 closeCard();if(tab==='list')switchView('map');
 $('jump').value=String(i);
 const cc=countryCenter(i),port=portOf(i);
 const fitZoom=mq.matches
  ?Math.min(1.45,Math.max(0.88,Math.min((view.clientWidth-24)/(s.offsetWidth+42),(view.clientHeight-132)/(s.offsetHeight+56))/base))
  :Math.min(1.06,Math.max(0.82,Math.min((view.clientWidth-84)/(s.offsetWidth+74),(view.clientHeight-118)/(s.offsetHeight+68))/base));
 const targetCam={zoom:fitZoom,panX:(W/2-cc.x)*base*fitZoom,panY:(H/2-cc.y)*base*fitZoom};
 dockedCountry=i;updateDockedUI();
 say('Navegando para '+nameOf(i)+', '+data[i].repos.length+' repositórios');
 sailAlong(port,targetCam,()=>{dockedCountry=i;updateDockedUI();say('Chegada em '+nameOf(i))},false,i);
}

function sailHome(){
 closeCard();if(tab==='list')switchView('map');
 $('jump').value='';
 const home=homeBoatPoint();
 activeRouteKey=null;
 const wasAway=dockedCountry>=0||Math.hypot(boatPos.x-home.x,boatPos.y-home.y)>30;
 if(!wasAway){zoom=1;panX=0;panY=0;camera();syncBackButton();return}
 say('Navegando de volta ao centro');
 sailAlong(home,{zoom:1,panX:0,panY:0},()=>{dockedCountry=-1;activeRouteKey=null;boatFacing=1;renderBoat();drawRoutes();updateDockedUI();say('De volta ao porto central')},true,null);
}

function layout(){
 if(view.scrollTop)view.scrollTop=0;
 base=mq.matches?Math.min(0.75,Math.max(0.46,view.clientWidth/730)):Math.min(1,Math.max(.85,view.clientWidth/1520));
 if(!base)return;
 W=9400;H=6400;world.style.width=W+'px';world.style.height=H+'px';
 regionEls.forEach((s,i)=>{
  const cfg=COUNTRIES[i%COUNTRIES.length];
  const x=W/2+cfg.pos[0]-s.offsetWidth/2,y=H/2+cfg.pos[1]-s.offsetHeight/2;
  s.style.left=x+'px';s.style.top=y+'px';
 });
 const xs=[W/2-640],rs=[W/2+640],ys=[H/2-460],bs=[H/2+460];
 for(const el of regionEls){xs.push(el.offsetLeft-130);ys.push(el.offsetTop-110);rs.push(el.offsetLeft+el.offsetWidth+130);bs.push(el.offsetTop+el.offsetHeight+110)}
 contentBounds={left:Math.min(...xs),right:Math.max(...rs),top:Math.min(...ys),bottom:Math.max(...bs)};
 if(!voyageRaf){boatPos=dockedCountry>=0?portOf(dockedCountry):homeBoatPoint();renderBoat()}
 drawRoutes();camera();
}

function camera(){
 const vw=view.clientWidth,vh=view.clientHeight,s=base*zoom;
 const bx=Math.max(0,(W*s-vw)/2)+vw*.25,by=Math.max(0,(H*s-vh)/2)+vh*.25;
 panX=Math.max(-bx,Math.min(bx,panX));panY=Math.max(-by,Math.min(by,panY));
 if(contentBounds){
  function limit(offset,span,worldSpan,low,high){
   const a=span/2+(low-worldSpan/2)*s,b=span/2+(high-worldSpan/2)*s,keep=Math.min(span*.65,(b-a)*.65);
   return Math.max(Math.min(0,keep-b),Math.min(Math.max(0,span-keep-a),offset));
  }
  panX=limit(panX,vw,W,contentBounds.left,contentBounds.right);
  panY=limit(panY,vh,H,contentBounds.top,contentBounds.bottom);
 }
 gridAt(vw/2+panX,vh/2+panY,105*s);
 world.style.transform='translate('+(vw/2+panX)+'px,'+(vh/2+panY)+'px) scale('+s+') translate('+(-W/2)+'px,'+(-H/2)+'px)';
 $('scale').textContent=Math.round(zoom*100)+'%';
 $('minus').disabled=zoom<=.14;$('plus').disabled=zoom>=2.2;
 syncBackButton();
}

function zoomTo(z,px=0,py=0){stopVoyage();closeCard();const next=Math.min(2.2,Math.max(.14,z)),ratio=next/zoom;panX=px-(px-panX)*ratio;panY=py-(py-panY)*ratio;zoom=next;camera()}
function reset(){stopVoyage();closeCard();dockedCountry=-1;activeRouteKey=null;zoom=1;panX=panY=0;$('jump').value='';boatPos=homeBoatPoint();boatFacing=1;renderBoat();drawRoutes();updateDockedUI();camera()}
function jump(i){sailTo(i)}
$('jump').onchange=e=>sailTo(e.target.value);
$('plus').onclick=()=>zoomTo(zoom+.2);
$('minus').onclick=()=>zoomTo(zoom-.2);
$('home').onclick=sailHome;
backBtn.onclick=sailHome;
view.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();const v=view.getBoundingClientRect();zoomTo(zoom*(e.deltaY<0?1.12:1/1.12),e.clientX-v.left-v.width/2,e.clientY-v.top-v.height/2)},{passive:false});
const ptrs=new Map();let pinch=null;
function startPinch(){
 const [a,b]=[...ptrs.values()];const v=view.getBoundingClientRect();
 pinch={dist:Math.hypot(b.x-a.x,b.y-a.y)||1,mx:(a.x+b.x)/2-v.left-v.width/2,my:(a.y+b.y)/2-v.top-v.height/2,zoom,px:panX,py:panY};
 drag=null;
}
view.onpointerdown=e=>{
 if((e.pointerType==='mouse'&&e.button!==0)||e.target.closest('button,a,input,select'))return;
 stopVoyage();closeCard();
 ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 try{view.setPointerCapture(e.pointerId)}catch{}
 if(ptrs.size===2){startPinch()}
 else if(ptrs.size===1){pinch=null;drag={x:e.clientX,y:e.clientY,px:panX,py:panY,id:e.pointerId};view.classList.add('drag')}
};
view.onpointermove=e=>{
 if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===2&&pinch){
  const [a,b]=[...ptrs.values()];const v=view.getBoundingClientRect();
  const dist=Math.hypot(b.x-a.x,b.y-a.y)||1;
  const mx=(a.x+b.x)/2-v.left-v.width/2,my=(a.y+b.y)/2-v.top-v.height/2;
  const next=Math.min(2.2,Math.max(.14,pinch.zoom*(dist/pinch.dist))),ratio=next/pinch.zoom;
  zoom=next;panX=mx-(pinch.mx-pinch.px)*ratio;panY=my-(pinch.my-pinch.py)*ratio;
  camera();return;
 }
 if(drag&&drag.id===e.pointerId){
  panX=drag.px+e.clientX-drag.x;panY=drag.py+e.clientY-drag.y;camera();
  if(e.pointerType!=='mouse')par(Math.max(-1,Math.min(1,(e.clientX-drag.x)/180)),Math.max(-1,Math.min(1,(e.clientY-drag.y)/180)));
 }else if(e.pointerType==='mouse'){const b=view.getBoundingClientRect();par((e.clientX-b.left)/b.width*2-1,(e.clientY-b.top)/b.height*2-1)}
};
function endDrag(e){
 ptrs.delete(e.pointerId);
 if(drag&&drag.id===e.pointerId){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)suppressClick=Date.now()+80;drag=null}
 if(ptrs.size<2)pinch=null;
 if(ptrs.size===1){const [id,p]=[...ptrs.entries()][0];drag={x:p.x,y:p.y,px:panX,py:panY,id}}
 else{view.classList.remove('drag');if(e.pointerType!=='mouse')par(0,0)}
 if(view.hasPointerCapture(e.pointerId))view.releasePointerCapture(e.pointerId);
}
view.onpointerup=endDrag;view.onpointercancel=endDrag;view.onpointerleave=()=>par(0,0);
view.onkeydown=e=>{if(e.target!==view)return;if(e.key==='Home'){sailHome();e.preventDefault();return}const d={ArrowLeft:[75,0],ArrowRight:[-75,0],ArrowUp:[0,75],ArrowDown:[0,-75]}[e.key];if(d){stopVoyage();e.preventDefault();panX+=d[0];panY+=d[1];camera()}if(e.key==='+'||e.key==='=')zoomTo(zoom+.2);if(e.key==='-')zoomTo(zoom-.2)};

function renderLists(){const q=norm($('q').value.trim()),filter=$('filter').value;const list=$('list-results');list.replaceChildren();let n=0;
data.forEach((g,i)=>{const found=g.repos.filter(r=>(filter===''||String(i)===filter)&&(!favorites||saved.has(r.slug))&&(!q||norm([r.name,r.slug,r.tech,r.desc,r.readme||'',g.name,COUNTRIES[i]?.title||''].join(' ')).includes(q)));if(!found.length)return;n+=found.length;const s=node('section','list-group'),h=node('h2');h.append(node('small',null,idx(i)),document.createTextNode(g.name));s.append(h);
found.forEach(r=>{const b=node('button','row');b.append(node('strong',null,r.name),node('span',null,r.desc),node('small',null,r.tech));bind(b,r);s.append(b)});list.append(s)});
const empty=n===0;$('empty').hidden=!empty||tab!=='list';if(empty){$('empty-title').textContent=favorites&&!q?'Nenhum favorito nesta seleção':'Nenhum repositório encontrado';$('empty-desc').textContent=favorites&&!q?'Use o coração na ficha de um repositório para guardá-lo.':'Tente outra palavra ou limpe os filtros.'}
if(tab==='list')say(n+' repositórios encontrados');updateFav()}
function switchView(t){closeCard();tab=t;const map=t==='map';$('navigator').hidden=map;$list.hidden=map;$('empty').hidden=true;$('explore').setAttribute('aria-expanded',String(!map));$map.inert=!map;
if(map){favorites=false;$('q').value='';$('filter').value='';layout()}else{renderLists();$('tab-list').setAttribute('aria-pressed',String(!favorites))}updateFav()}
function openNavigator(focusSearch=false){switchView('list');if(focusSearch)$('q').focus({preventScroll:true});else $('tab-map').focus({preventScroll:true})}
function shutNavigator(){switchView('map');$('explore').focus({preventScroll:true})}
$('explore').onclick=()=>{if(tab==='list')shutNavigator();else openNavigator(!mq.matches)};
$('tab-map').onclick=shutNavigator;
const fs=$('fs');fs.hidden=!document.fullscreenEnabled;function fsState(){const on=!!document.fullscreenElement;fs.setAttribute('aria-pressed',String(on));fs.title=on?'Sair da tela cheia':'Entrar em tela cheia';fs.setAttribute('aria-label',fs.title)}fs.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{say('O navegador impediu a tela cheia. O mapa continua ocupando a janela.')}};document.addEventListener('fullscreenchange',()=>{fsState();layout()});
$('tab-list').onclick=()=>{favorites=false;$('q').value='';$('filter').value='';switchView('list')};$('favorites').onclick=()=>{favorites=!favorites;$('q').value='';$('filter').value='';switchView('list')};
$('q').oninput=()=>{switchView('list')};$('filter').onchange=()=>{closeCard();renderLists()};$('clear').onclick=()=>{favorites=false;$('q').value='';$('filter').value='';switchView('list')};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!$('importer').open){openNavigator(true);$('q').select()}}else if(e.key==='Escape'&&!card.hidden){e.preventDefault();closeCard(true)}else if(e.key==='Escape'&&tab==='list'&&!$('importer').open){e.preventDefault();shutNavigator()}});
document.addEventListener('pointerdown',e=>{if(anchor&&!card.contains(e.target)&&!anchor.contains(e.target)&&!e.target.closest('[data-slug]'))closeCard()});
view.addEventListener('scroll',()=>{if(anchor&&!pinned)closeCard();else if(anchor)placeCard();if(mq.matches&&tab==='map'){gridAt(0,-view.scrollTop,75);par(0,Math.min(1,view.scrollTop/150))}},{passive:true});
$('drawer-scroll').addEventListener('scroll',()=>{if(anchor)closeCard()},{passive:true});$('add').onclick=()=>{closeCard();$('import-msg').textContent='';$('importer').showModal()};$('cancel').onclick=()=>$('importer').close();
$('import-form').onsubmit=e=>{e.preventDefault();const lines=$('links').value.trim().split(/\r?\n/),g=Number($('import-group').value),pending=[],known=new Set(repos.map(r=>r.slug.toLowerCase()));
for(const [i,l] of lines.entries()){if(!l.trim())continue;const [uri,...desc]=l.split('|');let u;try{u=new URL(uri.trim())}catch{}const s=u?.pathname.replace(/^\/|\/$/g,'').replace(/\.git$/i,'');if(!u||u.protocol!=='https:'||u.hostname!=='github.com'||u.port||u.username||u.password||!slugRx.test(s)){$('import-msg').textContent='Confira a linha '+(i+1)+'. Use https://github.com/dono/repositorio.';return}if(known.has(s.toLowerCase()))continue;known.add(s.toLowerCase());pending.push({slug:s,desc:desc.join('|').trim()||'Link pessoal adicionado sem descrição.',g})}
if(!pending.length){$('import-msg').textContent='Esses repositórios já estão no atlas.';return}personal.push(...pending);const persisted=keep('links',personal);for(const p of pending)data[g].repos.push({name:p.slug.split('/')[1],slug:p.slug,desc:p.desc,tech:'Link pessoal',source:'Minha biblioteca'});assign();drawGroups();drawSignposts();$('links').value='';$('importer').close();favorites=false;$('q').value='';$('filter').value=String(g);switchView('list');say(pending.length+(persisted?' links adicionados':' links disponíveis apenas nesta sessão'))};

drawGroups();drawSignposts();switchView('map');reset();
new ResizeObserver(()=>{layout();if(anchor)placeCard()}).observe(view);
mq.addEventListener('change',()=>{data.forEach((_,i)=>renderCountryPage(i));layout();if(anchor)placeCard()});
window.addEventListener('resize',()=>{layout();if(anchor)placeCard()});
