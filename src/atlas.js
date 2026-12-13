'use strict';
const $=id=>document.getElementById(id), $map=$('map-view'), $list=$('list-view'), view=$('viewport'), world=$('world'), groupsEl=$('groups'), card=$('card');
const data=JSON.parse($('catalog').textContent), mq=matchMedia('(max-width:740px)'), rm=matchMedia('(prefers-reduced-motion:reduce)');
const read=(key,def)=>{try{return JSON.parse(localStorage.getItem('ilgh.'+key))??def}catch{return def}};
const keep=(key,value)=>{try{localStorage.setItem('ilgh.'+key,JSON.stringify(value));return true}catch{return false}};
const slugRx=/^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9._-]+$/i;
const extra=read('links',[]), savedArr=read('favorites',[]), saved=new Set(Array.isArray(savedArr)?savedArr:[]);
const personal=Array.isArray(extra)?extra.filter(r=>r&&Number.isInteger(r.g)&&data[r.g]&&slugRx.test(r.slug)&&typeof r.desc==='string'):[];
for(const r of personal){if(!data.some(g=>g.repos.some(x=>x.slug.toLowerCase()===r.slug.toLowerCase())))data[r.g].repos.push({name:r.slug.split('/')[1],slug:r.slug,tech:'Link pessoal',desc:r.desc,source:'Minha biblioteca'})}
let repos=[];function assign(){repos=data.flatMap((g,i)=>g.repos.map(r=>{r.g=i;return r}))}assign();
const idx=n=>String(n+1).padStart(2,'0'), norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const ns='http://www.w3.org/2000/svg';function svg(kind,attrs){const s=document.createElementNS(ns,kind);for(const [k,v] of Object.entries(attrs||{}))s.setAttribute(k,v);return s}
function icon(id){const s=svg('svg',{'aria-hidden':'true'});s.append(svg('use',{href:'#'+id}));return s}
const nameOf=i=>data[i].name;
for(const [i,g] of data.entries()){for(const id of ['jump','filter','import-group'])$(id).add(new Option(idx(i)+'  '+g.name,String(i)))}
let tab='map', favorites=false, zoom=1, panX=0,panY=0, base=1, W=1600,H=800,manualMotion=read('motion',true)!==false;
let contentBounds=null;let anchor=null,record=null,pinned=false,closeTimer=0,guardFocus=false,regionEls=[],leafMeta=new Map(),routeSpec=new Map(),drag=null,elDrag=null,frame=0,lastPar=[0,0],suppressClick=0;
function emptyLayout(){return{center:null,regions:{},leaves:{},routes:{}}}
const routeKeyRx=/^(r:\d+|l:[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9._-]+)$/i;
function loadLayout(){const raw=read('layout',null),out=emptyLayout();if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;if(raw.center&&Number.isFinite(raw.center.dx)&&Number.isFinite(raw.center.dy))out.center={dx:raw.center.dx,dy:raw.center.dy};if(raw.regions&&typeof raw.regions==='object'){for(const [k,v] of Object.entries(raw.regions)){if(/^\d+$/.test(k)&&v&&Number.isFinite(v.dx)&&Number.isFinite(v.dy))out.regions[k]={dx:v.dx,dy:v.dy}}}if(raw.leaves&&typeof raw.leaves==='object'){for(const [k,v] of Object.entries(raw.leaves)){if(slugRx.test(k)&&v&&Number.isFinite(v.x)&&Number.isFinite(v.y))out.leaves[k]={x:v.x,y:v.y}}}if(raw.routes&&typeof raw.routes==='object'){for(const [k,v] of Object.entries(raw.routes)){if(routeKeyRx.test(k)&&v&&Number.isFinite(v.dx)&&Number.isFinite(v.dy))out.routes[k]={dx:v.dx,dy:v.dy}}}return out}
let userLayout=loadLayout();
function saveLayout(){const has=!!userLayout.center||Object.keys(userLayout.regions).length||Object.keys(userLayout.leaves).length||Object.keys(userLayout.routes).length;if(has)keep('layout',userLayout);else{try{localStorage.removeItem('ilgh.layout')}catch{}}}
function worldScale(){return base*zoom||1}
function applyCenter(){const cx=mq.matches?0:(userLayout.center?.dx||0),cy=mq.matches?0:(userLayout.center?.dy||0);vignette.style.setProperty('--cx',cx+'px');vignette.style.setProperty('--cy',cy+'px');$('hub').style.setProperty('--cx',cx+'px');$('hub').style.setProperty('--cy',cy+'px')}
function say(t){$('live').textContent=t}
const vignette=$('plate'),paper=$('paper-field'),coasts=[...paper.querySelectorAll('.coast')],freeEl=$('free-leaves');$('atlas-print').setAttribute('href',vignette.getAttribute('src'));$('hub-art').src=vignette.getAttribute('src');
function gridAt(x,y,step){const grid=paper.querySelector('.gridlines');grid.style.backgroundSize=step+'px '+step+'px';grid.style.backgroundPosition=(x%step)+'px '+(y%step)+'px'}
function motionOn(){return manualMotion&&!rm.matches}
function motionUI(){const on=motionOn();$('motion').setAttribute('aria-pressed',String(on));$('motion').querySelector('span').textContent=on?'Parallax ligado':'Parallax desligado';$('motion').disabled=rm.matches;$('motion').title=rm.matches?'Reduzido pela preferência de movimento do sistema':'Alternar o efeito de profundidade';if(!on){lastPar=[0,0];vignette.style.setProperty('--px','0px');vignette.style.setProperty('--py','0px');$('hub').style.setProperty('--px','0px');$('hub').style.setProperty('--py','0px');coasts.forEach(c=>c.style.transform='none')}}
function par(x,y){if(!motionOn())return;lastPar=[x,y];if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(!motionOn())return;const [a,b]=lastPar;vignette.style.setProperty('--px',(6*a)+'px');vignette.style.setProperty('--py',(6*b)+'px');$('hub').style.setProperty('--px',(2*a)+'px');$('hub').style.setProperty('--py',(2*b)+'px');const ct='translate3d('+(-10*a)+'px,'+(-10*b)+'px,0)';coasts.forEach(c=>c.style.transform=ct)})}
$('motion').onclick=()=>{manualMotion=!manualMotion;keep('motion',manualMotion);motionUI()};rm.addEventListener('change',motionUI);motionUI();
function closeCard(restore=false){clearTimeout(closeTimer);const old=anchor;if(old)old.setAttribute('aria-expanded','false');card.hidden=true;anchor=null;record=null;pinned=false;if(restore&&old?.isConnected){guardFocus=true;old.focus({preventScroll:true});guardFocus=false}}
function laterClose(){clearTimeout(closeTimer);if(!pinned)closeTimer=setTimeout(()=>{if(!card.matches(':hover')&&!card.contains(document.activeElement)&&anchor!==document.activeElement)closeCard()},220)}
function placeCard(){if(!anchor||card.hidden)return;const a=anchor.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight,p=9;
let x=a.right+8,y=a.top-h*.23;if(x+w>innerWidth-p)x=a.left-w-8;if(x<p){x=a.left;y=a.bottom+6;if(y+h>innerHeight-p)y=a.top-h-6}
if(mq.matches){x=(innerWidth-w)/2;y=innerHeight-h-10}card.style.left=Math.max(p,Math.min(x,innerWidth-w-p))+'px';card.style.top=Math.max(p,Math.min(y,innerHeight-h-p))+'px'}
function saveUI(){if(!record)return;const v=saved.has(record.slug);$('save').setAttribute('aria-pressed',String(v));$('save').setAttribute('aria-label',v?'Remover dos favoritos':'Adicionar aos favoritos');$('save').title=$('save').getAttribute('aria-label')}
function openCard(el,r,lock=false){if(guardFocus)return;if(pinned&&!lock&&el!==anchor)return;clearTimeout(closeTimer);if(anchor&&anchor!==el)anchor.setAttribute('aria-expanded','false');anchor=el;record=r;pinned=lock||pinned;anchor.setAttribute('aria-expanded','true');
$('card-group').textContent=idx(r.g)+' / '+nameOf(r.g);$('card-title').textContent=r.name;$('card-slug').textContent=r.slug;$('card-desc').textContent=r.desc;$('card-tech').textContent=r.tech;$('card-source').textContent=r.source;$('card-link').href='https://github.com/'+r.slug;card.hidden=false;saveUI();placeCard()}
card.onpointerenter=()=>clearTimeout(closeTimer);card.onpointerleave=laterClose;card.onfocusin=()=>clearTimeout(closeTimer);card.onfocusout=e=>{if(!card.contains(e.relatedTarget)&&e.relatedTarget!==anchor&&!pinned)laterClose()};
$('close-card').onclick=()=>closeCard(true);
function bind(b,r){b.type='button';b.dataset.slug=r.slug;b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','card');b.setAttribute('aria-label',r.name+', ver ficha');b.classList.toggle('saved',saved.has(r.slug));
b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openCard(b,r,true);document.getElementById('card-link').focus({preventScroll:true})}};b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!drag&&!elDrag)openCard(b,r)};b.onpointerleave=laterClose;b.onfocus=()=>{if(!guardFocus&&!drag&&!elDrag){if(pinned&&anchor!==b)closeCard();openCard(b,r)}};b.onblur=e=>{if(!card.contains(e.relatedTarget)&&!pinned)laterClose()};b.onclick=e=>{if(e.detail!==0&&Date.now()<suppressClick)return;openCard(b,r,true);if(e.detail===0)$('card-link').focus({preventScroll:true})};
if(b.classList.contains('leaf')){b.onpointerdown=e=>{let ox=0,oy=0;startElementDrag(e,{onStart(ev){if(!userLayout.leaves[r.slug]){const br=b.getBoundingClientRect(),wr=world.getBoundingClientRect(),s=worldScale();detachLeaf(r.slug,(br.left-wr.left)/s,(br.top-wr.top)/s);try{b.setPointerCapture(ev.pointerId)}catch{}}ox=userLayout.leaves[r.slug].x;oy=userLayout.leaves[r.slug].y},onMove(dx,dy){const nx=ox+dx,ny=oy+dy;userLayout.leaves[r.slug]={x:nx,y:ny};b.style.left=nx+'px';b.style.top=ny+'px';drawRoutes()},onEnd(moved){if(moved){saveLayout();updateBounds()}}})}}}
function updateFav(){const count=repos.filter(r=>saved.has(r.slug)).length;$('fav-count').textContent=count;$('favorites').setAttribute('aria-pressed',String(favorites));document.querySelectorAll('[data-slug]').forEach(e=>e.classList.toggle('saved',saved.has(e.dataset.slug)))}
$('save').onclick=()=>{if(!record)return;const slug=record.slug;const had=saved.delete(slug);if(!had)saved.add(slug);const persisted=keep('favorites',[...saved]);saveUI();updateFav();say(persisted?(had?'Favorito removido':'Favorito salvo'):'Favoritos disponíveis apenas nesta sessão');if(favorites&&had){closeCard();renderLists()}};
function startElementDrag(e,opts){if(mq.matches||e.button!==0)return;e.stopPropagation();const target=opts.captureEl||e.currentTarget;elDrag={id:e.pointerId,x0:e.clientX,y0:e.clientY,moved:false,target,opts};try{target.setPointerCapture(e.pointerId)}catch{}}
window.addEventListener('pointermove',e=>{if(!elDrag||elDrag.id!==e.pointerId)return;const dx=e.clientX-elDrag.x0,dy=e.clientY-elDrag.y0;if(!elDrag.moved&&Math.hypot(dx,dy)<=4)return;if(!elDrag.moved){elDrag.moved=true;closeCard();elDrag.target.classList.add('dragging');elDrag.opts.onStart?.(e)}const s=worldScale();elDrag.opts.onMove(dx/s,dy/s,e)});
function finishElementDrag(e){if(!elDrag||elDrag.id!==e.pointerId)return;const d=elDrag;elDrag=null;d.target.classList.remove('dragging');try{if(d.target.hasPointerCapture(e.pointerId))d.target.releasePointerCapture(e.pointerId)}catch{}if(d.moved){suppressClick=Date.now()+120;d.opts.onEnd?.(true)}else d.opts.onEnd?.(false)}
window.addEventListener('pointerup',finishElementDrag);window.addEventListener('pointercancel',finishElementDrag);
function regionAnchor(i){const s=regionEls[i];if(!s)return{x:HUB_X,y:HUB_Y};const left=s.offsetLeft+s.offsetWidth/2<HUB_X;return{x:s.offsetLeft+(left?s.offsetWidth-24:24),y:s.offsetTop+21}}
function detachLeaf(slug,x,y){const m=leafMeta.get(slug);if(!m)return;userLayout.leaves[slug]={x,y};m.el.classList.add('detached',data[m.r.g].color);m.el.style.left=x+'px';m.el.style.top=y+'px';if(m.el.parentElement!==freeEl)freeEl.append(m.el)}
function syncDetachedForViewport(){if(mq.matches){for(const m of leafMeta.values()){if(m.el.parentElement===freeEl){m.el.classList.remove('detached','verde','ocre','azul','coral');m.el.style.left='';m.el.style.top='';m.parentLeaves.append(m.el)}}}else{for(const [slug,pos] of Object.entries(userLayout.leaves)){if(leafMeta.has(slug))detachLeaf(slug,pos.x,pos.y)}}}
function bezierPath(sp,bend){const bx=(bend?.dx||0)*1.333,by=(bend?.dy||0)*1.333;return'M '+sp.sx+' '+sp.sy+' C '+(sp.c1x+bx)+' '+(sp.c1y+by)+', '+(sp.c2x+bx)+' '+(sp.c2y+by)+', '+sp.tx+' '+sp.ty}
function appendRoute(R,key,cls,sp){const d=bezierPath(sp,userLayout.routes[key]);const hit=svg('path',{class:'route-hit','data-route-key':key,d});const vis=svg('path',{class:cls,'data-route-key':key,d});R.append(hit,vis);routeSpec.set(key,{...sp,hitEl:hit,visEl:vis})}
function drawRoutes(){if(mq.matches)return;const R=$('routes');R.setAttribute('viewBox','0 0 '+W+' '+H);routeSpec.clear();const cdx=userLayout.center?.dx||0,cdy=userLayout.center?.dy||0,cx=HUB_X+cdx,cy=HUB_Y+cdy,orx=275,ory=225;R.replaceChildren(svg('ellipse',{class:'route-orbit',cx,cy,rx:orx,ry:ory}));
regionEls.forEach((s,i)=>{const {x:tx0,y:ty0}=regionAnchor(i);const ang=Math.atan2(ty0-cy,tx0-cx);const side=tx0>=cx?1:-1;const sx=cx+orx*Math.cos(ang),sy=cy+ory*Math.sin(ang);const {x:tx,y:ty}=regionAnchor(i);const pull=Math.max(95,Math.abs(tx-sx)*.42);appendRoute(R,'r:'+i,'route',{sx,sy,tx,ty,c1x:sx+side*pull,c1y:sy,c2x:tx-side*Math.max(80,pull*.8),c2y:ty});R.append(svg('circle',{class:'route-ring',cx:sx,cy:sy,r:3.6}))});
for(const el of freeEl.children){const m=leafMeta.get(el.dataset.slug);if(!m)continue;const {x:sx,y:sy}=regionAnchor(m.r.g),tx=el.offsetLeft+el.offsetWidth/2,ty=el.offsetTop+el.offsetHeight/2,span=Math.max(40,Math.abs(tx-sx)*.45),dir=tx>=sx?1:-1;appendRoute(R,'l:'+m.r.slug,'route leaf-route',{sx,sy,tx,ty,c1x:sx+dir*span,c1y:sy,c2x:tx-dir*span,c2y:ty});R.append(svg('circle',{class:'route-ring',cx:tx,cy:ty,r:2.3}))}}
function updateBounds(){if(mq.matches||!regionEls.length)return;const xs=[],ys=[],rs=[],bs=[];for(const el of regionEls){xs.push(el.offsetLeft);ys.push(el.offsetTop);rs.push(el.offsetLeft+el.offsetWidth);bs.push(el.offsetTop+el.offsetHeight)}for(const el of freeEl.children){xs.push(el.offsetLeft);ys.push(el.offsetTop);rs.push(el.offsetLeft+el.offsetWidth);bs.push(el.offsetTop+el.offsetHeight)}const cdx=userLayout.center?.dx||0,cdy=userLayout.center?.dy||0;xs.push(HUB_X+cdx-260);rs.push(HUB_X+cdx+260);ys.push(HUB_Y+cdy-230);bs.push(HUB_Y+cdy+260);contentBounds={left:Math.min(...xs),right:Math.max(...rs),top:Math.min(...ys),bottom:Math.max(...bs)}}

const WORLD_W=3800,WORLD_H=2200,HUB_X=1900,HUB_Y=1080;
const COUNTRY_POS=[[180,120,900],[1080,500,480],[1600,80,760],[2480,520,400],[2780,1500,820],[1240,1340,540],[2900,100,860],[2080,1360,440],[180,1460,800],[2560,980,680],[1620,1740,760],[420,940,780]];
function countryShape(i){let seed=i*7919+13;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
const pts=[],N=42;for(let k=0;k<N;k++){const a=k/N*Math.PI*2;const rx=50+(rnd()*10-5),ry=50+(rnd()*13-6.5);
pts.push((50+Math.cos(a)*rx*.98).toFixed(1)+','+(50+Math.sin(a)*ry*.96).toFixed(1))}
const sh=svg('svg',{class:'country-shape',viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':'true'});
sh.append(svg('polygon',{points:pts.join(' ')}));return sh}
function drawGroups(){groupsEl.replaceChildren();freeEl.replaceChildren();regionEls=[];leafMeta.clear();data.forEach((g,i)=>{const left=i<6,sec=node('section','region '+(left?'left ':'right ')+g.color);sec.setAttribute('aria-label',g.name);
const head=node('button','regionhead');head.type='button';head.title='Abrir '+g.name+' (arraste para mover no mapa)';head.setAttribute('aria-label',head.title);const seal=node('span','seal');seal.append(icon(g.icon));head.append(seal,node('span','num',idx(i)),node('span','gname',g.name));head.onclick=()=>{if(Date.now()<suppressClick)return;sailTo(i)};
head.onpointerdown=e=>{let ox=0,oy=0,bx=0,by=0;startElementDrag(e,{onStart(){const cur=userLayout.regions[String(i)]||{dx:0,dy:0};ox=cur.dx;oy=cur.dy;bx=sec.offsetLeft-ox;by=sec.offsetTop-oy},onMove(dx,dy){const nx=ox+dx,ny=oy+dy;userLayout.regions[String(i)]={dx:nx,dy:ny};sec.style.left=(bx+nx)+'px';sec.style.top=(by+ny)+'px';drawRoutes()},onEnd(moved){if(moved){saveLayout();updateBounds()}}})};
sec.style.width=COUNTRY_POS[i][2]+'px';sec.append(countryShape(i));const leaves=node('div','leaves');g.repos.forEach(r=>{const b=node('button','leaf',r.name);bind(b,r);leaves.append(b);leafMeta.set(r.slug,{el:b,r,parentLeaves:leaves})});sec.append(head,leaves);groupsEl.append(sec);regionEls.push(sec)});syncDetachedForViewport()}
function layout(){applyCenter();syncDetachedForViewport();if(mq.matches){view.style.height='';world.style.transform='';gridAt(0,-view.scrollTop,75);return}
if(view.scrollTop)view.scrollTop=0;
base=1;W=WORLD_W;H=WORLD_H;world.style.width=W+'px';world.style.height=H+'px';
regionEls.forEach((s,i)=>{const [x,y]=COUNTRY_POS[i],off=userLayout.regions[String(i)]||{dx:0,dy:0};s.style.left=(x+off.dx)+'px';s.style.top=(y+off.dy)+'px'});
drawRoutes();updateBounds();camera()}
function fitZoom(){return Math.min(view.clientWidth/WORLD_W,view.clientHeight/WORLD_H)*.99}
function camera(){if(mq.matches){gridAt(0,-view.scrollTop,75);return}const vw=view.clientWidth,vh=view.clientHeight,s=base*zoom;const bx=Math.max(0,(W*s-vw)/2)+vw*.22,by=Math.max(0,(H*s-vh)/2)+vh*.22;panX=Math.max(-bx,Math.min(bx,panX));panY=Math.max(-by,Math.min(by,panY));
if(contentBounds){function limit(offset,span,worldSpan,low,high){const a=span/2+(low-worldSpan/2)*s,b=span/2+(high-worldSpan/2)*s,keep=Math.min(span*.75,(b-a)*.75);return Math.max(Math.min(0,keep-b),Math.min(Math.max(0,span-keep-a),offset))}
panX=limit(panX,vw,W,contentBounds.left,contentBounds.right);panY=limit(panY,vh,H,contentBounds.top,contentBounds.bottom)}
gridAt(vw/2+panX,vh/2+panY,105*s);world.style.transform='translate('+(vw/2+panX)+'px,'+(vh/2+panY)+'px) scale('+s+') translate('+(-W/2)+'px,'+(-H/2)+'px)';$('scale').textContent=Math.round(zoom*100)+'%';$('minus').disabled=zoom<=.22;$('plus').disabled=zoom>=2.5}
function zoomTo(z,px=0,py=0){closeCard();const next=Math.min(2.5,Math.max(.22,z)), ratio=next/zoom;panX=px-(px-panX)*ratio;panY=py-(py-panY)*ratio;zoom=next;camera()}
function reset(){closeCard();zoom=mq.matches?1:fitZoom();panX=panY=0;$('jump').value='';if(mq.matches)view.scrollTo(0,0);camera()}
function jump(i){if(i===''||i==null){reset();return}i=Number(i);const s=regionEls[i];if(!s)return;closeCard();if(tab==='list')switchView('map');$('jump').value=String(i);if(!mq.matches){sailTo(i);return}
if(mq.matches){s.scrollIntoView({block:'center',behavior:'instant'})}else{zoom=Math.min(1.15,Math.max(fitZoom(),view.clientWidth/(s.offsetWidth+240)));panX=(W/2-s.offsetLeft-s.offsetWidth/2)*base*zoom;panY=(H/2-s.offsetTop-s.offsetHeight/2)*base*zoom;camera()}say('Categoria '+nameOf(i)+', '+data[i].repos.length+' repositórios')}
$('jump').onchange=e=>jump(e.target.value);$('plus').onclick=()=>zoomTo(zoom+.2);$('minus').onclick=()=>zoomTo(zoom-.2);$('home').onclick=reset;
view.addEventListener('wheel',e=>{if(mq.matches||!(e.ctrlKey||e.metaKey))return;e.preventDefault();const v=view.getBoundingClientRect();zoomTo(zoom*(e.deltaY<0?1.12:1/1.12),e.clientX-v.left-v.width/2,e.clientY-v.top-v.height/2)},{passive:false});
function dragCenter(e){let ox=0,oy=0;startElementDrag(e,{captureEl:view,onStart(){ox=userLayout.center?.dx||0;oy=userLayout.center?.dy||0},onMove(dx,dy){userLayout.center={dx:ox+dx,dy:oy+dy};applyCenter();drawRoutes()},onEnd(moved){if(moved){saveLayout();updateBounds()}}})}
$('hub').onpointerdown=dragCenter;
$('routes').addEventListener('pointerdown',e=>{if(!e.target.classList?.contains('route-hit'))return;const key=e.target.dataset.routeKey,sp=routeSpec.get(key);if(!sp)return;let ox=0,oy=0;startElementDrag(e,{captureEl:e.target,onStart(){ox=userLayout.routes[key]?.dx||0;oy=userLayout.routes[key]?.dy||0;sp.visEl.classList.add('active')},onMove(dx,dy){const bend={dx:ox+dx,dy:oy+dy};userLayout.routes[key]=bend;const d=bezierPath(sp,bend);sp.hitEl.setAttribute('d',d);sp.visEl.setAttribute('d',d)},onEnd(moved){sp.visEl.classList.remove('active');if(moved)saveLayout()}})});
$('routes').addEventListener('dblclick',e=>{if(!e.target.classList?.contains('route-hit'))return;const key=e.target.dataset.routeKey;if(userLayout.routes[key]){delete userLayout.routes[key];saveLayout();drawRoutes()}});
function resetLayout(){userLayout=emptyLayout();saveLayout();drawGroups();layout();reset();say('Posições do mapa restauradas')}
$('reset-layout').onclick=resetLayout;
view.onpointerdown=e=>{if(mq.matches||e.button!==0||e.target.closest('button,.route-hit,#hub'))return;const wr=world.getBoundingClientRect(),s=worldScale(),wx=(e.clientX-wr.left)/s,wy=(e.clientY-wr.top)/s,cx=HUB_X+(userLayout.center?.dx||0),cy=HUB_Y+(userLayout.center?.dy||0);if(((wx-cx)/235)**2+((wy-cy)/205)**2<=1){dragCenter(e);return}closeCard();drag={x:e.clientX,y:e.clientY,px:panX,py:panY,id:e.pointerId};view.setPointerCapture(e.pointerId);view.classList.add('drag')};
view.onpointermove=e=>{if(elDrag)return;if(drag&&drag.id===e.pointerId){panX=drag.px+e.clientX-drag.x;panY=drag.py+e.clientY-drag.y;camera()}else if(!mq.matches&&e.pointerType==='mouse'){const b=view.getBoundingClientRect();par((e.clientX-b.left)/b.width*2-1,(e.clientY-b.top)/b.height*2-1)}};
function endDrag(e){if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)suppressClick=Date.now()+80;drag=null;view.classList.remove('drag');if(view.hasPointerCapture(e.pointerId))view.releasePointerCapture(e.pointerId)}view.onpointerup=endDrag;view.onpointercancel=endDrag;view.onpointerleave=()=>par(0,0);
view.onkeydown=e=>{if(e.target!==view||mq.matches)return;if(e.key==='Home'){reset();e.preventDefault();return}const d={ArrowLeft:[55,0],ArrowRight:[-55,0],ArrowUp:[0,55],ArrowDown:[0,-55]}[e.key];if(d){e.preventDefault();panX+=d[0];panY+=d[1];camera()}if(e.key==='+'||e.key==='=')zoomTo(zoom+.25);if(e.key==='-')zoomTo(zoom-.25)};
function renderLists(){const q=norm($('q').value.trim()),filter=$('filter').value;const list=$('list-results');list.replaceChildren();let n=0;
data.forEach((g,i)=>{const found=g.repos.filter(r=>(filter===''||String(i)===filter)&&(!favorites||saved.has(r.slug))&&(!q||norm([r.name,r.slug,r.tech,r.desc,g.name,r.source].join(' ')).includes(q)));if(!found.length)return;n+=found.length;const s=node('section','list-group'),h=node('h2');h.append(node('small',null,idx(i)),document.createTextNode(g.name));s.append(h);
found.forEach(r=>{const b=node('button','row');b.append(node('strong',null,r.name),node('span',null,r.desc),node('small',null,r.tech));bind(b,r);s.append(b)});list.append(s)});
const empty=n===0;$('empty').hidden=!empty||tab!=='list';if(empty){$('empty-title').textContent=favorites&&!q?'Nenhum favorito nesta seleção':'Nenhum repositório encontrado';$('empty-desc').textContent=favorites&&!q?'Use o coração na ficha de um repositório para guardá-lo.':'Tente outra palavra ou limpe os filtros.'}
if(tab==='list')say(n+' repositórios encontrados');updateFav()}
function switchView(t){closeCard();tab=t;const map=t==='map';$('navigator').hidden=map;$list.hidden=map;$('empty').hidden=true;$('explore').setAttribute('aria-expanded',String(!map));$map.inert=!map;
if(map){favorites=false;$('q').value='';$('filter').value='';layout()}else{renderLists();$('tab-list').setAttribute('aria-pressed',String(!favorites));}updateFav()}
function openNavigator(focusSearch=false){switchView('list');if(focusSearch)$('q').focus({preventScroll:true});else $('tab-map').focus({preventScroll:true})}
function shutNavigator(){switchView('map');$('explore').focus({preventScroll:true})}
$('explore').onclick=()=>{if(tab==='list')shutNavigator();else openNavigator(!mq.matches)};
$('tab-map').onclick=shutNavigator;
const fs=$('fs');fs.hidden=!document.fullscreenEnabled;function fsState(){const on=!!document.fullscreenElement;fs.setAttribute('aria-pressed',String(on));fs.title=on?'Sair da tela cheia':'Entrar em tela cheia';fs.setAttribute('aria-label',fs.title)}fs.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{say('O navegador impediu a tela cheia. O mapa continua ocupando a janela.')}};document.addEventListener('fullscreenchange',()=>{fsState();layout()});
$('tab-list').onclick=()=>{favorites=false;$('q').value='';$('filter').value='';switchView('list')};$('favorites').onclick=()=>{favorites=!favorites;$('q').value='';$('filter').value='';switchView('list')};
$('q').oninput=()=>{switchView('list')};$('filter').onchange=()=>{closeCard();renderLists()};$('clear').onclick=()=>{favorites=false;$('q').value='';$('filter').value='';switchView('list')};
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!$('importer').open){openNavigator(true);$('q').select()}}else if(e.key==='Escape'&&!card.hidden){e.preventDefault();closeCard(true)}else if(e.key==='Escape'&&!$('port').hidden&&!$('importer').open){e.preventDefault();closePort()}else if(e.key==='Escape'&&tab==='list'&&!$('importer').open){e.preventDefault();shutNavigator()}});
document.addEventListener('pointerdown',e=>{if(anchor&&!card.contains(e.target)&&!anchor.contains(e.target)&&!e.target.closest('[data-slug]'))closeCard()});
view.addEventListener('scroll',()=>{if(anchor&&!pinned)closeCard();else if(anchor)placeCard();if(mq.matches&&tab==='map'){gridAt(0,-view.scrollTop,75);par(0,Math.min(1,view.scrollTop/150)) }},{passive:true});
$('drawer-scroll').addEventListener('scroll',()=>{if(anchor)closeCard()},{passive:true});$('add').onclick=()=>{closeCard();$('import-msg').textContent='';$('importer').showModal()};$('cancel').onclick=()=>$('importer').close();
$('import-form').onsubmit=e=>{e.preventDefault();const lines=$('links').value.trim().split(/\r?\n/),g=Number($('import-group').value),pending=[],known=new Set(repos.map(r=>r.slug.toLowerCase()));
for(const [i,l] of lines.entries()){if(!l.trim())continue;const [uri,...desc]=l.split('|');let u;try{u=new URL(uri.trim())}catch{}const s=u?.pathname.replace(/^\/|\/$/g,'').replace(/\.git$/i,'');if(!u||u.protocol!=='https:'||u.hostname!=='github.com'||u.port||u.username||u.password||!slugRx.test(s)){ $('import-msg').textContent='Confira a linha '+(i+1)+'. Use https://github.com/dono/repositorio.';return}if(known.has(s.toLowerCase()))continue;known.add(s.toLowerCase());pending.push({slug:s,desc:desc.join('|').trim()||'Link pessoal adicionado sem descrição.',g})}
if(!pending.length){$('import-msg').textContent='Esses repositórios já estão no atlas.';return}personal.push(...pending);const persisted=keep('links',personal);for(const p of pending)data[g].repos.push({name:p.slug.split('/')[1],slug:p.slug,desc:p.desc,tech:'Link pessoal',source:'Minha biblioteca'});assign();drawGroups();$('links').value='';$('importer').close();favorites=false;$('q').value='';$('filter').value=String(g);switchView('list');say(pending.length+(persisted?' links adicionados':' links disponíveis apenas nesta sessão'))};

/* Porto da categoria: maré náutica + cards grandes com todos os detalhes. */
let portIndex=null,portBusy=false;
function portCard(r,i){const c=node('article','port-card');c.style.setProperty('--i',Math.min(i,18));
const head=node('header'),title=node('h3',null,r.name),fav=node('button','port-fav');fav.type='button';fav.dataset.slug=r.slug;fav.append(icon('heart'));
const syncFav=()=>{const v=saved.has(r.slug);fav.setAttribute('aria-pressed',String(v));fav.setAttribute('aria-label',(v?'Remover ':'Favoritar ')+r.name);fav.title=fav.getAttribute('aria-label')};syncFav();
fav.onclick=()=>{const had=saved.delete(r.slug);if(!had)saved.add(r.slug);keep('favorites',[...saved]);syncFav();updateFav();say(had?'Favorito removido':'Favorito salvo')};
head.append(title,fav);
const meta=node('div','port-meta'),dl=node('dl');
for(const [k,v] of [['Tecnologia ou área',r.tech],['Origem',r.source]]){const d=node('div');d.append(node('dt',null,k),node('dd',null,v));dl.append(d)}
meta.append(dl);
const open=node('a','port-open','Abrir no GitHub ');open.href='https://github.com/'+r.slug;open.target='_blank';open.rel='noopener noreferrer';open.append(icon('external'));
c.append(head,node('p','port-slug',r.slug),node('p','port-desc',r.desc),meta,open);return c}
function renderPort(){const g=data[portIndex],q=norm($('port-q').value.trim());
const found=g.repos.filter(r=>!q||norm([r.name,r.slug,r.tech,r.desc,r.source].join(' ')).includes(q));
$('port-grid').replaceChildren(...found.map(portCard));$('port-empty').hidden=found.length>0;
$('port-count').textContent=found.length===g.repos.length?g.repos.length+' repositórios ancorados aqui':found.length+' de '+g.repos.length+' repositórios'}
function sail(label,mid,done){const tide=$('tide');if(rm.matches){mid();done&&done();return}
$('tide-label').textContent=label;tide.className='tide sailing';portBusy=true;
setTimeout(mid,560);setTimeout(()=>{tide.className='tide ebb';setTimeout(()=>{tide.className='tide';portBusy=false;done&&done()},820)},980)}
function openPort(i){if(portBusy)return;closeCard();portIndex=i;const g=data[i],port=$('port');
port.className='port '+g.color;$('port-num').textContent='Categoria '+idx(i)+' de '+String(data.length).padStart(2,'0');
$('port-title').textContent=g.name;$('port-seal').replaceChildren(icon(g.icon));$('port-q').value='';renderPort();
sail('Navegando para '+g.name+'…',()=>{port.hidden=false;port.scrollTop=0},()=>{$('port-back').focus({preventScroll:true})});
say('Categoria '+g.name+', '+g.repos.length+' repositórios')}
function closePort(){if(portBusy||$('port').hidden)return;
sail('Voltando ao mapa…',()=>{$('port').hidden=true;portIndex=null;layout();boatHome()},()=>{const h=regionEls[Number($('jump').value)]?.querySelector('.regionhead');(h||$('explore')).focus({preventScroll:true})})}
$('port-back').onclick=closePort;$('port-q').oninput=renderPort;
$('port-clear').onclick=()=>{$('port-q').value='';renderPort();$('port-q').focus()};


/* Placas de madeira e barquinho: clicar numa placa navega até o país. */
const boatEl=$('boat');let boatPos={x:HUB_X-40,y:HUB_Y+380},boatAnim=0,sailing=false;
function placeBoat(x,y,heading){boatPos={x,y};const flip=heading!=null&&Math.cos(heading)<0;
boatEl.style.transform='translate('+(x-60)+'px,'+(y-48)+'px)'+(flip?' scaleX(-1)':'');
boatEl.classList.toggle('sailing-boat',sailing)}
function boatHome(){if(mq.matches)return;const from={...boatPos},to={x:HUB_X-40,y:HUB_Y+380},t0=performance.now();
cancelAnimationFrame(boatAnim);sailing=true;
const step=t=>{const k=Math.min(1,(t-t0)/900),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
placeBoat(from.x+(to.x-from.x)*e,from.y+(to.y-from.y)*e,Math.atan2(to.y-from.y,to.x-from.x));
if(k<1)boatAnim=requestAnimationFrame(step);else{sailing=false;placeBoat(to.x,to.y,0)}};boatAnim=requestAnimationFrame(step)}
function sailTo(i){if(sailing||portBusy)return;closeCard();const s=regionEls[i];if(!s)return;
if(mq.matches){openPort(i);return}
const cx=s.offsetLeft+s.offsetWidth/2,cy=s.offsetTop+s.offsetHeight/2;
const dx=cx-HUB_X,dy=cy-HUB_Y,d=Math.hypot(dx,dy)||1;
const dest={x:cx-dx/d*(s.offsetWidth/2+90),y:cy-dy/d*(s.offsetHeight/2+70)};
const from={...boatPos},mx=(from.x+dest.x)/2,my=(from.y+dest.y)/2;
const px=-(dest.y-from.y),py=(dest.x-from.x),pl=Math.hypot(px,py)||1,bend=Math.min(260,Math.hypot(dest.x-from.x,dest.y-from.y)*.18);
const ctrl={x:mx+px/pl*bend,y:my+py/pl*bend};
const z0=zoom,z1=.82,t0=performance.now(),dur=1700;sailing=true;say('Navegando para '+nameOf(i)+'…');
cancelAnimationFrame(boatAnim);
const step=t=>{const k=Math.min(1,(t-t0)/dur),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,u=1-e;
const x=u*u*from.x+2*u*e*ctrl.x+e*e*dest.x,y=u*u*from.y+2*u*e*ctrl.y+e*e*dest.y;
const hx=2*u*(ctrl.x-from.x)+2*e*(dest.x-ctrl.x),hy=2*u*(ctrl.y-from.y)+2*e*(dest.y-ctrl.y);
zoom=z0+(z1-z0)*e;panX=(WORLD_W/2-x)*zoom;panY=(WORLD_H/2-y)*zoom;camera();
placeBoat(x,y,Math.atan2(hy,hx));
if(k<1)boatAnim=requestAnimationFrame(step);else{sailing=false;placeBoat(dest.x,dest.y,Math.atan2(hy,hx));openPort(i)}};
boatAnim=requestAnimationFrame(step)}
function drawSignpost(){const sp=$('signpost');sp.replaceChildren();
const left=[],right=[];data.forEach((g,i)=>{const [x,y,w]=COUNTRY_POS[i];(x+w/2<HUB_X?left:right).push(i)});
const place=(list,side)=>{list.sort((a,b)=>COUNTRY_POS[a][1]-COUNTRY_POS[b][1]);
list.forEach((i,k)=>{const g=data[i],b=node('button','plank '+(side<0?'plank-left':'plank-right'));
b.type='button';b.title='Navegar para '+g.name;
b.append(node('span','plank-name',g.name),node('span','plank-count',String(g.repos.length)));
b.style.left=(side<0?HUB_X-560:HUB_X+240)+'px';
b.style.top=(HUB_Y-240+k*88)+'px';
b.onclick=()=>sailTo(i);sp.append(b)})};
place(left,-1);place(right,1);
const post=node('div','signpost-post');post.style.left=(HUB_X-9)+'px';post.style.top=(HUB_Y+205)+'px';sp.append(post)}

drawGroups();drawSignpost();placeBoat(boatPos.x,boatPos.y,0);switchView('map');reset();new ResizeObserver(()=>{layout();if(anchor)placeCard()}).observe(view);mq.addEventListener('change',()=>switchView(tab));window.addEventListener('resize',()=>{layout();if(anchor)placeCard()});
