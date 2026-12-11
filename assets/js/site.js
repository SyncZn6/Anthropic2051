/* Anthropic 2051 · concept fictif d'exercice scolaire, non affilié à Anthropic */
(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];

/* ---- horloge : Paris, année 2051 ---- */
function tick(){
  const d=new Date(), t=d.toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'});
  const j=d.toLocaleDateString('fr-FR',{timeZone:'Europe/Paris',day:'2-digit',month:'2-digit'});
  $$('.clock').forEach(c=>c.innerHTML=`PAR <b>${t}</b> · ${j}.2051`);
}
tick(); setInterval(tick,15000);

/* ---- en-tête : chaque bloc prend la teinte du fond qu'il survole, et le lien de la section en cours est marqué ---- */
const top=$('.top');
const hblocks=top?[top]:[];
const spyL=$$('[data-spy]'),spyT=spyL.map(a=>document.getElementById(a.dataset.spy));
function tonePoint(el){
  const r=el.getBoundingClientRect(),x=innerWidth*.5,y=r.top+r.height/2;
  const hit=document.elementsFromPoint(x,y).find(n=>!n.closest('.top,.hpm,.cur,.pt,.overlay'));
  if(!hit)return 'light';
  if(hit.closest('.fhero.light'))return 'lightglass';
  if(hit.closest('.hero,.fhero'))return 'glass';
  if(hit.closest('[data-dark]'))return 'dark';
  return 'light';
}
let hq=false;
let toneT=0,toneP=0;
function headerUpdate(){
  hq=false;if(!top)return;
  const nowT=performance.now();if(nowT-toneT>90){toneT=nowT;hblocks.forEach(b=>{const t=tonePoint(b);if(b.dataset.tone!==t)b.dataset.tone=t})}else if(!toneP){toneP=setTimeout(()=>{toneP=0;headerUpdate()},100)}
  let act=-1;spyT.forEach((t,i)=>{if(t&&t.getBoundingClientRect().top<innerHeight*.4)act=i});
  spyL.forEach((a,i)=>a.classList.toggle('act',i===act));
  moveBar(act);
}
/* barre orange unique : un seul élément qui glisse (position + largeur) sous le lien de la section lue ; cachée en haut de page */
let hbar=null,barAct=-2;
if(spyL.length){const nav=spyL[0].closest('.hnav');if(nav){hbar=document.createElement('i');hbar.className='hbar';nav.appendChild(hbar)}}
function moveBar(act,force){
  if(!hbar)return;if(act===barAct&&!force)return;
  const first=barAct===-2||barAct===-1&&act>=0&&!hbar._on;barAct=act;
  if(act<0){hbar.style.opacity='0';hbar._on=false;return}
  const a=spyL[act];
  if(!hbar._on){hbar.style.transition='none';}
  hbar.style.width=a.offsetWidth+'px';hbar.style.transform='translateX('+a.offsetLeft+'px)';hbar.style.opacity='1';
  if(!hbar._on){void hbar.offsetWidth;hbar.style.transition='';hbar._on=true}
}
addEventListener('resize',()=>moveBar(barAct,true));
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>moveBar(barAct,true));
let hLast=0;const headerSoon=()=>{if(hq)return;hq=true;const w=Math.max(0,90-(performance.now()-hLast));setTimeout(()=>requestAnimationFrame(()=>{hLast=performance.now();headerUpdate()}),w)};
addEventListener('scroll',headerSoon,{passive:true});addEventListener('resize',headerSoon);
headerSoon();setTimeout(headerUpdate,400);

/* ---- menu ---- */
const ov=$('.overlay');
$$('[data-menu]').forEach(b=>b.addEventListener('click',()=>ov&&ov.classList.toggle('open')));
addEventListener('keydown',e=>{if(e.key==='Escape'&&ov)ov.classList.remove('open')});

/* ---- grille + cases qui se floutent et se voilent de blanc ----
   chaque case active suit une rampe lineaire : elle monte, tient un court instant, redescend.
   Rien ne bascule d'un coup, et plusieurs cases sont a des stades differents en meme temps. */
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* le dessin des traits ne se joue que quand on arrive par la transition de page ; au chargement direct la grille est là tout de suite */
let NAV_BACK=false;try{const n=performance.getEntriesByType('navigation')[0];NAV_BACK=!!n&&n.type==='back_forward'}catch(e){}
let PT_ARRIVE=NAV_BACK;try{PT_ARRIVE=PT_ARRIVE||!!sessionStorage.getItem('tz-pt')}catch(e){}
const sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};/* courbe douce : départ et arrivée sans à-coup */
/* le flou s'installe d'abord, le blanc le rejoint ensuite ; à la descente le blanc part avant le flou */
const steps=u=>{const m=Math.min(1,Math.min(u,1-u)/.4);return {b:sm(m),w:sm((m-.25)/.75)}};
const paint=(c,u)=>{const v=steps(u);c.style.setProperty('--p',v.b.toFixed(3));c.style.setProperty('--pw',v.w.toFixed(3))};
/* logos du heros : l'encre est centree dans un bloc de 3 colonnes (colonnes 2 a 4), et dans sa rangee.
   Si le logo est plus large que le bloc, on le reduit pour qu'il y tienne avec une marge. */
function alignMarks(g){
  const c=g._c,hero=g.parentElement;if(!c||!hero)return;
  $$('.mark',hero).forEach(m=>{
    const svg=m.querySelector('svg');if(!svg)return;
    if(m.dataset.l===undefined){m.dataset.l=m.style.left;m.dataset.t=m.style.top;m.dataset.h=m.style.height}
    m.style.left=m.dataset.l;m.style.top=m.dataset.t;m.style.height=m.dataset.h;
    const ink=()=>{const hr=hero.getBoundingClientRect();let bb=null;
      svg.querySelectorAll('text,path').forEach(n=>{const b=n.getBoundingClientRect();if(!b.width||!b.height)return;
        bb=bb?{l:Math.min(bb.l,b.left),t:Math.min(bb.t,b.top),r:Math.max(bb.r,b.right),b:Math.max(bb.b,b.bottom)}:{l:b.left,t:b.top,r:b.right,b:b.bottom}});
      return bb&&{l:bb.l-hr.left,t:bb.t-hr.top,w:bb.r-bb.l,h:bb.b-bb.t}};
    let k=ink();if(!k)return;
    const maxW=c*2.7;
    if(k.w>maxW){m.style.height=(m.getBoundingClientRect().height*maxW/k.w)+'px';k=ink();if(!k)return}
    const row=Math.max(0,Math.floor((k.t+k.h/2)/c));
    const L=c*(+m.dataset.cx||2.5)-k.w/2,T=k.h<c?row*c+(c-k.h)/2:row*c;
    m.style.left=(parseFloat(getComputedStyle(m).left)+(L-k.l))+'px';
    m.style.top=(parseFloat(getComputedStyle(m).top)+(T-k.t))+'px';
  });
}
$$('.grid-fx').forEach(g=>{
  const cols0=+g.dataset.cols||9, nMax=(+g.dataset.n||3)+1;
  const fixed=(g.dataset.fixed||'').split(',').filter(Boolean).map(Number);
  const WHITES=[.05,.09,.15];
  let cells=[],act=[],raf=0,vis=true,nextSpawn=0,lastW=0,lastH=0,rzT=0;
  /* trait irregulier : grandes taches douces entre 53 % et 100 % de l'opacite, comme dans l'outil Grille */
  function lineField(){const gx=5,gy=4,L=[];for(let k=0;k<gx*gy;k++)L.push(Math.random()<.45?.53+Math.random()*.12:.8+Math.random()*.2);
    return (x,y)=>{const fx=x*(gx-1),fy=y*(gy-1),ix=Math.min(gx-2,fx|0),iy=Math.min(gy-2,fy|0),tx=fx-ix,ty=fy-iy;
      const a=L[iy*gx+ix],b=L[iy*gx+ix+1],c=L[(iy+1)*gx+ix],d=L[(iy+1)*gx+ix+1];return (a*(1-tx)+b*tx)*(1-ty)+(c*(1-tx)+d*tx)*ty}}
  function spawn(c,phase){
    const dur=4800+Math.random()*2400;
    c.style.setProperty('--w',WHITES[Math.floor(Math.random()*WHITES.length)]);
    c.classList.add('on');
    act.push({c,t0:performance.now()-phase*dur,dur});
  }
  function spawnFree(phase){
    const free=cells.filter(c=>!c.classList.contains('on'));if(!free.length)return;
    spawn(free[Math.floor(Math.random()*free.length)],phase||0);
  }
  function tick(now){
    raf=0;if(!vis)return;
    for(let i=act.length-1;i>=0;i--){const a=act[i],u=(now-a.t0)/a.dur;
      if(u>=1){a.c.classList.remove('on');a.c.style.removeProperty('--p');a.c.style.removeProperty('--pw');a.c.style.removeProperty('--w');act.splice(i,1);continue}
      paint(a.c,u);}
    if(act.length<nMax&&now>=nextSpawn){spawnFree(0);nextSpawn=now+600+Math.random()*1400}
    raf=requestAnimationFrame(tick);
  }
  function start(){if(!raf&&vis&&!REDUCED)raf=requestAnimationFrame(tick)}
  /* traits entiers : chaque colonne se trace de haut en bas, chaque rangée de gauche à droite, l'une après l'autre.
     Leur opacité suit celle des cases (même masque irrégulier), donc rien ne change quand ils cèdent la place. */
  function drawLines(cols,rows,c){
    const ov=document.createElement('div');ov.className='ln';g.appendChild(ov);g.classList.add('draw');
    const A=i=>cells[i].style.getPropertyValue('--la')||1,col='rgba(var(--lr),calc(var(--lb)*';
    for(let x=1;x<=cols;x++){const el=document.createElement('i');
      const st=[];for(let r=0;r<rows;r++)st.push(col+A(r*cols+x-1)+')) '+((r+.5)/rows*100).toFixed(1)+'%');
      el.style.cssText=`left:${x*c-1}px;top:0;width:1px;height:${rows*c}px;background:linear-gradient(to bottom,${st.join(',')})`;
      el.style.setProperty('--dl',Math.round(850+(x-1)*140+Math.random()*100)+'ms');ov.appendChild(el)}
    for(let y=1;y<=rows;y++){const el=document.createElement('i');el.className='h';
      const st=[];for(let k=0;k<cols;k++)st.push(col+A((y-1)*cols+k)+')) '+((k+.5)/cols*100).toFixed(1)+'%');
      el.style.cssText=`top:${y*c-1}px;left:0;height:1px;width:${cols*c}px;background:linear-gradient(to right,${st.join(',')})`;
      el.style.setProperty('--dl',Math.round(1000+(y-1)*140+Math.random()*100)+'ms');ov.appendChild(el)}
    setTimeout(()=>{g.classList.remove('draw');ov.remove()},850+Math.max(cols,rows)*150+1300+600);
  }
  function build(){
    const local=g.hasAttribute('data-local'),soft=g.hasAttribute('data-soft');/* local : grille d'une vignette, alignée sur la grille dessinée dans l'image ; soft : flou plus léger */
    const cols=(innerWidth<700&&!local)?Math.max(3,Math.round(cols0/2)):cols0;
    if(!local&&g.parentElement.matches('.hero,.fhero')){const hero=g.parentElement,cc=hero.clientWidth/cols;hero.style.minHeight='';hero.style.height=(Math.max(4,Math.ceil((innerHeight-2)/cc))*cc)+'px'}
    const w=g.clientWidth,h=g.clientHeight,c=w/cols,rows=Math.ceil(h/c);
    lastW=innerWidth;lastH=innerHeight;
    g.style.gridTemplateColumns=`repeat(${cols},${c}px)`;g.style.gridAutoRows=c+'px';g.style.setProperty('--bl',Math.round((local?Math.max(4,c*.1):w*7/1200)*(soft?.3:1))+'px');
    g.innerHTML='';act=[];cells=[];const lf=lineField();
    for(let i=0;i<cols*rows;i++){const s=document.createElement('span');
      s.style.setProperty('--la',lf(((i%cols)+.5)/cols,(Math.floor(i/cols)+.5)/rows).toFixed(2));
      
      g.appendChild(s);cells.push(s)}
    /* depart : des cases deja en cours de route, pour que l'image ne soit jamais vide */
    const phases=[.5,.28,.72,.4,.62];
    if(fixed.length)fixed.forEach((i,k)=>cells[i]&&spawn(cells[i],phases[k%phases.length]));
    else for(let k=0;k<nMax;k++)spawnFree(phases[k%phases.length]);
    act.forEach(a=>paint(a.c,(performance.now()-a.t0)/a.dur));
    /* traits toujours affichés : plus de tracé animé (drawLines reste dispo mais n'est plus appelé) */
    nextSpawn=performance.now()+400;start();
    if(!local){g._c=c;document.documentElement.style.setProperty('--gc',c+'px');{const hh=g.parentElement.getBoundingClientRect().height;g.parentElement.style.setProperty('--gb',(hh-Math.floor(hh/c+.001)*c)+'px')}alignMarks(g)}
  }
  build();
  addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{if(innerWidth!==lastW||innerHeight>lastH+1)build()},120)});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(!g.hasAttribute("data-local"))alignMarks(g)});/* pas de reconstruction quand seule la hauteur change (barre d'adresse mobile) */
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis)start()}).observe(g);
  document.addEventListener('visibilitychange',()=>{vis=!document.hidden;if(vis)start()});
});

/* ---- transition de page : chaque carre est independant (flou + blanc), jamais d'ecran tout blanc ----
   Au depart, les carres montent vers le blanc chacun a son heure. On change de page des que la moitie environ
   a fini, et la page suivante reprend chaque carre la ou il en etait (meme graine) pour le faire redescendre. */
(function(){
  const root=document.documentElement,D=200,RD=380,SPREAD=100,NAV=D+SPREAD+30;/* on ne quitte la page que lorsque tous les carrés sont opaques : aucune coupure visible */
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;/* meme courbe que le CSS : cubic-bezier(.65,0,.35,1) ~ easeInOutCubic */
  let layer=null,delays=[];
  const clear=()=>{if(layer){layer.remove();layer=null}};
  function make(seed){
    clear();
    const W=root.clientWidth,cols=innerWidth<700?4:8,cs=W/cols,rg=rnd(seed);
    /* les carrés suivent la grille de la page de sport (.cx) : même taille, même position verticale */
    const hx=document.querySelector('.cx'),off=hx?(((hx.getBoundingClientRect().top%cs)+cs)%cs):0,rows=Math.ceil((innerHeight+cs)/cs)+1;
    layer=document.createElement('div');layer.className='pt';layer.setAttribute('aria-hidden','true');
    if(off){layer.style.inset='auto';layer.style.left='0';layer.style.width='100%';layer.style.top=(off-cs)+'px';layer.style.height=(rows*cs)+'px'}
    layer.style.gridTemplateColumns=`repeat(${cols},${cs}px)`;layer.style.gridAutoRows=cs+'px';layer.style.setProperty('--pt-d',D+'ms');
    delays=[];
    for(let i=0;i<cols*rows;i++){const s=document.createElement('span'),x=i%cols,y=Math.floor(i/cols),diag=(x+y)/(cols+rows);
      const d=Math.round((rg()*.7+diag*.3)*SPREAD),r=Math.round((rg()*.7+(1-diag)*.3)*SPREAD);
      delays.push(d);s.style.setProperty('--d',d+'ms');s.style.setProperty('--r',r+'ms');layer.appendChild(s)}
    document.body.appendChild(layer);return layer;
  }
  let info=null;try{const v=sessionStorage.getItem('tz-pt');if(v)info=JSON.parse(v);sessionStorage.removeItem('tz-pt')}catch(e){}
  /* arrivee : chaque carre repart de l'etat ou il se trouvait au depart, puis redescend a son heure.
     Retour / avance du navigateur ({back:true}) : on ne peut pas animer le depart, alors la page s'ouvre sous
     des carres tout blancs qui se retirent chacun a son heure. */
  function arrive(inf){
    make(inf.seed);layer.style.setProperty('--pt-d',RD+'ms');layer.classList.add('now');
    [...layer.children].forEach((s,i)=>{const t=NAV-delays[i],cl=v=>Math.max(0,Math.min(1,v));
      s.style.setProperty('--a',inf.back?1:ease(cl(t/(D*.6))).toFixed(3));s.style.setProperty('--aw',inf.back?1:ease(cl((t-D*.3)/(D*.7))).toFixed(3))});
    layer.offsetWidth;root.classList.remove('pt-cover');
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      layer.classList.remove('now');layer.offsetWidth;[...layer.children].forEach(s=>{s.style.removeProperty('--a');s.style.removeProperty('--aw')});
      setTimeout(clear,RD*1.1+SPREAD+200)}));
  }
  if(!info&&NAV_BACK)info={seed:1+Math.floor(Math.random()*1e9),back:true};
  /* on attend que la page soit prête (polices, images) avant de la dévoiler : l'animation reste fluide */
  const ready=()=>new Promise(r=>{const go=()=>r();setTimeout(go,500);
    Promise.all([document.fonts&&document.fonts.ready,new Promise(q=>{document.readyState==='complete'?q():addEventListener('load',q,{once:true})})]).then(go,go)});
  if(info&&!REDUCED)ready().then(()=>arrive(info));else root.classList.remove('pt-cover');
  /* retour arriere depuis le cache du navigateur : la page revient telle quelle, on rejoue l'arrivee */
  addEventListener('pageshow',e=>{if(!e.persisted)return;clear();root.classList.remove('pt-cover');if(!REDUCED)arrive({seed:1+Math.floor(Math.random()*1e9),back:true})});
  /* depart */
  document.addEventListener('click',e=>{
    if(REDUCED||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    const a=e.target.closest&&e.target.closest('a[href]');if(!a||(a.target&&a.target!=='_self')||a.hasAttribute('download'))return;
    let u;try{u=new URL(a.href,location.href)}catch(x){return}
    if(u.protocol!==location.protocol||(u.protocol!=='file:'&&u.host!==location.host))return;
    if(u.pathname===location.pathname&&u.search===location.search)return;/* ancre sur la meme page : defilement normal */
    e.preventDefault();
    const seed=1+Math.floor(Math.random()*1e9);
    make(seed);layer.offsetWidth;layer.classList.add('on');
    try{sessionStorage.setItem('tz-pt',JSON.stringify({seed}))}catch(x){}
    setTimeout(()=>{location.href=u.href},NAV);
  });
})();

/* ---- liste de valeurs (ref 2) ---- */
$$('.vlist').forEach(l=>{
  const cnt=$('.vcount',l.closest('section'));
  /* le numéro change chiffre par chiffre : l'ancien part en flou vers le haut (ou le bas), le nouveau arrive net de l'autre côté */
  /* le numéro est une bande de chiffres 0-9 par position, dans une fenêtre : la bande monte ou descend jusqu'au bon chiffre */
  const setCount=txt=>{
    if(!cnt)return;
    if(!cnt._v){
      cnt.innerHTML=[...txt].map(()=>'<span class="dg" style="display:inline-block;overflow:hidden;vertical-align:top;height:1.1em;padding:0;margin:-.125em 0;text-align:center"><span class="dr" style="display:block;transform:translateY(0)">'+[0,1,2,3,4,5,6,7,8,9].map(d=>'<span style="display:block;height:1.1em;line-height:1.1em">'+d+'</span>').join('')+'</span></span>').join('');
      const fit=()=>{const t=document.createElement('span');t.style.cssText='position:absolute;visibility:hidden;white-space:pre';cnt.appendChild(t);let m=0;for(let d=0;d<10;d++){t.textContent=d;m=Math.max(m,t.getBoundingClientRect().width)}t.remove();[...cnt.querySelectorAll('.dg')].forEach(g=>g.style.width='calc('+m+'px + .12em)')};
      fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
    }
    const first=!cnt._v;cnt._v=txt;
    [...cnt.querySelectorAll('.dr')].forEach((r,n)=>{
      r.style.transition=first||REDUCED?'none':'transform 900ms cubic-bezier(.65,0,.25,1) '+(n*80)+'ms';
      r.style.transform='translateY('+(-(+txt[n])*1.1)+'em)';
    });
  };
  /* toutes les valeurs sont visibles dès l'arrivée ; on choisit celle à lire en la survolant (ou en la focalisant au clavier) */
  const sec=l.closest('section'),items=$$('li',l),n=items.length;
  items.forEach(li=>{const h=$('h4',li);const words=h.textContent.trim().split(/\s+/);h.textContent='';h.classList.add('tsplit');
    words.forEach((w,k)=>{const a=document.createElement('span');a.className='sw';const i=document.createElement('span');i.className='si';i.textContent=w;i.style.setProperty('--dl',(k*55)+'ms');a.appendChild(i);h.appendChild(a);if(k<words.length-1)h.appendChild(document.createTextNode(' '))})});
  const vd=$('.vdesc',sec);
  let cur=-1;
  /* description : même animation que les titres du site (chaque mot monte de son masque), rejouée à chaque changement de valeur */
  const setDesc=(k,instant)=>{
    if(!vd)return;clearTimeout(vd._t);
    const put=()=>{
      const words=$('p',items[k]).textContent.trim().split(/\s+/);
      vd.classList.remove('in');vd.innerHTML='';vd.classList.add('tsplit');
      words.forEach((w,j)=>{const a=document.createElement('span');a.className='sw';const i=document.createElement('span');i.className='si';i.textContent=w;i.style.setProperty('--dl',(j*18)+'ms');a.appendChild(i);vd.appendChild(a);if(j<words.length-1)vd.appendChild(document.createTextNode(' '))});
      vd.classList.remove('sw2');void vd.offsetWidth;
      if(vd._show)vd.classList.add('in');
    };
    vd.classList.add('sw2');
    vd._t=setTimeout(put,instant?0:140);
  };
  const sel=k=>{
    if(k===cur)return;cur=k;
    items.forEach((li,j)=>li.classList.toggle('on',j===k));
    setCount(String(k+1).padStart(2,'0'));
    setDesc(k,cur===k&&vd&&vd.textContent==='');
  };
  items.forEach((li,k)=>{li.addEventListener('mouseenter',()=>sel(k));li.addEventListener('focus',()=>sel(k))});
  setCount('01');sel(0);
  new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){items.forEach((li,j)=>setTimeout(()=>{li.classList.add('shown');$('h4',li).classList.add('in')},j*90));if(vd){vd._show=true;vd.classList.add('in')}o.disconnect()}},{threshold:.25}).observe(sec);
});

/* ---- apparition au défilement ---- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.reveal').forEach(e=>io.observe(e));

/* ---- titres : chaque mot monte d'un masque en pivotant (comme ac3-studio.com), ligne après ligne ---- */
(function(){
  if(REDUCED)return;
  const els=[...$$('h1,h2')].filter(e=>!e.closest('header,footer,.menu'));
  els.forEach(h=>{
    h.classList.remove('reveal');h.classList.add('tsplit');
    const walk=n=>{[...n.childNodes].forEach(c=>{
      if(c.nodeType===3){
        const parts=c.textContent.split(/(\s+)/),f=document.createDocumentFragment();
        parts.forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(' '));return}
          const w=document.createElement('span');w.className='sw';const i=document.createElement('span');i.className='si';i.textContent=t;w.appendChild(i);f.appendChild(w)});
        c.replaceWith(f);
      }else if(c.nodeType===1&&c.tagName!=='BR')walk(c);
    })};
    walk(h);
  });
  const lay=()=>els.forEach(h=>{
    let line=-1,top=null,k=0;
    h.querySelectorAll('.sw').forEach(w=>{const t=w.offsetTop;if(top===null||Math.abs(t-top)>4){line++;top=t;k=0}
      w.firstChild.style.setProperty('--dl',(line*110+k*45)+'ms');k++});
  });
  lay();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(lay);
  const base=PT_ARRIVE?750:120;
  let first=true;
  const so=new IntersectionObserver(es=>es.forEach(e=>{const h=e.target;
    if(e.intersectionRatio>=.2){h.style.setProperty('--b',(first&&h.closest('.hero')?base:0)+'ms');first=false;h.classList.add('in')}
    else if(e.intersectionRatio===0)h.classList.remove('in')}),{threshold:[0,.2]});
  els.forEach(h=>so.observe(h));
})();


/* =====================================================================
   Champ de points procédural (style matrice, ref 3)
   chaque filiale a sa forme ; les points sont projetés puis
   alignés sur une grille de pixels
   ===================================================================== */
function rnd(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const TAU=Math.PI*2;
const SHAPES={
  asterisk(){const r=rnd(7),p=[];const rays=12;
    for(let k=0;k<rays;k++){const a=k/rays*TAU+r()*.25,b=(r()-.5)*1.2,L=.55+r()*.5,w=.035+r()*.04;
      for(let i=0;i<120;i++){const t=.18+i/120*L,o=(r()-.5)*w*t*2;
        p.push([Math.cos(a)*t*Math.cos(b)-Math.sin(a)*o,Math.sin(b)*t+(r()-.5)*.02,Math.sin(a)*t*Math.cos(b)+Math.cos(a)*o])}}
    for(let i=0;i<500;i++){const u=r()*TAU,v=Math.acos(2*r()-1),R=.16;p.push([R*Math.sin(v)*Math.cos(u),R*Math.cos(v),R*Math.sin(v)*Math.sin(u)])}
    return p},
  build(){const r=rnd(11),p=[];const H=46,h=1.9/H;let w=.5,d=.34;
    for(let l=0;l<=H;l++){ if(l==14||l==26||l==36){w*=.8;d*=.84}
      const tw=l*.012,y=-1+l*h,c=Math.cos(tw),s=Math.sin(tw);
      const n=Math.round((w+d)*110);
      for(let i=0;i<n;i++){const t=i/n*4;let x,z;
        if(t<1){x=-w+2*w*t;z=-d}else if(t<2){x=w;z=-d+2*d*(t-1)}else if(t<3){x=w-2*w*(t-2);z=d}else{x=-w;z=d-2*d*(t-3)}
        p.push([x*c-z*s,y,x*s+z*c])}
      if(l==H)for(let i=0;i<500;i++){const x=(r()*2-1)*w,z=(r()*2-1)*d;p.push([x*c-z*s,y,x*s+z*c])}}
    for(let i=-30;i<=30;i++)for(let j=-20;j<=20;j++)if((i+j)%2==0)p.push([i*.04,-1.02,j*.04]);
    return p},
  energy(t){const p=[];const N=64;
    for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=i/N*2-1,z=j/N*2-1,dd=Math.hypot(x,z);
      p.push([x*1.2,Math.sin(dd*9-t*1.6)*.18*Math.max(0,1-dd*.6)+Math.sin(x*3+t*.7)*.06,z*1.2])}
    return p},
  sports(t){const p=[];
    for(let lane=0;lane<8;lane++){const a=.75+lane*.055,b=.42+lane*.055,n=260;
      for(let i=0;i<n;i++){const u=i/n*TAU;let x=Math.cos(u),z=Math.sin(u);x=Math.sign(x)*Math.min(1,Math.abs(x)*1.25);
        p.push([x*a,-.25,z*b])}}
    for(let k=0;k<8;k++){const u=t*(.5+k*.03)+k*.7;p.push([Math.cos(u)*(.75+k*.055),-.2,Math.sin(u)*(.42+k*.055)])}
    for(let i=0;i<400;i++){const u=i/400*TAU*3,y=-.25+i/400*.9;p.push([Math.cos(u)*.12,y,Math.sin(u)*.12])}
    return p},
  engineering(){const p=[];
    for(let i=0;i<=400;i++){const x=i/400*2.2-1.1;p.push([x,-.2,-.06]);p.push([x,-.2,.06]);if(i%8==0)for(let k=-2;k<=2;k++)p.push([x,-.2,k*.03])}
    [-.55,.55].forEach(tx=>{for(let i=0;i<120;i++){const y=-.75+i/120*1.35;p.push([tx,y,-.07]);p.push([tx,y,.07])}
      for(let i=0;i<8;i++)for(let k=-3;k<=3;k++)p.push([tx,-.75+i*.18,k*.023])});
    [-.07,.07].forEach(z=>{for(let i=0;i<=500;i++){const x=i/500*2.2-1.1;let y;
      if(Math.abs(x)<=.55){y=.6-.68*(1-(x/.55)**2)}else{const q=(Math.abs(x)-.55)/.55;y=.6-.75*q}
      p.push([x,y,z]); if(i%14==0){for(let s=0;s<16;s++){const yy=-.2+(y+.2)*s/16;p.push([x,yy,z])}}}});
    for(let i=0;i<500;i++){const x=i/500*2.4-1.2;p.push([x,-.85+Math.sin(x*12)*.01,(i%5-2)*.12])}
    return p},
  space(t){const r=rnd(3),p=[];const n=1400,R=.42;
    for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,rr=Math.sqrt(1-y*y),a=i*2.39996;p.push([Math.cos(a)*rr*R,y*R,Math.sin(a)*rr*R])}
    [[.75,.35],[.95,-.5],[1.15,.9]].forEach(([Ro,tl],k)=>{for(let i=0;i<300;i++){const u=i/300*TAU;const x=Math.cos(u)*Ro,z=Math.sin(u)*Ro;p.push([x,z*Math.sin(tl),z*Math.cos(tl)])}
      for(let s=0;s<3;s++){const u=t*(.4-k*.1)+s*2.1;const x=Math.cos(u)*Ro,z=Math.sin(u)*Ro;for(let q=0;q<9;q++)p.push([x+(q%3-1)*.015,z*Math.sin(tl)+((q/3|0)-1)*.015,z*Math.cos(tl)])}});
    for(let i=0;i<300;i++)p.push([(r()*2-1)*1.6,(r()*2-1),(r()*2-1)*1.6]);
    return p},
  bank(){const r=rnd(21),p=[];const G=8;
    for(let i=0;i<G;i++)for(let j=0;j<G;j++){const x=(i-G/2+.5)*.17,z=(j-G/2+.5)*.17,d=Math.hypot(x,z);
      const h=Math.max(.05,(1.1-d)*.8*(0.4+r()*.8)),s=.05;
      for(let k=0;k<=h*40;k++){const y=-.8+k/40;[[-s,-s],[s,-s],[s,s],[-s,s]].forEach(([a,b])=>p.push([x+a,y,z+b]))}
      for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)p.push([x+a*s/2,-.8+h,z+b*s/2])}
    return p},
  mobility(t){const p=[];const L=14;
    for(let l=0;l<L;l++){const off=(l-L/2)*.06,ph=l*.4;
      for(let i=0;i<220;i++){const u=i/220,x=u*2.4-1.2;
        const z=off+Math.sin(u*TAU+ph*.2)*.25,y=-.3+Math.sin(u*Math.PI)*.15*(l%3==0?1:0);
        if(i%3==0)p.push([x,y,z])}
      for(let c=0;c<4;c++){const u=((t*(.08+l*.004)+c/4+l*.13)%1);const x=u*2.4-1.2,z=off+Math.sin(u*TAU+ph*.2)*.25,y=-.3+Math.sin(u*Math.PI)*.15*(l%3==0?1:0);
        for(let q=0;q<6;q++)p.push([x-q*.012,y+.012,z])}}
    return p},
  health(t){const p=[];const N=520;
    for(let i=0;i<N;i++){const u=i/N,y=u*1.9-.95,a=u*TAU*2.4+t*.3;
      p.push([Math.cos(a)*.3,y,Math.sin(a)*.3]);p.push([Math.cos(a+Math.PI)*.3,y,Math.sin(a+Math.PI)*.3]);
      if(i%13==0)for(let k=1;k<12;k++){const f=k/12;p.push([Math.cos(a)*.3*(1-2*f),y,Math.sin(a)*.3*(1-2*f)])}}
    return p}
};
SHAPES.chip=function(t){const p=[],Y=-.05;
  const line=(x1,z1,x2,z2,y,st)=>{const n=Math.max(1,Math.round(Math.hypot(x2-x1,z2-z1)/st));for(let i=0;i<=n;i++){const f=i/n;p.push([x1+(x2-x1)*f,y,z1+(z2-z1)*f])}};
  const sq=(cx,cz,h,y,st)=>{line(cx-h,cz-h,cx+h,cz-h,y,st);line(cx+h,cz-h,cx+h,cz+h,y,st);line(cx+h,cz+h,cx-h,cz+h,y,st);line(cx-h,cz+h,cx-h,cz-h,y,st)};
  sq(0,0,.84,Y,.032);sq(0,0,.52,0,.028);
  /* 3 x 3 coeurs : ceux qui calculent se remplissent, les autres restent en contour */
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const cx=(i-1)*.33,cz=(j-1)*.33,h=.12,on=Math.sin(t*.9+i*1.9+j*2.7)>-.1||(i==1&&j==1);
    sq(cx,cz,h,.02,.03);
    if(on)for(let a=-h+.035;a<h-.01;a+=.035)for(let b=-h+.035;b<h-.01;b+=.035)p.push([cx+a,.035,cz+b]);
  }
  /* broches sur les quatre côtés, reliées au cœur par des pistes en L où circulent des impulsions */
  const N=11;
  for(let side=0;side<4;side++){
    const rot=(u,v)=>side==0?[u,-v]:side==1?[v,u]:side==2?[u,v]:[-v,u];
    for(let k=0;k<N;k++){
      const u=(k/(N-1)*2-1)*.7;
      /* broche */
      for(let q=0;q<5;q++){const [x,z]=rot(u,.84+q*.028);p.push([x,Y,z])}
      /* piste : du bord de la puce, tout droit, un décrochage, puis jusqu'à la broche */
      const u2=u*.62,pts=[rot(u2,.52),rot(u2,.62+(k%3)*.05),rot(u,.7+(k%3)*.04),rot(u,.84)];
      const seg=[];for(let a=0;a<3;a++){const d=Math.hypot(pts[a+1][0]-pts[a][0],pts[a+1][1]-pts[a][1]);seg.push(d)}
      const tot=seg[0]+seg[1]+seg[2];
      for(let a=0;a<3;a++){const n=Math.max(1,Math.round(seg[a]/.03));for(let i=0;i<=n;i++){const f=i/n;p.push([pts[a][0]+(pts[a+1][0]-pts[a][0])*f,Y+.015,pts[a][1]+(pts[a+1][1]-pts[a][1])*f])}}
      const ph=((t*.35+k*.137+side*.29)%1)*tot;let acc=0;
      for(let a=0;a<3;a++){if(ph<=acc+seg[a]){const f=(ph-acc)/seg[a];const x=pts[a][0]+(pts[a+1][0]-pts[a][0])*f,z=pts[a][1]+(pts[a+1][1]-pts[a][1])*f;
        for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)p.push([x+dx*.012,Y+.04,z+dz*.012]);break}acc+=seg[a]}
    }
  }
  return p};
SHAPES.oracle=function(t){const base=SHAPES._ast||(SHAPES._ast=SHAPES.asterisk());const p=[];const br=1+Math.sin(t*1.2)*.04;
  for(const [x,y,z] of base)p.push([x*br*1.25,y*br*1.25,z*br*1.25]);
  const n=900,R=.95+Math.sin(t*.8)*.03;for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,rr=Math.sqrt(1-y*y),a=i*2.39996+t*.15;if(i%3)continue;p.push([Math.cos(a)*rr*R,y*R,Math.sin(a)*rr*R])}
  for(let k=0;k<3;k++){const Ro=1.2+k*.18,tl=.5+k*.7;for(let i=0;i<220;i++){const u=i/220*TAU+t*(.2+k*.1);if(i%2)continue;p.push([Math.cos(u)*Ro,Math.sin(u)*Ro*Math.sin(tl),Math.sin(u)*Ro*Math.cos(tl)])}}
  return p};
const SIZE={chip:.5,oracle:.8,bank:.72,health:.68,engineering:.85,space:.95,build:.85};
const DYN={chip:1,oracle:1,energy:1,sports:1,space:1,mobility:1,health:1};

function Field(cv,mode){
  const ctx=cv.getContext('2d');let W,H,dpr,pts=null,m=mode,ang=0,last=0;
  const light=cv.dataset.light==='1';
  const cell=+cv.dataset.cell||4;
  const scale=+cv.dataset.scale||.42, ox=+cv.dataset.ox||.5, oy=+cv.dataset.oy||.5;
  function size(){dpr=Math.min(1.5,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr}
  size();addEventListener('resize',size);
  this.setMode=k=>{if(k&&SHAPES[k]){m=k;pts=null}};
  // souris : les points fuient le curseur, avec une onde qui se propage
  const host=cv.parentElement; let mx=-1e4,my=-1e4,inf=0,tgt=0,vx=0,vy=0,lx=0,ly=0;const waves=[];
  host.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();const nx=e.clientX-r.left,ny=e.clientY-r.top;
    vx=nx-lx;vy=ny-ly;lx=nx;ly=ny;mx=nx;my=ny;tgt=1;
    if(Math.hypot(vx,vy)>40&&waves.length<3)waves.push({x:nx,y:ny,t0:performance.now()})});
  host.addEventListener('pointerleave',()=>{tgt=0});
  host.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect();waves.push({x:e.clientX-r.left,y:e.clientY-r.top,t0:performance.now(),big:1})});
  let vis=true,run=false;
  if(window.IntersectionObserver)new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!run){run=true;requestAnimationFrame(frame)}}).observe(cv);
  function frame(ts){
    if(!vis){run=false;return}
    const t=ts/1000;ang+=.0028;const A=m==='chip'?Math.sin(t*.16)*.5:ang;
    if(!pts||DYN[m])pts=SHAPES[m](t);
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    const S=Math.min(W,H)*scale*1.6*(SIZE[m]||1),cx=W*ox,cy=H*oy,ca=Math.cos(A),sa=Math.sin(A),tl=m==='chip'?1.02:.42,ct=Math.cos(tl),st=Math.sin(tl);
    const occ=new Map();
    for(const [x,y,z] of pts){
      const X=x*ca-z*sa,Z=x*sa+z*ca;const Y=y*ct-Z*st,Z2=y*st+Z*ct;
      const f=2.6/(2.6+Z2);const px=Math.round((cx+X*S*f)/cell),py=Math.round((cy-Y*S*f)/cell);
      const key=(px+2048)*8192+(py+2048);const dpt=(1-Z2)/2;
      const o=occ.get(key); if(o===undefined||dpt>o) occ.set(key,dpt);
    }
    inf+=(tgt-inf)*.08;const R=Math.max(46,Math.min(W,H)*.075),now=performance.now();
    for(let i=waves.length-1;i>=0;i--){if(now-waves[i].t0>(waves[i].big?1800:1100))waves.splice(i,1)}
    const field=new Map();
    for(const [key,dpt] of occ){
      let px=Math.floor(key/8192)-2048,py=key%8192-2048;let X=px*cell,Y=py*cell,heat=0;
      if(inf>.01){const dx=X-mx,dy=Y-my,d=Math.hypot(dx,dy);
        if(d<R){const k=(1-d/R);const f=k*k*R*.6*inf;X+=dx/(d||1)*f+vx*k*.35*inf;Y+=dy/(d||1)*f+vy*k*.35*inf;heat=k*inf}}
      for(const w of waves){const age=(now-w.t0)/1000,rad=age*(w.big?220:150),dx=X-w.x,dy=Y-w.y,d=Math.hypot(dx,dy),band=Math.abs(d-rad);
        if(band<18&&d<(w.big?260:140)){const k=(1-band/18)*(1-age/(w.big?1.8:1.1));X+=dx/(d||1)*k*8;Y+=dy/(d||1)*k*8;heat=Math.max(heat,k*.8)}}
      field.set(key,[X,Y,dpt,heat]);
    }
    vx*=.9;vy*=.9;
    for(const [key,[X,Y,dpt,heat]] of field){
      const px=Math.floor(key/8192)-2048,py=key%8192-2048;
      const a=Math.max(.28,Math.min(1,.25+dpt*.9));
      const hot=heat>.35||((px*7+py*13)%23===0)||(dpt>.86&&(px+py)%5===0);
      ctx.fillStyle=hot?`rgba(255,109,5,${a})`:(light?`rgba(18,18,18,${a*.8})`:`rgba(255,255,255,${a*.85})`);
      const s=cell*(dpt>.55?.78:.58)*(1+heat*.6);ctx.fillRect(X-s/2,Y-s/2,s,s);
    }
    requestAnimationFrame(frame);
  }
  run=true;requestAnimationFrame(frame);
}
$$('canvas[data-field]').forEach(c=>{c._field=new Field(c,c.dataset.field)});
$$('[data-field]:not(canvas)').forEach(w=>{const c=w.querySelector('canvas');if(c){c.dataset.cell=c.dataset.cell||3;w._field=new Field(c,w.dataset.field)}});
})();

/* cartes filiales : photo en carrés (2 colonnes, nombre de rangées entier pour qu'aucune rangée ne soit coupée), chacun avec sa part de la photo */
(function(){
  document.querySelectorAll('.sub .ph').forEach(ph=>{
    const src=ph.querySelector('img');if(!src)return;
    const q=document.createElement('div');q.className='q';ph.appendChild(q);
    let rows=0,sz=0;
    const build=()=>{
      const w=ph.clientWidth,h=ph.clientHeight;if(!w||!h)return;
      const n=Math.max(2,Math.round(h/(w/2))),s=h/n;if(n===rows&&Math.abs(s-sz)<.5)return;rows=n;sz=s;
      ph.style.setProperty('--s',s+'px');
      ph.style.setProperty('--rows',n);q.innerHTML='';
      for(let k=0;k<2*n;k++){
        const e=document.createElement('i'),im=src.cloneNode(true);im.removeAttribute('loading');
        e.style.setProperty('--cx',k%2);e.style.setProperty('--cy',Math.floor(k/2));
        e.style.setProperty('--d',(Math.random()*.5).toFixed(2)+'s');e.appendChild(im);q.appendChild(e)}
    };
    build();
    if(window.ResizeObserver)new ResizeObserver(build).observe(ph);else addEventListener('resize',build);
  });
})();

/* curseur : un rond orange qui suit la souris ; sur les éléments cliquables un masque rond s'ouvre et révèle le logo */
(function(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  const mk=document.querySelector('.top .hbrand svg');if(!mk)return;
  const cur=document.createElement('div');cur.className='cur';
  const dot=document.createElement('i');dot.className='cur-dot';
  const logo=document.createElement('div');logo.className='cur-logo';
  const sv=mk.cloneNode(true);sv.removeAttribute('class');logo.appendChild(sv);
  cur.appendChild(dot);cur.appendChild(logo);document.body.appendChild(cur);
  document.documentElement.classList.add('has-cur');
  /* v0.12 : plus de lissage (il créait un retard) : le curseur est posé directement à la position de la souris, à chaque événement */
  let shown=false;const put=(x,y)=>{cur.style.transform='translate3d('+x+'px,'+y+'px,0)'};
  const mv=e=>{put(e.clientX,e.clientY);if(!shown){shown=true;cur.classList.add('on')}};
  if('onpointerrawupdate' in window)addEventListener('pointerrawupdate',e=>{if(e.pointerType==='mouse')mv(e)},{passive:true});
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse')mv(e)},{passive:true});
  document.addEventListener('mouseleave',()=>{shown=false;cur.classList.remove('on')});
  document.addEventListener('mouseenter',()=>{cur.classList.add('on');shown=true});
  const SEL='a,button,summary,label,input,textarea,select,.sub,[role=button],[data-hover]';
  let dnT=0;
  addEventListener('mousedown',()=>{clearTimeout(dnT);cur.classList.add('dn')});
  addEventListener('mouseup',()=>{clearTimeout(dnT);dnT=setTimeout(()=>cur.classList.remove('dn'),380)});
})();

/* v0.18 : plein écran de la vidéo Stanza */
(function(){var b=document.querySelector('.stzv-fs');if(!b)return;var s=b.closest('.stzv');b.addEventListener('click',function(){try{if(document.fullscreenElement)document.exitFullscreen();else if(s.requestFullscreen)s.requestFullscreen();else if(s.querySelector('video').webkitEnterFullscreen)s.querySelector('video').webkitEnterFullscreen()}catch(e){}})})();

/* v0.23 : menus déroulants du site = liste maison (champ bordé, lignes à filets fins, compteur en petites capitales), comme « Région » de l'espace Sports.
   Le <select> natif reste dans la page (valeur, événements, accessibilité) ; il est seulement masqué. */
(function(){
  const enhance=sel=>{
    if(sel.dataset.dd||sel.closest('.es-sel')||sel.multiple)return;sel.dataset.dd='1';
    const w=document.createElement('div');w.className='dd'+(sel.closest('[data-dark]')?' dk':'');
    w.innerHTML='<button type="button" class="dd-b" aria-haspopup="listbox" aria-expanded="false"><span></span><i></i></button><ul class="dd-l" role="listbox" tabindex="-1"></ul>';
    sel.after(w);sel.classList.add('dd-native');sel.tabIndex=-1;sel.setAttribute('aria-hidden','true');
    const b=w.querySelector('.dd-b'),l=w.querySelector('.dd-l');let hi=-1,sig='';
    const opts=()=>[...sel.options];
    const label=()=>{const o=sel.selectedOptions[0];const t=o?o.textContent:'';b.firstChild.textContent=t;b.classList.toggle('ph',!(o&&o.value))};
    const fill=()=>{l.innerHTML=opts().map((o,i)=>`<li role="option" data-i="${i}" aria-selected="${o.selected}"${i===hi?' class="hi"':''}><span>${o.textContent}</span>${o.dataset.n?`<em class="cap">${o.dataset.n}</em>`:''}</li>`).join('')};
    const sync=()=>{const s=sel.selectedIndex+'|'+sel.options.length+'|'+(sel.selectedOptions[0]||{}).textContent;if(s===sig)return;sig=s;label();if(w.classList.contains('open'))fill()};
    const open=on=>{w.classList.toggle('open',on);b.setAttribute('aria-expanded',on);if(on){hi=Math.max(0,sel.selectedIndex);fill();const h=l.querySelector('.hi')||l.querySelector('[aria-selected=true]');h&&h.scrollIntoView({block:'nearest'})}};
    const pick=i=>{sel.selectedIndex=i;sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));sync()};
    b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open(!w.classList.contains('open'))});
    l.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const li=e.target.closest('li');if(li){open(false);pick(+li.dataset.i);b.focus()}});
    l.addEventListener('pointermove',e=>{const li=e.target.closest('li');if(!li)return;const i=+li.dataset.i;if(i!==hi){hi=i;[...l.children].forEach((x,k)=>x.classList.toggle('hi',k===i))}});
    w.addEventListener('keydown',e=>{const n=opts().length,op=w.classList.contains('open');
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!op){open(true);return}hi=(hi+(e.key==='ArrowDown'?1:-1)+n)%n;[...l.children].forEach((x,k)=>x.classList.toggle('hi',k===hi));l.children[hi].scrollIntoView({block:'nearest'})}
      else if(e.key==='Enter'&&op){e.preventDefault();open(false);pick(hi);b.focus()}
      else if(e.key==='Escape'&&op){e.stopPropagation();open(false);b.focus()}});
    document.addEventListener('pointerdown',e=>{if(!w.contains(e.target))open(false)});
    sel.addEventListener('change',sync);
    new MutationObserver(()=>{sig='';sync()}).observe(sel,{childList:true,subtree:true,attributes:true});
    setInterval(sync,500);sync();
  };
  const run=()=>document.querySelectorAll('select').forEach(enhance);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
  addEventListener('load',run);
})();

/* ---- v0.19 : menu du profil (en-tête). Il s'ouvre au survol ou au clavier, se cale sous le bouton et prend la teinte de la barre ---- */
(function(){
  const b=document.querySelector('.top .hprof'),m=document.querySelector('.hpm'),top=document.querySelector('.top');if(!b||!m)return;
  try{const P={essentiel:'Essentiel',integral:'Intégral',famille:'Famille'}[JSON.parse(localStorage.getItem('a51-pass'))];const e=m.querySelector('[data-hpm-plan]');if(P&&e)e.textContent='Anthropic Pass · '+P}catch(e){}
  let t=0;
  const place=()=>{const r=b.getBoundingClientRect(),w=m.offsetWidth;m.style.top=r.bottom+'px';m.style.right=Math.max(0,innerWidth-r.right)+'px';m.dataset.tone=top.dataset.tone||'light'};
  const open=()=>{clearTimeout(t);place();m.classList.add('on');b.classList.add('open');b.setAttribute('aria-expanded','true')};
  const shut=d=>{clearTimeout(t);t=setTimeout(()=>{m.classList.remove('on');b.classList.remove('open');b.setAttribute('aria-expanded','false')},d||0)};
  if(matchMedia('(hover:hover)').matches){[b,m].forEach(e=>{e.addEventListener('mouseenter',open);e.addEventListener('mouseleave',()=>shut(220))})}
  b.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();open();m.querySelector('a').focus()}});
  m.addEventListener('focusin',open);m.addEventListener('focusout',e=>{if(!m.contains(e.relatedTarget)&&e.relatedTarget!==b)shut(120)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&m.classList.contains('on')){shut();b.focus()}});
  addEventListener('scroll',()=>{if(m.classList.contains('on'))place()},{passive:true});addEventListener('resize',()=>m.classList.contains('on')&&place());
})();

/* v0.31 : les vidéos d'ambiance ne tournent que lorsqu'elles sont à l'écran (moins de charge, pas de lag) */
(function(){const vs=[...document.querySelectorAll('video[data-ap]')];if(!vs.length||!('IntersectionObserver' in window))return;
  const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){if(v.preload==='none')v.preload='auto';const p=v.play();if(p&&p.catch)p.catch(()=>{})}else v.pause()}),{rootMargin:'120px 0px'});
  vs.forEach(v=>io.observe(v))})();
