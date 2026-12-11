/* Anthropic Space · interactions : flotte de lanceurs, compte à rebours, carte des satellites, configurateur de mission.
   Concept fictif : toutes les données sont inventées. */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RED=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmt=n=>Math.round(n).toLocaleString('fr-FR').replace(/ /g,' ');
const NS='http://www.w3.org/2000/svg';

/* ---------- données des lanceurs ---------- */
const VEH=[
 {n:'ARC-1',tag:'Micro-lanceur',h:28,d:1.8,th:'1 150 kN',eng:'9 × Lumen',st:2,reuse:'Étage 1 · 20 vols',first:'2046',flights:231,price:14,
  desc:'Le lanceur des petits satellites : une grappe de cubesats en orbite en moins de 10 minutes, depuis une base mobile.',pl:{leo:1200,geo:300,lune:0,mars:0}},
 {n:'ARC-5',tag:'Moyen',h:52,d:3.7,th:'8 400 kN',eng:'9 × Lumen-R',st:2,reuse:'Étage 1 · 40 vols',first:'2047',flights:148,price:62,
  desc:'Le cheval de trait : constellation Lattice, fret vers la station Perigee et capsule d\'équipage.',pl:{leo:18000,geo:6500,lune:4200,mars:2800}},
 {n:'ARC-9',tag:'Lourd',h:78,d:5,th:'21 000 kN',eng:'27 × Lumen-R',st:2,reuse:'Étages 1 et 2 · 25 vols',first:'2049',flights:29,price:140,
  desc:'Pour les modules lunaires et les grands observatoires. Les deux étages reviennent se poser.',pl:{leo:60000,geo:24000,lune:18000,mars:12000}},
 {n:'ARC-X',tag:'Super-lourd',h:118,d:9,th:'74 000 kN',eng:'33 × Lumen-X',st:2,reuse:'Totalement réutilisable',first:'2050',flights:4,price:310,
  desc:'Le vaisseau martien. Cent tonnes de fret, ou cent passagers, vers un monde qui n\'a encore jamais vu d\'humains.',pl:{leo:180000,geo:70000,lune:55000,mars:42000}}];
const DEST={leo:'Orbite basse',geo:'Géostationnaire',lune:'Lune',mars:'Mars'};

/* ---------- 1. flotte ---------- */
(function(){
  const root=$('[data-sx-fleet]');if(!root)return;
  const svg=$('.sx-rk',root),tabs=$('.sx-tabs',root);let cur=1;
  const H0=380/118,G=420;
  const draw=()=>{svg.innerHTML='';const gl=document.createElementNS(NS,'line');gl.setAttribute('x1',0);gl.setAttribute('x2',800);gl.setAttribute('y1',G);gl.setAttribute('y2',G);gl.setAttribute('class','gd');svg.appendChild(gl);
    VEH.forEach((v,i)=>{const cx=110+i*190,h=v.h*H0,w=v.d*H0*1.05,top=G-h,g=document.createElementNS(NS,'g');g.setAttribute('class','rk'+(i===cur?' on':''));g.dataset.i=i;
      const nose=Math.min(h*.22,w*1.6);
      g.innerHTML=`<path class="bd" d="M${cx-w/2} ${G} V${top+nose} Q${cx-w/2} ${top+nose*.3} ${cx} ${top} Q${cx+w/2} ${top+nose*.3} ${cx+w/2} ${top+nose} V${G}Z"/>
      <path class="fn" d="M${cx-w/2} ${G-h*.2} L${cx-w*.95} ${G} L${cx-w/2} ${G}Z M${cx+w/2} ${G-h*.2} L${cx+w*.95} ${G} L${cx+w/2} ${G}Z"/>
      <line class="sp" x1="${cx-w/2}" x2="${cx+w/2}" y1="${G-h*.42}" y2="${G-h*.42}"/>
      <text class="lb" x="${cx}" y="${G+22}" text-anchor="middle">${v.n}</text><text class="lh" x="${cx}" y="${G+38}" text-anchor="middle">${v.h} m</text>`;
      g.addEventListener('click',()=>sel(i));svg.appendChild(g)});
    const hx=40,hh=1.8*H0;svg.insertAdjacentHTML('beforeend',`<g class="hm"><circle cx="${hx}" cy="${G-hh+2}" r="2.2"/><line x1="${hx}" x2="${hx}" y1="${G-hh+4}" y2="${G}"/></g>`)};
  tabs.innerHTML=VEH.map((v,i)=>`<button type="button" role="tab" data-i="${i}"><i>0${i+1}</i><b>${v.n}</b><span>${v.tag}</span></button>`).join('');
  tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)sel(+b.dataset.i)});
  const sel=i=>{cur=i;const v=VEH[i];draw();
    $$('button',tabs).forEach((b,k)=>b.classList.toggle('on',k===i));
    $('.sx-name h3',root).textContent=v.n;$('.sx-tag',root).textContent=v.tag;$('.sx-desc',root).textContent=v.desc;
    const sp=[['Hauteur',v.h+' m'],['Diamètre',String(v.d).replace('.',',')+' m'],['Poussée',v.th],['Moteurs',v.eng],['Étages',v.st],['Réutilisation',v.reuse],['Premier vol',v.first],['Vols réalisés',v.flights]];
    $('.sx-specs',root).innerHTML=sp.map(([k,x])=>`<div><dt class="cap mute">${k}</dt><dd>${x}</dd></div>`).join('');
    const mx=180000;$('.sx-pl ul',root).innerHTML=Object.keys(DEST).map(k=>`<li><span class="cap">${DEST[k]}</span><div class="bar"><i style="--a:${(v.pl[k]/mx*100).toFixed(1)}%"></i></div><b>${v.pl[k]?fmt(v.pl[k])+' kg':'—'}</b></li>`).join('')};
  sel(cur);
})();

/* ---------- 2. compte à rebours ---------- */
(function(){
  const root=$('[data-sx-count]');if(!root)return;
  let T;try{T=+sessionStorage.getItem('sx-t0')}catch(e){}
  if(!T||T<Date.now()){T=Date.now()+(2*3600+13*60+37)*1000;try{sessionStorage.setItem('sx-t0',T)}catch(e){}}
  const u={h:$('[data-u=h]',root),m:$('[data-u=m]',root),s:$('[data-u=s]',root)},ck=$$('[data-c]',root),p2=n=>String(n).padStart(2,'0');
  const tick=()=>{let r=Math.max(0,Math.round((T-Date.now())/1000));u.h.textContent=p2(Math.floor(r/3600));u.m.textContent=p2(Math.floor(r%3600/60));u.s.textContent=p2(r%60);
    const done=[r<8000,r<5200,r<2600,r<900];ck.forEach((li,i)=>li.classList.toggle('ok',done[i]))};
  tick();setInterval(tick,1000);
})();

/* ---------- 3. carte des satellites ---------- */
(function(){
  const root=$('[data-so]');if(!root)return;
  const cv=$('.so-cv',root),ctx=cv.getContext('2d'),MU=398600,RE=6371;
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const rd=a=>1+.27*Math.log(1+a/900);
  const FAM={comm:{c:'#ffffff',nm:'Lattice-T',lab:'Télécoms'},obs:{c:'#FF6D05',nm:'Lattice-O',lab:'Observation'},nav:{c:'#9fb4ff',nm:'Polaris',lab:'Navigation'},geo:{c:'#ffd27a',nm:'Meridian',lab:'Géostationnaire'},sta:{c:'#7dffb0',nm:'Perigee',lab:'Station et logistique'}};
  const SATS=[];const add=(f,alt,inc,raan,ph,name,role)=>{const a=RE+alt,T=2*Math.PI*Math.sqrt(a*a*a/MU);SATS.push({f,alt,inc:inc*Math.PI/180,incD:inc,raan:raan*Math.PI/180,ph,T,r:rd(alt),v:Math.sqrt(MU/a),name,role,load:Math.round(38+rnd()*52)})};
  for(let p=0;p<12;p++)for(let k=0;k<24;k++)add('comm',550,53,p*30,(k/24+p/288)*6.2832,`LAT-${String(p*24+k+1).padStart(4,'0')}`,'Relais haut débit · plan '+(p+1));
  for(let p=0;p<6;p++)for(let k=0;k<8;k++)add('obs',700,98,p*30,(k/8+p/48)*6.2832,`OBS-${String(p*8+k+1).padStart(3,'0')}`,'Image de la Terre toutes les heures');
  for(let p=0;p<3;p++)for(let k=0;k<9;k++)add('nav',20200,56,p*120,(k/9+p/27)*6.2832,`POL-${String(p*9+k+1).padStart(2,'0')}`,'Positionnement au centimètre');
  for(let k=0;k<12;k++)add('geo',35786,0,0,k/12*6.2832,`MER-${String(k+1).padStart(2,'0')}`,'Télécoms fixes et météo');
  add('sta',420,51.6,40,0,'Station Perigee','Station habitée · 12 personnes');
  for(let k=0;k<11;k++)add('sta',500,30+k*3,k*32,k*.9,`Remorqueur R-${k+1}`,'Ravitaillement et désorbitage');
  const on={comm:1,obs:1,nav:1,geo:1,sta:1};let spd=600,tm=0,yaw=.6,pit=.5,sel=null,drag=null,W,H,dpr,vis=true,last=0,idle=0;
  /* Terre en points : continents inventés par du bruit, la nuit tombe côté ombre */
  const land=(la,lo)=>Math.sin(la*3+1.3)*Math.sin(lo*2+.4)+.5*Math.sin(la*5.1+lo*3.3+1)+.35*Math.sin(lo*5.7-la*2.2)>.28;
  const pts=[];for(let la=-86;la<=86;la+=3.5){const s=Math.max(3.5,3.5/Math.cos(la*Math.PI/180));for(let lo=0;lo<360;lo+=s){const a=la*Math.PI/180,b=lo*Math.PI/180;pts.push([a,b,land(a,b)])}}
  const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr};size();addEventListener('resize',()=>{size();frame(0,true)});
  const proj=(x,y,z)=>{/* z vers le haut ; rotation autour de z (yaw) puis inclinaison (pit) */
    const cy=Math.cos(yaw),sy=Math.sin(yaw),X=x*cy-y*sy,Y=x*sy+y*cy,cp=Math.cos(pit),sp=Math.sin(pit);
    const Yp=Y*cp-z*sp,Zp=Y*sp+z*cp;const S=Math.min(W,H*1.35)*.19,f=3.6/(3.6-Yp*.35);return[W/2+X*S*f,H*.5-Zp*S*f,Yp,f,S]};
  const satPos=(s,t)=>{const th=s.ph+2*Math.PI*t/s.T,x0=Math.cos(th)*s.r,y0=Math.sin(th)*s.r,ci=Math.cos(s.inc),si=Math.sin(s.inc);
    const y1=y0*ci,z1=y0*si,cr=Math.cos(s.raan),sr=Math.sin(s.raan);return[x0*cr-y1*sr,x0*sr+y1*cr,z1]};
  function frame(ts,still){
    if(!still){const dt=Math.min(.05,(ts-(last||ts))/1000);last=ts;tm+=dt*spd;if(!drag&&performance.now()-idle>2500&&!RED)yaw+=dt*.05}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    const er=2*Math.PI*tm/86164,[ox,oy,,,S]=proj(0,0,0);
    /* orbite de la sélection */
    if(sel){ctx.strokeStyle='rgba(255,255,255,.35)';ctx.setLineDash([2,4]);ctx.beginPath();for(let k=0;k<=120;k++){const q=satPos({...sel,ph:k/120*6.2832,T:1},0),p=proj(...q);k?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])}ctx.stroke();ctx.setLineDash([])}
    const draws=[];
    for(const [la,lo,ld] of pts){const b=lo+er,x=Math.cos(la)*Math.cos(b),y=Math.cos(la)*Math.sin(b),z=Math.sin(la),p=proj(x,y,z);
      const sun=x*Math.cos(0)+0, lit=Math.max(.15,Math.min(1,.55+x*.45));draws.push([p[2],0,p[0],p[1],p[2]<0,ld,lit,p[3]])}
    for(const s of SATS){if(!on[s.f])continue;const q=satPos(s,tm),p=proj(...q),occl=p[2]>0&&Math.hypot(p[0]-ox,p[1]-oy)<S;draws.push([p[2],1,p[0],p[1],occl,s,0,p[3]])}
    draws.sort((a,b)=>a[0]-b[0]);
    for(const d of draws){if(d[1]===0){const fr=d[4];ctx.fillStyle=fr?`rgba(255,255,255,${.05+(d[5]?.07:0)})`:`rgba(255,255,255,${(d[5]?.9:.3)*d[6]})`;const r=fr?.9:(d[5]?2.2:1.5);ctx.fillRect(d[2]-r/2,d[3]-r/2,r,r)}
      else{const s=d[5];ctx.globalAlpha=d[4]?.12:1;ctx.fillStyle=FAM[s.f].c;const r=(s.f==='sta'?5:s.f==='geo'?4:3)*Math.min(1.4,d[7]);ctx.fillRect(d[2]-r/2,d[3]-r/2,r,r);ctx.globalAlpha=1;s._p=d[4]?null:[d[2],d[3]]}}
    if(sel&&sel._p){const[x,y]=sel._p;ctx.strokeStyle='#FF6D05';ctx.lineWidth=1.5;ctx.strokeRect(x-9,y-9,18,18);ctx.lineWidth=1}
    const d=Math.floor(tm/86400),hh=Math.floor(tm%86400/3600),mm=Math.floor(tm%3600/60);$('.so-clock',root).textContent=`J+${d} · ${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`;
    if(!still&&vis&&!RED)raf=requestAnimationFrame(frame)}
  let raf=0;
  const nearest=(x,y)=>{let b=null,bd=15;for(const s of SATS){if(!on[s.f]||!s._p)continue;const d=Math.hypot(s._p[0]-x,s._p[1]-y);if(d<bd){bd=d;b=s}}return b};
  const info=s=>{const i=$('.so-info',root);$('.so-ik',i).textContent=s?FAM[s.f].lab:'Aucun satellite sélectionné';$('.so-in',i).textContent=s?s.name:'Touchez un point';$('.so-id',i).textContent=s?s.role:"Chaque point est un satellite de l'échantillon. Glissez pour tourner la Terre.";
    $('.so-ds',i).innerHTML=s?[['Altitude',fmt(s.alt)+' km'],['Inclinaison',String(s.incD).replace('.',',')+'°'],['Période',(s.T/60<600?Math.round(s.T/60)+' min':(s.T/3600).toFixed(1).replace('.',',')+' h')],['Vitesse',s.v.toFixed(1).replace('.',',')+' km/s'],['Charge Oracle',s.load+' %'],['État','Nominal']].map(([k,v])=>`<div><dt class="cap mute">${k}</dt><dd>${v}</dd></div>`).join(''):''};
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw,pit,m:false};cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'});
  cv.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)drag.m=true;yaw=drag.yaw+dx*.006;pit=Math.max(-.2,Math.min(1.3,drag.pit+dy*.004));idle=performance.now();if(RED)frame(0,true)}
    else{const r=cv.getBoundingClientRect();cv.style.cursor=nearest(e.clientX-r.left,e.clientY-r.top)?'pointer':'grab'}});
  const up=e=>{if(drag&&!drag.m){const r=cv.getBoundingClientRect(),s=nearest(e.clientX-r.left,e.clientY-r.top);sel=s;info(s);if(RED)frame(0,true)}drag=null;cv.style.cursor='grab'};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{drag=null});
  $$('.so-layers button',root).forEach(b=>b.addEventListener('click',()=>{window.AIC&&AIC.draw(b);const k=b.dataset.l;on[k]=on[k]?0:1;b.classList.toggle('on',!!on[k]);if(sel&&!on[sel.f]){sel=null;info(null)}if(RED)frame(0,true)}));
  $$('.so-sp button',root).forEach(b=>b.addEventListener('click',()=>{spd=+b.dataset.k;$$('.so-sp button',root).forEach(x=>x.classList.toggle('on',x===b))}));
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!RED&&!raf){last=0;raf=requestAnimationFrame(frame)}if(!vis){cancelAnimationFrame(raf);raf=0}}).observe(cv);
  const _f=frame;frame=function(ts,still){if(!still)raf=0;return _f(ts,still)};
  info(null);frame(0,true);if(!RED)raf=requestAnimationFrame(frame);
})();

/* ---------- 4. configurateur de mission ---------- */
(function(){
  const root=$('[data-sm]');if(!root)return;
  const S={d:'leo',t:'sat',ms:38,crew:4,date:2};
  const MONTHS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  const mname=i=>MONTHS[i%12]+' '+(2051+Math.floor(i/12));
  const mass=()=>{if(S.t==='crew')return 6000+350*S.crew;const m=100*Math.pow(2000,S.ms/100);return m<1000?Math.round(m/10)*10:m<10000?Math.round(m/100)*100:Math.round(m/1000)*1000};
  const MWIN=22;/* prochaine fenêtre Mars : novembre 2052 */
  const out=k=>$(`[data-out=${k}]`,root),money=m=>m>=1000?(m/1000).toFixed(1).replace('.',',')+' Md€':Math.round(m)+' M€';
  const PH={leo:[['T+0','Décollage'],['T+2 min','Séparation des étages'],['T+7 min','Retour de l\'étage 1'],['T+9 min','Mise en orbite']],
    geo:[['T+0','Décollage'],['T+9 min','Orbite d\'attente'],['T+1 h','Allumage de transfert'],['T+5 h','Circularisation à 35 786 km']],
    lune:[['T+0','Décollage'],['T+9 min','Orbite terrestre'],['T+2 h','Injection translunaire'],['T+3 j','Insertion en orbite lunaire']],
    mars:[['T+0','Décollage'],['T+9 min','Orbite terrestre'],['T+3 j','Injection vers Mars'],['T+7 mois','Entrée atmosphérique et atterrissage']]};
  const DV={leo:9.4,geo:13.8,lune:15.9,mars:16.4},FEE={leo:0,geo:.18,lune:.55,mars:1.1},DUR={leo:'9 min',geo:'5 h',lune:'3 jours',mars:'7 mois'};
  function calc(){
    const M=mass();let vi=-1;const need=S.t==='crew'?1:0;
    for(let i=need;i<VEH.length;i++){if(VEH[i].pl[S.d]>=M){vi=i;break}}
    let n=1;if(vi<0){vi=3;n=Math.ceil(M/VEH[3].pl[S.d])}
    const v=VEH[vi];let off=0,dv=DV[S.d],dur=DUR[S.d],extra='';
    if(S.d==='mars'){off=Math.abs(S.date-MWIN);dv+=off*.12;dur=Math.round(210+off*6)+' jours';extra=off?`Hors fenêtre : +${(off*.12).toFixed(1).replace('.',',')} km/s et +${off*6} jours. Meilleure date : ${mname(MWIN)}.`:'Pleine fenêtre martienne : trajet optimal.'}
    const cost=n*v.price*(1+FEE[S.d]+(S.t==='crew'?.25:0)+off*.03);
    const rel=Math.min(99.8,99.1+vi*.2-(S.t==='crew'?.2:0)-(S.d==='mars'?.3+off*.02:0));
    return{M,v,n,dv,dur,cost,rel,off,extra,vi}}
  function note(c){
    if(S.t==='crew')return `${S.crew} passagers à bord, capsule de 6 t incluse. Claude Oracle surveille la cabine à chaque seconde du vol.`;
    if(c.n>1)return `Votre charge dépasse un seul ARC-X : ${c.n} lancements sont enchaînés, chacun récupéré et relancé en 9 jours.`;
    if(S.d==='mars')return c.extra;
    if(S.d==='lune')return 'Trajectoire à retour libre : si un moteur s\'éteint, la Lune ramène la mission vers la Terre.';
    if(S.d==='geo')return 'Un remorqueur circularise l\'orbite. Votre satellite arrive avec 100 % de son carburant.';
    return c.vi<=0?'Un micro-lanceur suffit : décollage depuis la base mobile la plus proche de votre plan orbital.':'Lancement groupé possible avec la constellation Lattice pour réduire le coût.'}
  function render(){
    const c=calc(),v=c.v;
    out('mass').textContent=fmt(c.M)+' kg';out('crew').textContent=S.crew;out('date').textContent=mname(S.date);
    out('veh').textContent=v.n;out('launches').textContent=c.n>1?`${c.n} lancements`:'1 lancement';
    out('cost').textContent=money(c.cost);out('dur').textContent=c.dur;out('dv').textContent=c.dv.toFixed(1).replace('.',',')+' km/s';out('rel').textContent=c.rel.toFixed(1).replace('.',',')+' %';
    out('phases').innerHTML=PH[S.d].map(([t,l])=>`<li><b>${t}</b><span>${l}</span></li>`).join('');out('note').textContent=note(c);
    out('window').textContent=S.d==='mars'?(c.off?`Fenêtre martienne : ${mname(MWIN)}. Vous êtes à ${c.off} mois.`:'Fenêtre martienne ouverte ce mois-ci.'):'Fenêtre de lancement ouverte tous les jours.';
    $('.sm-crew',root).hidden=S.t!=='crew';$('[data-in=mass]',root).closest('.sm-rg').hidden=S.t==='crew';
    $$('.sm-dest button',root).forEach(b=>b.classList.toggle('on',b.dataset.d===S.d));$$('.sm-kind button',root).forEach(b=>b.classList.toggle('on',b.dataset.t===S.t));
    root._c=c;traj(true)}
  $$('.sm-dest button',root).forEach(b=>b.addEventListener('click',()=>{window.AIC&&AIC.draw(b);S.d=b.dataset.d;if(S.t==='crew'&&S.d==='geo')S.d='leo';render()}));
  $$('.sm-kind button',root).forEach(b=>b.addEventListener('click',()=>{window.AIC&&AIC.draw(b);S.t=b.dataset.t;if(S.t==='crew'&&S.d==='geo')S.d='leo';render()}));
  $('[data-in=mass]',root).addEventListener('input',e=>{S.ms=+e.target.value;render()});
  $('[data-in=crew]',root).addEventListener('input',e=>{S.crew=+e.target.value;render()});
  $('[data-in=date]',root).addEventListener('input',e=>{S.date=+e.target.value;render()});
  /* trajectoire animée */
  const cv=$('.sm-cv',root),ctx=cv.getContext('2d');let W,H,dpr,t0=performance.now(),raf=0,vis=true;
  const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr};
  function ring(x,y,r,a,dash){ctx.beginPath();ctx.arc(x,y,r,0,6.2832);ctx.strokeStyle=`rgba(255,255,255,${a})`;ctx.setLineDash(dash||[]);ctx.stroke();ctx.setLineDash([])}
  function dot(x,y,r,c){ctx.fillStyle=c;ctx.fillRect(x-r,y-r,r*2,r*2)}
  function traj(still){size();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    const p=RED||still?.7:((performance.now()-t0)/6500)%1,cx=W*.5,cy=H*.5,m=Math.min(W,H);ctx.lineWidth=1;let px,py;
    const label=(t,x,y)=>{ctx.fillStyle='rgba(255,255,255,.55)';ctx.font='10px AS, sans-serif';ctx.fillText(t.toUpperCase(),x,y)};
    if(S.d==='leo'||S.d==='geo'){const ex=W*.34,ey=H*.52,R=m*.17;ring(ex,ey,R,.8);ring(ex,ey,R*1.25,.25,[2,4]);label('Terre',ex-14,ey+4);
      if(S.d==='leo'){const a=p*1.6,ang=-1.2+a;px=ex+Math.cos(ang)*R*(1+.25*Math.min(1,p*3));py=ey+Math.sin(ang)*R*(1+.25*Math.min(1,p*3));
        ctx.beginPath();for(let k=0;k<=60;k++){const q=k/60*1.6,an=-1.2+q,r=R*(1+.25*Math.min(1,k/60*3*(p>0?1:1)));k?ctx.lineTo(ex+Math.cos(an)*r,ey+Math.sin(an)*r):ctx.moveTo(ex+Math.cos(an)*r,ey+Math.sin(an)*r)}ctx.strokeStyle='#FF6D05';ctx.stroke()}
      else{const Rg=m*.4;ring(ex,ey,Rg,.25,[3,5]);label('GEO',ex+Rg*.7,ey-Rg*.72);const a=(Rg+R*1.25)/2,b=Math.min(Rg-a,a*.62);const ecx=ex+(a-R*1.25);ctx.beginPath();ctx.ellipse(ecx,ey,a,b*1.6,0,0,6.2832);ctx.strokeStyle='rgba(255,109,5,.5)';ctx.setLineDash([4,4]);ctx.stroke();ctx.setLineDash([]);
        const an=Math.PI+p*Math.PI;px=ecx+Math.cos(an)*a;py=ey+Math.sin(an)*b*1.6;ctx.beginPath();for(let k=0;k<=40;k++){const q=Math.PI+(k/40)*Math.PI;k?ctx.lineTo(ecx+Math.cos(q)*a,ey+Math.sin(q)*b*1.6):ctx.moveTo(ecx+Math.cos(q)*a,ey+Math.sin(q)*b*1.6)}ctx.strokeStyle='#FF6D05';ctx.stroke()}}
    else if(S.d==='lune'){const ex=W*.2,ey=H*.55,R=m*.1,mx=W*.8,my=H*.4;ring(ex,ey,R,.8);label('Terre',ex-14,ey+4);ring(mx,my,R*.3,.8);label('Lune',mx-12,my-R*.4);
      ctx.beginPath();for(let k=0;k<=60;k++){const q=k/60,x=ex+(mx-ex)*q,y=ey+(my-ey)*q-Math.sin(q*Math.PI)*H*.3;k?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.strokeStyle='#FF6D05';ctx.stroke();
      px=ex+(mx-ex)*p;py=ey+(my-ey)*p-Math.sin(p*Math.PI)*H*.3}
    else{const sx=W*.5,sy=H*.5,r1=m*.2,r2=m*.38;dot(sx,sy,5,'#ffd27a');label('Soleil',sx+9,sy+4);ring(sx,sy,r1,.3);ring(sx,sy,r2,.3);
      const ea=-Math.PI*.7+S.date*.26,off=Math.abs(S.date-22),ma=ea+Math.PI+off*.13;const ex=sx+Math.cos(ea)*r1,ey=sy+Math.sin(ea)*r1;dot(ex,ey,4,'#fff');label('Terre',ex+8,ey+4);
      const mx=sx+Math.cos(ma)*r2,my=sy+Math.sin(ma)*r2;dot(mx,my,4,'#FF6D05');label('Mars',mx+8,my+4);
      const a=(r1+r2)/2,e=(r2-r1)/(r2+r1),pos=nu=>{const r=a*(1-e*e)/(1+e*Math.cos(nu));return[sx+Math.cos(ea+nu)*r,sy+Math.sin(ea+nu)*r]};
      ctx.beginPath();for(let k=0;k<=60;k++){const q=pos(k/60*Math.PI);k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}ctx.strokeStyle='#FF6D05';ctx.stroke();
      [px,py]=pos(p*Math.PI)}
    if(px!=null){ctx.fillStyle='#fff';ctx.fillRect(px-3.5,py-3.5,7,7);ctx.strokeStyle='#FF6D05';ctx.strokeRect(px-7,py-7,14,14)}}
  function loop(){raf=0;if(!vis)return;traj(false);if(!RED)raf=requestAnimationFrame(loop)}
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!raf&&!RED)raf=requestAnimationFrame(loop)}).observe(cv);
  addEventListener('resize',()=>traj(true));
  /* réservation */
  const KEY='sp-missions';const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}},save=a=>{try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}};
  const mine=$('[data-mine]',root),modal=$('.sm-modal',root);
  const list=()=>{const a=load();mine.hidden=!a.length;$('ul',mine).innerHTML=a.map((m,i)=>`<li><b>${m.ref}</b><span>${m.mis}</span><span>${m.veh}</span><span>${m.date}</span><span>${m.cost}</span><button type="button" data-rm="${i}" aria-label="Annuler la réservation">Annuler</button></li>`).join('')};
  $('.sm-book',root).addEventListener('click',()=>{const c=root._c,a=load(),ref='SPC-2051-'+String(Math.floor(1000+Math.random()*9000));
    const m={ref,mis:`${DEST[S.d]} · ${S.t==='crew'?S.crew+' passagers':fmt(c.M)+' kg'}`,veh:c.v.n+(c.n>1?' ×'+c.n:''),date:mname(S.date),cost:money(c.cost)};a.push(m);save(a);list();
    Object.keys(m).forEach(k=>{const e=$(`[data-tk=${k}]`,modal);if(e)e.textContent=m[k]});modal.hidden=false;$('[data-close]',modal).focus()});
  modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('[data-close]'))modal.hidden=true});
  addEventListener('keydown',e=>{if(e.key==='Escape')modal.hidden=true});
  mine.addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(!b)return;const a=load();a.splice(+b.dataset.rm,1);save(a);list()});
  list();render();if(!RED)raf=requestAnimationFrame(loop);
})();
})();
