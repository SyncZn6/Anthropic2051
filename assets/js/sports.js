/* Anthropic Sports : scripts des pages Sports, Football, match et espace personnel (repris de l'ancienne version).
   Les liens et les images passent par deux petites fonctions de remplacement du cadre de l'ancien fichier unique. */
(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
const __asset=p=>p;
const __go=h=>{const a=document.createElement('a');a.href=h;a.style.display='none';document.body.appendChild(a);a.click();a.remove()};
/* pages sans grille en haut (catalogue, match) : la barre de nav garde la taille d'une case (1/8 de la largeur) */
(function(){if(document.querySelector('.grid-fx:not([data-local])'))return;const f=()=>document.documentElement.style.setProperty('--gc',(document.documentElement.clientWidth/8)+'px');f();addEventListener('resize',f)})();
/* pastilles des cartes : la largeur de la pastille de droite est un multiple entier de cases de la grille */
(function(){
  const cats=[...document.querySelectorAll('.spk-card .ph .cat')];if(!cats.length)return;
  const fit=()=>cats.forEach(c=>{const ph=c.parentElement,cell=ph.clientWidth/8;if(!cell)return;
    c.style.setProperty('--k',1);c.style.width='auto';const need=c.scrollWidth+20;c.style.width='';
    c.style.setProperty('--k',Math.max(2,Math.ceil(need/cell)))});
  fit();addEventListener('resize',fit);addEventListener('load',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
})();
/* ---- page Sports : choix du sport (un sport à la fois, ou tous) ---- */
(function(){
  const box=document.querySelector('.spk');if(!box||!box.querySelector('.spk-all'))return;
  const grid=box.querySelector('.spk-grid'),cards=[...box.querySelectorAll('button.spk-card')],n=box.querySelectorAll('.spk-card').length,all=box.querySelector('.spk-all'),state=box.querySelector('.spk-state');
  const pick=k=>{
    const c=cards.find(x=>x.dataset.sport===k)||null;
    cards.forEach(x=>{const on=x===c;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)});
    grid.classList.toggle('has-sel',!!c);all.classList.toggle('on',!c);all.setAttribute('aria-pressed',!c);
    state.textContent=c?c.querySelector('h3').textContent+' · sélectionné':'Tous les sports · '+String(n).padStart(3,'0');
    state.classList.toggle('sel',!!c);
    try{history.replaceState(null,'',c?'#'+k:location.pathname+location.search)}catch(e){}
  };
  cards.forEach(c=>c.addEventListener('click',()=>pick(c.classList.contains('on')?'all':c.dataset.sport)));
  all.addEventListener('click',()=>pick('all'));
  const h=location.hash.slice(1);if(cards.some(c=>c.dataset.sport===h))pick(h);
})();

/* pages sans grille en haut (catalogue, match) : la barre de nav garde la taille d'une case (1/8 de la largeur) */
(function(){if(document.querySelector('.grid-fx:not([data-local])'))return;const f=()=>document.documentElement.style.setProperty('--gc',(document.documentElement.clientWidth/8)+'px');f();addEventListener('resize',f)})();

/* ---- page d'un match : lecteur en direct (horloge du match dans l'habillage, différé de 10 s en 10 s, pause au clic) ---- */
(function(){
  const pl=document.querySelector('.mv-player[data-live]');if(!pl)return;
  let t=+pl.dataset.start||0,delay=0,paused=false,mt=0;
  const mins=document.querySelectorAll('.mv-min'),ovMin=pl.querySelector('.fo-min'),ovProg=pl.querySelector('.fo-prog'),
        msg=pl.querySelector('.mv-msg'),live=pl.querySelector('.mv-live span'),img=pl.querySelector('.mv-img');
  const draw=()=>{const v=Math.max(0,t-delay),m=Math.floor(v/60),p=Math.min(1,v/5400);
    mins.forEach(e=>e.textContent=m+"'");if(ovMin){const fs=ovMin.querySelector('.fo-s'),fm=ovMin.querySelector('.fo-m');if(fs){fm.textContent=Math.floor((+pl.dataset.start||0)/60);fs.textContent=':'+String(Math.floor(v)%60).padStart(2,'0')}else ovMin.textContent=m+'\u2019'}
    if(ovProg)ovProg.setAttribute('x2',(463.52+p*804.51).toFixed(2))};
  const say=s=>{msg.textContent=s;msg.classList.add('on');clearTimeout(mt);mt=setTimeout(()=>msg.classList.remove('on'),1800)};
  draw();setInterval(()=>{if(t<5400){t++;if(paused)delay++;draw()}},1000);
  pl.querySelectorAll('.mv-skip').forEach(b=>b.addEventListener('click',()=>{
    const s=+b.dataset.s,old=delay;delay=Math.max(0,Math.min(t,delay-s));
    if(delay===old&&s>0){say('Vous êtes en direct');return}
    img.classList.remove('jump');void img.offsetWidth;img.classList.add('jump');
    pl.classList.toggle('delayed',delay>0);live.textContent=delay>0?'Différé':'Direct';
    say(delay>0?'Différé de '+delay+' s':'Retour au direct');draw()}));
  img.addEventListener('click',()=>{paused=!paused;const vd=img.querySelector('video');if(vd){paused?vd.pause():vd.play().catch(()=>{})}pl.classList.toggle('paused',paused);if(paused){pl.classList.add('delayed');live.textContent='Pause'}else{live.textContent=delay>0?'Différé':'Direct';pl.classList.toggle('delayed',delay>0)}});
})();
/* ---- catalogue Football : choisir un match comme sur une console (clic, flèches, Entrée) ---- */
(function(){
  const cx=document.querySelector('section.cx[data-cx]');if(!cx)return;
  const tiles=[...cx.querySelectorAll('.cx-t')],row=cx.querySelector('.cx-row'),bg=cx.querySelector('.cx-im');
  const $c=s=>cx.querySelector(s),B=cx.dataset.crests||'../assets/img/football/blasons/',EXT=cx.dataset.cext===undefined?'.png':(cx.dataset.cext==='none'?'':cx.dataset.cext);let cur=0,tm=0;
  const apply=d=>{
    $c('.cx-a').textContent=d.a;$c('.cx-b').textContent=d.b;$c('.cx-ca').src=__asset(B+d.ca+EXT);$c('.cx-ca').alt=d.a;$c('.cx-cb').src=__asset(B+d.cb+EXT);$c('.cx-cb').alt=d.b;
    {const ca=$c('.cx-ca');if(ca&&cx.classList.contains('cx-ev'))ca.className='cx-ca '+d.k}{const fl=$c('.cx-flag');if(fl&&d.flag)fl.src=B+d.flag}$c('.cx-sc').textContent=d.mid;$c('.cx-meta').textContent=d.lieu;
    const st=$c('.cx-st');st.lastChild.textContent=d.st;st.classList.toggle('live',d.kind==='live');
    if(d.href)$c('.cx-go').href=d.href;cx.classList.toggle('is-soon',!d.href)};
  const sel=i=>{
    if(i===cur)return;cur=i;const t=tiles[i],d=t.dataset;
    tiles.forEach(x=>x.classList.toggle('on',x===t));
    /* la photo et la grille ne bougent pas : seuls le texte et les logos sortent vers le haut puis entrent par le bas */
    cx.classList.add('swap');clearTimeout(tm);tm=setTimeout(()=>{apply(d);cx.classList.add('pre');
      const imgs=[$c('.cx-ca'),$c('.cx-cb')].map(i=>i.decode?i.decode().catch(()=>{}):0),go=()=>{void cx.offsetWidth;cx.classList.remove('swap');cx.classList.remove('pre')};
      Promise.race([Promise.all(imgs),new Promise(r=>setTimeout(r,450))]).then(()=>requestAnimationFrame(go))},300);
    const r=t.getBoundingClientRect(),rr=row.getBoundingClientRect();
    if(r.left<rr.left+20||r.right>rr.right-20)row.scrollBy({left:r.left-rr.left-row.clientWidth/3,behavior:'smooth'});
  };
  const open=()=>{const h=tiles[cur].dataset.href;if(h)__go(h)};
  tiles.forEach((t,i)=>t.addEventListener('click',()=>{if(i===cur)open();else sel(i)}));
  const vis=()=>tiles.filter(t=>!t.classList.contains('out'));
  addEventListener('keydown',e=>{
    if(e.target.closest&&e.target.closest('input,textarea'))return;
    const v=vis(),k=v.indexOf(tiles[cur]);
    if(e.key==='ArrowRight'&&k<v.length-1){e.preventDefault();sel(tiles.indexOf(v[k+1]))}
    else if(e.key==='ArrowLeft'&&k>0){e.preventDefault();sel(tiles.indexOf(v[k-1]))}
    else if(e.key==='Enter'&&!(e.target.closest&&e.target.closest('a,button'))){open()}
  });
  cx.querySelectorAll('.cx-chips button').forEach(b=>b.addEventListener('click',()=>{
    cx.querySelectorAll('.cx-chips button').forEach(x=>x.classList.toggle('on',x===b));
    const f=b.dataset.f;tiles.forEach(t=>t.classList.toggle('out',f!=='all'&&t.dataset.kind!==f));
    const v=vis();if(v.length&&tiles[cur].classList.contains('out'))sel(tiles.indexOf(v[0]));
  }));
  if(!tiles[0].dataset.href)cx.classList.add('is-soon');
})();

/* ---- page match : son d'ambiance du stade (synthétisé) et bouton pour le couper ---- */
(function(){
  const pl=document.querySelector('.mv-player'),b=pl&&pl.querySelector('.mv-mute');if(!b)return;
  let ac=null,g=null,muted=true,tm=0;b.classList.add('off');b.setAttribute('aria-pressed',true);b.setAttribute('aria-label','Mettre le son');
  const start=()=>{if(ac||muted)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();
    const n=ac.sampleRate*4,buf=ac.createBuffer(2,n,ac.sampleRate);
    for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}}
    const src=ac.createBufferSource();src.buffer=buf;src.loop=true;
    const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=650;bp.Q.value=.55;
    const sw=ac.createGain();sw.gain.value=.12;const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=.06;lg.gain.value=.05;
    g=ac.createGain();g.gain.value=0;lfo.connect(lg);lg.connect(sw.gain);src.connect(bp);bp.connect(sw);sw.connect(g);g.connect(ac.destination);
    src.start();lfo.start();g.gain.setTargetAtTime(1,ac.currentTime,.6)};
  b.addEventListener('click',()=>{muted=!muted;b.classList.toggle('off',muted);b.setAttribute('aria-pressed',muted);b.setAttribute('aria-label',muted?'Remettre le son':'Couper le son');
    if(!muted)start();if(g){g.gain.cancelScheduledValues(ac.currentTime);g.gain.setTargetAtTime(muted?0:1,ac.currentTime,.12)}
    const m=pl.querySelector('.mv-msg');if(m){m.textContent=muted?'Son coupé':'Son activé';m.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>m.classList.remove('on'),1800)}});
})();
/* ---- page match : vues 3D du terrain en points (même rendu que la section Claude Oracle) ---- */
(function(){
  const cvs=[...document.querySelectorAll('canvas[data-pitch3d]')];if(!cvs.length)return;
  const RED=matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=Math.PI*2,E=2.4;
  const nx=X=>(X-52.5)/52.5,nz=Y=>(Y-34)/52.5;
  /* lignes du terrain et buts (couleur 0), gazon en trame légère (couleur 3) */
  const LINES=(()=>{const p=[];const seg=(x1,y1,x2,y2)=>{const n=Math.max(2,Math.round(Math.hypot(x2-x1,y2-y1)/.7));for(let i=0;i<=n;i++)p.push([nx(x1+(x2-x1)*i/n),0,nz(y1+(y2-y1)*i/n),0])};
    const rect=(x,y,w,h)=>{seg(x,y,x+w,y);seg(x+w,y,x+w,y+h);seg(x+w,y+h,x,y+h);seg(x,y+h,x,y)};
    rect(0,0,105,68);seg(52.5,0,52.5,68);rect(0,13.84,16.5,40.32);rect(88.5,13.84,16.5,40.32);rect(0,24.84,5.5,18.32);rect(99.5,24.84,5.5,18.32);
    for(let i=0;i<64;i++){const a=i/64*TAU;p.push([nx(52.5+Math.cos(a)*9.15),0,nz(34+Math.sin(a)*9.15),0])}
    [0,105].forEach(gx=>{const h=2.44/52.5*E;for(let i=0;i<=14;i++)p.push([nx(gx),h,nz(30.34+7.32*i/14),0]);
      for(let i=0;i<=6;i++){p.push([nx(gx),h*i/6,nz(30.34),0]);p.push([nx(gx),h*i/6,nz(37.66),0])}});
    return p})();
  const GRASS=(()=>{const p=[];for(let x=0;x<=105;x+=3.5)for(let y=0;y<=68;y+=3.4)p.push([nx(x),0,nz(y),3]);return p})();
  const BASE=LINES.concat(GRASS);
  const PSG=[[8,34],[30,11],[27,27],[27,41],[30,57],[47,20],[43,34],[48,48],[70,13],[74,34],[70,55]];
  const RMA=[[99,34],[84,14],[87,28],[87,40],[84,54],[72,17],[74,30],[74,39],[72,51],[60,28],[60,41]];
  const move=(b,i,t)=>[b[0]+Math.sin(t*.5+i*1.7)*2.4+Math.sin(t*.19+i)*1.4,b[1]+Math.cos(t*.43+i*2.3)*2.1];
  const player=(p,x,y,c)=>{const X=nx(x),Z=nz(y),h=1.85/52.5*E;for(let k=0;k<=9;k++){p.push([X,h*k/9,Z,c]);p.push([X+.007,h*k/9,Z,c]);p.push([X,h*k/9,Z+.007,c])}for(let a=0;a<6;a++){const u=a/6*TAU;p.push([X+Math.cos(u)*.013,0,Z+Math.sin(u)*.013,c])}};
  const PASS=[6,5,8,9,7,10,9,6];
  const KIND={
    live(t){const p=BASE.slice(),P=PSG.map((b,i)=>move(b,i,t)),R=RMA.map((b,i)=>move(b,i,t+.8));
      P.forEach(([x,y])=>player(p,x,y,1));R.forEach(([x,y])=>player(p,x,y,2));
      const L=PASS.length,u=(t*.42)%L,k=Math.floor(u),f=u-k,e=f*f*(3-2*f),A=P[PASS[k]],B=P[PASS[(k+1)%L]];
      for(let q=0;q<12;q++){const g=Math.max(0,e-q*.025),bx=A[0]+(B[0]-A[0])*g,by=A[1]+(B[1]-A[1])*g;p.push([nx(bx),Math.sin(g*Math.PI)*.05+.008,nz(by),q?5:4])}
      return p},
    heat(t){const p=LINES.slice(),HZ=[[78,20,1],[82,47,.8],[63,34,.9],[48,21,.55],[50,48,.5],[93,34,.7],[30,34,.35]];
      for(let i=0;i<=52;i++)for(let j=0;j<=34;j++){const x=i/52*105,y=j/34*68;let h=0;
        for(const [a,b,w] of HZ)h+=w*Math.exp(-((x-a)**2/170+(y-b)**2/115));
        h*=1+.07*Math.sin(t*1.1+x*.09+y*.05);p.push([nx(x),Math.min(1.3,h)*.24,nz(y),h>.74?4:h>.16?1:3])}
      return p},
    shots(t,S){const p=BASE.slice();
      (S||[]).forEach(([x,y,xg,tm,gl],i)=>{const gx=tm==='a'?105:0,gy=34+((i*7)%5-2)*1.3,H=.08+xg*.5,c=gl?4:(tm==='a'?1:2),at=f=>[nx(x+(gx-x)*f),Math.sin(f*Math.PI)*H*(1-f*.35)+f*.03,nz(y+(gy-y)*f),c];
        for(let k=0;k<=44;k+=2)p.push(at(k/44));
        const f=(t*.3+i*.137)%1;for(let q=0;q<4;q++)p.push(at(Math.max(0,f-q*.012)));
        const r=.7+xg*5;for(let a=0;a<14;a++){const u=a/14*TAU;p.push([nx(x+Math.cos(u)*r),0,nz(y+Math.sin(u)*r),c])}});
      return p}
  };
  const COL=[a=>`rgba(255,255,255,${(a*.5).toFixed(3)})`,a=>`rgba(255,255,255,${a.toFixed(3)})`,a=>`rgba(134,132,127,${a.toFixed(3)})`,a=>`rgba(255,255,255,${(a*.12).toFixed(3)})`,a=>`rgba(255,109,5,${a.toFixed(3)})`,a=>`rgba(255,109,5,${(a*.45).toFixed(3)})`];
  const COLL=[a=>`rgba(11,11,11,${Math.max(.85,a).toFixed(3)})`,a=>`rgba(11,11,11,${a.toFixed(3)})`,a=>`rgba(134,132,127,${a.toFixed(3)})`,a=>`rgba(11,11,11,${Math.max(.4,a*.6).toFixed(3)})`,COL[4],COL[5]];
  const PRI=[2,4,3,0,6,5];
  cvs.forEach(cv=>{
    const kind=cv.dataset.pitch3d,fn=KIND[kind];if(!fn)return;const LT=!!cv.closest('.mv-lt');
    let S0=null;try{S0=cv.dataset.shots?JSON.parse(cv.dataset.shots):null}catch(x){}
    const ctx=cv.getContext('2d'),cell=kind==='live'?4:3,tilt={live:.6,heat:.72,shots:.4}[kind];
    let W,H,dpr,yaw={live:.32,heat:-.55,shots:.42}[kind],drag=null,vis=false,user=-1e4,raf=0,last=0;
    const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr};size();addEventListener('resize',()=>{size();if(RED)frame(0)});
    cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;drag={x:e.clientX,y:yaw};cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'});
    cv.addEventListener('pointermove',e=>{if(drag){yaw=drag.y+(e.clientX-drag.x)*.006;user=performance.now();if(RED)frame(0)}});
    const up=()=>{drag=null;cv.style.cursor=''};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
    const req=()=>{if(!raf&&!RED)raf=requestAnimationFrame(frame)};
    function frame(ts){raf=0;const t=ts/1000,dt=Math.min(.05,(ts-(last||ts))/1000);last=ts;
      if(!drag&&ts-user>2500&&!RED)yaw+=dt*.07;
      const pts=fn(RED?0:t,S0);
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
      const S=Math.min(W*.35,H*.92)*(kind==='shots'?1.18:kind==='live'?.9:1),cx=W/2,cy=H*(kind==='live'?.44:.53),ca=Math.cos(yaw),sa=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt),occ=new Map();
      for(const [x,y,z,c] of pts){const X=x*ca-z*sa,Z=x*sa+z*ca,Y=y*ct+Z*st,Z2=Z*ct-y*st,f=2.6/(2.6+Z2);
        const px=Math.round((cx+X*S*f)/cell),py=Math.round((cy-Y*S*f)/cell),key=(px+4096)*16384+py+4096,d=(1-Z2)/2,o=occ.get(key);
        if(!o||PRI[c]>PRI[o[1]]||(PRI[c]===PRI[o[1]]&&d>o[0]))occ.set(key,[d,c,px,py])}
      for(const [d,c,px,py] of occ.values()){const a=Math.max(.3,Math.min(1,.3+d*.85)),s=cell*(c===1||c===4?.82:c===3?.5:.64);
        ctx.fillStyle=(LT?COLL:COL)[c](a);ctx.fillRect(px*cell-s/2,py*cell-s/2,s,s)}
      if(vis)req()}
    new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis){if(RED)frame(0);else req()}}).observe(cv);
  });
})();
/* ---- Anthropic Sports : espace personnel (onglets, carte de France, clubs, licences) ---- */
(function(){
  const es=document.querySelector('[data-es]');if(!es)return;
  const D=JSON.parse(document.getElementById('es-data').textContent),$=s=>es.querySelector(s),$$=s=>[...es.querySelectorAll(s)];
  const KEY='as-licences',fmt=n=>n.toLocaleString('fr-FR')+' €';
  const st={sport:'football',reg:'',club:-1,form:'competition'};
  /* licences enregistrées dans le navigateur (une licence de démonstration au départ) */
  const DEMO=[{sport:'cyclisme',reg:'84',club:'Vélo Club Lyon',form:'competition',no:'AS-51-CY-00427',prix:95,fin:'31.08.2052'}];
  const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||DEMO}catch(e){return DEMO}};
  const save=l=>{try{localStorage.setItem(KEY,JSON.stringify(l))}catch(e){}};
  let lic=load();
  const fname=k=>(D.formules.find(f=>f.k===k)||{}).nom||k;
  const qr=no=>{let h=2166136261;for(const c of no)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;let s='';
    for(let i=0;i<81;i++){h=Math.imul(h^(h>>>13),1274126177)>>>0;const r=i/9|0,c=i%9,corner=(r<3&&c<3)||(r<3&&c>5)||(r>5&&c<3);
      s+=`<i class="${corner?((r%2===1&&c%2===1)||(r===1&&c===7)||(r===7&&c===1)?'z':''):(i===40?'o':(h%3?'':'z'))}"></i>`}return s};
  const card=(l,isNew)=>`<article class="es-card${isNew?' new':''}"><div class="h"><span>Anthropic Sports · Licence</span><span>Saison 2051–2052</span></div>
    <div class="sp">${D.sports[l.sport].nom}<em>${l.club}</em></div>
    <dl><div><dt>Titulaire</dt><dd>User 198301</dd></div><div><dt>Formule</dt><dd>${fname(l.form)}</dd></div><div><dt>Région</dt><dd>${D.regions[l.reg].nom}</dd></div>
    <div><dt>N°</dt><dd>${l.no}</dd></div><div><dt>Valable jusqu'au</dt><dd>${l.fin}</dd></div><div><dt>Coach</dt><dd>Claude Lagos</dd></div></dl>
    <span class="st"><i></i>Active</span><div class="qr">${qr(l.no)}</div></article>`;
  const renderLic=()=>{$('[data-es-cards]').innerHTML=lic.map(l=>card(l)).join('');
    $('[data-es-mini]').innerHTML=lic.map(l=>`<li><b>${D.sports[l.sport].nom} · ${fname(l.form)}</b><span>${l.club} · ${D.regions[l.reg].nom}</span><em class="cap es-o">Active</em></li>`).join('');
    $$('[data-es-count]').forEach(e=>e.textContent=lic.length)};
  /* onglets (aussi par l'adresse : #adherer, #licences…) */
  const tab=k=>{$$('.es-tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===k));$$('.es-pan').forEach(p=>p.classList.toggle('on',p.dataset.pan===k));
    try{if(location.hash!=='#'+k)history.replaceState(null,'','#'+k)}catch(e){}};
  $$('.es-tabs button').forEach(b=>b.addEventListener('click',()=>tab(b.dataset.tab)));
  es.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){$('.es-done').hidden=true;tab(g.dataset.go);scrollTo({top:es.querySelector('.es-tabs').offsetTop-90,behavior:'smooth'})}});
  /* carte de France en points (même rendu que les vues 3D du match) */
  const svg=$('.es-svg'),cv=$('.es-cv canvas'),tip=$('.es-tip'),sel=$('[data-es-reg]'),ctx=cv.getContext('2d'),oc=document.createElement('canvas').getContext('2d');
  const PATHS=[...svg.querySelectorAll('path')].map(p=>({code:p.dataset.code,P:new Path2D(p.getAttribute('d'))}));
  const VW=1040,VH=1003,OX=-20,OY=-20,STEP=9,G=[];
  for(let y=OY+STEP/2;y<VH+OY;y+=STEP)for(let x=OX+STEP/2;x<VW+OX;x+=STEP)for(const r of PATHS)if(oc.isPointInPath(r.P,x,y)){G.push([x,y,r.code]);break}
  const FONT=getComputedStyle(document.body).fontFamily;
  let W=0,S=1,dpr=1,hov='',hovClub=-1;
  const maxN=()=>Math.max(...Object.values(D.regions).map(r=>r.n[st.sport]));
  const RM_=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* rendu animé : chaque point glisse vers sa cible, et le curseur bombe la grille de pixels (loupe douce) */
  const N=G.length,CA=new Float32Array(N),CQ=new Float32Array(N),R=74;let anim=0,mx=0,my=0,tx=0,ty=0,L=0,Lt=0,init=false;
  function frame(){anim=0;if(!W)return;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,VH*S);const m=maxN();
    mx+=(tx-mx)*.2;my+=(ty-my)*.2;L+=(Lt-L)*.1;let mv=Math.abs(Lt-L)>.003||Math.abs(tx-mx)>.3||Math.abs(ty-my)>.3;
    for(let i=0;i<N;i++){const [x,y,c]=G[i],k=D.regions[c].n[st.sport]/m,isS=c===st.reg;let a=.16+k*.52,q=STEP*.4;
      if(st.reg&&!isS)a*=.55;if(c===hov&&!isS)a=Math.min(1,a+.34);if(isS){a=1;q=STEP*.58}
      if(!init||RM_){CA[i]=a;CQ[i]=q}
      CA[i]+=(a-CA[i])*.12;CQ[i]+=(q-CQ[i])*.12;if(Math.abs(a-CA[i])>.003||Math.abs(q-CQ[i])>.02)mv=true;
      let px=x,py=y,aa=CA[i],qq=CQ[i];
      if(L>.002){const dx=x-mx,dy=y-my,d=Math.hypot(dx,dy);if(d<R){const f=1-d/R,e=f*f*(3-2*f)*L;
        qq+=STEP*.38*e;aa=Math.min(1,aa+.42*e);if(d>.01){px+=dx/d*e*STEP*.85;py+=dy/d*e*STEP*.85}}}
      ctx.fillStyle=`rgba(255,255,255,${aa.toFixed(3)})`;const s=qq*S;ctx.fillRect((px-OX)*S-s/2,(py-OY)*S-s/2,s,s)}
    init=true;
    if(st.reg){
    ctx.font=`500 ${Math.max(9,Math.round(15*S))}px ${FONT}`;ctx.textBaseline='middle';try{ctx.letterSpacing='1px'}catch(e){}
    D.regions[st.reg].clubs[st.sport].forEach((c,i)=>{const X=(c.x-OX)*S,Y=(c.y-OY)*S,on=i===st.club,q=(on?18:13)*S*1.15;
      ctx.fillStyle='#0B0B0B';ctx.fillRect(X-q/2-3,Y-q/2-3,q+6,q+6);
      ctx.fillStyle=on?'#FF6D05':(i===hovClub?'#fff':'rgba(255,255,255,.85)');ctx.fillRect(X-q/2,Y-q/2,q,q);
      const t=c.v.toUpperCase(),tw=ctx.measureText(t).width;ctx.fillStyle='rgba(11,11,11,.72)';ctx.fillRect(X+q/2+6,Y-9*S-4,tw+10,18*S+8);
      ctx.fillStyle=on?'#FF6D05':'#fff';ctx.fillText(t,X+q/2+11,Y)})}
    if(mv&&!RM_)anim=requestAnimationFrame(frame)}
  function draw(){if(!anim)anim=requestAnimationFrame(frame)}
  const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;S=W/VW;cv.style.height=(VH*S)+'px';cv.width=W*dpr;cv.height=VH*S*dpr;draw()};
  addEventListener('resize',size);
  const paint=draw,drawPts=draw;
  const at=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/S+OX,(e.clientY-r.top)/S+OY]};
  const regAt=(x,y)=>{for(const r of PATHS)if(oc.isPointInPath(r.P,x,y))return r.code;return ''};
  const clubAt=(x,y)=>{if(!st.reg)return -1;return D.regions[st.reg].clubs[st.sport].findIndex(c=>Math.abs(c.x-x)<16&&Math.abs(c.y-y)<16)};
  cv.addEventListener('pointermove',e=>{const [x,y]=at(e),c=clubAt(x,y),code=c>=0?st.reg:regAt(x,y);cv.style.cursor=code?'pointer':'default';
    tx=x;ty=y;if(L<.02){mx=x;my=y}Lt=1;draw();
    if(code!==hov||c!==hovClub){hov=code;hovClub=c;draw()}
    if(!code){tip.hidden=true;return}const r=D.regions[code],b=$('.es-map').getBoundingClientRect();tip.hidden=false;
    tip.innerHTML=c>=0?`<b>${r.clubs[st.sport][c].nom}</b>${r.clubs[st.sport][c].m} licenciés · cliquez pour choisir`:`<b>${r.nom}</b>${r.n[st.sport]} clubs de ${D.sports[st.sport].nom.toLowerCase()} · ${lic_r(code)} licenciés`;
    tip.style.left=(e.clientX-b.left)+'px';tip.style.top=(e.clientY-b.top)+'px'});
  cv.addEventListener('pointerleave',()=>{tip.hidden=true;hov='';hovClub=-1;Lt=0;draw()});
  cv.addEventListener('click',e=>{const [x,y]=at(e),c=clubAt(x,y);if(c>=0){pickClub(c);return}const code=regAt(x,y);if(code)pickReg(code)});
  const lic_r=code=>{const r=D.regions[code];return (r.n[st.sport]*(420+(r.n[st.sport]*37)%300)).toLocaleString('fr-FR')};
  const steps=()=>{const done=[!!st.sport,!!st.reg,st.club>=0,st.club>=0&&!!st.form],cur=done.indexOf(false);
    $$('.es-steps li').forEach((li,i)=>{li.classList.toggle('ok',done[i]&&i!==cur);li.classList.toggle('on',i===(cur<0?3:cur))})};
  const price=()=>Math.round(D.sports[st.sport].prix*(D.formules.find(f=>f.k===st.form).f));
  const sum=()=>{const r=st.reg&&D.regions[st.reg],c=r&&st.club>=0?r.clubs[st.sport][st.club]:null;
    $('[data-s="sport"]').textContent=D.sports[st.sport].nom;$('[data-s="reg"]').textContent=r?r.nom:'—';$('[data-s="club"]').textContent=c?c.nom:'—';
    $('[data-s="form"]').textContent=c?fname(st.form):'—';$('[data-s="tot"]').textContent=c?fmt(price()):'—';
    const b=$('[data-es-buy]');b.disabled=!c;b.textContent=c?'Acheter la licence · '+fmt(price()):'Choisissez un club';steps()};
  const forms=()=>{const box=$('[data-es-forms]');if(st.club<0){box.innerHTML='';return}
    box.innerHTML=D.formules.map(f=>`<button type="button" data-f="${f.k}" class="${f.k===st.form?'on':''}"><span class="cap">${f.nom}</span><b>${fmt(Math.round(D.sports[st.sport].prix*f.f))}</b><em>${f.d}</em></button>`).join('');
    box.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{st.form=b.dataset.f;forms();sum()}))};
  const clubs=()=>{const ul=$('[data-es-clubs]');if(!st.reg){ul.innerHTML='';return}
    ul.innerHTML=D.regions[st.reg].clubs[st.sport].map((c,i)=>`<li><button type="button" data-i="${i}" class="${i===st.club?'on':''}"><i></i><span>${c.nom}<em>${c.v} · ${c.m} licenciés · niveau ${['R2','R1','N3','N2','N1'][c.m%5]} · ${6+c.m%12} créneaux / sem. · remplissage ${55+c.m%41} %</em></span><em class="cap">${c.d} km</em></button></li>`).join('');
    ul.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>pickClub(+b.dataset.i)))};
  function pickClub(i){st.club=i;clubs();drawPts();forms();sum()}
  const pickReg=code=>{st.reg=code;st.club=-1;sel.value=code;ddSync();
    const r=D.regions[code];$('[data-es-rname]').textContent=r?r.nom:'Choisissez une région';
    $('[data-es-rcount]').textContent=r?`${r.n[st.sport]} clubs de ${D.sports[st.sport].nom.toLowerCase()} · 3 proches de chez vous`:'13 régions · France métropolitaine';
    $('[data-es-rst]').innerHTML=r?`<div><dt class="mute">Licenciés</dt><dd>${lic_r(code)}</dd></div><div><dt class="mute">Évolution 2050–51</dt><dd>+${(2+r.n[st.sport]%9)},${r.n[st.sport]%10} %</dd></div><div><dt class="mute">Âge médian</dt><dd>${24+r.n[st.sport]%19} ans</dd></div><div><dt class="mute">Part féminine</dt><dd>${21+(r.n[st.sport]*7)%30} %</dd></div>`:'';
    paint();clubs();drawPts();forms();sum()};
  sel.addEventListener('change',()=>pickReg(sel.value));
  /* menu des régions dans le style du site (le select natif reste caché, pour l'état et l'accessibilité) */
  const dWrap=document.createElement('div');dWrap.className='es-dd';
  dWrap.innerHTML='<button type="button" class="es-dd-b" aria-haspopup="listbox" aria-expanded="false"><span></span><i></i></button><ul class="es-dd-l" role="listbox" tabindex="-1"></ul>';
  sel.after(dWrap);sel.classList.add('es-dd-native');sel.tabIndex=-1;sel.setAttribute('aria-hidden','true');
  const dB=dWrap.querySelector('.es-dd-b'),dL=dWrap.querySelector('.es-dd-l');let dI=-1;
  const dOpts=()=>[...sel.options].filter(o=>o.value);
  function ddFill(){dL.innerHTML=dOpts().map((o,i)=>`<li role="option" data-v="${o.value}" aria-selected="${o.value===st.reg}"${i===dI?' class="hi"':''}><span>${o.textContent}</span><em class="cap">${D.regions[o.value].n[st.sport]} clubs</em></li>`).join('')}
  function ddSync(){const o=sel.selectedOptions[0];dB.querySelector('span').textContent=o&&o.value?o.textContent:'Choisir sur la carte…';dB.classList.toggle('ph',!(o&&o.value));if(dWrap.classList.contains('open'))ddFill()}
  const ddOpen=on=>{dWrap.classList.toggle('open',on);dB.setAttribute('aria-expanded',on);if(on){dI=Math.max(0,dOpts().findIndex(o=>o.value===st.reg));ddFill();const h=dL.querySelector('.hi');h&&h.scrollIntoView({block:'nearest'})}};
  dB.addEventListener('click',()=>ddOpen(!dWrap.classList.contains('open')));
  dL.addEventListener('click',e=>{const li=e.target.closest('li');if(li){ddOpen(false);pickReg(li.dataset.v);dB.focus()}});
  dL.addEventListener('pointermove',e=>{const li=e.target.closest('li');if(!li)return;const i=[...dL.children].indexOf(li);if(i!==dI){dI=i;[...dL.children].forEach((x,k)=>x.classList.toggle('hi',k===i))}});
  dWrap.addEventListener('keydown',e=>{const n=dOpts().length,op=dWrap.classList.contains('open');
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!op){ddOpen(true);return}dI=(dI+(e.key==='ArrowDown'?1:-1)+n)%n;[...dL.children].forEach((x,k)=>x.classList.toggle('hi',k===dI));dL.children[dI].scrollIntoView({block:'nearest'})}
    else if(e.key==='Enter'&&op){e.preventDefault();const v=dOpts()[dI].value;ddOpen(false);pickReg(v);dB.focus()}
    else if(e.key==='Escape'&&op){e.stopPropagation();ddOpen(false);dB.focus()}});
  document.addEventListener('pointerdown',e=>{if(!dWrap.contains(e.target))ddOpen(false)});
  ddSync();
  $$('.es-sp').forEach(b=>b.addEventListener('click',()=>{st.sport=b.dataset.sport;$$('.es-sp').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});
    $('[data-es-spn]').textContent=D.sports[st.sport].nom;pickReg(st.reg)}));
  /* achat (simulé) */
  $('[data-es-buy]').addEventListener('click',()=>{const r=D.regions[st.reg],c=r.clubs[st.sport][st.club];
    const no='AS-51-'+st.sport.replace(/[^a-z]/g,'').slice(0,2).toUpperCase()+'-'+String(Math.floor(1000+Math.random()*89000)).padStart(5,'0');
    const l={sport:st.sport,reg:st.reg,club:c.nom,form:st.form,no,prix:price(),fin:'31.08.2052'};lic=[l].concat(lic);save(lic);renderLic();
    $('[data-es-newcard]').innerHTML=card(l,true);$('.es-done').hidden=false});
  $('[data-es-close]').addEventListener('click',()=>$('.es-done').hidden=true);
  $('.es-done').addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.hidden=true});
  addEventListener('keydown',e=>{if(e.key==='Escape')$('.es-done').hidden=true});
  $$('.es-tg').forEach(b=>b.addEventListener('click',()=>{const on=!b.classList.contains('on');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}));
  renderLic();size();sum();
  new ResizeObserver(size).observe(cv);
  const h=location.hash.slice(1);if(['tableau','adherer','licences','profil'].includes(h))tab(h);
})();

/* ---- Anthropic Sports : survol des vignettes de sport — les carrés flous suivent le curseur (remplace le zoom) ---- */
(function(){const RM_=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.spk-card .ph,.es-sp .ph').forEach(ph=>{
  const g=ph.querySelector('.grid-fx');if(!g||RM_)return;
  const ov=document.createElement('div');ov.className='gx-hv';ov.setAttribute('aria-hidden','true');g.after(ov);
  const host=ph.closest('.spk-card,.es-sp')||ph;
  let cells=[],V=[],cols=0,rows=0,c=1,raf=0,mx=0,my=0,tmx=0,tmy=0,L=0,Lt=0;
  const build=()=>{cols=+g.dataset.cols||8;const w=ph.clientWidth,h=ph.clientHeight;if(!w)return;c=w/cols;rows=Math.ceil(h/c);
    ov.style.gridTemplateColumns=`repeat(${cols},${c}px)`;ov.style.gridAutoRows=c+'px';ov.style.setProperty('--hb',Math.max(5,c*.2).toFixed(1)+'px');
    ov.innerHTML='';cells=[];V=[];for(let i=0;i<cols*rows;i++){const s=document.createElement('i');ov.appendChild(s);cells.push(s);V.push(0)}};
  const tick=()=>{raf=0;mx+=(tmx-mx)*.4;my+=(tmy-my)*.4;L+=(Lt-L)*.22;let mv=Math.abs(Lt-L)>.004||Math.abs(tmx-mx)>.5||Math.abs(tmy-my)>.5;
    const ci=Math.floor(mx/c),cj=Math.floor(my/c);
    for(let i=0;i<cells.length;i++){const x=i%cols,y=(i/cols)|0,d=Math.hypot((x+.5)*c-mx,(y+.5)*c-my)/c;
      let t=(x===ci&&y===cj)?1:Math.max(0,1-d/1.9)**2*.75;t*=L;
      V[i]+=(t-V[i])*.3;if(Math.abs(t-V[i])>.004)mv=true;const v=V[i];
      if(v<.01){if(cells[i].className){cells[i].className='';cells[i].style.cssText=''}continue}
      cells[i].className='on';cells[i].style.setProperty('--p',v.toFixed(3))}
    if(mv)raf=requestAnimationFrame(tick)};
  const go=()=>{if(!raf)raf=requestAnimationFrame(tick)};
  const pos=e=>{const r=ph.getBoundingClientRect();tmx=e.clientX-r.left;tmy=e.clientY-r.top};
  host.addEventListener('pointerenter',e=>{if(!cells.length||Math.abs(ph.clientWidth-c*cols)>1)build();pos(e);mx=tmx;my=tmy;Lt=1;go()});
  host.addEventListener('pointermove',e=>{pos(e);Lt=1;go()});
  host.addEventListener('pointerleave',()=>{Lt=0;go()});
  addEventListener('resize',()=>{cells=[];ov.innerHTML=''});
});
})();

/* ---- Anthropic Sports : barre de recherche des sports (page Sports + onglet Adhérer) ---- */
(function(){
  /* mots-clés de recherche, par sport (sans accents) */
  const KW={"sport-automobile":"voiture auto automobile course circuit pilote formule f1 rallye karting kart moteur vitesse volant piste grand prix endurance mecanique monoplace casque pneus stand","escalade":"grimpe grimper bloc mur voie falaise prises corde baudrier mousqueton montagne alpinisme varappe magnesie chaussons assurage","hockey":"glace patin patinoire crosse palet canne puck lnh nhl patinage casque collectif equipe","cyclisme":"velo bicyclette route vtt piste peloton tour de france maillot pedale cadence watts bmx gravier gravel cycliste roue","tennis":"raquette balle filet court terre battue gazon roland garros wimbledon service smash revers coup droit atp wta set","basketball":"basket ballon panier dunk nba parquet rebond dribble lancer tir trois points meneur pivot collectif equipe","tennis-de-table":"ping pong ping-pong pingpong raquette balle table filet smash revers top spin service","football":"foot ballon balle but gardien penalty corner pelouse terrain stade ligue champions psg real coupe du monde equipe collectif soccer crampons maillot dribble","rugby":"ballon ovale essai melee touche plaquage xv sept 7 crampons transformation collectif equipe contact top 14 tournoi six nations","boxe":"boxeur gants ring coup de poing poing uppercut crochet jab ko knockout round combat sac de frappe anglaise","mma":"arts martiaux mixtes ufc cage octogone combat lutte sol jiu jitsu grappling soumission gants ko frappe","baseball":"batte balle gant lanceur frappeur home run base terrain mlb softball receveur","volleyball":"volley ballon balle filet smash manchette passe service plage beach sable collectif equipe bloc","handball":"hand ballon balle but gardien tir collectif equipe parquet pivot ailier","badminton":"raquette volant plume filet smash bad shuttle","golf":"club clubs balle trou green fairway swing caddie birdie par putt putter parcours drive","judo":"kimono judogi ceinture tatami prise projection combat arts martiaux dojo ippon randori","aviron":"rame rames bateau barque aviron riviere lac regate eau nautique coque equipage pagaie kayak canoe","voile":"bateau voilier vent mer regate catamaran nautique eau skipper croisiere planche navigation coque equipage","sprint":"athletisme course courir 100 m 100m 200 m piste starting block vitesse coureur relais haies runner olympique","ski":"ski alpin neige montagne piste slalom descente station poudreuse snowboard glisse hiver batons fixations","surf":"vague vagues planche ocean mer plage glisse eau nautique bodyboard spot houle","equitation":"cheval chevaux cavalier cavaliere jument poney saut d obstacles dressage hippique galop selle concours equestre polo"};
  const norm=t=>(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  /* langue du site : mots-clés traduits (KWX), noms d'équipes et de pays traduits par A51.t ; le texte français reste cherchable aussi */
  const A5=window.A51,LG=A5&&A5.lang?A5.lang():'fr',TR=(s,v)=>A5&&A5.t?A5.t(s,v):s;
  const KWX=LG==='fr'?{}:(Object.fromEntries(Object.entries({"sport-automobile":{"en":"car motorsport racing race circuit driver formula f1 rally karting engine speed track grand prix endurance helmet tyres","es":"coche automovilismo carrera circuito piloto formula f1 rally karting motor velocidad pista gran premio casco neumaticos","zh":"汽车 赛车 方程式 f1 拉力赛 卡丁车 车手 赛道 引擎 速度 大奖赛 头盔 轮胎","ja":"自動車 モータースポーツ レース サーキット ドライバー フォーミュラ f1 ラリー カート エンジン スピード グランプリ ヘルメット タイヤ","ru":"автоспорт автомобиль гонки гонка трасса пилот формула f1 ралли картинг двигатель скорость гран-при шлем шины"},"escalade":{"en":"climbing climb bouldering wall cliff holds rope harness carabiner mountain mountaineering chalk","es":"escalada escalar boulder muro pared acantilado presas cuerda arnes mosqueton montana alpinismo magnesio","zh":"攀岩 攀登 抱石 岩壁 悬崖 绳索 安全带 登山 镁粉","ja":"クライミング ボルダリング 岩壁 崖 ホールド ロープ ハーネス カラビナ 登山 チョーク","ru":"скалолазание лазание боулдеринг стена скала зацепы веревка страховка карабин горы альпинизм магнезия"},"hockey":{"en":"ice hockey skate skating rink stick puck nhl helmet team","es":"hielo hockey patin patinaje pista palo disco nhl casco equipo","zh":"冰球 冰 冰鞋 滑冰 冰场 球杆 nhl 头盔 球队","ja":"アイスホッケー 氷 スケート リンク スティック パック nhl ヘルメット チーム","ru":"хоккей лед лёд коньки каток клюшка шайба нхл шлем команда"},"cyclisme":{"en":"cycling bike bicycle road mtb track peloton tour de france jersey pedal bmx gravel cyclist wheel","es":"ciclismo bici bicicleta carretera btt pista peloton tour de francia maillot pedal bmx gravel ciclista rueda","zh":"自行车 骑行 单车 公路 山地车 场地 环法 车队 踏板 bmx 车轮","ja":"自転車 サイクリング ロード マウンテンバイク トラック ツール・ド・フランス ジャージ ペダル bmx 車輪","ru":"велоспорт велосипед шоссе маунтинбайк трек пелотон тур де франс майка педали bmx колесо"},"tennis":{"en":"tennis racket ball net court clay grass roland garros wimbledon serve smash backhand forehand atp wta set","es":"tenis raqueta pelota red pista tierra batida cesped roland garros wimbledon saque smash reves derecha atp wta set","zh":"网球 球拍 球网 球场 红土 草地 法网 温网 发球 扣杀 反手 正手 atp wta","ja":"テニス ラケット ボール ネット コート クレー 芝 全仏 ウィンブルドン サーブ スマッシュ バックハンド atp wta","ru":"теннис ракетка мяч сетка корт грунт трава ролан гаррос уимблдон подача смэш бэкхенд atp wta сет"},"basketball":{"en":"basketball basket ball hoop dunk nba court rebound dribble shot three pointer team","es":"baloncesto basquet balon canasta mate nba parquet rebote dribling tiro triple equipo","zh":"篮球 球 篮筐 扣篮 nba 篮板 运球 投篮 三分 球队","ja":"バスケットボール バスケ ボール ゴール ダンク nba リバウンド ドリブル シュート スリーポイント チーム","ru":"баскетбол мяч корзина данк нба подбор дриблинг бросок трехочковый команда"},"tennis-de-table":{"en":"table tennis ping pong racket paddle ball table net smash backhand topspin serve","es":"tenis de mesa ping pong pala raqueta pelota mesa red smash reves efecto saque","zh":"乒乓球 乒乓 球拍 球台 球网 扣杀 反手 上旋 发球","ja":"卓球 ピンポン ラケット ボール 台 ネット スマッシュ バックハンド トップスピン サーブ","ru":"настольный теннис пинг-понг ракетка мяч стол сетка смэш топспин подача"},"football":{"en":"football soccer ball goal goalkeeper penalty corner pitch stadium league champions world cup team boots jersey","es":"futbol balon pelota gol portero penalti corner cesped campo estadio liga champions mundial equipo botas camiseta","zh":"足球 球 进球 守门员 点球 角球 球场 体育场 联赛 欧冠 世界杯 球队 球鞋 球衣","ja":"サッカー フットボール ボール ゴール キーパー ペナルティ コーナー ピッチ スタジアム リーグ チャンピオンズ ワールドカップ チーム スパイク ユニフォーム","ru":"футбол мяч гол вратарь пенальти угловой поле стадион лига чемпионов чемпионат мира команда бутсы форма"},"rugby":{"en":"rugby oval ball try scrum lineout tackle sevens boots conversion team contact six nations","es":"rugby balon oval ensayo mele touch placaje seven botas conversion equipo contacto seis naciones","zh":"橄榄球 椭圆球 达阵 争球 抢边球 擒抱 七人制 球鞋 附加踢 球队 六国赛","ja":"ラグビー 楕円球 トライ スクラム ラインアウト タックル セブンズ スパイク コンバージョン チーム シックスネーションズ","ru":"регби овальный мяч попытка схватка коридор захват семерки бутсы реализация команда шесть наций"},"boxe":{"en":"boxing boxer gloves ring punch uppercut hook jab ko knockout round fight punching bag combat","es":"boxeo boxeador guantes ring golpe punetazo gancho uppercut jab ko nocaut asalto combate saco","zh":"拳击 拳手 拳套 拳台 出拳 上勾拳 勾拳 刺拳 击倒 回合 格斗 沙袋","ja":"ボクシング ボクサー グローブ リング パンチ アッパー フック ジャブ ko ノックアウト ラウンド 試合 サンドバッグ 格闘技","ru":"бокс боксер перчатки ринг удар апперкот хук джеб нокаут раунд бой груша единоборства"},"mma":{"en":"mma mixed martial arts ufc cage octagon fight wrestling ground jiu jitsu grappling submission gloves ko strike combat","es":"mma artes marciales mixtas ufc jaula octogono combate lucha suelo jiu jitsu grappling sumision guantes ko golpe","zh":"综合格斗 mma 武术 ufc 八角笼 格斗 摔跤 地面 柔术 降服 拳套 击倒","ja":"総合格闘技 mma 格闘技 ufc ケージ オクタゴン 試合 レスリング 寝技 柔術 サブミッション グローブ ko","ru":"мма смешанные единоборства ufc клетка октагон бой борьба партер джиу-джитсу болевой перчатки нокаут удар"},"baseball":{"en":"baseball bat ball glove pitcher batter home run base field mlb softball catcher","es":"beisbol bate pelota guante lanzador bateador jonron base campo mlb softbol receptor","zh":"棒球 球棒 手套 投手 击球手 本垒打 垒 球场 mlb 垒球 捕手","ja":"野球 ベースボール バット ボール グローブ ピッチャー バッター ホームラン ベース mlb ソフトボール キャッチャー","ru":"бейсбол бита мяч перчатка питчер бэттер хоум-ран база поле mlb софтбол кэтчер"},"volleyball":{"en":"volleyball volley ball net spike dig pass serve beach sand team block","es":"voleibol voley balon pelota red remate recepcion pase saque playa arena equipo bloqueo","zh":"排球 球 球网 扣球 垫球 传球 发球 沙滩 沙滩排球 球队 拦网","ja":"バレーボール ボール ネット スパイク レシーブ パス サーブ ビーチ 砂 チーム ブロック","ru":"волейбол мяч сетка атака прием пас подача пляж песок команда блок"},"handball":{"en":"handball ball goal goalkeeper shot team court pivot wing","es":"balonmano balon pelota gol portero tiro equipo pista pivote extremo","zh":"手球 球 球门 守门员 射门 球队 球场 中锋 边锋","ja":"ハンドボール ボール ゴール キーパー シュート チーム コート ポスト ウイング","ru":"гандбол мяч ворота вратарь бросок команда площадка линейный крайний"},"badminton":{"en":"badminton racket shuttlecock shuttle birdie feather net smash","es":"badminton raqueta volante pluma red smash","zh":"羽毛球 球拍 羽毛 球网 扣杀","ja":"バドミントン ラケット シャトル 羽根 ネット スマッシュ","ru":"бадминтон ракетка волан перо сетка смэш"},"golf":{"en":"golf club clubs ball hole green fairway swing caddie birdie par putt putter course drive","es":"golf palo palos bola hoyo green calle swing caddie birdie par putt putter campo drive","zh":"高尔夫 球杆 球 球洞 果岭 球道 挥杆 球童 小鸟球 标准杆 推杆 球场","ja":"ゴルフ クラブ ボール ホール グリーン フェアウェイ スイング キャディ バーディー パー パット パター コース ドライブ","ru":"гольф клюшка клюшки мяч лунка грин фервей свинг кэдди бёрди пар патт паттер поле драйв"},"judo":{"en":"judo kimono judogi belt tatami grip throw fight martial arts dojo ippon randori combat","es":"judo kimono judogi cinturon tatami agarre proyeccion combate artes marciales dojo ippon randori","zh":"柔道 柔道服 腰带 榻榻米 抓握 摔 格斗 武术 道场 一本","ja":"柔道 柔道着 帯 畳 組み手 投げ 試合 武道 道場 一本 乱取り 格闘技","ru":"дзюдо кимоно дзюдоги пояс татами захват бросок бой единоборства додзё иппон рандори"},"aviron":{"en":"rowing oar oars boat river lake regatta water crew paddle kayak canoe","es":"remo remos barco rio lago regata agua tripulacion pala kayak canoa","zh":"赛艇 划船 桨 船 河 湖 帆船赛 水上 船员 皮划艇 独木舟","ja":"ボート ローイング オール 川 湖 レガッタ 水上 クルー パドル カヤック カヌー","ru":"гребля весло весла лодка река озеро регата вода экипаж байдарка каноэ"},"voile":{"en":"sailing sailboat boat wind sea regatta catamaran water skipper cruise board navigation crew","es":"vela velero barco viento mar regata catamaran agua patron crucero tabla navegacion tripulacion","zh":"帆船 帆 船 风 海 帆船赛 双体船 水上 船长 航行 帆板 船员","ja":"セーリング ヨット 帆船 風 海 レガッタ カタマラン 水上 スキッパー クルーズ ボード 航海 クルー","ru":"парусный спорт яхта парусник лодка ветер море регата катамаран вода шкипер круиз доска навигация экипаж"},"sprint":{"en":"athletics sprint running run 100 m 200 m track starting block speed runner relay hurdles olympic","es":"atletismo velocidad carrera correr 100 m 200 m pista tacos de salida corredor relevos vallas olimpico","zh":"田径 短跑 跑步 跑 100米 200米 跑道 起跑器 速度 选手 接力 跨栏 奥运","ja":"陸上 短距離 スプリント 走る 100m 200m トラック スターティングブロック スピード ランナー リレー ハードル オリンピック","ru":"легкая атлетика спринт бег бегать 100 м 200 м дорожка колодки скорость бегун эстафета барьеры олимпийский"},"ski":{"en":"ski skiing alpine snow mountain slope slalom downhill resort powder snowboard winter poles bindings","es":"esqui alpino nieve montana pista slalom descenso estacion polvo snowboard invierno bastones fijaciones","zh":"滑雪 高山滑雪 雪 山 雪道 回转 速降 滑雪场 粉雪 单板 冬季 雪杖 固定器","ja":"スキー アルペン 雪 山 ゲレンデ スラローム 滑降 スキー場 パウダー スノーボード 冬 ストック ビンディング","ru":"лыжи горные лыжи снег горы трасса слалом скоростной спуск курорт пухляк сноуборд зима палки крепления"},"surf":{"en":"surf surfing wave waves board ocean sea beach water bodyboard spot swell","es":"surf surfear ola olas tabla oceano mar playa agua bodyboard spot oleaje","zh":"冲浪 浪 海浪 冲浪板 海洋 海 海滩 水上 趴板 浪点 涌浪","ja":"サーフィン 波 ボード 海洋 海 ビーチ 水上 ボディボード スポット うねり","ru":"серфинг волна волны доска океан море пляж вода бодиборд спот свелл"},"equitation":{"en":"horse riding horses rider mare pony show jumping dressage equestrian gallop saddle competition polo","es":"equitacion caballo caballos jinete amazona yegua poni salto obstaculos doma ecuestre galope silla concurso polo","zh":"马术 马 骑手 母马 小马 障碍赛 盛装舞步 骑马 疾驰 马鞍 比赛 马球","ja":"馬術 乗馬 馬 騎手 牝馬 ポニー 障害飛越 馬場馬術 ギャロップ 鞍 競技会 ポロ","ru":"конный спорт лошадь лошади всадник кобыла пони конкур выездка галоп седло соревнования поло"}}).map(([k,v])=>[k,v[LG]||''])));
  const WS=/[^\p{L}\p{N}]+/u,CJK=/[\u3040-\u30ff\u3400-\u9fff]/;
  const ICON='<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M13 13l5 5" stroke="currentColor" stroke-width="1.2"/></svg>';
  function make(anchor,items,grid,hint){
    const box=document.createElement('div');box.className='sp-q';
    box.innerHTML=`<label>${ICON}<input type="search" placeholder="${hint}" aria-label="${TR('Rechercher un sport')}" autocomplete="off" spellcheck="false"></label><span class="cap mute sp-q-n"></span><button type="button" class="sp-q-x cap" hidden>${TR('Effacer')}</button><p class="sp-q-0" hidden></p>`;
    anchor.before(box);
    const inp=box.querySelector('input'),n=box.querySelector('.sp-q-n'),x=box.querySelector('.sp-q-x'),zero=box.querySelector('.sp-q-0');
    const idx=items.map(el=>{const k=el.dataset.sport||'',nm=(el.querySelector('h3,.nm')||el).textContent,cat=(el.querySelector('.cat')||{}).textContent||el.dataset.kw||'',D=(window.SPORTS_INDEX||{})[k],t=norm(nm+' '+TR(nm)+' '+cat+' '+TR(cat)+' '+(KW[k]||'')+' '+(KWX[k]||'')+' '+k.replace(/-/g,' ')+(D?' '+D.t.join(' ')+' '+D.t.map(x=>TR(x)).join(' ')+' '+D.p.map(q=>q[0]).join(' '):''));return {el,t,w:t.split(WS).filter(Boolean)}});
    const run=()=>{const q=norm(inp.value),w=q.split(/\s+/).filter(Boolean);let k=0;
      const qs=w.join(' ');idx.forEach(o=>{const ok=!w.length||(' '+o.t).includes(' '+qs)||(CJK.test(qs)&&o.t.includes(qs))||w.every(t=>o.w.some(x=>x.startsWith(t)));o.el.classList.toggle('sp-hide',!ok);if(ok)k++});
      grid.classList.toggle('sp-filt',!!w.length);
      n.textContent=w.length?(k?`${k} sport${k>1?'s':''} sur ${items.length}`:''):`${items.length} sports`;
      x.hidden=!w.length;zero.hidden=!!k||!w.length;if(!k&&w.length)zero.textContent=TR('Aucun sport ne correspond à « {q} ».',{q:inp.value.trim()})};
    /* suggestions automatiques : sports, équipes, joueurs et mots-clés */
    const V=[],seen=new Set(),add=(t,k)=>{const n=norm(t);if(!n||seen.has(n+k))return;seen.add(n+k);V.push({t,n,k,w:n.split(WS).filter(Boolean)})};
    items.forEach(el=>{const sl=el.dataset.sport||'',D=(window.SPORTS_INDEX||{})[sl];
      add((el.querySelector('h3,.nm')||el).textContent.trim(),'Sport');
      if(D){D.t.forEach(t=>add(TR(t),'Équipe'));D.p.forEach(p=>add(p[0],'Joueur'))}
      (LG==='fr'?(KW[sl]||''):(KWX[sl]||'')).split(' ').filter(w=>w.length>(CJK.test(w)?1:3)).forEach(w=>add(w,'Mot'))});
    /* texte fantôme : la fin du mot proposé apparaît en gris clair après ce qu'on tape */
    const wrap=document.createElement('span');wrap.className='sp-in';inp.before(wrap);wrap.appendChild(inp);
    const gh=document.createElement('span');gh.className='sp-gh';gh.setAttribute('aria-hidden','true');wrap.appendChild(gh);
    const rank={Sport:0,Équipe:1,Joueur:2,Mot:3};let tail='';
    const WD=new Map();V.forEach(o=>o.t.split(/[^\p{L}\d]+/u).filter(w=>w.length>2).forEach(w=>{const n=norm(w),r=rank[o.k];if(!WD.has(n)||WD.get(n).r>r)WD.set(n,{w,r})}));
    const WL=[...WD.entries()].sort((x,y)=>x[1].r-y[1].r||x[0].length-y[0].length);
    const ghost=()=>{tail='';const v=inp.value,q=norm(v);gh.innerHTML='';if(q.length<1||v!==v.trimStart()||/\s$/.test(v))return;
      const c=V.filter(o=>o.n.startsWith(q)&&o.n.length>q.length).sort((x,y)=>rank[x.k]-rank[y.k]||x.n.length-y.n.length)[0];
      if(c)tail=c.t.slice(v.length);
      else{const lw=norm(v.split(/\s+/).pop()),m=WL.find(([n])=>n.startsWith(lw)&&n.length>lw.length);if(m)tail=m[1].w.slice(lw.length)}
      if(!tail)return;const i=document.createElement('i');i.textContent=v;gh.append(i,tail)};
    inp.addEventListener('input',ghost);inp.addEventListener('scroll',ghost);
    inp.addEventListener('keydown',e=>{if(!tail)return;
      if(e.key==='Tab'||(e.key==='ArrowRight'&&inp.selectionStart===inp.value.length)){e.preventDefault();inp.value+=tail;ghost();run()}},true);
    inp.addEventListener('input',run);
    inp.addEventListener('keydown',e=>{if(e.key==='Escape'){inp.value='';run()}if(e.key==='Enter'){const f=idx.find(o=>!o.el.classList.contains('sp-hide'));if(f){e.preventDefault();f.el.click();f.el.focus()}}});
    x.addEventListener('click',()=>{inp.value='';run();inp.focus()});
    run();
  }
  const g=document.querySelector('.spk-grid');
  if(g)make(g,[...g.querySelectorAll('.spk-card')],g,TR('Rechercher : ballon, raquette, neige, combat, cheval…'));
  const e=document.querySelector('.es-sps');
  if(e)make(e,[...e.querySelectorAll('.es-sp')],e,TR('Rechercher : ballon, raquette, neige…'));
})();


})();

/* graphiques : animation à l'entrée dans l'écran */
(function(){const gs=[...document.querySelectorAll('.mv-gr')];if(!gs.length)return;
  if(!('IntersectionObserver' in window)){gs.forEach(g=>g.classList.add('in'));return}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});gs.forEach(g=>io.observe(g))})();
