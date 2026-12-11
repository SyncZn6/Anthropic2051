/* Anthropic 2051 · page Profil (Mes informations, Mon abonnement, Mes espaces personnels, Mes préférences).
   Concept fictif, données locales (localStorage). La formule, les filiales incluses, le profil actif et la langue sont gérés par compte.js (window.A51) et s'appliquent à tout le site. */
(function(){
const pf=document.querySelector('[data-pf]');if(!pf||!window.A51)return;
const A=window.A51,T=A.t;
const $=s=>pf.querySelector(s),$$=s=>[...pf.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const LOC={fr:'fr-FR',en:'en-GB',es:'es-ES',zh:'zh-CN',ja:'ja-JP',ru:'ru-RU'}[A.lang()];
const fr=n=>n.toLocaleString(LOC);
const flash=(el,t)=>{if(!el)return;el.textContent=t;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),1800)};
const reload=tabk=>{try{history.replaceState(null,'','#'+tabk)}catch(e){}location.reload()};
const PLAN=A.plan(),PL=A.PLANS[PLAN],INC=A.included(),WHO=A.who();
const FN=k=>A.FIL.find(f=>f[0]===k)[1];

/* ---------- onglets, aussi par l'adresse : #informations, #abonnement, #espaces, #preferences ---------- */
const TABS=['informations','abonnement','espaces','preferences'];
const tab=k=>{$$('.es-tabs button').forEach(b=>{const on=b.dataset.tab===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
  $$('.es-pan').forEach(p=>p.classList.toggle('on',p.dataset.pan===k));
  try{if(location.hash!=='#'+k)history.replaceState(null,'','#'+k)}catch(e){}
  $$('.es-pan.on .pf-chart').forEach(grow)};
$$('.es-tabs button').forEach(b=>b.addEventListener('click',()=>tab(b.dataset.tab)));
const fromHash=()=>{const h=location.hash.slice(1);if(TABS.includes(h)){tab(h);return true}return false};
addEventListener('hashchange',()=>{if(fromHash())pf.scrollIntoView({behavior:RM?'auto':'smooth'})});

/* ---------- 01 · Mes informations ---------- */
const INFO_K='a51-profil';const info=get(INFO_K,{});
const fill=()=>Object.entries(info).forEach(([k,v])=>$$(`[data-pf-f="${k}"]`).forEach(e=>e.textContent=v));
fill();
let editing=false;const eb=$('[data-pf-edit]');
eb.addEventListener('click',()=>{editing=!editing;
  $$('.es-pan[data-pan=informations] dd[data-pf-f]').forEach(d=>{d.contentEditable=editing;d.classList.toggle('ed',editing)});
  if(editing){eb.textContent=T('Enregistrer');const f=$('.es-pan[data-pan=informations] dd[data-pf-f]');if(f)f.focus()}
  else{$$('.es-pan[data-pan=informations] dd[data-pf-f]').forEach(d=>{const v=d.textContent.trim();if(v)info[d.dataset.pfF]=v});put(INFO_K,info);fill();
    eb.textContent=T('Modifier mes informations');flash($('[data-pf-saved]'),T('Enregistré'))}});
pf.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('dd[contenteditable=true]')){e.preventDefault();eb.click()}});
{const t=new Date().toLocaleTimeString(LOC,{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'});const l=$('[data-pf-last]');if(l)l.textContent=T('aujourd’hui à {h} · Lyon',{h:t})}
/* ce que chaque filiale sait de vous : les huit au même niveau (0 % pour une filiale hors formule) */
{const K={build:34,energy:52,sports:61,engineering:9,space:6,bank:18,mobility:64,health:42};
 $('[data-pf-know]').innerHTML=A.FIL.map(([k,n])=>{const v=INC.includes(k)?K[k]:0;return `<li><span>Anthropic ${n}</span><b>${v} <small>%</small></b><div class="bar"><i style="--a:${v}%"></i></div></li>`}).join('')}

/* ---------- graphiques (même dessin que les statistiques du match : barres encre, gris, repère orange) ---------- */
const NS='http://www.w3.org/2000/svg';
const el=(n,a)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e};
function chart(svg,{a,b,labels,line,lineTx,now,max,tick}){
  const W=660,H=170,n=a.length,cw=W/n,top=8;svg.innerHTML='';
  const g=el('g',{class:'bars'});svg.appendChild(g);
  for(let i=1;i<4;i++)svg.appendChild(el('line',{x1:0,x2:W,y1:H-(H-top)*i/4,y2:H-(H-top)*i/4,class:'ht'}));
  a.forEach((v,i)=>{const x=i*cw;
    if(b){const h2=(H-top)*b[i]/max;g.appendChild(el('rect',{x:(x+cw*.5).toFixed(1),y:(H-h2).toFixed(1),width:(cw*.3).toFixed(1),height:h2.toFixed(1),class:'pb'}))}
    const h=(H-top)*Math.min(v,max)/max,w=b?cw*.3:cw*.62,x0=b?x+cw*.18:x+cw*.19;
    g.appendChild(el('rect',{x:x0.toFixed(1),y:(H-h).toFixed(1),width:w.toFixed(1),height:h.toFixed(1),class:(tick&&tick(i))?'pb':'pa'}));
    if(labels&&labels[i]){const t=el('text',{x:(x+cw/2).toFixed(1),y:H+18,'text-anchor':'middle',class:'tx'});t.textContent=labels[i];svg.appendChild(t)}});
  svg.appendChild(el('line',{x1:0,x2:W,y1:H,y2:H,class:'ax'}));
  if(line!=null){const y=H-(H-top)*line/max;svg.appendChild(el('line',{x1:0,x2:W,y1:y,y2:y,class:'gl'}));
    const t=el('text',{x:W-14,y:-3,'text-anchor':'end',class:'tx'});t.textContent=lineTx;svg.appendChild(t)}
  if(now!=null){const x=(now+.5)*cw;svg.appendChild(el('line',{x1:x,x2:x,y1:-10,y2:H,class:'now'}))}
  svg._g=g;svg._done=false}
function grow(svg){if(!svg._g||svg._done)return;svg._done=true;if(RM)return;
  [...svg._g.children].forEach((r,i)=>r.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:700,delay:i*18,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}))}
{const M=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'].map(m=>T(m));
 chart($('[data-pf-chart=activite]'),{a:[212,198,240,226,251,268,302,288,264,281,309,334],b:[150,162,171,168,190,204,221,230,198,215,236,248],labels:M,now:11,max:360})}
/* requêtes Claude Oracle par jour : avec Essentiel, le quota (300 par mois, soit 10 par jour) se lit sur le graphique */
{const C=[];let s=7;const rnd=()=>(s=(s*9301+49297)%233280)/233280;const q=PL.quota?.22:1;
 for(let i=0;i<30;i++){const we=(i+3)%7>=5;C.push(Math.max(1,Math.round(((we?18:46)+rnd()*(we?16:30))*q)))}
 const line=PL.quota?10:43;
 chart($('[data-pf-chart=conso]'),{a:C,labels:C.map((_,i)=>i%5===0?`${String((i+12)%30+1).padStart(2,'0')}`:''),line,lineTx:T(PL.quota?'— quota Essentiel · {n} / jour':'— moyenne du forfait · {n} / jour',{n:line}),now:29,max:PL.quota?20:90,tick:i=>(i+3)%7>=5})}

/* ---------- 02 · Mon abonnement ---------- */
const PLANS=[
  {k:'essentiel',d:'Claude Oracle et trois filiales au choix.',l:['Claude Oracle 6.2 · 300 requêtes / mois','3 filiales au choix','Historique Oracle 7 jours','1 profil']},
  {k:'integral',d:'Les huit filiales, sans limite de requêtes.',l:['Claude Oracle 6.2 · requêtes illimitées','Les 8 filiales','Historique Oracle 30 jours','1 profil']},
  {k:'famille',d:'Intégral pour cinq profils sous le même toit.',l:['Tout Intégral','5 profils dans le foyer','Profils enfants protégés','Une seule facture']}];
$('[data-pf-plans]').innerHTML=PLANS.map(x=>{const P=A.PLANS[x.k],on=x.k===PLAN;
  return `<div class="pf-plan${on?' on':''}"><span class="cap mute">${on?'<i></i>'+T('Formule actuelle'):'Anthropic Pass'}</span>
    <h3>${T(P.nom)}</h3><b class="pf-pr">${P.prix}<small>${T('€ / mois')}</small></b><p>${T(x.d)}</p><ul>${x.l.map(t=>`<li>${T(t)}</li>`).join('')}</ul>
    <button type="button" class="es-btn${on?' ghost':''}" data-plan="${x.k}"${on?' disabled':''}>${on?T('Votre formule'):T(P.prix>PL.prix?'Passer à {p}':'Revenir à {p}',{p:T(P.nom)})}</button></div>`}).join('');
$('[data-pf-plans]').addEventListener('click',e=>{const b=e.target.closest('[data-plan]');if(!b)return;A.setPlan(b.dataset.plan);reload('abonnement')});
$$('[data-pf-plan-short]').forEach(e=>e.textContent=T(PL.nom));
$$('[data-pf-plan-name]').forEach(e=>e.textContent='Anthropic Pass '+T(PL.nom));
$('[data-pf-price]').innerHTML=`${PL.prix}<small>${T('€ / mois')}</small>`;
$('[data-pf-subs]').innerHTML=`${INC.length}<small>/ 8</small>`;
{const r=$('[data-pf-req]');if(r)r.innerHTML=PL.quota?`${fr(Math.min(A.requests(),PL.quota))}<small>/ ${PL.quota}</small>`:fr(A.requests())}
/* filiales incluses : 3 au choix avec Essentiel, toutes avec Intégral et Famille */
{const ess=PLAN==='essentiel';
 $('[data-pf-incl-hint]').textContent=ess?T('Formule Essentiel : choisissez 3 filiales. Les autres restent visibles mais floutées sur le site.'):T('Votre formule {p} inclut les huit filiales.',{p:T(PL.nom)});
 $('[data-pf-chips]').innerHTML=A.FIL.map(([k,n])=>`<button type="button" class="pf-chip${INC.includes(k)?' on':''}" data-fil="${k}" aria-pressed="${INC.includes(k)}"${ess?'':' disabled'}><i></i>${n}</button>`).join('')+(ess?`<span class="cap mute pf-cnt">${INC.length} / 3</span>`:'');
 $('[data-pf-chips]').addEventListener('click',e=>{const b=e.target.closest('[data-fil]');if(!b||b.disabled)return;let cur=A.included();const k=b.dataset.fil;
   if(cur.includes(k)){if(cur.length<=1)return;cur=cur.filter(x=>x!==k)}else{cur.push(k);if(cur.length>3)cur.shift()}
   A.setIncluded(cur);reload('abonnement')})}
/* profils du foyer (Famille) */
{const fam=PLAN==='famille';
 $('[data-pf-fam-hint]').textContent=fam?T('Choisissez le profil actif : son nom s’affiche sur tout le site. Les profils enfants n’ont pas accès à Bank ni à Space.'):T('Avec la formule Famille, cinq profils partagent le même abonnement.');
 $('[data-pf-fam]').innerHTML=A.PROFILS.map(p=>{const on=fam&&p.id===WHO.id;return `<li class="${on?'on':''}${fam?'':' off'}"><span><b>User ${p.id}</b><em class="cap mute">${T(p.r)}</em></span>${fam?(on?`<span class="cap es-o">${T('Profil actif')}</span>`:`<button type="button" class="es-btn ghost" data-who="${p.id}">${T('Utiliser ce profil')}</button>`):''}</li>`}).join('')+(fam?'':`<li class="pf-fam-up"><button type="button" class="es-btn" data-plan-go="famille">${T('Passer à {p}',{p:T('Famille')})}</button></li>`);
 $('[data-pf-fam]').addEventListener('click',e=>{const b=e.target.closest('[data-who]');if(b){A.setWho(b.dataset.who);reload('abonnement');return}
   const g=e.target.closest('[data-plan-go]');if(g){A.setPlan(g.dataset.planGo);reload('abonnement')}})}
/* utilisation, présentée comme les statistiques du match (une filiale hors formule est grisée) */
const ST=[['Claude Oracle',[],[['Requêtes',PL.quota?212:1284,PL.quota?286:1102],['Documents analysés',63,48],['Simulations',12,17]]],
  ['Build · Engineering',['build','engineering'],[['Projets Stanza',3,2],['Plans générés',41,36],['Commandes de puces',1,0]]],
  ['Mobility · Space',['mobility','space'],[['Trajets',14,11],['Kilomètres',1920,1460],['Missions réservées',0,1]]],
  ['Sports · Health',['sports','health'],[['Séances suivies',18,15],['Rendez-vous',1,2],['Alertes de charge',0,1]]],
  ['Energy · Bank',['energy','bank'],[['kWh produits',412,566],['kWh consommés',388,341],['Opérations',27,31]]]];
$('[data-pf-stats]').innerHTML=ST.map(([t,ks,rows])=>{const off=ks.length&&!ks.some(k=>INC.includes(k));
  return `<div class="mv-grp${off?' pf-off':''}"><h4 class="cap"><i class="sl">/</i> ${t}</h4><div class="mv-th cap"><span>${T('Déc.')}</span><span>${T('Nov.')}</span></div><ul class="mv-sr">${rows.map(([l,a,b])=>{
  const pc=a+b?a/(a+b)*100:50;return `<li><b>${fr(a)}</b><span>${T(l)}</span><b>${fr(b)}</b><div class="bar"><i style="--a:${pc.toFixed(1)}%"></i></div></li>`}).join('')}</ul></div>`}).join('');
{const M=['01.12.2051','01.11.2051','01.10.2051','01.09.2051'];
 $('[data-pf-bills]').innerHTML=M.map((d,i)=>{const p=i?A.PLANS.integral:PL;return `<li><b>${d} · ${p.prix} €</b><span>Anthropic Pass ${T(p.nom)} · ${T('facture n°')} AP-51-${4821-i*7}</span><em class="cap es-o">${T('Payée')}</em></li>`}).join('')}

/* ---------- 03 · Mes espaces personnels : les huit filiales au même niveau, chacune renvoie vers son espace ---------- */
const lic=get('as-licences',null),nLic=Array.isArray(lic)?lic.length:1;/* une licence de démonstration au départ, comme dans l'espace Sports */
const cnt=k=>(get(k,[])||[]).length;
const SP=[
  {k:'build',img:'villa.jpg',t:'Mes projets Stanza',h:'stanza/index.html',n:1,u:['projet','projets'],links:[['Ouvrir Stanza','stanza/index.html'],['Découvrir Build','filiales/build.html']]},
  {k:'energy',img:'energy.jpg',t:'Mes abonnements',h:'filiales/energy.html#reservations',n:cnt('fil-energy'),u:['abonnement','abonnements'],links:[['Configurer mon toit','filiales/energy-offre.html'],['Réseau en direct','filiales/energy-reseau.html']]},
  {k:'sports',img:'sports.jpg',t:'Espace personnel',h:'filiales/sports-espace.html#tableau',n:nLic,u:['licence','licences'],links:[['Tableau de bord','filiales/sports-espace.html#tableau'],['Mes licences','filiales/sports-espace.html#licences']]},
  {k:'engineering',img:'engineering.jpg',t:'Mes commandes',h:'filiales/engineering.html#reservations',n:cnt('fil-eng'),u:['commande','commandes'],links:[['Concevoir une puce','filiales/engineering-puces.html'],['Modèles Claude','filiales/engineering-modeles.html']]},
  {k:'space',img:'space.jpg',t:'Mes missions',h:'filiales/space-mission.html',n:cnt('sp-missions'),u:['mission','missions'],links:[['Concevoir une mission','filiales/space-mission.html'],['Constellation','filiales/space-orbite.html']]},
  {k:'bank',img:'bank.jpg',t:'Mes dossiers',h:'filiales/bank.html#reservations',n:cnt('fil-bank'),u:['dossier','dossiers'],links:[['Simuler un crédit','filiales/bank-simulateur.html'],['Épargne','filiales/bank-epargne.html']]},
  {k:'mobility',img:'mobility.jpg',t:'Mes réservations',h:'filiales/mobility.html#reservations',n:cnt('mb-trips'),u:['billet','billets'],links:[['Réserver un trajet','filiales/mobility-trajet.html'],['En ville','filiales/mobility-ville.html']]},
  {k:'health',img:'health.jpg',t:'Mes rendez-vous',h:'filiales/health.html#reservations',n:cnt('fil-health'),u:['rendez-vous','rendez-vous'],links:[['Prendre rendez-vous','filiales/health-rdv.html'],['Mon suivi','filiales/health-suivi.html']]}];
$('[data-pf-sps]').innerHTML=SP.map((s,i)=>{const acc=A.access(s.k),ok=acc==='ok';
  const c=s.n==null?`<b>Stanza</b><span class="cap mute">${T('application de conception')}</span>`:`<b>${s.n}</b><span class="cap mute">${T(s.u[s.n>1?1:0])}</span>`;
  return `<article class="pf-sp${ok?'':' off'}"><a class="ph" href="${s.h}" tabindex="-1" aria-hidden="true"><img src="assets/img/pf/${s.img}" alt="" loading="lazy">${ok?'<div class="grid-fx" data-local data-lines="0" data-cols="8" data-n="1"></div>':`<span class="pass-grid pf-pg" aria-hidden="true"></span>`}<span class="pf-lg">${(window.PF_LOGOS||{})[s.k]||''}</span></a>
    <div class="pf-sp-t"><span class="cap mute">${String(i+1).padStart(2,'0')} · Anthropic ${FN(s.k)}${ok?'':' · '+T(acc==='kid'?'Espace protégé':'Hors formule')}</span><h4><a href="${s.h}">${T(s.t)}</a></h4><div class="pf-n">${c}</div>
    <nav class="pf-lks cap">${s.links.map(([t,h])=>`<a href="${h}">${T(t)} →</a>`).join('')}</nav></div></article>`}).join('');

/* cases des vignettes : même taille que celles de la grille du site (largeur de la fenêtre / 8) */
const sizeCells=()=>{$$('.pf-sp .ph').forEach(ph=>{const w=ph.clientWidth;if(!w)return;const c=w/8;
    const pg=ph.querySelector('.pf-pg');if(pg){pg.style.setProperty('--pc',c+'px');pg._c=c}})};
sizeCells();
$$('.pf-pg').forEach(pg=>A.gridHover&&A.gridHover(pg,()=>pg._c));
addEventListener('resize',sizeCells);
if(window.ResizeObserver){const obs=new ResizeObserver(sizeCells);$$('.pf-sp .ph').forEach(x=>obs.observe(x))}


/* ---------- 04 · Mes préférences ---------- */
const PRK='a51-prefs',pr=get(PRK,{})||{};
const savedP=()=>{const p=get(PRK,{})||{};Object.assign(p,pr);put(PRK,p);flash($('[data-pf-psaved]'),T('Préférences enregistrées'))};
try{const v=localStorage.getItem('a51-chat-voice');if(v!=null)pr.voix=v!=='0'}catch(e){}
/* historique Oracle : 7 jours seulement avec Essentiel */
if(PL.hist<30){const li=$('[data-pf-histo]');li.classList.add('lock');$('[data-pf-histo-note]').hidden=false;const b=li.querySelector('.es-tg');b.disabled=true;b.classList.remove('on');b.setAttribute('aria-pressed','false')}
$$('[data-pref]').forEach(b=>{const k=b.dataset.pref;if(b.disabled)return;if(k in pr){b.classList.toggle('on',!!pr[k]);b.setAttribute('aria-pressed',!!pr[k])}
  b.addEventListener('click',()=>{const on=!b.classList.contains('on');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);pr[k]=on;
    if(k==='voix')try{localStorage.setItem('a51-chat-voice',on?'1':'0')}catch(e){}/* même clé que la bulle Oracle (chat.js) */
    savedP();share()})});
$$('[data-pref-seg]').forEach(g=>{const k=g.dataset.prefSeg,v=pr[k]||'neutre';
  const set=v=>[...g.children].forEach(b=>{b.classList.toggle('on',b.dataset.v===v);b.setAttribute('aria-pressed',b.dataset.v===v)});set(v);
  g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;pr[k]=b.dataset.v;set(b.dataset.v);savedP()})});
/* langue : menu déroulant du site (même composant que le choix des régions de l'espace Sports) ; le choix traduit tout le site */
{const dd=$('[data-pf-lang]'),btn=dd.querySelector('.es-dd-b'),ul=dd.querySelector('.es-dd-l'),cur=A.lang();let hi=-1;
 btn.querySelector('span').textContent=A.LANGS.find(l=>l[0]===cur)[1];
 ul.innerHTML=A.LANGS.map(([k,n,c])=>`<li role="option" data-v="${k}" aria-selected="${k===cur}"><span>${n}</span><em>${c}</em></li>`).join('');
 const items=[...ul.children];
 const mark=()=>items.forEach((li,i)=>li.classList.toggle('hi',i===hi));
 const open=o=>{dd.classList.toggle('open',o);btn.setAttribute('aria-expanded',o);if(o){hi=items.findIndex(li=>li.dataset.v===cur);mark()}};
 const pick=v=>{open(false);if(v===cur)return;A.setLang(v);btn.querySelector('span').textContent=A.LANGS.find(l=>l[0]===v)[1];reload('preferences')};
 btn.addEventListener('click',()=>open(!dd.classList.contains('open')));
 ul.addEventListener('click',e=>{const li=e.target.closest('li');if(li)pick(li.dataset.v)});
 ul.addEventListener('mousemove',e=>{const li=e.target.closest('li');if(li){hi=items.indexOf(li);mark()}});
 btn.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!dd.classList.contains('open'))open(true);else{hi=(hi+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;mark()}}
   else if((e.key==='Enter'||e.key===' ')&&dd.classList.contains('open')&&hi>=0){e.preventDefault();pick(items[hi].dataset.v)}else if(e.key==='Escape')open(false)});
 document.addEventListener('click',e=>{if(!dd.contains(e.target))open(false)})}
/* partage des données par filiale : suit les interrupteurs de confidentialité et la formule */
const share=()=>{const on=k=>{if(pr[k]!==undefined)return pr[k];const b=$(`[data-pref="${k}"]`);return !!b&&b.classList.contains('on')};
  const R=[['Sports',on('health-sports')?72:48,'sports'],['Health',on('health-sports')?58:34,'health'],['Mobility',on('mob-agenda')?66:31,'mobility'],['Energy',22,'energy'],['Bank',12,'bank'],['Recherche · anonymisé',on('recherche')?24:0,null],['Publicité',0,null]];
  $('[data-pf-share]').innerHTML=R.map(([t,v,k])=>{v=k&&!INC.includes(k)?0:v;return `<li><span>${T(t)}</span><b>${v} <small>%</small></b><div class="bar"><i style="--a:${v}%"></i></div></li>`}).join('')};
share();
$('[data-pf-export]').addEventListener('click',()=>{const data={compte:'AG-2051-198301',profil:A.name(),informations:info,abonnement:{formule:PLAN,filiales:INC},preferences:pr,licences_sports:lic||'démonstration',exporte_le:new Date().toISOString()};
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='profil-'+A.name().replace(' ','-').toLowerCase()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);flash($('[data-pf-psaved]'),T('Export prêt'))});

if(!fromHash())tab('informations');
})();

/* survol des vignettes : les carrés flous suivent le curseur (même code que les cartes Sports) */
(function(){const RM_=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.pf-sp:not(.off) .ph').forEach(ph=>{
  const g=ph.querySelector('.grid-fx');if(!g||RM_)return;
  const ov=document.createElement('div');ov.className='gx-hv';ov.setAttribute('aria-hidden','true');g.after(ov);
  const host=ph.closest('.pf-sp')||ph;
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
