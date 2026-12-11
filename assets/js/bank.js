/* Anthropic 2051 · Bank : hub (établissements, flux en direct), simulateur de crédit, épargne. Tout est fictif. */
(function(){
const {$,$$,RED,cl,lerp,eo3,io3,OUT,fmt,eur,ico,countTo,cascade,stage,seg,range,hub,tmr,dlong,intro,p2}=K;
const CO=[
 {k:'card',n:'Ancre Particuliers',m:'Comptes',l:'Un compte sans frais cachés, qui explique chaque prélèvement avant qu\'il ait lieu.',st:[['Clients','62 M'],['Frais cachés','0 €'],['Pays','31'],['Ouverture','3 min']]},
 {k:'coin',n:'Phare Crédit',m:'Crédit',l:'Des décisions de crédit auditées chaque jour contre les biais, et toujours justifiées.',st:[['Taux moyen','2,4 %'],['Réponse','90 s'],['Refus à tort','−71 %'],['Décisions expliquées','100 %']]},
 {k:'vault',n:'Havre Épargne',m:'Épargne',l:'Une épargne simple, disponible en 24 heures, sans frais d\'entrée ni de sortie.',st:[['Épargnants','41 M'],['Rendement moyen','3,1 %'],['Retrait','24 h'],['Frais d\'entrée','0 €']]},
 {k:'chart',n:'Cobalt Invest',m:'Placements',l:'Des fonds qui financent les projets du groupe : énergie, santé, villes. Vous choisissez lesquels.',st:[['Fonds','214'],['Rendement, 20 ans','5,2 %'],['Frais annuels','0,3 %'],['Fonds à impact','61']]},
 {k:'shield',n:'Mutua',m:'Assurance',l:'Des contrats d\'une page, un sinistre remboursé en quatre heures, des litiges rares.',st:[['Assurés','88 M'],['Remboursement','4 h'],['Contrat','1 page'],['Litiges','−58 %']]},
 {k:'swap',n:'Pont Paiements',m:'Paiements',l:'Un virement vers n\'importe quelle monnaie, en trois secondes, au vrai taux de change.',st:[['Virements par seconde','41 000'],['Frais','0 €'],['Monnaies','160'],['Délai','3 s']]},
 {k:'tower',n:'Atlas Entreprises',m:'Entreprises',l:'Comptes, trésorerie et financement de 11 millions d\'entreprises, de l\'atelier à la multinationale.',st:[['Entreprises','11 M'],['Crédit PME','48 h'],['Trésorerie','temps réel'],['Pays','31']]}];
const OPS=['Virement international','Crédit immobilier accordé','Ouverture de compte','Placement Cobalt Impact','Sinistre indemnisé','Prêt étudiant','Paiement fournisseur','Épargne programmée','Prêt auto électrique','Change yen / euro'];
const gen=n=>{const co=[CO[5],CO[1],CO[0],CO[3],CO[4],CO[1],CO[6],CO[2],CO[1],CO[5]][n%10];return{c:[OPS[n%10],{ic:co.k,t:co.n},'#'+(4000+n*37%900)]}};
const book=hub('bank',{CO,gen,words:['Programmé','Contrôle','Exécuté','Retenu'],key:'fil-bank',pre:'BK'});

const pay=(P,r,m)=>{const i=r/1200;return i?P*i/(1-Math.pow(1+i,-m)):P/m};
/* ---------- simulateur de crédit ---------- */
const C=$('[data-fp=bank-simulateur]');
if(C){
  const NAMES=['Phare Classique','Phare Modulable','Phare Vert'],ICS=['coin','chart','sun'],MAXY=[30,8,12,10],BASE=[2.3,3.1,1.3,3.7],PJ=['Logement','Auto','Études','Projet'];
  const GREEN=['Rénovation énergétique incluse','Véhicule électrique ou hybride','Taux jeunes, différé de remboursement','Projet à impact : taux solidaire'];
  const S={pj:0,amt:250000,yrs:20,dp:10,sel:0};let offers=[];const ul=$('.mp-res',C),sum=$('.mp-sum',C),nt=$('[data-note]',C),an=intro(1500);
  const calc=()=>{const n=Math.min(S.yrs,MAXY[S.pj]),m=n*12,P=S.amt*(1-S.dp/100),b=BASE[S.pj]+(n-10)*.018-S.dp*.012;
    offers=[0,1,2].map(i=>{const r=Math.max(.2,b+[0,.28,-.42][i]),p=pay(P,r,m);return{n:NAMES[i],ic:ICS[i],r,p,tot:p*m-P,m,P,note:['Mensualité fixe, la plus simple.','Modulez ±30 % ou faites une pause, sans frais.',GREEN[S.pj]][i]}});return n};
  const draw=()=>{const n=calc();ul.innerHTML=offers.map((o,i)=>`<li data-i="${i}" class="${i===S.sel?'on':''}"><div class="co"><i class="mp-ic">${ico(o.ic)}</i><div><b>${o.n}</b><span class="cap mute">${o.note}</span></div></div>
    <div class="tm"><b>${eur(o.p)}<small class="cap mute"> / mois</small></b><span class="cap mute">${fmt(o.r,2)} % · sur ${n} an${n>1?'s':''}</span></div><div class="pr"><b>${eur(o.tot)}</b><span class="cap mute">d'intérêts</span></div><button type="button" class="sx-btn mp-bk" data-bk="${i}">Souscrire<span>→</span></button></li>`).join('');
    cascade($$('li',ul),{step:60,dy:14});sum.textContent=`${PJ[S.pj]} · ${eur(S.amt)} · apport ${S.dp} % · ${n} an${n>1?'s':''}${S.yrs>n?' (durée ramenée au maximum pour ce projet)':''}`;note();an.reset()};
  const note=()=>{const o=offers[S.sel];nt.innerHTML=`<b>Décision : accordée.</b> Pourquoi : la mensualité de ${eur(o.p)} reste sous 33 % d'un revenu net de ${eur(Math.ceil(o.p/.33/10)*10)} par mois. Aucun critère personnel (âge, adresse, nom) n'est entré dans le calcul.`;
    $('.l1',C).textContent=`Capital · ${eur(o.P)}`;$('.l2',C).textContent=`Intérêts · ${eur(o.tot)}`};
  $$('input[type=range]',C).forEach(r=>{const f={amt:v=>eur(v),yrs:v=>v+' ans',dp:v=>v+' %'}[r.dataset.f];range(r,f,()=>{S[r.dataset.f]=+r.value;clearTimeout(S.t);S.t=setTimeout(draw,120)})});
  seg(C,'[data-pj]',b=>{S.pj=+b.dataset.pj;draw()});
  ul.addEventListener('click',e=>{const li=e.target.closest('li');if(!li)return;const i=+li.dataset.i;if(e.target.closest('[data-bk]')){const o=offers[i];book({mis:`${PJ[S.pj]} · ${eur(o.P)}`,veh:o.n,date:dlong(tmr(2)),cost:eur(o.p)+' / mois'});return}
    S.sel=i;$$('li',ul).forEach((l,k)=>l.classList.toggle('on',k===i));note();an.reset()});
  /* v0.17 · une colonne par année : capital (blanc) et intérêts (orange) en trame de carrés, capital restant en ligne ; survol = lecture de l'année */
  const F=K.follow(6),cv=$('canvas',C);let gk='',g0=0;
  stage(cv,(c,W,H,now,st)=>{const o=offers[S.sel];if(!o)return;K.dots(c,W,H,.035);const n=Math.round(o.m/12),L=28,R=24,T=96,Bt=70,w=W-L-R,h=H-T-Bt;
    const key=S.pj+'|'+S.sel+'|'+n;if(key!==gk){gk=key;g0=now}
    /* années : capital et intérêts payés, capital restant */
    let bal=o.P;const Y=[];for(let y=0;y<n;y++){let ci=0,ii=0;for(let m=0;m<12;m++){const it=bal*o.r/1200;ii+=it;ci+=o.p-it;bal-=o.p-it}Y.push({ci,ii,bal:Math.max(0,bal)})}
    const yp=o.p*12,cw=w/n,gap=Math.max(1,Math.min(4,cw*.18)),cell=Math.max(3,Math.min(7,cw-gap)),rows=Math.floor(h/(cell+1)),hv=st.mx!=null&&st.mx>L&&st.mx<W-R?Math.floor((st.mx-L)/cw):-1;
    for(let y=0;y<n;y++){const g=RED?1:K.eo3(cl((now-g0-y*(900/n))/600)),fi=F('i'+y,Y[y].ii/yp,now),nr=Math.round(rows*g),ni=Math.round(rows*fi*g),x=L+y*cw+(cw-cell)/2,on=y===hv;
      for(let r=0;r<nr;r++){const yy=T+h-(r+1)*(cell+1);c.fillStyle=r>=nr-ni?(on?'#FF6D05':'rgba(255,109,5,.78)'):(on?'#F1EFEC':'rgba(241,239,236,.42)');c.fillRect(x,yy,cell,cell)}}
    /* capital restant : courbe fine qui descend */
    c.strokeStyle='rgba(241,239,236,.9)';c.lineWidth=1.2;c.beginPath();for(let y=0;y<=n;y++){const b=y?Y[y-1].bal:o.P,g=RED?1:K.eo3(cl((now-g0-y*(900/n))/600));const px=L+y*cw,py=T+h-h*(b/o.P)*.98*g-(1-g)*0;y?c.lineTo(px,py):c.moveTo(px,py)}c.stroke();
    K.tx(c,'Capital restant',L+4,T+10,{col:'#F1EFEC'});
    for(let y=0;y<=n;y+=Math.max(1,Math.round(n/6)))K.tx(c,y+(y>1?' ans':' an'),L+y*cw,H-Bt+22,{al:y===n?'right':'left'});
    /* chiffre principal + légende */
    const mp=F('p',o.p,now);K.tx(c,eur(Math.round(mp)),L,58,{sz:44,w:300,col:'#F1EFEC'});K.tx(c,'par mois · '+o.n,L,80);
    c.fillStyle='rgba(241,239,236,.6)';c.fillRect(W-R-196,50,8,8);K.tx(c,'Capital',W-R-182,58);c.fillStyle='#FF6D05';c.fillRect(W-R-100,50,8,8);K.tx(c,'Intérêts',W-R-86,58);
    /* lecture de l'année survolée */
    if(hv>=0&&hv<n){const d=Y[hv],x=L+hv*cw+cw/2,bw=190,bx=cl(x+14,L,W-R-bw),by=T+8;c.strokeStyle='rgba(255,255,255,.5)';c.beginPath();c.moveTo(x,T);c.lineTo(x,T+h);c.stroke();
      c.fillStyle='rgba(11,11,11,.92)';c.fillRect(bx,by,bw,86);c.strokeStyle='rgba(241,239,236,.3)';c.strokeRect(bx+.5,by+.5,bw-1,85);
      K.tx(c,'Année '+(hv+1),bx+12,by+20,{col:'#F1EFEC'});K.tx(c,'Capital  '+eur(Math.round(d.ci)),bx+12,by+40);K.tx(c,'Intérêts  '+eur(Math.round(d.ii)),bx+12,by+58,{col:'#FF6D05'});K.tx(c,'Restant  '+eur(Math.round(d.bal)),bx+12,by+76)}},{always:true});
  draw();
}

/* ---------- épargne ---------- */
const E=$('[data-fp=bank-epargne]');
if(E){
  const SUP=[{n:'Votre profil',ic:'vault',r:0,lo:0,hi:0,note:'Mélange des trois supports selon votre profil'},{n:'Livret Havre',ic:'vault',r:2.6,lo:2,hi:3.1,note:'Disponible en 24 h, capital garanti'},{n:'Cobalt Mixte',ic:'chart',r:4.6,lo:-.5,hi:8.4,note:'Actions et obligations, 214 fonds'},{n:'Cobalt Impact',ic:'sun',r:6.2,lo:-3,hi:12,note:'Énergie, santé, villes du groupe, vous choisissez'}];
  const MIX=[[.7,.25,.05],[.3,.5,.2],[.1,.3,.6]];
  const S={init:20000,mens:400,hor:15,pf:1,sel:0};let rows=[];const ul=$('.mp-res',E),sum=$('.mp-sum',E),nt=$('[data-note]',E),an=intro(1600);
  const fv=(r,h)=>{r/=100;const g=Math.pow(1+r,h);return S.init*g+S.mens*12*(r?(g-1)/r:h)};
  const calc=()=>{const m=MIX[S.pf];rows=SUP.map((s,i)=>{if(i===0){const w=k=>m[0]*SUP[1][k]+m[1]*SUP[2][k]+m[2]*SUP[3][k];return{...s,r:w('r'),lo:w('lo'),hi:w('hi')}}return{...s}});rows.forEach(s=>{s.v=fv(s.r,S.hor);s.l=fv(s.lo,S.hor);s.h=fv(s.hi,S.hor)})};
  const draw=()=>{calc();ul.innerHTML=rows.map((o,i)=>`<li data-i="${i}" class="${i===S.sel?'on':''}"><div class="co"><i class="mp-ic">${ico(o.ic)}</i><div><b>${o.n}</b><span class="cap mute">${o.note}</span></div></div>
    <div class="tm"><b>${eur(Math.round(o.v/100)*100)}</b><span class="cap mute">entre ${eur(Math.round(o.l/100)*100)} et ${eur(Math.round(o.h/100)*100)}</span></div><div class="pr"><b>${fmt(o.r,1)} %</b><span class="cap mute">par an</span></div><button type="button" class="sx-btn mp-bk" data-bk="${i}">${i?'Investir':'Ouvrir'}<span>→</span></button></li>`).join('');
    cascade($$('li',ul),{step:60,dy:14});const dep=S.init+S.mens*12*S.hor;sum.textContent=`${eur(S.init)} + ${eur(S.mens)} par mois pendant ${S.hor} ans · ${eur(dep)} versés`;note();an.reset()};
  const note=()=>{const o=rows[S.sel],dep=S.init+S.mens*12*S.hor;nt.innerHTML=`<b>Sur ${eur(dep)} versés, ${eur(Math.max(0,Math.round((o.v-dep)/100)*100))} viendraient des intérêts</b> dans le scénario central. Dans le scénario bas, ${o.l<dep?'vous pourriez recevoir moins que vous avez versé':'votre capital est préservé'} : la fourchette est toujours affichée.`;
    $('.l1',E).textContent=`Central · ${eur(Math.round(o.v/100)*100)}`;$('.l2',E).textContent=`${eur(Math.round(o.l/100)*100)} – ${eur(Math.round(o.h/100)*100)}`};
  $$('input[type=range]',E).forEach(r=>{const f={init:v=>eur(v),mens:v=>eur(v),hor:v=>v+' ans'}[r.dataset.f];range(r,f,()=>{S[r.dataset.f]=+r.value;clearTimeout(S.t);S.t=setTimeout(draw,120)})});
  seg(E,'[data-pf]',b=>{S.pf=+b.dataset.pf;draw()});
  ul.addEventListener('click',e=>{const li=e.target.closest('li');if(!li)return;const i=+li.dataset.i;if(e.target.closest('[data-bk]')){const o=rows[i];book({mis:i?'Placement · '+o.n:'Épargne selon votre profil',veh:i?o.n:['Prudent','Équilibré','Dynamique'][S.pf],date:'Dès demain',cost:eur(Math.round(o.v/100)*100)+' prévus'});return}
    S.sel=i;$$('li',ul).forEach((l,k)=>l.classList.toggle('on',k===i));note();an.reset()});
  /* v0.17 · éventail hachuré (fourchette), scénario central qui se trace, versements en pointillés ; survol = lecture de l'année */
  const F=K.follow(5);let gk='',g0=0;
  stage($('canvas',E),(c,W,H,now,st)=>{if(!rows.length)return;K.dots(c,W,H,.035);const o=rows[S.sel],L=28,R=30,T=96,Bt=70,w=W-L-R,h=H-T-Bt;
    const key=S.sel+'|'+S.pf;if(key!==gk){gk=key;g0=now}const k=RED?1:io3(cl((now-g0)/1400));
    const I=F('init',S.init,now),Mn=F('mens',S.mens,now),N=F('hor',S.hor,now),rc=F('r',o.r,now),rl=F('lo',o.lo,now),rh=F('hi',o.hi,now);
    const val=(r,t)=>{r/=100;const g=Math.pow(1+r,t);return I*g+Mn*12*(r?(g-1)/r:t)};const mx=Math.max(val(rh,N),val(rc,N),I+Mn*12*N)*1.06||1;
    const X=t=>L+w*t/N,Yv=v=>T+h-h*v/mx,stp=N/120;
    c.strokeStyle='rgba(241,239,236,.07)';for(let i=1;i<=4;i++){const y=T+h*i/4;c.beginPath();c.moveTo(L,y);c.lineTo(W-R,y);c.stroke()}
    /* fourchette : hachures verticales */
    c.strokeStyle='rgba(255,109,5,.33)';c.lineWidth=1;c.beginPath();for(let x=L;x<=L+w*k;x+=5){const t=(x-L)/w*N;c.moveTo(x,Yv(val(rl,t)));c.lineTo(x,Yv(val(rh,t)))}c.stroke();
    [rl,rh].forEach(r=>{c.strokeStyle='rgba(255,109,5,.55)';c.beginPath();for(let t=0;t<=N*k+1e-6;t+=stp)c.lineTo(X(t),Yv(val(r,t)));c.stroke()});
    rows.forEach((r,i)=>{if(!i||i===S.sel)return;c.strokeStyle='rgba(241,239,236,.18)';c.beginPath();for(let t=0;t<=N+1e-6;t+=stp)c.lineTo(X(t),Yv(val(r.r,t)));c.stroke()});
    c.strokeStyle='rgba(241,239,236,.55)';c.setLineDash([3,4]);c.beginPath();for(let t=0;t<=N+1e-6;t+=stp)c.lineTo(X(t),Yv(I+Mn*12*t));c.stroke();c.setLineDash([]);
    c.strokeStyle='#FF6D05';c.lineWidth=2.2;c.beginPath();for(let t=0;t<=N*k+1e-6;t+=stp)c.lineTo(X(t),Yv(val(rc,t)));c.stroke();c.lineWidth=1;
    const ex=X(N*k),ey=Yv(val(rc,N*k));c.fillStyle='#FF6D05';c.fillRect(ex-4,ey-4,8,8);if(k>=1)K.ring(c,ex,ey,now,2800,0,'255,109,5');
    K.tx(c,eur(Math.round(val(rc,N*k)/100)*100),L,58,{sz:44,w:300,col:'#F1EFEC'});K.tx(c,'dans '+Math.round(N)+' ans · scénario central',L,80);
    K.tx(c,'0',L,H-Bt+22);K.tx(c,Math.round(N/2)+' ans',X(N/2),H-Bt+22,{al:'center'});K.tx(c,Math.round(N)+' ans',W-R,H-Bt+22,{al:'right'});
    if(W>=560){c.strokeStyle='rgba(241,239,236,.55)';c.setLineDash([3,4]);c.beginPath();c.moveTo(W-R-250,54);c.lineTo(W-R-232,54);c.stroke();c.setLineDash([]);K.tx(c,'Versé',W-R-226,58);c.fillStyle='rgba(255,109,5,.5)';c.fillRect(W-R-150,50,10,8);K.tx(c,'Fourchette',W-R-134,58);}
    if(st.mx!=null&&st.mx>L&&st.mx<W-R){const t=(st.mx-L)/w*N,x=st.mx,bw=196,bx=cl(x+14,L,W-R-bw),by=T+8;c.strokeStyle='rgba(255,255,255,.5)';c.beginPath();c.moveTo(x,T);c.lineTo(x,T+h);c.stroke();c.fillStyle='#fff';c.fillRect(x-3,Yv(val(rc,t))-3,6,6);
      c.fillStyle='rgba(11,11,11,.92)';c.fillRect(bx,by,bw,86);c.strokeStyle='rgba(241,239,236,.3)';c.strokeRect(bx+.5,by+.5,bw-1,85);
      K.tx(c,'Après '+fmt(t,1)+' ans',bx+12,by+20,{col:'#F1EFEC'});K.tx(c,'Central  '+eur(Math.round(val(rc,t)/100)*100),bx+12,by+40,{col:'#FF6D05'});K.tx(c,'Fourchette  '+eur(Math.round(val(rl,t)/100)*100)+' – '+eur(Math.round(val(rh,t)/100)*100),bx+12,by+58);K.tx(c,'Versé  '+eur(Math.round((I+Mn*12*t)/100)*100),bx+12,by+76)}});
  draw();
}
})();
