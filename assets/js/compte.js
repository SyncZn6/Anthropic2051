/* Anthropic 2051 · compte de l'utilisateur, commun à tout le site (concept fictif, données locales).
   - Anthropic Pass : la formule choisie dans le Profil change le site (filiales hors formule floutées, quota Claude Oracle, profils du foyer).
   - Langue : la langue choisie dans Mes préférences traduit le site (dictionnaires dans langues.js).
   Chargé avant site.js, pour que les titres soient traduits avant d'être découpés en mots. */
(function(){
const get=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const FIL=[['build','Build'],['energy','Energy'],['sports','Sports'],['engineering','Engineering'],['space','Space'],['bank','Bank'],['mobility','Mobility'],['health','Health']];
const PLANS={essentiel:{nom:'Essentiel',prix:12,quota:300,hist:7,max:3,profils:1},integral:{nom:'Intégral',prix:39,quota:0,hist:30,max:8,profils:1},famille:{nom:'Famille',prix:59,quota:0,hist:30,max:8,profils:5}};
const PROFILS=[{id:'198301',r:'Titulaire · vous'},{id:'198302',r:'Adulte'},{id:'198303',r:'Adulte'},{id:'198304',r:'Enfant · 12 ans',kid:1},{id:'198305',r:'Enfant · 9 ans',kid:1}];
const KID_OFF=['bank','space'];/* espaces fermés aux profils enfants */
const LANGS=[['fr','Français','FR'],['en','English','EN'],['es','Español','ES'],['zh','中文','ZH'],['ja','日本語','JA'],['ru','Русский','RU']];
/* préfixe des liens (page à la racine ou dans filiales/) */
const css=document.querySelector('link[href*="assets/css/site.css"]');const P=css?css.getAttribute('href').split('assets/')[0]:'';

const A={FIL,PLANS,PROFILS,LANGS,P,KID_OFF,
  plan:()=>PLANS[get('a51-pass','integral')]?get('a51-pass','integral'):'integral',
  setPlan(k){put('a51-pass',k);if(k!=='famille')put('a51-who','198301')},
  included(){const p=A.plan();if(p!=='essentiel')return FIL.map(f=>f[0]);const l=get('a51-pass-fil',null);return Array.isArray(l)&&l.length?l.slice(0,3):['sports','mobility','health']},
  setIncluded:l=>put('a51-pass-fil',l.slice(0,3)),
  who(){const w=A.plan()==='famille'?get('a51-who','198301'):'198301';return PROFILS.find(p=>p.id===w)||PROFILS[0]},
  setWho:id=>put('a51-who',id),
  name:()=>'User '+A.who().id,
  lang:()=>{const l=(get('a51-prefs',{})||{}).langue;return LANGS.some(x=>x[0]===l)?l:'fr'},
  setLang(l){const p=get('a51-prefs',{})||{};p.langue=l;put('a51-prefs',p)},
  requests:()=>get('a51-oracle-n',212),
  /* accès à une filiale : formule (Essentiel = 3 filiales) et profil enfant */
  access(k){if(A.who().kid&&KID_OFF.includes(k))return 'kid';return A.included().includes(k)?'ok':'plan'}
};
window.A51=A;

/* ---------- traduction ---------- */
const D=(window.A51_LANG||{})[A.lang()]||null;
const SPACE=/^(\s*)([\s\S]*?)(\s*)$/;
/* nombres : « # » dans les clés ; « #1 #2… » quand la traduction change leur ordre */
const NUM=/\d+(?:[.,\u202f\u00a0 ]\d{3})*(?:[.,]\d+)?/g;
const fill=(r,ns)=>{if(/#\d/.test(r))return r.replace(/#(\d+)/g,(_,i)=>ns[i-1]!=null?ns[i-1]:'');let i=0;return r.replace(/#/g,()=>ns[i]!=null?ns[i++]:'#')};
const look=s=>{if(!s)return null;let r=D[s];if(r!=null)return r;if(!/\d/.test(s))return null;
  const ns=[];const k=s.replace(NUM,m=>{ns.push(m);return '#'});r=D[k];return r!=null?fill(r,ns):null};
/* texte composé (« Tennis · sélectionné », « Région : Bretagne »…) : on traduit chaque morceau */
const SEP=/(\s[·—–|/]\s|\s:\s|:\s)/;
const tr=s=>{let r=look(s);if(r!=null)return r;if(!SEP.test(s))return null;
  const ps=s.split(SEP);let hit=0;const o=ps.map((p,i)=>{if(i%2)return p;const m=SPACE.exec(p),x=look(m[2]);if(x!=null){hit=1;return m[1]+x+m[3]}return p});return hit?o.join(''):null};
A.t=(s,v)=>{let o=s;if(D&&s){const m=SPACE.exec(s);const r=tr(m[2]);if(r!=null)o=m[1]+r+m[3]}
  if(v)o=o.replace(/\{(\w+)\}/g,(_,k)=>v[k]!=null?v[k]:'');return o};
const NAME=A.name(),RENAME=NAME!=='User 198301';
const active=!!D||RENAME;
/* data-t : clé de traduction propre à un élément, quand le même mot français a deux sens (« Direct » : ton des réponses ou match en direct) */
const txt=n=>{if(n.__l!==undefined&&n.data===n.__l)return;const o=n.data,pk=D&&n.parentNode&&n.parentNode.dataset&&n.parentNode.dataset.t;let r=pk&&D[pk]!=null?D[pk]:A.t(o);if(RENAME&&r.indexOf('User 198301')>=0)r=r.split('User 198301').join(NAME);n.__l=r;if(r!==o)n.data=r};
/* le chat Oracle traduit ses messages lui-même (texte écrit lettre par lettre) */
const skip=n=>{const p=n.parentNode;return !p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName)||!!(p.closest&&p.closest('.chat-msgs'))};
const walk=root=>{if(root.nodeType===3){if(!skip(root))txt(root);return}
  if(root.nodeType!==1||/^(SCRIPT|STYLE)$/.test(root.nodeName))return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())if(!skip(n)&&/\S/.test(n.data))txt(n);
  if(D)[root,...root.querySelectorAll('[placeholder],[aria-label],[title]')].forEach(e=>{if(!e.getAttribute)return;['placeholder','aria-label','title'].forEach(a=>{const v=e.getAttribute(a);if(v){const r=A.t(v);if(r!==v)e.setAttribute(a,r)}})})};
if(active){
  document.documentElement.lang=A.lang();
  walk(document.body);if(D)document.title=A.t(document.title);
  const ATT=['placeholder','aria-label','title'];
  new MutationObserver(ms=>{for(const m of ms){if(m.type==='characterData'){if(!skip(m.target))txt(m.target)}
    else if(m.type==='attributes'){if(D){const e=m.target,v=e.getAttribute(m.attributeName);if(v){const r=A.t(v);if(r!==v)e.setAttribute(m.attributeName,r)}}}
    else m.addedNodes.forEach(walk)}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATT});
}

/* ---------- photo de profil : illustration générique par défaut, photo choisie (a51-avatar = data URL), ou retirée ('none' : initiale) ---------- */
A.avatar=()=>{const v=get('a51-avatar',null);return v==='none'?null:(v||P+'assets/img/avatar-generique.svg')};
A.paintAvatars=()=>{const u=A.avatar();document.querySelectorAll('.es-av').forEach(e=>{e.classList.toggle('ph',!!u);e.style.backgroundImage=u?`url("${u}")`:'';e.dataset.ini=e.dataset.ini||e.textContent.trim()||'U';e.textContent=u?'':e.dataset.ini})};
A.setAvatar=v=>{put('a51-avatar',v);A.paintAvatars()};
A.paintAvatars();

/* ---------- Anthropic Pass : effets sur le site ---------- */
const plan=PLANS[A.plan()];
const h=(t,c,html)=>{const e=document.createElement(t);if(c)e.className=c;if(html!=null)e.innerHTML=html;return e};
/* menu du profil (en-tête) : formule, et profils du foyer avec la formule Famille */
const hpm=document.querySelector('.hpm');
if(hpm){const pl=hpm.querySelector('[data-hpm-plan]');if(pl)pl.textContent=A.t('Anthropic Pass · {p}',{p:A.t(plan.nom)});
  const nm=hpm.querySelector('.hpm-h b');if(nm)nm.textContent=NAME;
  if(A.plan()==='famille'){const f=h('div','hpm-fam');f.innerHTML=`<span class="cap">${A.t('Profils du foyer')}</span>`+PROFILS.map(p=>`<button type="button" data-who="${p.id}"${p.id===A.who().id?' class="on"':''}><i></i>User ${p.id}<em class="cap">${A.t(p.r)}</em></button>`).join('');
    hpm.querySelector('.hpm-h').after(f);
    f.addEventListener('click',e=>{const b=e.target.closest('[data-who]');if(!b)return;A.setWho(b.dataset.who);location.reload()})}}
/* filiale de la page en cours */
const file=(location.pathname.split('/').pop()||'').replace('.html','');
let fk=FIL.find(f=>f[0]===file)?file:null;
if(!fk){const sn=document.querySelector('.subnav');const lab=sn?(sn.getAttribute('aria-label')||''):'';const f=FIL.find(f=>lab.indexOf('Anthropic '+f[1])>=0);if(f)fk=f[0]}
if(fk&&/\/filiales\//.test(location.pathname)){const acc=A.access(fk);
  if(acc!=='ok'){const nom='Anthropic '+FIL.find(f=>f[0]===fk)[1];
    const from=document.querySelector('.subnav')||document.querySelector('.fhero');
    if(from){let e=from.nextElementSibling;while(e&&e.tagName!=='FOOTER'){if(!/^(SCRIPT|LINK)$/.test(e.tagName)){e.classList.add('pass-off');e.setAttribute('aria-hidden','true');e.inert=true}e=e.nextElementSibling}
      setTimeout(()=>A.passGrid(from))}
    const card=h('aside','pass-lock');card.setAttribute('role','note');
    card.innerHTML=acc==='kid'
      ?`<span class="cap"><i></i>${A.t('Espace protégé')}</span><h3>${A.t('{f} n’est pas accessible aux profils enfants.',{f:nom})}</h3><p>${A.t('Profil actif : {n}. Changez de profil pour continuer.',{n:NAME})}</p><div><a class="pass-btn" href="${P}profil.html#abonnement">${A.t('Changer de profil')} →</a></div>`
      :`<span class="cap"><i></i>${A.t('Hors formule')}</span><h3>${A.t('{f} n’est pas incluse dans votre formule {p}.',{f:nom,p:A.t(plan.nom)})}</h3><p>${A.t('Choisissez-la parmi vos 3 filiales, ou passez à Intégral pour les huit.')}</p><div><a class="pass-btn" href="${P}profil.html#abonnement">${A.t('Changer mes filiales')} →</a><button type="button" class="pass-btn ghost" data-pass-up>${A.t('Passer à Intégral · 39 €')}</button></div>`;
    document.body.appendChild(card);
    const up=card.querySelector('[data-pass-up]');if(up)up.addEventListener('click',()=>{A.setPlan('integral');location.reload()})}}
/* grille de flou par-dessus le contenu non accessible : mêmes cases que la grille du site (8 colonnes), toutes floutées,
   quelques carrés plus blancs s'allument et s'éteignent comme sur les héros. Le texte dessous reste illisible. */
A.passGrid=from=>{const foot=document.querySelector('footer');const g=h('div','pass-grid');g.setAttribute('aria-hidden','true');document.body.appendChild(g);
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;let c=0,cols=8,rows=0;
  const fit=()=>{const W=document.documentElement.clientWidth;cols=W<700?4:8;c=W/cols;
    const y0=from.getBoundingClientRect().bottom+scrollY,y1=(foot?foot.getBoundingClientRect().top+scrollY:document.body.scrollHeight);
    g.style.top=y0+'px';g.style.height=Math.max(0,y1-y0)+'px';g.style.setProperty('--pc',c+'px');rows=Math.ceil((y1-y0)/c)};
  const sq=()=>{const i=h('i');g.appendChild(i);const go=()=>{i.style.left=Math.floor(Math.random()*cols)*c+'px';i.style.top=Math.floor(Math.random()*Math.max(1,rows))*c+'px';i.style.width=i.style.height=c+'px';i.style.animationDelay=(Math.random()*-4).toFixed(2)+'s'};go();i.addEventListener('animationiteration',go)};
  fit();if(!RM)for(let k=0;k<Math.min(14,Math.max(4,rows*1.2|0));k++)sq();
  A.gridHover(g,()=>c);
  new ResizeObserver(()=>fit()).observe(document.body);addEventListener('resize',fit);
  setTimeout(fit,600);addEventListener('load',fit)};
/* survol d'une grille de flou : la case sous le curseur s'allume (voile blanc + flou plus fort) puis s'éteint doucement */
A.gridHover=(g,cell)=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;let last='';
  g.addEventListener('pointermove',e=>{const r=g.getBoundingClientRect(),c=cell();if(!c)return;const cx=Math.floor((e.clientX-r.left)/c),cy=Math.floor((e.clientY-r.top)/c),k=cx+','+cy;if(k===last)return;last=k;
    const i=h('b','pass-hv');i.style.left=cx*c+'px';i.style.top=cy*c+'px';i.style.width=i.style.height=c+'px';g.appendChild(i);i.addEventListener('animationend',()=>i.remove())});
  g.addEventListener('pointerleave',()=>last='')};
/* accueil : chaque carte de filiale dit si elle est dans la formule */
document.querySelectorAll('a.sub[href*="filiales/"]').forEach(a=>{const k=(a.getAttribute('href').split('/').pop()||'').replace('.html','');const acc=A.access(k);
  const tg=h('span','pass-tag cap'+(acc==='ok'?'':' off'),acc==='ok'?A.t('Incluse'):(acc==='kid'?A.t('Espace protégé'):A.t('Hors formule')));a.appendChild(tg)});
/* Claude Oracle : quota de la formule Essentiel (300 requêtes par mois) */
A.oracleFoot=()=>{const f=document.querySelector('.chat-foot');if(!f)return;let s=f.querySelector('.pass-q');if(!s){s=h('span','pass-q');f.appendChild(s)}
  s.textContent=plan.quota?A.t('{p} · {n} / {q} requêtes',{p:A.t(plan.nom),n:Math.min(A.requests(),plan.quota),q:plan.quota}):A.t('{p} · requêtes illimitées',{p:A.t(plan.nom)})};
A.oracleGate=()=>{const n=A.requests();if(plan.quota&&n>=plan.quota)return{t:[A.t('Vous avez utilisé vos {q} requêtes du mois, incluses dans la formule Essentiel.',{q:plan.quota}),A.t('Passez à Intégral dans votre Profil, onglet Mon abonnement, pour continuer sans limite.')]};
  put('a51-oracle-n',n+1);A.oracleFoot();return null};
addEventListener('load',()=>setTimeout(A.oracleFoot,50));
})();
