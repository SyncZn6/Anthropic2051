/* Anthropic 2051 · Health : hub (maisons, blocs en direct), agenda, jumeau de santé. Tout est fictif. */
(function(){
const {$,$$,RED,cl,lerp,eo3,io3,OUT,INOUT,fmt,ico,idraw,countTo,pnum,flap,cascade,stage,seg,range,hub,tmr,dlong,iso,rnd,p2}=K;
const CO=[
 {k:'hosp',n:'Lumen Hôpitaux',m:'Hôpitaux',l:'Quatre cents hôpitaux où l\'attente aux urgences est annoncée avant même d\'arriver.',st:[['Sites','412'],['Lits','210 000'],['Attente urgences','9 min'],['Pays','31']]},
 {k:'pill',n:'Vita Recherche',m:'Recherche',l:'Des molécules candidates en quelques semaines, validées par des essais cliniques ouverts à tous.',st:[['Essais ouverts','3 120'],['Traitements trouvés','214'],['Délai moyen','11 sem.'],['Brevets libres','68 %']]},
 {k:'home',n:'Domus Soins',m:'À domicile',l:'Un suivi discret chez soi, qui prévient l\'équipe soignante au bon moment, jamais avant.',st:[['Foyers suivis','38 M'],['Alertes utiles','97 %'],['Visites évitées','−41 %'],['Réponse','< 6 min']]},
 {k:'dna',n:'Génome Atlas',m:'Génétique',l:'Un séquençage lisible : ce qu\'il dit, ce qu\'il ne dit pas, et ce qu\'on peut en faire.',st:[['Génomes lus','210 M'],['Coût unitaire','12 €'],['Délai','48 h'],['Données vendues','0']]},
 {k:'pulse',n:'Pulse Urgences',m:'Urgences',l:'Une ambulance en six minutes, et un dossier déjà ouvert à l\'arrivée du blessé.',st:[['Véhicules','54 000'],['Délai moyen','6 min'],['Villes','620'],['Drones DAE','180 000']]},
 {k:'mind',n:'Mens',m:'Santé mentale',l:'Une écoute à toute heure, humaine d\'abord ; l\'IA prépare, le psychologue décide.',st:[['Écoutes par an','1,2 Md'],['Délai d\'un rendez-vous','2 jours'],['Psychologues','310 000'],['Anonymat','100 %']]},
 {k:'heart',n:'Aïeul',m:'Longévité',l:'Rester autonome plus longtemps : prévention, mobilité, logements adaptés et lien social.',st:[['Années gagnées','+9'],['Résidences','2 400'],['Chutes évitées','−63 %'],['Satisfaction','96 %']]}];
const ACT=['Consultation cardiologie','Scanner thoracique','Vaccination','Chirurgie de la main','Téléconsultation','Bilan génétique','Pose d\'un appareil auditif','Échographie','Séance de kinésithérapie','Consultation pédiatrique','Dépistage','Soins dentaires'];
const gen=n=>{const co=[CO[0],CO[2],CO[3],CO[5],CO[4]][n%5];
  return{c:[ACT[(n*5+2)%ACT.length],{ic:co.k,t:co.n},String.fromCharCode(65+n%6)+'-'+p2(3+n*7%19)]}};
const book=hub('health',{CO,gen,words:['Prévu','Préparation','En cours','Décalé'],key:'fil-health',pre:'HL'});

/* ---------- agenda ---------- */
const R=$('[data-fp=health-rdv]');
if(R){
  const SP=['Médecine générale','Cardiologie','Dermatologie','Pédiatrie','Ophtalmologie','Psychologie','Dentaire','Radiologie','Kinésithérapie','Gynécologie'],CT=['Paris','Lagos','Séoul','San Francisco','Nairobi','Lyon','Tokyo','Montréal'];
  const NM=['Dr Amina Okafor','Dr Hugo Lemaire','Dr Min-jun Seo','Dr Clara Fontaine','Dr Idris Bello','Dr Sana Haddad','Dr Théo Marchetti','Dr Yuna Park','Dr Élise Roux','Dr Kofi Mensah'],SPI=['hosp','heart','pill','home','lens','mind','pill','dc','pulse','heart'];
  const S={sp:0,ct:0,md:0,sel:0,hov:-1,slot:[]};const date=$('[data-f=date]',R);date.value=iso(tmr());
  const ul=$('.mp-res',R),sum=$('.mp-sum',R),cv=$('canvas',R);let items=[],pts=[];
  const build=()=>{const r=rnd(S.sp*131+S.ct*17+(+(date.value||'0').slice(-2))*7+S.md*3+1);items=[...Array(6)].map((_,i)=>{const h=8+Math.floor(r()*3);const sl=[...Array(3)].map((_,j)=>p2(h+j*1+Math.floor(r()*1.9))+':'+['00','15','30','45'][Math.floor(r()*4)]).sort();
      const km=S.md===1?0:(.3+i*.55+r()*.4);return{n:NM[(i*3+S.sp+S.ct)%NM.length],es:[CO[0],CO[2],CO[3],CO[5]][(i+S.ct)%4].n,km,sl,pr:S.md===2?'35 €':'0 €',pn:S.md===2?'Remboursé à 100 %':'Pris en charge',ic:SPI[S.sp]}});
    pts=items.map((_,i)=>{const a=r()*6.283,d=.12+i*.07+r()*.08;return[.5+Math.cos(a)*d,.5+Math.sin(a)*d*.8]});S.slot=items.map(()=>0)};
  const draw=()=>{ul.innerHTML=items.map((it,i)=>`<li data-i="${i}" class="${i===S.sel?'on':''}"><div class="co"><i class="mp-ic">${ico(it.ic)}</i><div><b>${it.n}</b><span class="cap mute">${SP[S.sp]} · ${it.es}</span></div></div>
    <div class="tm"><b>${S.md===1?'En ligne':fmt(it.km,1)+' km'}</b><div class="dp">${it.sl.map((t,j)=>`<button type="button" data-j="${j}" class="${j===S.slot[i]?'on':''}">${t}</button>`).join('')}</div></div>
    <div class="pr"><b>${it.pr}</b><span class="cap mute">${it.pn}</span></div><button type="button" class="sx-btn mp-bk" data-bk="${i}">Réserver<span>→</span></button></li>`).join('');
    sum.textContent=`${SP[S.sp]} · ${S.md===1?'visio':CT[S.ct]} · ${items.length} soignants disponibles · premier créneau ${items[0].sl[0]}`;
    cascade($$('li',ul),{step:60,dy:14});$('.l1',R).textContent=`${items.length} praticiens · ${S.md===1?'en ligne':'à moins de '+fmt(items[5].km+.5,1)+' km'}`;$('.l2',R).textContent=S.md===2?'Remboursé à 100 %':'Pris en charge'};
  const up=()=>{build();draw()};
  $$('select',R).forEach(s=>s.addEventListener('change',()=>{S[s.dataset.f==='spec'?'sp':'ct']=+s.value;S.sel=0;up()}));date.addEventListener('change',up);
  seg(R,'[data-md]',b=>{S.md=+b.dataset.md;up()});
  ul.addEventListener('click',e=>{const li=e.target.closest('li');if(!li)return;const i=+li.dataset.i;const sb=e.target.closest('[data-j]');
    if(sb){S.slot[i]=+sb.dataset.j;$$('[data-j]',li).forEach(b=>b.classList.toggle('on',b===sb))}
    if(e.target.closest('[data-bk]')){const it=items[i];book({mis:`${SP[S.sp]} · ${S.md===1?'visio':CT[S.ct]}`,veh:it.n,date:`${dlong(new Date(date.value||tmr()))} · ${it.sl[S.slot[i]]}`,cost:it.pr});return}
    S.sel=i;$$('li',ul).forEach((l,k)=>l.classList.toggle('on',k===i))});
  /* v0.17 · plan : rues en trame, praticiens qui apparaissent, trajet tracé jusqu'au praticien choisi, visio en liaisons */
  ul.addEventListener('mouseover',e=>{const li=e.target.closest('li');S.hov=li?+li.dataset.i:-1});ul.addEventListener('mouseleave',()=>{S.hov=-1});
  let rk='',r0=0,born=performance.now(),bk='';
  stage(cv,(c,W,H,now)=>{const t=now/1000,r=rnd(S.ct*97+11),cx=Math.round(W/2),cy=Math.round(H*.48);K.dots(c,W,H,.045);
    const key=items.map(i=>i.n).join()+S.md;if(key!==bk){bk=key;born=now}
    /* rues : une trame de rues et deux avenues, un fleuve */
    c.lineWidth=1;const nx=9,ny=7,XS=[...Array(nx)].map((_,i)=>Math.round(W*(i+.5)/nx+(r()-.5)*W*.04)),YS=[...Array(ny)].map((_,i)=>Math.round(H*(i+.5)/ny+(r()-.5)*H*.04));
    c.strokeStyle='rgba(241,239,236,.07)';c.beginPath();XS.forEach(x=>{c.moveTo(x,0);c.lineTo(x,H)});YS.forEach(y=>{c.moveTo(0,y);c.lineTo(W,y)});c.stroke();
    c.strokeStyle='rgba(241,239,236,.13)';c.beginPath();c.moveTo(0,H*(.2+r()*.2));c.lineTo(W,H*(.6+r()*.3));c.moveTo(W*(.1+r()*.3),H);c.lineTo(W*(.6+r()*.3),0);c.stroke();
    const ry=H*(.72+r()*.1),ph=r()*6;c.fillStyle='rgba(125,170,255,.08)';c.beginPath();for(let x=0;x<=W;x+=8)c.lineTo(x,ry+Math.sin(x/140+ph)*18);for(let x=W;x>=0;x-=8)c.lineTo(x,ry+28+Math.sin(x/140+ph)*18);c.fill();
    c.strokeStyle='rgba(160,195,255,.14)';c.setLineDash([16,30]);c.lineDashOffset=-(RED?0:now/60);c.beginPath();for(let x=0;x<=W;x+=8)c.lineTo(x,ry+14+Math.sin(x/140+ph)*18);c.stroke();c.setLineDash([]);c.lineDashOffset=0;
    const vis=S.md===1,R0=Math.min(W,H)*.34;
    const P=pts.map((p,i)=>vis?[cx+Math.cos(i/pts.length*6.283-1.2)*R0,cy+Math.sin(i/pts.length*6.283-1.2)*R0*.78]:[XS.reduce((m,x)=>Math.abs(x-p[0]*W)<Math.abs(m-p[0]*W)?x:m,XS[0]),YS.reduce((m,y)=>Math.abs(y-p[1]*H)<Math.abs(m-p[1]*H)?y:m,YS[0])]);
    /* trajet vers le praticien choisi */
    const sk=S.sel+'|'+key;if(sk!==rk){rk=sk;r0=now}const k=RED?1:io3(cl((now-r0-300)/900));const q=P[S.sel];
    if(q){if(vis){c.strokeStyle='rgba(255,109,5,.9)';c.lineWidth=1.4;c.setLineDash([4,5]);c.lineDashOffset=-(RED?0:now/40);c.beginPath();c.moveTo(cx,cy);c.lineTo(lerp(cx,q[0],k),lerp(cy,q[1],k));c.stroke();c.setLineDash([]);c.lineDashOffset=0;
        if(k>=1&&!RED)for(let j=0;j<3;j++){const u=((t*.6+j/3)%1);c.fillStyle='#FF6D05';c.fillRect(lerp(cx,q[0],u)-2,lerp(cy,q[1],u)-2,4,4)}}
      else{const path=[[cx,cy],[q[0],cy],[q[0],q[1]]],L=Math.abs(q[0]-cx)+Math.abs(q[1]-cy);const seg=(d0,d1)=>{c.beginPath();let acc=0,first=true;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],sl=Math.abs(b[0]-a[0])+Math.abs(b[1]-a[1]);const s0=cl((d0-acc)/sl),s1=cl((d1-acc)/sl);if(s1>s0){if(first){c.moveTo(lerp(a[0],b[0],s0),lerp(a[1],b[1],s0));first=false}c.lineTo(lerp(a[0],b[0],s1),lerp(a[1],b[1],s1))}acc+=sl}c.stroke()};
        const at=d=>{let acc=0;for(let i=1;i<path.length;i++){const a=path[i-1],b=path[i],sl=Math.abs(b[0]-a[0])+Math.abs(b[1]-a[1]);if(d<=acc+sl){const u=sl?(d-acc)/sl:0;return[lerp(a[0],b[0],u),lerp(a[1],b[1],u)]}acc+=sl}return path[2]};
        c.strokeStyle='rgba(255,109,5,.22)';c.lineWidth=6;seg(0,L*k);c.strokeStyle='#FF6D05';c.lineWidth=2;seg(0,L*k);c.lineWidth=1;
        if(k>=1){const per=4200,u=((now-r0)%per)/per,d=L*(u<.1?0:u>.9?1:io3((u-.1)/.8));const m=at(d);c.fillStyle='#FF6D05';c.fillRect(m[0]-4,m[1]-4,8,8);c.strokeStyle='#fff';c.strokeRect(m[0]-8.5,m[1]-8.5,17,17);
          const mid=at(L/2);K.tx(c,fmt(items[S.sel].km,1)+' km',mid[0]+10,mid[1]-8,{col:'#F1EFEC'})}}}
    /* vous */
    K.ring(c,cx,cy,now,2800,0,'255,109,5');c.fillStyle='#FF6D05';c.fillRect(cx-5,cy-5,10,10);K.tx(c,'Vous',cx+12,cy+16,{col:'#FF6D05'});
    /* praticiens : ils tombent en place les uns après les autres */
    P.forEach((p,i)=>{const a=RED?1:K.eo5(cl((now-born-120-i*110)/500));if(a<=0)return;const on=i===S.sel,hv=i===S.hov,s=(on?6:4)+(1-a)*14;
      c.globalAlpha=a;c.fillStyle=on?'#fff':hv?'#F1EFEC':'rgba(241,239,236,.6)';c.fillRect(p[0]-s,p[1]-s,s*2,s*2);if(!on){c.fillStyle='#0B0B0B';c.fillRect(p[0]-s+1.5,p[1]-s+1.5,s*2-3,s*2-3);c.fillStyle=hv?'#F1EFEC':'rgba(241,239,236,.6)';c.fillRect(p[0]-1.5,p[1]-1.5,3,3)}
      c.globalAlpha=1;if(on){K.ring(c,p[0],p[1],now,2800,1400);K.tag(c,items[i].ic,p[0],p[1],W,H,{side:p[0]>W*.6?-1:1,label:items[i].n})}
      else if(hv)K.tx(c,items[i].n+(vis?'':' · '+fmt(items[i].km,1)+' km'),p[0]+12,p[1]+4,{col:'#F1EFEC'})})});
  up();
}

/* ---------- jumeau de santé ---------- */
const J=$('[data-fp=health-suivi]');
if(J){
  const S={age:42,ac:2,sl:7,st:2},kp={};$$('[data-k]',J).forEach(e=>kp[e.dataset.k]=e);let prev={};
  const calc=()=>{const{age,ac,sl,st}=S;const hr=Math.round(cl(78-ac*5-(sl-7)*1.6+st*2.2+(age-40)*.06,44,100));
    const sy=Math.round(108+age*.42+st*3-ac*2.2),di=Math.round(66+age*.2+st*1.6-ac);
    const vo=Math.round(cl(54-(age-20)*.36+(ac-1)*6.5,16,70));const ba=Math.round(cl(age+(st-2)*2.4+(7-sl)*1.4-(ac-2)*3.8,16,100));
    const rk=cl(.5+(age-30)*.11+st*.8+(7-sl)*.55-ac*1.2,.2,24);const dp=Math.round(sl*60*cl(.24-(age-30)*.0012-st*.015+(sl-7)*.01,.08,.27));
    return{hr:[hr,hr+' bpm'],bp:[sy,sy+'/'+di],vo:[vo,vo+' ml/kg'],ba:[ba,ba+' ans'],rk:[rk,rk.toFixed(1).replace('.',',')+' %'],dp:[dp,Math.floor(dp/60)+' h '+p2(dp%60)],_hr:hr,_ba:ba,_age:S.age}};
  const note=v=>{const L=[['Dormir une heure de plus',(7-S.sl)*1.4+(S.sl<7?1:0)],['Passer à une activité modérée trois fois par semaine',S.ac===1?4:0],['Baisser le stress de un cran',S.st===3?3:S.st===2?1.2:0]].sort((a,b)=>b[1]-a[1]);
    const d=v._ba-v._age;return `<b>${d===0?'Votre âge biologique correspond à votre âge civil.':d<0?'Votre âge biologique est de '+(-d)+' an'+(-d>1?'s':'')+' sous votre âge civil.':'Votre âge biologique dépasse de '+d+' an'+(d>1?'s':'')+' votre âge civil.'}</b> ${L[0][1]>0.5?'Le levier le plus fort : '+L[0][0].toLowerCase()+'.':'Rien à corriger en priorité : gardez le rythme.'} Simulation fictive, sans valeur médicale.`};
  const run=()=>{const v=calc();for(const k of Object.keys(kp)){const e=kp[k];countTo(e,v[k][1],{ms:650,from:prev[k]||0});if(!RED)e.animate([{color:'#FF6D05'},{color:'inherit'}],{duration:900,easing:OUT})}
    prev=Object.fromEntries(Object.keys(v).filter(k=>k[0]!=='_').map(k=>[k,v[k][0]]));$('[data-note]',J).innerHTML=note(v);S.v=v};
  $$('input[type=range]',J).forEach(r=>{const f={age:v=>v+' ans',sleep:v=>String(v).replace('.',',')+' h'}[r.dataset.f];range(r,f,()=>{S[r.dataset.f==='sleep'?'sl':'age']=+r.value;run()})});
  seg(J,'[data-ac]',b=>{S.ac=+b.dataset.ac;run()});seg(J,'[data-st]',b=>{S.st=+b.dataset.st;run()});
  $('[data-share]',J).addEventListener('click',()=>book({mis:'Partage du jumeau de santé',veh:'Médecin traitant',date:dlong(new Date()),cost:'Gratuit'}));
  const ecg=p=>{const g=(x,m,s,a)=>a*Math.exp(-Math.pow((x-m)/s,2));return g(p,.16,.025,.16)-g(p,.31,.008,.14)+g(p,.34,.012,1)-g(p,.37,.01,.28)+g(p,.6,.05,.28)};
  /* v0.17 · moniteur : balayage comme à l'hôpital (le tracé s'écrit, l'ancien s'efface en phosphore), trois pistes, valeurs à droite */
  const pleth=p=>{const g=(x,m,s,a)=>a*Math.exp(-Math.pow((x-m)/s,2));return g(p,.32,.09,1)+g(p,.55,.07,.32)};
  const F=K.follow(2.2);let ph=0,last=0,beatAt=-1e9,pv=0;
  stage($('canvas',J),(c,W,H,now)=>{const t=now/1000,dt=last?Math.min(.1,(now-last)/1000):0;last=now;const v=S.v||{_hr:70,_ba:40};
    const hr=F('hr',v._hr,now),bp=hr/60,sp=Math.max(150,(W-190)/5.2);const nph=ph+dt*bp;if(Math.floor(nph)>Math.floor(ph))beatAt=now;ph=nph;
    const spo=Math.round(cl(99-(S.st-1)*.6-(v._ba-S.age)*.08,94,99)),rr=Math.round(cl(12+(S.st-1)*2+(hr-60)*.06,10,22));
    K.dots(c,W,H,.04);const Wc=W-190,sx=(t*sp)%Wc,GAP=18;
    const lane=(y0,amp,fn,col,lw,lab,val)=>{c.strokeStyle='rgba(241,239,236,.06)';c.beginPath();c.moveTo(0,y0);c.lineTo(Wc,y0);c.stroke();
      c.lineWidth=lw;let prevAge=null;for(let x0=0;x0<Wc;x0+=6){const age=((sx-x0)%Wc+Wc)%Wc;if(age<GAP)continue;const a=1-age/Wc*.75;c.strokeStyle=col.replace('A',a.toFixed(3));c.beginPath();
        for(let x=x0;x<=Math.min(Wc,x0+6);x+=1.5){const ag=((sx-x)%Wc+Wc)%Wc;if(ag<GAP)break;const y=y0-fn(t-ag/sp)*amp;x===x0?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}
      const hy=y0-fn(t)*amp;c.fillStyle='#F1EFEC';c.fillRect(sx-2,hy-2,4,4);K.tx(c,lab,12,y0-amp-10)};
    const ecgT=tt=>{const p=((ph-(t-tt)*bp)%1+1)%1;return ecg(p)},plT=tt=>{const p=((ph-(t-tt)*bp-.18)%1+1)%1;return pleth(p)},rsT=tt=>Math.sin(tt*rr/60*6.283);
    lane(H*.34,H*.2,ecgT,'rgba(241,239,236,A)',1.6,'II · ECG');lane(H*.62,H*.09,plT,'rgba(255,109,5,A)',1.4,'Pléthysmographie · SpO₂');lane(H*.82,H*.04,rsT,'rgba(160,195,255,A)',1.2,'Respiration');
    /* colonne des valeurs */
    const X=W-170;c.strokeStyle='rgba(241,239,236,.14)';c.beginPath();c.moveTo(X-10,20);c.lineTo(X-10,H-60);c.stroke();
    const bt=RED?0:Math.exp(-(now-beatAt)/180);K.tx(c,'Fréq. cardiaque',X,40);K.tx(c,String(Math.round(hr)),X,96,{sz:58,w:300,col:'#F1EFEC'});K.tx(c,'bpm',X+(Math.round(hr)>99?100:70),96,{col:'#86847F'});
    const hs=7+bt*4;c.fillStyle=`rgba(255,109,5,${.55+bt*.45})`;c.fillRect(X+140-hs,44-hs,hs*2,hs*2);if(bt>.05){c.strokeStyle=`rgba(255,109,5,${bt*.6})`;const q=hs+(1-bt)*16;c.strokeRect(X+140-q,44-q,q*2,q*2)}
    K.tx(c,'SpO₂',X,H*.62-30);K.tx(c,spo+' %',X,H*.62+8,{sz:34,w:300,col:'#FF6D05'});
    K.tx(c,'Resp.',X,H*.82-26);K.tx(c,rr+' /min',X,H*.82+8,{sz:26,w:300,col:'#a0c3ff'})});
  run();
}
})();
