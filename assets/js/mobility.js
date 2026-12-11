/* Anthropic Mobility · interactions : compagnies, tableau des départs, planificateur de trajet, mobilité en ville, réservations.
   v0.12 : animations retravaillées (sélecteur qui glisse, lettres qui montent, chiffres qui comptent, tableau à palettes,
   caméra qui voyage sur la carte, tracé progressif, véhicules suivis, trafic en ville). Icônes : assets/js/icons.js.
   Concept fictif : compagnies, prix et horaires sont inventés. */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RED=matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmt=n=>Math.round(n).toLocaleString('fr-FR').replace(/ /g,' ');
const eur=n=>(n<10?n.toFixed(2):n<100?n.toFixed(1):Math.round(n)).toString().replace('.',',')+' €';
const p2=n=>String(n).padStart(2,'0'),hm=m=>{m=((Math.round(m)%1440)+1440)%1440;return p2(Math.floor(m/60))+':'+p2(m%60)};
const dur=m=>m<60?Math.round(m)+' min':Math.floor(m/60)+' h '+p2(Math.round(m%60));
const KEY='mb-trips';
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}},save=a=>{try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}};
/* courbes */
const io3=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,eo3=t=>1-Math.pow(1-t,3),eo5=t=>1-Math.pow(1-t,5),cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const OUT='cubic-bezier(.16,1,.3,1)',INOUT='cubic-bezier(.65,0,.35,1)';
const ICO=k=>window.AIC?AIC.svg(k):'',idraw=el=>{if(window.AIC)AIC.draw(el)};
/* chiffre qui compte jusqu'à sa valeur (garde le texte autour : « 98,7 % », « 1 900 », « 3,4 M ») */
const NUM=/^([−-]?)(\d{1,3}(?:[   ]\d{3})+|\d+)(?:,(\d+))?(.*)$/s,SPC=/[   ]/;
const pnum=t=>{const m=String(t).match(NUM);return m?parseFloat(m[2].replace(/[   ]/g,'')+(m[3]?'.'+m[3]:'')):null};
function countTo(el,txt,{ms=900,from=0,delay=0}={}){const m=String(txt).match(NUM);cancelAnimationFrame(el.__raf);clearTimeout(el.__to);
  if(!m||RED){el.textContent=txt;return}
  const sign=m[1],dp=(m[3]||'').length,rest=m[4],grp=SPC.test(m[2]),to=pnum(txt),sp=(m[2].match(SPC)||[' '])[0];
  const show=v=>{let s=v.toFixed(dp);let[i,d]=s.split('.');if(grp)i=i.replace(/\B(?=(\d{3})+(?!\d))/g,sp);el.textContent=sign+i+(d?','+d:'')+rest};
  show(from);el.__to=setTimeout(()=>{const t0=performance.now();const f=now=>{const k=cl((now-t0)/ms);show(lerp(from,to,eo3(k)));if(k<1)el.__raf=requestAnimationFrame(f);else el.textContent=txt};el.__raf=requestAnimationFrame(f)},delay)}
/* palettes (tableau des départs) : chaque caractère défile puis se pose, de gauche à droite */
const GL='ABCDEFGHIJKLMNOPRSTUVZ',GD='0123456789';
function flap(el,txt,{dur=420,stag=32,delay=0}={}){txt=String(txt);if(el.__t===txt)return;el.__t=txt;cancelAnimationFrame(el.__fr);
  if(RED||document.hidden){el.textContent=txt;return}
  const old=el.textContent,n=Math.max(old.length,txt.length),t0=performance.now()+delay;
  const f=now=>{let out='',done=true;const tick=Math.floor(now/60);
    for(let i=0;i<n;i++){const k=(now-t0-i*stag)/dur,ch=txt[i]||'';if(k>=1){out+=ch;continue}done=false;if(k<0){out+=old[i]||'';continue}
      if(ch===' '||ch===':'||ch===''||ch==="'"){out+=ch;continue}const set=/\d/.test(ch)?GD:GL;out+=set[(tick*7+i*13)%set.length]}
    el.textContent=out;if(!done)el.__fr=requestAnimationFrame(f);else el.textContent=txt};el.__fr=requestAnimationFrame(f)}
/* icône de mode en image, pour les cartes en canvas */
const IMG={};function icoImg(k){if(IMG[k])return IMG[k];const s=(window.AIC?AIC.svg(k):'').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ').replace(/currentColor/g,'#F1EFEC').replace('stroke-width="1.5"','stroke-width="2"').replace(/class="a"/g,'stroke="#FF6D05"').replace(/class="af"/g,'fill="#FF6D05" stroke="none"');
  const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);IMG[k]=im;return im}
/* étiquette de véhicule : petit carré noir avec l'icône, relié au point */
function vtag(ctx,k,x,y,W,H){const im=icoImg(k),s=30,bx=cl(x-12-s,4,W-s-4),by=cl(y-s-14,4,H-s-4);
  ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(bx+s,by+s);ctx.stroke();
  ctx.fillStyle='#0B0B0B';ctx.fillRect(bx,by,s,s);ctx.strokeRect(bx+.5,by+.5,s-1,s-1);if(im.complete&&im.naturalWidth)ctx.drawImage(im,bx+3,by+3,s-6,s-6)}
/* anneau carré qui s'élargit (repère, sans clignoter) */
function ring(ctx,x,y,now,per=2600,off=0,col='255,255,255'){const k=((now+off)%per)/per,r=6+k*18;ctx.strokeStyle=`rgba(${col},${(1-k)*.55})`;ctx.lineWidth=1;ctx.strokeRect(x-r,y-r,r*2,r*2)}

/* ---------- compagnies ---------- */
const CO=[
 {k:'air',n:'Zénith Air',m:'Avion',l:'Des appareils à hydrogène, d\'un continent à l\'autre.',st:[['Appareils','412'],['Lignes','1 900'],['Ponctualité','98,7 %'],['Carburant','Hydrogène']]},
 {k:'tube',n:'Hyperline',m:'Tube à très grande vitesse',l:'Des capsules en dépression : Paris–Berlin en 55 minutes.',st:[['Vitesse','900 km/h'],['Lignes','38'],['Fréquence','toutes les 4 min'],['Émission','0 g en roulant']]},
 {k:'train',n:'Vectra Rail',m:'Train',l:'Le réseau à grande vitesse du groupe, couchettes comprises.',st:[['Vitesse','320 km/h'],['Gares','14 000'],['Ponctualité','99,1 %'],['Énergie','100 % renouvelable']]},
 {k:'bus',n:'Alizé Bus',m:'Autocar et bus',l:'Le maillage fin : des villages aux gares, sans voiture.',st:[['Véhicules','52 000'],['Motorisation','100 % électrique'],['Lignes','9 400'],['Prix','dès 4 €']]},
 {k:'taxi',n:'Hélios Cab',m:'Taxi et voiture avec chauffeur',l:'Un taxi autonome ou conduit, à moins de quatre minutes.',st:[['Véhicules','480 000'],['Attente','4 min max.'],['Villes','140'],['Prix','au kilomètre']]},
 {k:'aero',n:'Libelle',m:'Aérotaxi',l:'Quatre places, huit rotors, de toit en toit à 260 km/h.',st:[['Drones','2 000'],['Vitesse','260 km/h'],['Passagers','4'],['Portée','350 km']]},
 {k:'metro',n:'Metrolia',m:'Métro et tramway',l:'Un passage toutes les 90 secondes, sans conducteur.',st:[['Réseaux','62'],['Fréquence','90 s'],['Lignes','410'],['Billet','2,10 €']]},
 {k:'velo',n:'Vélia',m:'Vélo et trottinette',l:'Trois millions de vélos en libre-service, partout dans la ville.',st:[['Engins','3,4 M'],['Villes','140'],['Tarif','0,18 €/min'],['Émission','0 g']]},
 {k:'ferry',n:'Marée',m:'Bateau et navette fluviale',l:'Les fleuves et les côtes redeviennent des routes.',st:[['Bateaux','380'],['Propulsion','Hydrogène'],['Lignes','210'],['Billet','2,60 €']]}];
const byk=Object.fromEntries(CO.map(c=>[c.k,c]));
(function(){const root=$('[data-mb-co]');if(!root)return;const ul=$('.mb-list',root),card=$('.mb-card',root);let cur=-1,auto=!RED,inView=false;
  ul.innerHTML='<li class="mb-hl" aria-hidden="true"><i></i></li>'+CO.map((c,i)=>`<li><button type="button" role="tab" aria-selected="false" data-i="${i}"><i class="cap">0${i+1}</i><span class="mb-li">${ICO(c.k)}</span><b>${c.n}</b><span class="cap">${c.m}</span></button></li>`).join('');
  const hl=$('.mb-hl',ul),bar=$('i',hl),btns=$$('button',ul),ill=$('.mb-ill',card);
  [...card.children].forEach((e,k)=>e.style.setProperty('--k',k));
  const place=()=>{const b=btns[cur];if(!b)return;const li=b.parentNode;hl.style.transform=`translate(${li.offsetLeft}px,${li.offsetTop}px)`;hl.style.height=b.offsetHeight+'px';hl.style.width=b.offsetWidth+'px';
    if(ul.scrollWidth>ul.clientWidth+4){const x=li.offsetLeft-(ul.clientWidth-li.offsetWidth)/2;ul.scrollTo({left:x,behavior:RED?'auto':'smooth'})}};
  const words=s=>s.split(' ').map(w=>`<span class="w">${[...w].map((ch,j)=>`<span style="--j:${j}">${ch}</span>`).join('')}</span>`).join(' ');
  function fill(c){ill.innerHTML=ICO(c.k);$('.mb-mode',card).textContent=c.m;$('.mb-name',card).innerHTML=words(c.n);$('.mb-name',card).setAttribute('aria-label',c.n);$('.mb-line',card).textContent=c.l;
    $('.mb-st',card).innerHTML=c.st.map(([k,v])=>`<div><dt class="cap mute">${k}</dt><dd>${v}</dd></div>`).join('');
    $$('.mb-st dd',card).forEach((d,i)=>countTo(d,c.st[i][1],{ms:1000,delay:260+i*70}));
    $('.mb-go',card).firstChild.textContent='Réserver avec '+c.n}
  function cycle(){bar.style.animation='none';void bar.offsetWidth;bar.style.animation=''}
  function sel(i,user){if(user&&auto){auto=false;root.classList.add('man')}
    if(i===cur){return}const first=cur<0;cur=i;
    btns.forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-selected',k===i)});place();if(auto)cycle();
    idraw(btns[i]);
    if(first||RED){fill(CO[i]);card.classList.add('in');idraw(ill);return}
    card.classList.remove('in');card.classList.add('out');clearTimeout(card.__t);
    card.__t=setTimeout(()=>{card.classList.remove('out');fill(CO[cur]);void card.offsetWidth;card.classList.add('in');idraw(ill)},190)}
  ul.addEventListener('click',e=>{const b=e.target.closest('button');if(b)sel(+b.dataset.i,true)});
  ul.addEventListener('keydown',e=>{const d=e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0;if(!d)return;e.preventDefault();const n=(cur+d+CO.length)%CO.length;sel(n,true);btns[n].focus()});
  /* défilement automatique : la barre orange de la ligne active avance, puis passe à la suivante ; s'arrête dès qu'on choisit */
  bar.addEventListener('animationend',()=>{if(auto)sel((cur+1)%CO.length)});
  const hold=()=>root.classList.toggle('hold',!inView||root.matches(':hover'));
  root.addEventListener('mouseenter',hold);root.addEventListener('mouseleave',hold);
  new IntersectionObserver(es=>{inView=es[0].isIntersecting;hold()},{threshold:.35}).observe(root);
  addEventListener('resize',place);if(document.fonts)document.fonts.ready.then(place);
  root.classList.add('hold');if(RED)root.classList.add('man');sel(0)})();

/* ---------- tableau des départs ---------- */
(function(){const root=$('[data-mb-board]');if(!root)return;
  const POOL=[['Tokyo','air','Porte 12'],['Lyon','tube','Quai 4'],['Berlin','tube','Quai 7'],['Marseille','train','Voie 9'],['Lagos','air','Porte 3'],['Bruxelles','train','Voie 2'],['Genève','bus','Quai B'],['Nice','aero','Toit 5'],['Orly','taxi','Zone 1'],['Rome','air','Porte 21'],['Lille','tube','Quai 2'],['New York','air','Porte 8'],['Gare de Lyon','metro','Quai A'],['Rouen','ferry','Ponton 3'],['Strasbourg','train','Voie 6'],['Barcelone','tube','Quai 9'],['Montréal','air','Porte 14'],['Bercy','velo','Station 2']];
  const ol=$('.mb-rows',root),now=$('.mb-now',root);const d0=new Date();let clock=d0.getHours()*60+d0.getMinutes();
  let n=0,id=0,rows=[],started=false,timer=0;
  const mk=t=>{const p=POOL[n++%POOL.length];return{id:id++,d:p[0],c:p[1],q:p[2],t,late:0}};
  const left=r=>r.t+r.late-clock;
  const stat=r=>{const l=left(r);return l<0?'Parti':l<=1?'Dernier appel':l<=6?'Embarquement':r.late?`Retard ${r.late} min`:'À l\'heure'};
  const el=r=>{const e=document.createElement('li');e.dataset.id=r.id;e.innerHTML=`<span class="tm"></span><span class="ds"></span><span class="cp"><i class="mb-mi">${ICO(r.c)}</i><em></em></span><span class="qa"></span><span class="st"></span><i class="pg" aria-hidden="true"></i>`;r.e=e;return e};
  function upd(r,delay=0){const e=r.e,s=stat(r),l=left(r);
    flap($('.tm',e),hm(r.t+r.late),{delay});flap($('.ds',e),r.d,{delay:delay+60});flap($('em',e),byk[r.c].n,{delay:delay+120,stag:18});flap($('.qa',e),r.q,{delay:delay+180});flap($('.st',e),s,{delay:delay+240,stag:24});
    e.classList.toggle('late',!!r.late&&l>6);e.classList.toggle('brd',l>=0&&l<=6);e.classList.toggle('gone',l<0);
    $('.pg',e).style.transform=`scaleX(${l>=0&&l<=6?cl(1-l/7):l<0?1:0})`}
  let t=clock+3;for(let i=0;i<8;i++){rows.push(mk(t));t+=2+Math.floor(Math.random()*4)}
  rows.forEach(r=>ol.appendChild(el(r)));
  function tick(){clock++;flap(now,hm(clock));
    if(Math.random()<.45){const c=rows.filter(r=>left(r)>8&&!r.late);if(c.length){const r=c[Math.floor(Math.random()*c.length)];r.late=3+Math.floor(Math.random()*6)}}
    rows.forEach(r=>upd(r));
    const out=rows.filter(r=>left(r)<-1);out.forEach(r=>{rows.splice(rows.indexOf(r),1);const e=r.e,h=e.offsetHeight;
      if(RED){e.remove();return}e.animate([{height:h+'px',opacity:1},{height:'0px',opacity:0,paddingTop:'0px',paddingBottom:'0px',borderBottomWidth:'0px'}],{duration:700,easing:INOUT}).onfinish=()=>e.remove()});
    out.forEach((_,i)=>{const r=mk(rows[rows.length-1].t+rows[rows.length-1].late+2+Math.floor(Math.random()*4));rows.push(r);const e=el(r);ol.appendChild(e);
      if(!RED)e.animate([{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:800,delay:250+i*90,easing:OUT,fill:'backwards'});upd(r,300+i*90)})}
  function start(){if(started)return;started=true;flap(now,hm(clock));rows.forEach((r,i)=>{if(!RED)r.e.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:700,delay:i*80,easing:OUT,fill:'backwards'});upd(r,i*80)})}
  new IntersectionObserver(es=>{const v=es[0].isIntersecting;if(v){start();if(!timer)timer=setInterval(tick,RED?60000:3600)}else if(timer){clearInterval(timer);timer=0}},{threshold:.2}).observe(root)})();

/* ---------- réservations (commun) ---------- */
const modal=$('[data-mb-modal]'),mine=$('[data-mb-mine]');
const list=(fresh)=>{if(!mine)return;const a=load();mine.hidden=!a.length;$('ul',mine).innerHTML=a.map((m,i)=>`<li class="${fresh&&i===a.length-1?'nw':''}"><b>${m.ref}</b><span>${m.mis}</span><span>${m.veh}</span><span>${m.date}</span><span>${m.cost}</span><button type="button" data-rm="${i}" aria-label="Annuler la réservation">Annuler</button></li>`).join('')};
const book=m=>{const a=load();m.ref='MOB-2051-'+String(Math.floor(1000+Math.random()*9000));a.push(m);save(a);list(true);
  if(modal){Object.keys(m).forEach(k=>{const e=$(`[data-tk=${k}]`,modal);if(e)e.textContent=m[k]});modal.hidden=false;$('[data-close]',modal).focus()}};
const shut=()=>{if(!modal||modal.hidden)return;if(RED){modal.hidden=true;return}modal.classList.add('bye');setTimeout(()=>{modal.hidden=true;modal.classList.remove('bye')},260)};
if(modal){modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('[data-close]'))shut()});addEventListener('keydown',e=>{if(e.key==='Escape')shut()})}
if(mine)mine.addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(!b)return;const li=b.closest('li');const go=()=>{const a=load();a.splice(+b.dataset.rm,1);save(a);list()};
  if(RED)go();else li.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(24px)'}],{duration:320,easing:INOUT}).onfinish=go});
list();

/* ---------- planificateur de trajet ---------- */
(function(){const root=$('[data-mp]');if(!root||root.matches('.mc'))return;
  const CITY=[['Paris',48.86,2.35,'EU'],['Lyon',45.76,4.84,'EU'],['Marseille',43.30,5.37,'EU'],['Lille',50.63,3.06,'EU'],['Bordeaux',44.84,-.58,'EU'],['Toulouse',43.60,1.44,'EU'],['Nice',43.70,7.27,'EU'],['Strasbourg',48.57,7.75,'EU'],['Nantes',47.22,-1.55,'EU'],['Londres',51.51,-.13,'EU'],['Bruxelles',50.85,4.35,'EU'],['Amsterdam',52.37,4.90,'EU'],['Berlin',52.52,13.40,'EU'],['Madrid',40.42,-3.70,'EU'],['Barcelone',41.39,2.17,'EU'],['Rome',41.90,12.50,'EU'],['Milan',45.46,9.19,'EU'],['Genève',46.20,6.14,'EU'],['New York',40.71,-74.0,'NA'],['Montréal',45.50,-73.57,'NA'],['Tokyo',35.68,139.69,'AS'],['Séoul',37.57,126.98,'AS'],['Singapour',1.35,103.82,'AS'],['Lagos',6.52,3.38,'AF'],['Dakar',14.69,-17.45,'AF'],['Le Caire',30.04,31.24,'AF']];
  const hav=(a,b)=>{const R=6371,r=Math.PI/180,dl=(b[1]-a[1])*r,dn=(b[2]-a[2])*r,x=Math.sin(dl/2)**2+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x))};
  /* modes : vitesse km/h, temps fixe (accès, embarquement), prix fixe + par km, CO2 kg/km/voyageur, portée min et max, même continent */
  const MODES=[{k:'air',v:800,f:150,b:40,pk:.11,co:.04,min:250,max:20000,same:false},{k:'tube',v:900,f:40,b:25,pk:.13,co:.004,min:120,max:2600,same:true},{k:'train',v:320,f:30,b:8,pk:.09,co:.005,min:40,max:1800,same:true},
    {k:'bus',v:85,f:15,b:4,pk:.045,co:.03,min:15,max:1200,same:true},{k:'taxi',v:90,f:10,b:6,pk:1.1,co:.02,min:3,max:500,same:true},{k:'aero',v:260,f:15,b:60,pk:2.4,co:.015,min:20,max:350,same:true}];
  const sel=n=>$(`[data-f=${n}]`,root),from=sel('from'),to=sel('to'),date=sel('date');
  from.innerHTML=to.innerHTML=CITY.map((c,i)=>`<option value="${i}">${c[0]}</option>`).join('');from.value=0;to.value=20;
  date.value='2051-12-11';date.min='2051-12-10';
  const S={pax:1,cl:1,sort:'t',pick:null,dep:{}};
  const MN=['jan.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
  const dlabel=()=>{const d=new Date(date.value+'T12:00');return isNaN(d)?'':d.getDate()+' '+MN[d.getMonth()]+' '+d.getFullYear()};
  const co2=c=>c<1?Math.round(c*1000)+' g':c.toFixed(1).replace('.',',')+' kg';
  let items=[],lastKey='',lastPick=null;
  function calc(){const a=CITY[+from.value],b=CITY[+to.value],d=hav(a,b);items=[];if(a===b)return;
    MODES.forEach((m,i)=>{if(d<m.min||d>m.max||(m.same&&a[3]!==b[3]))return;const t=d/m.v*60+m.f,pr=(m.b+m.pk*d)*S.cl*S.pax,co=m.co*d*S.pax;
      items.push({m,c:byk[m.k],d,t,pr,co,st:6*60+i*17+Math.round(d%13)})});
    items.forEach(it=>{if(S.dep[it.m.k]==null)S.dep[it.m.k]=0})}
  const ulr=$('.mp-res',root);
  function render(){const before=new Map($$('li',ulr).map(li=>[li.dataset.k,{top:li.getBoundingClientRect().top,pr:$('.pr b',li).textContent}]));
    calc();const a=CITY[+from.value],b=CITY[+to.value],key=from.value+'-'+to.value,fresh=key!==lastKey;lastKey=key;
    const k2={t:'t',p:'pr',c:'co'}[S.sort];items.sort((x,y)=>x[k2]-y[k2]);
    const best={t:Math.min(...items.map(i=>i.t)),pr:Math.min(...items.map(i=>i.pr)),co:Math.min(...items.map(i=>i.co))};
    $('.mp-sum',root).textContent=items.length?`${a[0]} → ${b[0]} · ${fmt(items[0].d)} km · ${items.length} offre${items.length>1?'s':''} · ${S.pax} voyageur${S.pax>1?'s':''}`:'Choisissez deux villes différentes.';
    if(!S.pick||!items.find(i=>i.m.k===S.pick))S.pick=items[0]&&items[0].m.k;
    const pk=S.pick!==lastPick;lastPick=S.pick;
    ulr.innerHTML=items.map(it=>{const k=it.m.k,di=S.dep[k]||0,offs=[0,190,400].map(x=>it.st+x),dep=offs[di],tags=items.length<2?[]:[it.t===best.t?'Le plus rapide':'',it.pr===best.pr?'Le moins cher':'',it.co===best.co?'Le plus sobre':''].filter(Boolean);
      return `<li class="${k===S.pick?'on'+(pk&&!fresh?' pk':''):''}" data-k="${k}"><div class="co"><span class="mp-ic">${ICO(k)}</span><div><b>${it.c.n}</b><span class="cap mute">${it.c.m}</span>${tags.map(t=>`<em class="cap">${t}</em>`).join('')}</div></div>
      <div class="tm"><b>${hm(dep)} → ${hm(dep+it.t)}</b><span class="cap mute">${dur(it.t)} porte à porte</span><div class="dp">${offs.map((o,j)=>`<button type="button" data-d="${j}" class="${j===di?'on':''}">${hm(o)}</button>`).join('')}</div></div>
      <div class="pr"><b>${eur(it.pr)}</b><span class="cap mute">${co2(it.co)} CO₂</span></div><button type="button" class="sx-btn mp-bk" data-bk="${k}">Réserver<span>→</span></button></li>`}).join('');
    /* entrée en cascade quand le trajet change, glissement (FLIP) quand on trie, prix qui comptent quand on change voyageurs ou classe */
    $$('li',ulr).forEach((li,i)=>{const o=before.get(li.dataset.k);
      if(fresh||!o){if(!RED)li.animate([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:750,delay:120+i*80,easing:OUT,fill:'backwards'});setTimeout(()=>idraw($('.mp-ic',li)),120+i*80);return}
      const dy=o.top-li.getBoundingClientRect().top;if(dy&&!RED)li.animate([{transform:`translateY(${dy}px)`},{transform:'none'}],{duration:650,easing:INOUT});
      const pb=$('.pr b',li);if(o.pr!==pb.textContent){const f=pnum(o.pr);if(f!=null)countTo(pb,pb.textContent,{ms:600,from:f})}});
    map(fresh)}
  /* carte : la caméra voyage d'un trajet à l'autre, puis le tracé se dessine et le véhicule le parcourt */
  const cv=$('.mp-map canvas',root),ctx=cv.getContext('2d');let W=0,H=0,dpr=1,raf=0,vis=true,cam=null,mv=null,rT0=0,rD=1100,cyc0=0,lastLeg='';
  const land=(la,lo)=>Math.sin(la*3+1.3)*Math.sin(lo*2+.4)+.5*Math.sin(la*5.1+lo*3.3+1)+.35*Math.sin(lo*5.7-la*2.2)>.28;
  const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr};
  const aim=()=>{const a=CITY[+from.value],b=CITY[+to.value],cy=(a[1]+b[1])/2,kx=Math.cos(cy*Math.PI/180);let w=Math.abs(a[2]-b[2])*kx,h=Math.abs(a[1]-b[1]);w=Math.max(w,3);h=Math.max(h,2);
    return{cx:(a[2]+b[2])/2,cy,sc:Math.min((W*.74)/w,(H*.64)/h)}};
  const CAMD=1300;
  function map(fresh){if(!W)size();const t=aim(),now=performance.now();
    if(!cam||RED){cam=t;rT0=now-(RED?9e9:0);cyc0=rT0+rD}
    else if(fresh){const v=view(now);mv={a:v,b:t,t0:now,dip:Math.min(.45,Math.abs(Math.log(v.sc/t.sc))*.15+Math.hypot(v.cx-t.cx,v.cy-t.cy)/120)};cam=t;rT0=now+CAMD*.55;rD=1200;cyc0=rT0+rD}
    else if(S.pick!==lastLeg){rT0=now;rD=750;cyc0=rT0+rD}
    lastLeg=S.pick;go()}
  function view(now){if(!mv)return cam;const k=cl((now-mv.t0)/CAMD),e=io3(k);if(k>=1){mv=null;return cam}
    return{cx:lerp(mv.a.cx,mv.b.cx,e),cy:lerp(mv.a.cy,mv.b.cy,e),sc:Math.exp(lerp(Math.log(mv.a.sc),Math.log(mv.b.sc),e))*(1-mv.dip*Math.sin(Math.PI*e))}}
  const go=()=>{if(!raf&&vis)raf=requestAnimationFrame(frame)};
  function frame(now){raf=0;if(!vis)return;draw(now);if(!RED)raf=requestAnimationFrame(frame)}
  function draw(now){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);const a=CITY[+from.value],b=CITY[+to.value];if(a===b||!cam)return;
    const v=view(now),kx=Math.cos(v.cy*Math.PI/180),sc=v.sc;const P=c=>[W/2+(c[2]-v.cx)*kx*sc,H/2-(c[1]-v.cy)*sc];
    const step=11,ox=((W/2)%step),oy=((H/2)%step);
    for(let y=oy;y<H;y+=step)for(let x=ox;x<W;x+=step){const lo=v.cx+(x-W/2)/(kx*sc),la=v.cy-(y-H/2)/sc;ctx.fillStyle=land(la*Math.PI/180,lo*Math.PI/180)?'rgba(255,255,255,.17)':'rgba(255,255,255,.045)';ctx.fillRect(x-1,y-1,2,2)}
    /* étiquettes des villes : on n'écrit un nom que s'il ne chevauche aucun autre (ni les étiquettes de départ et d'arrivée) */
    const used=[];const hit=(x,y,w,h)=>used.some(r=>x<r[0]+r[2]&&x+w>r[0]&&y<r[1]+r[3]&&y+h>r[1]);
    [a,b].forEach(c=>{const q=P(c);used.push([q[0]-14,q[1]-24,130,34])});
    CITY.forEach(c=>{const p=P(c);if(p[0]<0||p[0]>W||p[1]<0||p[1]>H||c===a||c===b)return;ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(p[0]-2,p[1]-2,4,4);
      const la=cl((sc-7)/4);if(la>0){ctx.font='10px AS,sans-serif';const t=c[0].toUpperCase(),tw=ctx.measureText(t).width,x=p[0]+7,y=p[1]-6;if(x+tw>W-4||hit(x-2,y,tw+4,12))return;used.push([x-2,y,tw+4,12]);ctx.fillStyle=`rgba(255,255,255,${.38*la})`;ctx.fillText(t,x,p[1]+3)}});
    const lab=(t,p)=>{const w=ctx.measureText(t).width;ctx.fillText(t,p[0]+11+w>W-8?p[0]-11-w:p[0]+11,p[1]-9)};
    const pa=P(a),pb=P(b),mx=(pa[0]+pb[0])/2-(pb[1]-pa[1])*.18,my=(pa[1]+pb[1])/2+(pb[0]-pa[0])*.18;
    const q=t=>[(1-t)**2*pa[0]+2*(1-t)*t*mx+t*t*pb[0],(1-t)**2*pa[1]+2*(1-t)*t*my+t*t*pb[1]];
    const seg=(t0,t1,n=60)=>{ctx.beginPath();for(let i=0;i<=n;i++){const p=q(lerp(t0,t1,i/n));i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])}ctx.stroke()};
    const rp=RED?1:io3(cl((now-rT0)/rD));
    const dash={air:[],tube:[],train:[8,3],bus:[3,5],taxi:[2,4],aero:[10,5]}[S.pick]||[];
    if(rp>0){ctx.strokeStyle='rgba(255,109,5,.22)';ctx.lineWidth=5;seg(0,rp);ctx.strokeStyle='#FF6D05';ctx.lineWidth=1.6;ctx.setLineDash(dash);seg(0,rp);ctx.setLineDash([])}
    /* repères : départ toujours, arrivée quand le tracé l'atteint */
    ring(ctx,pa[0],pa[1],now,2800);ctx.fillStyle='#fff';ctx.fillRect(pa[0]-5,pa[1]-5,10,10);ctx.font='500 11px AS,sans-serif';lab(a[0].toUpperCase(),pa);
    if(rp>=1){const k=eo5(cl((now-rT0-rD)/500));ring(ctx,pb[0],pb[1],now,2800,1400);ctx.fillStyle=`rgba(255,255,255,${k})`;const s=5+(1-k)*7;ctx.fillRect(pb[0]-s,pb[1]-s,s*2,s*2);lab(b[0].toUpperCase(),pb)}
    else{ctx.strokeStyle='rgba(255,255,255,.4)';ctx.strokeRect(pb[0]-5,pb[1]-5,10,10)}
    /* véhicule : part, accélère, ralentit, marque une pause à chaque bout ; une traînée le suit */
    let u;if(rp<1)u=rp;else{const per=Math.max(4200,Math.min(7000,2600+Math.log(items.find(i=>i.m.k===S.pick)?.d||100)*500)),k=((now-cyc0)%per)/per;u=k<.1?0:k>.9?1:io3((k-.1)/.8)}
    if(u>0&&u<1){ctx.lineWidth=3;for(let i=0;i<10;i++){const t0=Math.max(0,u-.14*(1-i/10)),t1=Math.max(0,u-.14*(1-(i+1)/10));ctx.strokeStyle=`rgba(255,226,200,${.06+i*.05})`;seg(t0,t1,4)}ctx.lineWidth=1}
    const m=q(u);ctx.fillStyle='#FF6D05';ctx.fillRect(m[0]-4,m[1]-4,8,8);ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(m[0]-8.5,m[1]-8.5,17,17);if(S.pick)vtag(ctx,S.pick,m[0],m[1],W,H);
    const it=items.find(i=>i.m.k===S.pick);$('.mp-km',root).textContent=it?`${fmt(it.d)} km à vol d'oiseau`:'';$('.mp-co2',root).textContent=it?co2(it.co)+' CO₂':''}
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;go()}).observe(cv);
  addEventListener('resize',()=>{size();cam=aim();mv=null;if(RED)draw(performance.now());else go()});
  /* événements */
  [from,to,date].forEach(e=>e.addEventListener('change',render));
  $('[data-swap]',root).addEventListener('click',e=>{const t=from.value;from.value=to.value;to.value=t;const b=e.currentTarget;if(!RED)b.animate([{transform:'rotate(0)'},{transform:'rotate(180deg)'}],{duration:500,easing:INOUT});render()});
  $$('[data-pax]',root).forEach(b=>b.addEventListener('click',()=>{S.pax=Math.max(1,Math.min(9,S.pax+(+b.dataset.pax)));const o=sel('pax');o.textContent=S.pax;if(!RED)o.animate([{transform:`translateY(${b.dataset.pax>0?-8:8}px)`,opacity:0},{transform:'none',opacity:1}],{duration:320,easing:OUT});render()}));
  $$('.mp-cl button',root).forEach(b=>b.addEventListener('click',()=>{S.cl=+b.dataset.cl;$$('.mp-cl button',root).forEach(x=>x.classList.toggle('on',x===b));render()}));
  $$('.mp-sort button',root).forEach(b=>b.addEventListener('click',()=>{S.sort=b.dataset.s;$$('.mp-sort button',root).forEach(x=>x.classList.toggle('on',x===b));render()}));
  ulr.addEventListener('click',e=>{const li=e.target.closest('li');if(!li)return;const k=li.dataset.k,db=e.target.closest('[data-d]'),bk=e.target.closest('[data-bk]');
    if(db){S.dep[k]=+db.dataset.d;S.pick=k;render();return}
    if(bk){const it=items.find(i=>i.m.k===k),offs=[0,190,400].map(x=>it.st+x),dep=offs[S.dep[k]||0];S.pick=k;
      book({mis:`${CITY[+from.value][0]} → ${CITY[+to.value][0]} · ${S.pax} voyageur${S.pax>1?'s':''}`,veh:it.c.n,date:`${dlabel()} · ${hm(dep)}`,cost:eur(it.pr)});render();return}
    S.pick=k;render()});
  size();render();
})();

/* ---------- en ville ---------- */
(function(){const root=$('[data-mc]');if(!root)return;
  const CITIES={Paris:.45,Lyon:.4,Marseille:.45,Lagos:.6,Tokyo:.55,'New York':.5,Séoul:.5,Londres:.5};
  const sel=$('[data-f=city]',root);sel.innerHTML=Object.keys(CITIES).map(c=>`<option>${c}</option>`).join('');
  const cv=$('.mp-map canvas',root),ctx=cv.getContext('2d'),GX=18,GY=11,RIV=[5,6],BR=[3,9,14],MET=[[2,2],[8,1],[14,3],[5,8],[11,9],[16,8],[2,9]];
  let W,H,dpr,A=null,B=null,At=0,Bt=0,cell=40,ox=0,oy=0,veh=null,raf=0,vis=true,cityT=0,hov=null,hx=null,hy=null,rT0=0,rD=900,lastEta='';
  const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;cell=Math.min(W/(GX+1),H/(GY+1));ox=(W-cell*(GX-1))/2;oy=(H-cell*(GY-1))/2};
  const P=(x,y)=>[ox+x*cell,oy+y*cell];
  const side=y=>y<=RIV[0]?0:1;
  const route=()=>{if(!A||!B)return[];const pts=[A];
    if(side(A[1])!==side(B[1])){const bx=BR.reduce((m,x)=>Math.abs(x-A[0])+Math.abs(x-B[0])<Math.abs(m-A[0])+Math.abs(m-B[0])?x:m,BR[0]);pts.push([bx,A[1]],[bx,B[1]])}
    else pts.push([B[0],A[1]]);pts.push(B);return pts.filter((p,i,a)=>!i||p[0]!==a[i-1][0]||p[1]!==a[i-1][1])};
  const len=pts=>{let l=0;for(let i=1;i<pts.length;i++)l+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);return l};
  const at=(pts,d)=>{for(let i=1;i<pts.length;i++){const sl=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);if(d<=sl){const f=sl?d/sl:0;return[lerp(pts[i-1][0],pts[i][0],f),lerp(pts[i-1][1],pts[i][1],f)]}d-=sl}return pts[pts.length-1]};
  const path=(pts,d0,d1)=>{const L=len(pts);d1=Math.min(d1,L);if(d1<=d0)return;ctx.beginPath();let p=P(...at(pts,d0));ctx.moveTo(p[0],p[1]);let acc=0;
    for(let i=1;i<pts.length;i++){acc+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);if(acc>d0&&acc<d1){p=P(...pts[i]);ctx.lineTo(p[0],p[1])}}p=P(...at(pts,d1));ctx.lineTo(p[0],p[1]);ctx.stroke()};
  const OFF=[['taxi','Taxi',L=>({w:4,t:L/28*60,p:3.2+1.45*L,co:.03})],['bus','Bus',L=>({w:6,t:L*1.25/16*60,p:1.9,co:.02})],['metro','Métro',(L,d)=>({w:3+6,t:d/32*60,p:2.1,co:.005})],
    ['velo','Vélo',L=>L<=8?({w:0,t:L/15*60,p:.18*L/15*60,co:0}):null],['ferry','Bateau',(L,d,cr)=>cr?({w:7,t:d/20*60,p:2.6,co:.01}):null],['aero','Aérotaxi',(L,d)=>d>=3.5?({w:5,t:d/120*60+4,p:22+3.2*d,co:.06}):null]];
  const cname=k=>byk[k].n;
  function offers(){const ul=$('.mc-res',root),sum=$('.mc-sum',root);if(!A||!B){ul.innerHTML='';sum.textContent='Placez deux points sur la carte pour voir les offres.';$('.mc-km',root).textContent=A?'Touchez l\'arrivée':'Départ, puis arrivée';$('.mc-eta',root).textContent='';return}
    const kmb=CITIES[sel.value],pts=route(),L=len(pts)*kmb,d=(Math.abs(A[0]-B[0])+Math.abs(A[1]-B[1]))*kmb*.8,cr=side(A[1])!==side(B[1]);
    const res=OFF.map(([k,n,f])=>{const o=f(L,d,cr);return o?{k,o,tot:o.w+o.t}:null}).filter(Boolean).sort((x,y)=>x.tot-y.tot);
    sum.textContent=`${sel.value} · ${L.toFixed(1).replace('.',',')} km par la route · ${res.length} offres`;$('.mc-km',root).textContent=`${L.toFixed(1).replace('.',',')} km`;
    ul.innerHTML=res.map((r,i)=>`<li data-k="${r.k}"><div class="co"><span class="mp-ic">${ICO(r.k)}</span><div><b>${cname(r.k)}</b><span class="cap mute">${byk[r.k].m}</span>${i===0?'<em class="cap">Le plus rapide</em>':''}</div></div>
      <div class="tm"><b>${dur(r.tot)}</b><span class="cap mute">dont ${r.o.w?r.o.w+' min d\'attente':'aucune attente'}</span></div><div class="pr"><b>${eur(r.o.p)}</b><span class="cap mute">${r.o.co?Math.round(r.o.co*L*1000)+' g':'0 g'} CO₂</span></div><button type="button" class="sx-btn mp-bk" data-bk="${r.k}" data-w="${r.o.w}" data-p="${r.o.p}">${r.k==='velo'?'Déverrouiller':'Commander'}<span>→</span></button></li>`).join('');
    $$('li',ul).forEach((li,i)=>{if(!RED)li.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:700,delay:200+i*70,easing:OUT,fill:'backwards'});setTimeout(()=>idraw($('.mp-ic',li)),200+i*70)});
    $('.mc-eta',root).textContent=res[0]?`Le plus rapide : ${dur(res[0].tot)}`:''}
  const sx=c=>c[0]+', '+c[1];
  /* trafic ambiant : de petits véhicules suivent les rues ; ils ne traversent le fleuve que sur les ponts */
  const TR=[];const spawn=(fresh)=>{const v=(.45+Math.random()*1.1)/1000,dir=Math.random()<.5?1:-1;
    if(Math.random()<.55){let y;do{y=Math.floor(Math.random()*GY)}while(y>RIV[0]&&y<=RIV[1]);const a=dir>0?-.6:GX-.4,b=dir>0?GX-.4:-.6;return{h:1,c:y,p:fresh?lerp(a,b,Math.random()):a,b,dir,v}}
    const x=Math.floor(Math.random()*GX),br=BR.includes(x);let y0,y1;if(br){y0=-.6;y1=GY-.4}else if(Math.random()<.5){y0=-.6;y1=RIV[0]}else{y0=RIV[1]+1;y1=GY-.4}
    const a=dir>0?y0:y1,b=dir>0?y1:y0;return{h:0,c:x,p:fresh?lerp(a,b,Math.random()):a,b,dir,v}};
  for(let i=0;i<26;i++)TR.push(spawn(true));
  let last=performance.now();
  function draw(now){raf=0;const dt=Math.min(64,now-last);last=now;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    /* îlots : ils apparaissent en vague depuis le centre quand on change de ville */
    const cw=RED?9:(now-cityT)/90;
    for(let y=0;y<GY-1;y++)for(let x=0;x<GX-1;x++){if(y>=RIV[0]&&y<=RIV[1])continue;const k=cl(cw-Math.hypot(x-GX/2,y-GY/2)*.55);if(k<=0)continue;const p=P(x+.12,y+.12),s=cell*.76*(.85+.15*eo3(k));ctx.fillStyle=`rgba(255,255,255,${.055*k})`;ctx.fillRect(p[0]+(cell*.76-s)/2,p[1]+(cell*.76-s)/2,s,s)}
    const r0=P(0,RIV[0]),r1=P(GX-1,RIV[1]),rt=r0[1]+cell*.15,rh=cell*(RIV[1]-RIV[0]+1)-cell*.3;ctx.fillStyle='rgba(125,170,255,.12)';ctx.fillRect(r0[0],rt,r1[0]-r0[0],rh);
    /* courant du fleuve */
    ctx.strokeStyle='rgba(160,195,255,.16)';ctx.lineWidth=1;ctx.setLineDash([cell*.5,cell*1.3]);for(let j=0;j<3;j++){ctx.lineDashOffset=-(RED?0:now/(70+j*25))-j*cell*.6;const yy=rt+rh*(j+1)/4;ctx.beginPath();ctx.moveTo(r0[0],yy);ctx.lineTo(r1[0],yy);ctx.stroke()}ctx.setLineDash([]);ctx.lineDashOffset=0;
    BR.forEach(x=>{const a=P(x,RIV[0]),b=P(x,RIV[1]+1);ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()});ctx.lineWidth=1;
    MET.forEach(([x,y])=>{const p=P(x,y);ctx.strokeStyle='rgba(255,255,255,.7)';ctx.strokeRect(p[0]-4,p[1]-4,8,8);ctx.fillStyle='rgba(255,255,255,.35)';ctx.font='9px AS,sans-serif';ctx.fillText('M',p[0]+7,p[1]+3)});
    TR.forEach((t,i)=>{if(!RED){t.p+=t.dir*t.v*dt;if((t.dir>0&&t.p>=t.b)||(t.dir<0&&t.p<=t.b))TR[i]=t=spawn(false)}
      const pos=t.h?[t.p,t.c]:[t.c,t.p],tail=t.h?[t.p-t.dir*.5,t.c]:[t.c,t.p-t.dir*.5],p=P(...pos),q=P(...tail);
      ctx.strokeStyle='rgba(255,255,255,.14)';ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.lineTo(p[0],p[1]);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(p[0]-1.5,p[1]-1.5,3,3)});
    /* tracé : il se dessine depuis le départ */
    const pts=route(),L=len(pts),aero=veh&&veh.k==='aero';
    if(pts.length){const rp=RED?1:io3(cl((now-rT0)/rD));ctx.globalAlpha=aero?.3:1;ctx.strokeStyle='rgba(255,109,5,.22)';ctx.lineWidth=6;path(pts,0,L*rp);ctx.strokeStyle='#FF6D05';ctx.lineWidth=2;path(pts,0,L*rp);ctx.lineWidth=1;ctx.globalAlpha=1}
    if(aero){ctx.strokeStyle='rgba(255,109,5,.9)';ctx.setLineDash([6,5]);const a=P(...A),b=P(...B);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.setLineDash([])}
    /* repères qui « tombent » en place */
    const pop=(t0)=>RED?1:eo5(cl((now-t0)/450));
    if(A){const p=P(...A),k=pop(At),s=6+(1-k)*14;ring(ctx,p[0],p[1],now,2800);ctx.fillStyle=`rgba(255,255,255,${k})`;ctx.fillRect(p[0]-s,p[1]-s,s*2,s*2);ctx.font='500 11px AS,sans-serif';ctx.fillText('DÉPART',p[0]+11,p[1]+4)}
    if(B){const p=P(...B),k=pop(Bt+rD*.8),s=6+(1-k)*14;if(k>0){ring(ctx,p[0],p[1],now,2800,1400);ctx.strokeStyle=`rgba(255,255,255,${k})`;ctx.lineWidth=2;ctx.strokeRect(p[0]-s,p[1]-s,s*2,s*2);ctx.lineWidth=1;ctx.fillStyle=`rgba(255,255,255,${k})`;ctx.fillText('ARRIVÉE',p[0]+11,p[1]+4)}}
    /* curseur : un carré qui glisse jusqu'au croisement le plus proche */
    if(hov){const p=P(...hov);hx=hx==null||RED?p[0]:lerp(hx,p[0],.25);hy=hy==null||RED?p[1]:lerp(hy,p[1],.25);ctx.strokeStyle='rgba(255,109,5,.9)';const s=9;ctx.beginPath();
      [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>{ctx.moveTo(hx+a*s,hy+b*(s-4));ctx.lineTo(hx+a*s,hy+b*s);ctx.lineTo(hx+a*(s-4),hy+b*s)});ctx.stroke()}
    /* véhicule commandé : il vient chercher au départ, marque l'arrêt, puis suit le trajet */
    if(veh){const e=now-veh.t0,ph=veh.ph;let pos,label;
      if(e<ph[0]){const k=io3(e/ph[0]);pos=at(veh.app,len(veh.app)*k);label=`${cname(veh.k)} arrive au départ`}
      else if(e<ph[0]+ph[1]){pos=A;label='Prise en charge';const p=P(...A);ring(ctx,p[0],p[1],now,900,0,'255,109,5')}
      else{const k=cl((e-ph[0]-ph[1])/ph[2]),kk=io3(k),tr=veh.tr,TL=len(tr);pos=at(tr,TL*kk);label=k<1?'En route vers l\'arrivée':'Arrivé';
        if(k<1){ctx.lineWidth=3;for(let i=0;i<8;i++){ctx.strokeStyle=`rgba(255,226,200,${.05+i*.05})`;path(tr,Math.max(0,TL*kk-1.6*(1-i/8)),Math.max(0,TL*kk-1.6*(1-(i+1)/8)))}ctx.lineWidth=1}
        if(k>=1&&e>ph[0]+ph[1]+ph[2]+2600)veh=null}
      const p=P(...pos);ctx.fillStyle='#FF6D05';ctx.fillRect(p[0]-5,p[1]-5,10,10);ctx.strokeStyle='#fff';ctx.strokeRect(p[0]-9.5,p[1]-9.5,19,19);if(veh)vtag(ctx,veh.k,p[0],p[1],W,H);
      if(label!==lastEta){lastEta=label;flap($('.mc-eta',root),label,{stag:14,dur:300})}}
    else if(lastEta){lastEta='';$('.mc-eta',root).textContent=''}
    if(vis&&!RED)raf=requestAnimationFrame(draw)}
  const redraw=()=>{if(RED)draw(performance.now());else if(!raf&&vis)raf=requestAnimationFrame(draw)};
  const snap=e=>{const r=cv.getBoundingClientRect(),x=Math.round((e.clientX-r.left-ox)/cell),y=Math.round((e.clientY-r.top-oy)/cell);if(x<0||y<0||x>=GX||y>=GY)return null;if(y>RIV[0]&&y<=RIV[1])return null;return[x,y]};
  cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;hov=snap(e);if(!hov){hx=hy=null}redraw()});cv.addEventListener('pointerleave',()=>{hov=null;hx=hy=null;redraw()});
  cv.addEventListener('click',e=>{const q=snap(e);if(!q)return;const now=performance.now();if(!A||(A&&B)){A=q;B=null;At=now;veh=null}else{B=q;Bt=now;rT0=now;rD=Math.max(600,len(route())*70)}
    $('.mc-a',root).textContent=A?'Point '+sx(A):'Touchez la carte';$('.mc-b',root).textContent=B?'Point '+sx(B):'—';offers();redraw()});
  cv.style.cursor='crosshair';
  $('.mc-reset',root).addEventListener('click',()=>{A=B=null;veh=null;$('.mc-a',root).textContent='Touchez la carte';$('.mc-b',root).textContent='—';offers();redraw()});
  sel.addEventListener('change',()=>{cityT=performance.now();offers();redraw()});
  $('.mc-res',root).addEventListener('click',e=>{const bk=e.target.closest('[data-bk]');if(!bk||!A||!B)return;const k=bk.dataset.bk,w=+bk.dataset.w,p=+bk.dataset.p,kmb=CITIES[sel.value];
    const sx0=A[0]>=4?A[0]-4:A[0]+4,tr=k==='aero'?[A,B]:route(),app=k==='velo'?[A,A]:[[sx0,A[1]],A];
    veh={k,t0:performance.now(),app,tr,ph:RED?[1,1,1]:[k==='velo'?1:1700,600,Math.max(2400,len(tr)*260)]};
    book({mis:`${sel.value} · ${len(route())*kmb>=1?(len(route())*kmb).toFixed(1).replace('.',','):'0'} km`,veh:cname(k),date:w?`dans ${w} min`:'immédiat',cost:eur(p)});redraw()});
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;redraw()}).observe(cv);
  addEventListener('resize',()=>{size();redraw()});size();offers();cityT=performance.now();redraw();
})();
})();
