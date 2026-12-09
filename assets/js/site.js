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

/* ---- en-tête ---- */
const top=$('.top');
function onScroll(){
  if(!top) return;
  const hero=$('.hero,.fhero'); const h=hero?hero.offsetHeight-70:80;
  top.classList.toggle('solid',scrollY>h||document.body.dataset.solid==='1');
  const darkSec=$$('[data-dark]').some(s=>{const r=s.getBoundingClientRect();return r.top<40&&r.bottom>40});
  top.classList.toggle('ondk',darkSec);
}
addEventListener('scroll',onScroll,{passive:true}); onScroll();

/* ---- menu ---- */
const ov=$('.overlay');
$$('[data-menu]').forEach(b=>b.addEventListener('click',()=>ov&&ov.classList.toggle('open')));
addEventListener('keydown',e=>{if(e.key==='Escape'&&ov)ov.classList.remove('open')});

/* ---- grille + cellules floutées (tests de mise en page) ---- */
$$('.grid-fx').forEach(g=>{
  const cols0=+g.dataset.cols||9;let cols=cols0;
  function build(){
    cols=innerWidth<700?Math.max(3,Math.round(cols0/2)):cols0;const w=g.clientWidth,h=g.clientHeight,c=w/cols,rows=Math.ceil(h/c);
    g.style.gridTemplateColumns=`repeat(${cols},${c}px)`; g.style.gridAutoRows=c+'px';
    g.innerHTML=''; for(let i=0;i<cols*rows;i++) g.appendChild(document.createElement('span'));
    shuffle(true);
  }
  const fixed=(g.dataset.fixed||'').split(',').filter(Boolean).map(Number);
  function shuffle(first){
    const cells=[...g.children]; if(!cells.length) return;
    cells.forEach(s=>s.className='');
    if(first&&fixed.length){fixed.forEach((i,k)=>cells[i]&&(cells[i].className=k%3==2?'t':'b'));return}
    const n=+g.dataset.n||5;
    for(let k=0;k<n;k++){const s=cells[Math.floor(Math.random()*cells.length)]; s.className=Math.random()<.3?'t':'b'}
  }
  build(); addEventListener('resize',build);
  if(g.dataset.live!=='0') setInterval(()=>shuffle(false),3200);
});

/* ---- liste de valeurs (ref 2) ---- */
$$('.vlist').forEach(l=>{
  const items=$$('li',l); let i=items.findIndex(x=>x.classList.contains('on')); if(i<0)i=0;
  const set=k=>{items.forEach((x,j)=>x.classList.toggle('on',j===k)); const ph=$('[data-field]',l.closest('section')); if(ph&&ph._field) ph._field.setMode(items[k].dataset.mode)};
  items.forEach((x,k)=>x.addEventListener('mouseenter',()=>{i=k;set(k)}));
  set(i);
  let auto=setInterval(()=>{i=(i+1)%items.length;set(i)},4200);
  l.addEventListener('mouseenter',()=>clearInterval(auto));
});

/* ---- apparition au défilement ---- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
$$('.reveal').forEach(e=>io.observe(e));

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
const SIZE={bank:.72,health:.68,engineering:.85,space:.95,build:.85};
const DYN={energy:1,sports:1,space:1,mobility:1,health:1};

function Field(cv,mode){
  const ctx=cv.getContext('2d');let W,H,dpr,pts=null,m=mode,ang=0,last=0;
  const light=cv.dataset.light==='1';
  const cell=+cv.dataset.cell||4;
  const scale=+cv.dataset.scale||.42, ox=+cv.dataset.ox||.5, oy=+cv.dataset.oy||.5;
  function size(){dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr}
  size();addEventListener('resize',size);
  this.setMode=k=>{if(k&&SHAPES[k]){m=k;pts=null}};
  function frame(ts){
    const t=ts/1000;ang+=.0028;
    if(!pts||DYN[m])pts=SHAPES[m](t);
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    const S=Math.min(W,H)*scale*1.6*(SIZE[m]||1),cx=W*ox,cy=H*oy,ca=Math.cos(ang),sa=Math.sin(ang),tl=.42,ct=Math.cos(tl),st=Math.sin(tl);
    const occ=new Map();
    for(const [x,y,z] of pts){
      const X=x*ca-z*sa,Z=x*sa+z*ca;const Y=y*ct-Z*st,Z2=y*st+Z*ct;
      const f=2.6/(2.6+Z2);const px=Math.round((cx+X*S*f)/cell),py=Math.round((cy-Y*S*f)/cell);
      const key=(px+2048)*8192+(py+2048);const dpt=(1-Z2)/2;
      const o=occ.get(key); if(o===undefined||dpt>o) occ.set(key,dpt);
    }
    for(const [key,dpt] of occ){
      const px=Math.floor(key/8192)-2048,py=key%8192-2048;
      const a=Math.max(.28,Math.min(1,.25+dpt*.9));
      const hot=((px*7+py*13)%23===0)||(dpt>.86&&(px+py)%5===0);
      ctx.fillStyle=hot?`rgba(255,109,5,${a})`:(light?`rgba(18,18,18,${a*.8})`:`rgba(255,255,255,${a*.85})`);
      const s=cell*(dpt>.55?.78:.58);ctx.fillRect(px*cell-s/2,py*cell-s/2,s,s);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
$$('canvas[data-field]').forEach(c=>{c._field=new Field(c,c.dataset.field)});
$$('[data-field]:not(canvas)').forEach(w=>{const c=w.querySelector('canvas');if(c){c.dataset.cell=c.dataset.cell||3;w._field=new Field(c,w.dataset.field)}});
})();
