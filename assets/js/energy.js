/* Anthropic 2051 · Energy : hub (producteurs, réseau en direct), simulateur de réseau, configurateur de toit. Tout est fictif. */
(function(){
const {$,$$,RED,cl,lerp,eo3,OUT,fmt,eur,ico,countTo,cascade,stage,seg,range,hub,tmr,dlong,intro,rnd,p2}=K;
const CO=[
 {k:'sun',n:'Solis',m:'Solaire',l:'Des fermes solaires sur les déserts, les toits et les lacs, reliées à un seul réseau.',st:[['Puissance','820 GW'],['Toits équipés','96 M'],['Rendement','31 %'],['Pays','74']]},
 {k:'wind',n:'Borée',m:'Éolien',l:'Des éoliennes en mer et sur terre, qui prévoient le vent à la minute près.',st:[['Puissance','560 GW'],['Éoliennes','410 000'],['Facteur de charge','52 %'],['En mer','38 %']]},
 {k:'drop',n:'Aquila',m:'Hydraulique',l:'Des barrages qui jouent aussi le rôle de batteries géantes, sans toucher aux rivières vivantes.',st:[['Puissance','310 GW'],['Stations de pompage','1 900'],['Débit réservé','100 %'],['Pays','52']]},
 {k:'atom',n:'Atome',m:'Nucléaire',l:'Des petits réacteurs modulaires, enterrés, dont les déchets sont recyclés sur place.',st:[['Réacteurs','1 240'],['Puissance','410 GW'],['Déchets recyclés','96 %'],['Incident grave','0']]},
 {k:'heat',n:'Terra',m:'Géothermie',l:'La chaleur du sol, jour et nuit, pour les villes et pour l\'industrie.',st:[['Puissance','95 GW'],['Puits','8 400'],['Profondeur','6 km'],['Disponibilité','98 %']]},
 {k:'grid',n:'Volt Réseau',m:'Réseau',l:'Un réseau continental qui équilibre l\'offre et la demande toutes les quinze minutes.',st:[['Lignes','2,1 M km'],['Pertes','−31 %'],['Prévision','15 min'],['Coupure','0 h en 2050']]},
 {k:'batt',n:'Réserve',m:'Stockage',l:'Des batteries, de l\'hydrogène et de la chaleur sous terre : l\'été finance l\'hiver.',st:[['Capacité','9 TWh'],['Autonomie','11 jours'],['Cycles','12 000'],['Recyclage','98 %']]}];
const OPS=['Ferme solaire synchronisée','Parc éolien en mer mis en ligne','Batterie : décharge du soir','Interconnexion Maroc–Espagne','Barrage : pompage nocturne','Réacteur modulaire : montée en puissance','Puits géothermique relié','Recharge de 40 000 véhicules'];
const ZN=['EU-O','AF-N','AS-E','AM-S','EU-N','AF-O'];
const gen=n=>{const co=[CO[0],CO[1],CO[6],CO[5],CO[2],CO[3],CO[4],CO[5]][n%8];return{c:[OPS[n%8],{ic:co.k,t:co.n},ZN[n%6]]}};
const book=hub('energy',{CO,gen,words:['Prévu','Synchro','En ligne','Reporté'],key:'fil-energy',pre:'EN'});

/* ---------- réseau ---------- */
const G=$('[data-fp=energy-reseau]');
if(G){
  const Z=[[180,160,90,120,20,420],[260,110,40,30,35,260],[300,200,140,160,40,700],[220,190,150,100,30,560]],ZN2=['Europe','Afrique','Asie','Amériques'];
  const SRC=[['Solaire','rgba(241,239,236,.95)'],['Éolien','rgba(241,239,236,.7)'],['Hydraulique','rgba(241,239,236,.5)'],['Nucléaire','rgba(241,239,236,.32)'],['Géothermie','rgba(241,239,236,.18)'],['Stockage','#FF6D05']];
  const S={zn:0,wx:0,hr:12,auto:true};const kp={};$$('[data-k]',G).forEach(e=>kp[e.dataset.k]=e);const bars=$('[data-bars]',G),hrIn=$('[data-f=hr]',G),playB=$('[data-play]',G);
  const bump=(h,m,s)=>Math.exp(-Math.pow(Math.min(Math.abs(h-m),24-Math.abs(h-m))/s,2));
  const at=(h,zn=S.zn,wx=S.wx)=>{const[cs,cw,ch,cn,cg,base]=Z[zn];const sol=cs*Math.max(0,Math.sin(Math.PI*(h-6)/12))*[1,.45,.8][wx]*.78;
    const wind=cl(cw*(.42+.22*Math.sin(h/24*6.283+zn*1.7))*[.9,1,1.75][wx],0,cw);const hyd=ch*.62,nuc=cn*.88,geo=cg*.97;
    const dem=base*(.7+.17*bump(h,8,2.6)+.24*bump(h,19.5,3.2));const gen=sol+wind+hyd+nuc+geo,def=dem-gen,cb=base*.22;const bat=def>0?Math.min(def,cb):-Math.min(-def,cb*.8);
    const imp=Math.max(0,def-cb);return{p:[sol,wind,hyd,nuc,geo,bat],dem,tot:gen+Math.max(bat,0),sd:gen+bat-dem,imp}};
  const upd=(first)=>{const v=at(S.hr),sd=v.sd,rn=(v.p[0]+v.p[1]+v.p[2]+v.p[4]+Math.max(v.p[5],0))/Math.max(1,v.tot)*100;
    const set=(k,t)=>{if(kp[k].textContent!==t)first?countTo(kp[k],t,{ms:700}):kp[k].textContent=t};
    set('pr',fmt(v.tot,0)+' GW');set('dm',fmt(v.dem,0)+' GW');set('sd',(sd>=0?'+':'−')+fmt(Math.abs(sd),0)+' GW');set('rn',fmt(Math.min(100,rn+v.p[3]/Math.max(1,v.tot)*0),0)+' %');set('co',fmt(2+v.imp*.05,0)+' g/kWh');set('px',fmt(cl(48-sd/v.dem*160,9,140),0)+' €');
    bars.innerHTML=SRC.map((s,i)=>{const x=v.p[i];return`<li><span>${s[0]}${i===5?(x<0?' · recharge':' · décharge'):''}</span><span class="b"><i style="transform:scaleX(${cl(Math.abs(x)/v.dem,0,1)})"></i></span><span>${fmt(Math.abs(x),0)} GW</span></li>`}).join('');
    $('.l1',G).textContent=`${ZN2[S.zn]} · ${p2(Math.floor(S.hr))}:${p2(Math.round((S.hr%1)*60))}`;$('.l2',G).textContent=v.imp>1?`Import : ${fmt(v.imp,0)} GW`:sd>=0?`Export : ${fmt(sd,0)} GW`:'Équilibre'};
  const setHr=h=>{S.hr=h;hrIn.value=h;hrIn.style.setProperty('--p',h/23.75*100+'%');$('output',hrIn.closest('.mp-f')).textContent=p2(Math.floor(h))+':'+p2(Math.round((h%1)*60));upd()};
  range(hrIn,v=>p2(Math.floor(v))+':'+p2(Math.round((v%1)*60)),()=>{S.auto=false;playB.classList.remove('on');playB.textContent='▶ Auto';S.hr=+hrIn.value;upd()});
  seg(G,'[data-zn]',b=>{S.zn=+b.dataset.zn;upd(true)});seg(G,'[data-wx]',b=>{S.wx=+b.dataset.wx;upd(true)});
  playB.addEventListener('click',()=>{S.auto=!S.auto;playB.classList.toggle('on',S.auto);playB.textContent=S.auto?'❚❚ Pause':'▶ Auto'});playB.textContent='❚❚ Pause';
  let last=0,t0=0,hp=null;const mo=K.morph(4.5),fo=K.follow(5);
  const ORD=[4,3,2,1,0,5],FILL=['rgba(255,109,5,.24)','rgba(241,239,236,.15)','rgba(241,239,236,.105)','rgba(241,239,236,.075)','rgba(241,239,236,.05)',null],
    LINE=['#FF6D05','rgba(241,239,236,.75)','rgba(241,239,236,.55)','rgba(241,239,236,.4)','rgba(241,239,236,.3)','#FF6D05'];
  const hatch=()=>{const p=document.createElement('canvas');p.width=p.height=6;const x=p.getContext('2d');x.strokeStyle='rgba(255,109,5,.75)';x.lineWidth=1;x.beginPath();x.moveTo(-1,7);x.lineTo(7,-1);x.stroke();return p};
  const hm=t=>p2(Math.floor(t)%24)+':'+p2(Math.round((t%1)*60)%60);
  stage($('canvas',G),(c,W,H,now,st)=>{if(S.auto&&!RED){const dt=Math.min(.1,(now-(last||now))/1000);S.hr=(S.hr+dt*1.4)%23.75;if(Math.floor(now/250)!==S.tk){S.tk=Math.floor(now/250);setHr(Math.round(S.hr*4)/4)}}last=now;
    if(!t0)t0=now;const rv=RED?1:eo3(cl((now-t0)/1700,0,1));if(!hp)hp=c.createPattern(hatch(),'repeat');
    K.dots(c,W,H,.03);
    const sm=W<560,L=sm?16:34,R=sm?16:24,T=sm?96:112,Bt=sm?58:66,w=W-L-R,h=H-T-Bt,N=97,tg=[];
    for(let i=0;i<N;i++){const d=at(i/4);for(let s=0;s<6;s++)tg.push(Math.max(0,d.p[s]));tg.push(d.dem)}
    const A=mo(tg,now);let mx=0;for(let i=0;i<N;i++){let s=0;for(let k=0;k<6;k++)s+=A[i*7+k];mx=Math.max(mx,s,A[i*7+6])}mx=fo('mx',mx*1.1,now);
    const X=t=>L+w*t/24,Y=v=>T+h-h*v/mx;
    // nuit
    c.fillStyle='rgba(241,239,236,.025)';c.fillRect(X(0),T,X(6)-X(0),h);c.fillRect(X(18.5),T,X(24)-X(18.5),h);
    // repères
    c.strokeStyle='rgba(241,239,236,.07)';c.lineWidth=1;const stp=mx>900?250:mx>450?200:100;
    for(let v=stp;v<mx;v+=stp){const y=Math.round(Y(v))+.5;c.beginPath();c.moveTo(L,y);c.lineTo(W-R,y);c.stroke();K.tx(c,v+' GW',W-R,y-5,{sz:9,al:'right',col:'#5d5b57'})}
    c.strokeStyle='rgba(241,239,236,.25)';c.beginPath();c.moveTo(L,T+h+.5);c.lineTo(W-R,T+h+.5);c.stroke();
    for(let t=0;t<=24;t+=sm?6:3){c.fillStyle='rgba(241,239,236,.35)';c.fillRect(X(t)-.5,T+h,1,5);K.tx(c,p2(t)+'h',X(t),T+h+19,{sz:10,al:t?t===24?'right':'center':'left'})}
    // bandes empilées
    c.save();c.beginPath();c.rect(0,0,L+w*rv,H);c.clip();let base=new Array(N).fill(0);
    for(const s of ORD){const top=base.map((b,i)=>b+A[i*7+s]);if(top.every((v,i)=>v-base[i]<.5)){base=top;continue}
      c.beginPath();for(let i=0;i<N;i++)c.lineTo(X(i/4),Y(top[i]));for(let i=N-1;i>=0;i--)c.lineTo(X(i/4),Y(base[i]));c.closePath();c.fillStyle=s===5?hp:FILL[s];c.fill();
      c.beginPath();for(let i=0;i<N;i++){const y=Y(top[i]);i?c.lineTo(X(i/4),y):c.moveTo(X(i/4),y)}c.strokeStyle=LINE[s];c.lineWidth=s===0?1.4:1;c.stroke();base=top}
    c.beginPath();for(let i=0;i<N;i++)c.lineTo(X(i/4),Y(Math.max(base[i],A[i*7+6])));for(let i=N-1;i>=0;i--)c.lineTo(X(i/4),Y(base[i]));c.closePath();c.fillStyle='rgba(241,239,236,.07)';c.fill();
    c.beginPath();for(let i=0;i<N;i++){const y=Y(A[i*7+6]);i?c.lineTo(X(i/4),y):c.moveTo(X(i/4),y)}c.setLineDash([5,4]);c.lineDashOffset=RED?0:-now/90;c.strokeStyle='#F1EFEC';c.lineWidth=1.5;c.stroke();c.setLineDash([]);c.restore();
    // course du soleil et de la lune
    const ax=X(12),ar=X(18)-X(12),ay=T-8,ah=sm?22:30;c.strokeStyle='rgba(241,239,236,.22)';c.setLineDash([1,4]);c.beginPath();c.ellipse(ax,ay,ar,ah,0,Math.PI,2*Math.PI);c.stroke();c.setLineDash([]);
    const day=S.hr>=6&&S.hr<=18,ph=day?(S.hr-6)/12:((S.hr-18+24)%24)/12,an=Math.PI+Math.PI*ph,ox=ax+Math.cos(an)*ar,oy=ay+Math.sin(an)*ah;
    if(day){c.fillStyle='rgba(255,109,5,.16)';c.beginPath();c.arc(ox,oy,11,0,6.283);c.fill();c.fillStyle='#FF6D05';c.beginPath();c.arc(ox,oy,5,0,6.283);c.fill()}
    else{c.fillStyle='#F1EFEC';c.beginPath();c.arc(ox,oy,5,0,6.283);c.fill();c.fillStyle='#0B0B0B';c.beginPath();c.arc(ox+2.6,oy-1.8,4.4,0,6.283);c.fill()}
    // curseur (heure lue) et survol
    const hov=st.mx!=null&&st.mx>=L&&st.mx<=W-R&&st.my>T-20&&st.my<T+h?cl((st.mx-L)/w*24,0,24):null,hh=hov!=null?Math.round(hov*4)/4:S.hr,ix=Math.round(cl(hh,0,24)*4);
    const cx=X(S.hr);c.strokeStyle='rgba(241,239,236,.7)';c.lineWidth=1;c.beginPath();c.moveTo(Math.round(cx)+.5,T-2);c.lineTo(Math.round(cx)+.5,T+h);c.stroke();
    if(hov!=null){const hx=Math.round(X(hh))+.5;c.setLineDash([2,3]);c.strokeStyle='rgba(241,239,236,.45)';c.beginPath();c.moveTo(hx,T);c.lineTo(hx,T+h);c.stroke();c.setLineDash([])}
    {let b=0;for(const s of ORD){const v=A[ix*7+s];if(v<.5){continue}b+=v;c.fillStyle=LINE[s];c.fillRect(X(hh)-2.5,Y(b)-2.5,5,5)}
     const dy=Y(A[ix*7+6]);c.fillStyle='#0B0B0B';c.fillRect(X(hh)-4,dy-4,8,8);c.strokeStyle='#F1EFEC';c.lineWidth=1.5;c.strokeRect(X(hh)-4,dy-4,8,8)}
    // fiche de lecture
    const v=at(hh),rows=sm?[['Production',v.tot],['Demande',v.dem]]:[...ORD.slice().reverse().map(s=>[SRC[s][0]+(s===5?(v.p[5]<0?' (recharge)':''):''),Math.abs(v.p[s]),s]),['Demande',v.dem,-1]];
    const bw=sm?156:178,bh=30+rows.length*16,bx=X(hh)+14+bw>W-R?X(hh)-14-bw:X(hh)+14,by=T+8;
    c.fillStyle='rgba(11,11,11,.92)';c.fillRect(bx,by,bw,bh);c.strokeStyle='rgba(241,239,236,.28)';c.lineWidth=1;c.strokeRect(bx+.5,by+.5,bw-1,bh-1);
    K.tx(c,hm(hh)+(hov!=null?'':' · maintenant'),bx+10,by+18,{sz:10,col:'#FF6D05'});
    rows.forEach((r,i)=>{const y=by+36+i*16;if(r[2]!=null){if(r[2]===-1){c.strokeStyle='#F1EFEC';c.setLineDash([3,2]);c.beginPath();c.moveTo(bx+10,y-4);c.lineTo(bx+18,y-4);c.stroke();c.setLineDash([])}else{c.fillStyle=r[2]===5?hp:LINE[r[2]];c.fillRect(bx+10,y-8,8,8)}}
      K.tx(c,r[0],bx+(r[2]!=null?24:10),y,{sz:10,col:'#b5b2ad'});K.tx(c,fmt(r[1],0)+' GW',bx+bw-10,y,{sz:12,col:'#F1EFEC',al:'right',up:false})});
    // en-tête
    K.tx(c,fmt(fo('tot',at(S.hr).tot,now),0)+' GW',L,sm?40:48,{sz:sm?30:40,w:300,col:'#F1EFEC',up:false});
    K.tx(c,'Production · '+ZN2[S.zn]+' · '+['Dégagé','Nuageux','Venteux'][S.wx],L,sm?60:72,{sz:10});
    const LG=[['Demande',-1],...ORD.slice().reverse().map(s=>[SRC[s][0],s])];c.font='500 10px AS,system-ui,sans-serif';if('letterSpacing' in c)c.letterSpacing='.6px';const lw=LG.reduce((a,[n])=>a+c.measureText(n.toUpperCase()).width+32,0);if('letterSpacing' in c)c.letterSpacing='0px';
    if(!sm&&lw<W-L-R-230){let x=W-R;[['Demande',-1],...ORD.slice().reverse().map(s=>[SRC[s][0],s])].forEach(([n,s])=>{c.font='500 10px AS,system-ui,sans-serif';if('letterSpacing' in c)c.letterSpacing='.6px';const tw=c.measureText(n.toUpperCase()).width;if('letterSpacing' in c)c.letterSpacing='0px';K.tx(c,n,x,30,{sz:10,al:'right',col:'#b5b2ad'});x-=tw+14;
      if(s===-1){c.strokeStyle='#F1EFEC';c.setLineDash([3,2]);c.beginPath();c.moveTo(x,26.5);c.lineTo(x+10,26.5);c.stroke();c.setLineDash([])}else{c.fillStyle=s===5?hp:LINE[s];c.fillRect(x+2,22,8,8)}x-=18})}
  });
  setHr(12);upd(true);
}

/* ---------- mon toit ---------- */
const O=$('[data-fp=energy-offre]');
if(O){
  const S={surf:60,ori:1,fy:4,bt:10,ev:0};const kp={};$$('[data-k]',O).forEach(e=>kp[e.dataset.k]=e);let prev={},V={};
  const calc=()=>{const kwc=S.surf*.8*.22,prod=kwc*1250*S.ori,cons=1800+S.fy*1100+S.ev*2500;let su=Math.min(prod*.22+S.bt*170,prod*.85,cons*.92);
    const bf=cons*.27,ba=(cons-su)*.27*.55-(prod-su)*.1+9*12,sv=bf-ba,cost=kwc*1100+S.bt*450+S.ev*900,mens=cost/180+9;return{kwc,prod,cons,su,bf,ba,sv,cost,mens,rt:cost/Math.max(sv,1),cov:su/cons*100}};
  const run=()=>{V=calc();const t={pd:fmt(V.prod,0)+' kWh',ac:fmt(V.cov,0)+' %',bf:eur(V.bf),ba:eur(Math.max(0,V.ba)),sv:eur(V.sv),rt:fmt(V.rt,1)+' ans'};
    for(const k in t)countTo(kp[k],t[k],{ms:600,from:prev[k]||0});prev={pd:V.prod,ac:V.cov,bf:V.bf,ba:Math.max(0,V.ba),sv:V.sv,rt:V.rt};
    $('[data-note]',O).innerHTML=`<b>${fmt(V.kwc,1)} kWc installés</b> pour ${eur(Math.round(V.cost/100)*100)} de matériel, étalés sur 15 ans : ${eur(V.mens)} par mois, abonnement compris. ${S.bt?'La batterie vous fait garder '+fmt(Math.min(S.bt*170,V.prod*.6),0)+' kWh de soleil pour le soir.':'Sans batterie, la moitié du soleil part sur le réseau.'}`;
    $('.l1',O).textContent=`${fmt(V.kwc,1)} kWc · ${S.surf} m²`;$('.l2',O).textContent=`${fmt(V.cov,0)} % de votre conso couverte`};
  $$('input[type=range]',O).forEach(r=>{const f={surf:v=>v+' m²',fy:v=>v+(v>1?' personnes':' personne')}[r.dataset.f];range(r,f,()=>{S[r.dataset.f]=+r.value;run()})});
  $('select',O).addEventListener('change',e=>{S.ori=+e.target.value;run()});seg(O,'[data-bt]',b=>{S.bt=+b.dataset.bt;run()});seg(O,'[data-ev]',b=>{S.ev=+b.dataset.ev;run()});
  $('[data-sub]',O).addEventListener('click',()=>book({mis:`Solis Toit · ${fmt(V.kwc,1)} kWc`,veh:`${S.surf} m² · ${S.bt?'batterie '+S.bt+' kWh':'sans batterie'}${S.ev?' · borne':''}`,date:'Pose sous 5 jours',cost:eur(V.mens)+' / mois'}));
  const P=[],RS=rnd(7),ST=[...Array(46)].map(()=>[RS(),RS()*.6,.25+RS()*.6]),acc=[0,0,0,0,0,0],fo=K.follow(3);let hr=10.5,lv=.35,lastO=0,t0=0;
  const sunI=h=>Math.max(0,Math.sin(Math.PI*(h-6.2)/11.6)),bmp=(h,m,s)=>Math.exp(-Math.pow(Math.min(Math.abs(h-m),24-Math.abs(h-m))/s,2));
  const hm=t=>p2(Math.floor(t)%24)+':'+p2(Math.floor((t%1)*60/5)*5);
  const bez=(a,b,lift,t)=>{const mx=(a[0]+b[0])/2,my=Math.min(a[1],b[1])-lift,u=1-t;return[u*u*a[0]+2*u*t*mx+t*t*b[0],u*u*a[1]+2*u*t*my+t*t*b[1]]};
  stage($('canvas',O),(c,W,H,now,st)=>{const dt=lastO?Math.min(.1,(now-lastO)/1000):0;lastO=now;if(!t0)t0=now;const dh=RED?0:dt*1.4;hr=(hr+dh)%24;
    const sm=W<560,I=sunI(hr),nf=1-cl(I*4,0,1),kwc=S.surf*.8*.22,pr=kwc*I*.82*S.ori,ev=S.ev&&hr>=11&&hr<15.5?3.4:0,
      co=(.22+S.fy*.11)*(1+.9*bmp(hr,7.5,1.3)+1.5*bmp(hr,19.5,2.1))+ev;let sur=pr-co,chg=0,dis=0;
    if(S.bt){if(sur>0&&lv<1){chg=Math.min(sur,4.5);lv=Math.min(1,lv+chg*dh/S.bt)}else if(sur<0&&lv>.06){dis=Math.min(-sur,4.5);lv=Math.max(.06,lv-dis*dh/S.bt)}}
    const grd=pr-co-chg+dis,self=Math.min(pr,co);
    K.dots(c,W,H,.03);
    // ciel : étoiles la nuit (fondu, sans clignotement)
    const gy=Math.round(H*(sm?.76:.7));if(nf>.01)ST.forEach(s=>{c.fillStyle=`rgba(241,239,236,${s[2]*nf*.7})`;c.fillRect(s[0]*W,s[1]*gy*.8+8,1.5,1.5)});
    // course du soleil
    const ax=W*.46,ar=W*(sm?.38:.4),ah=gy-(sm?92:110);c.strokeStyle='rgba(241,239,236,.16)';c.setLineDash([1,5]);c.beginPath();c.ellipse(ax,gy,ar,ah,0,Math.PI,2*Math.PI);c.stroke();c.setLineDash([]);
    const day=hr>=6&&hr<=18,ph=day?(hr-6)/12:((hr-18+24)%24)/12,an=Math.PI+Math.PI*ph,ox=ax+Math.cos(an)*ar,oy=gy+Math.sin(an)*ah;
    if(day){const g=c.createRadialGradient(ox,oy,0,ox,oy,70);g.addColorStop(0,`rgba(255,109,5,${.22*I})`);g.addColorStop(1,'rgba(255,109,5,0)');c.fillStyle=g;c.fillRect(ox-70,oy-70,140,140);c.fillStyle='#FF6D05';c.beginPath();c.arc(ox,oy,8,0,6.283);c.fill();c.strokeStyle='rgba(255,109,5,.45)';c.lineWidth=1;c.beginPath();c.arc(ox,oy,14,0,6.283);c.stroke()}
    else{c.fillStyle='#F1EFEC';c.beginPath();c.arc(ox,oy,7,0,6.283);c.fill();c.fillStyle='#0B0B0B';c.beginPath();c.arc(ox+3.5,oy-2.5,6.2,0,6.283);c.fill()}
    // sol
    c.strokeStyle='rgba(241,239,236,.5)';c.lineWidth=1;c.beginPath();c.moveTo(0,gy+.5);c.lineTo(W,gy+.5);c.stroke();
    for(let x=(W/2)%11;x<W;x+=11){c.fillStyle='rgba(241,239,236,.06)';c.fillRect(x-1,gy+8,2,2);c.fillRect(x+4,gy+19,2,2)}
    // maison : pignon de face, versant de toit vu de biais
    const cx=Math.round(W*(sm?.4:.42)),hw=Math.round(Math.min(W*(sm?.42:.44),330)),fw=Math.round(hw*.4),D=hw-fw,hh=Math.round(hw*.4),rh=Math.round(hw*.3),x0=cx-hw/2,yt=gy-hh,xa=x0+fw/2;
    const pt=(u,v)=>[xa+u*(fw/2)+v*D,yt-rh+u*rh];
    c.lineWidth=1.3;c.strokeStyle='#F1EFEC';c.fillStyle='#0B0B0B';
    c.beginPath();c.moveTo(x0+fw,yt);c.lineTo(x0+hw,yt);c.lineTo(x0+hw,gy);c.lineTo(x0+fw,gy);c.closePath();c.fill();c.stroke();
    c.beginPath();c.moveTo(x0,gy);c.lineTo(x0,yt);c.lineTo(xa,yt-rh);c.lineTo(x0+fw,yt);c.lineTo(x0+fw,gy);c.closePath();c.fill();c.stroke();
    c.beginPath();const r0=pt(0,0),r1=pt(0,1),r2=pt(1,1),r3=pt(1,0);c.moveTo(...r0);c.lineTo(...r1);c.lineTo(...r2);c.lineTo(...r3);c.closePath();c.fill();c.stroke();
    const wl=.06+.5*nf;[.16,.58].forEach(u=>{const x=x0+fw+D*u,y=yt+hh*.24,ww=D*.26,wh=hh*.32;c.fillStyle=`rgba(241,239,236,${wl})`;c.fillRect(x,y,ww,wh);c.strokeStyle='rgba(241,239,236,.7)';c.lineWidth=1;c.strokeRect(x+.5,y+.5,ww-1,wh-1)});
    c.strokeRect(xa-fw*.14+.5,gy-hh*.58+.5,fw*.28,hh*.58);
    // panneaux sur le versant, éclairés selon le soleil
    const n=Math.round(cl(S.surf/200*21,3,21)),rows=3,per=Math.ceil(n/rows);let k=0;
    for(let r=0;r<rows;r++)for(let q=0;q<per&&k<n;q++,k++){const u0=.12+r*.27,u1=u0+.23,v0=.05+q*(.9/per),v1=v0+.9/per-.02,
        a1=pt(u0,v0),a2=pt(u0,v1),a3=pt(u1,v1),a4=pt(u1,v0);c.beginPath();c.moveTo(...a1);c.lineTo(...a2);c.lineTo(...a3);c.lineTo(...a4);c.closePath();
      const sw=RED?0:Math.max(0,1-Math.abs(((now/1800)%2.4)-v0*2)*3)*I;c.fillStyle=`rgba(255,109,5,${.1+.55*I*S.ori+.25*sw})`;c.fill();c.strokeStyle='rgba(255,109,5,.9)';c.lineWidth=.8;c.stroke()}
    // batterie
    const bw=sm?22:26,bh=sm?40:48,bx=Math.round(x0+hw+(sm?14:30)),by=gy-bh;
    if(S.bt){c.fillStyle='#0B0B0B';c.fillRect(bx,by,bw,bh);c.strokeStyle='#F1EFEC';c.lineWidth=1.2;c.strokeRect(bx+.5,by+.5,bw-1,bh-1);c.fillRect(bx+bw/2-4,by-4,8,4);
      const lh=(bh-6)*lv;c.fillStyle='#FF6D05';c.fillRect(bx+3,by+bh-3-lh,bw-6,lh);for(let i=1;i<4;i++){c.fillStyle='#0B0B0B';c.fillRect(bx+3,by+3+(bh-6)*i/4-.5,bw-6,1)}
      K.tx(c,fmt(lv*100,0)+' %',bx+bw/2,by-10,{sz:10,al:'center',col:'#F1EFEC'})}
    else{c.setLineDash([3,3]);c.strokeStyle='rgba(241,239,236,.25)';c.strokeRect(bx+.5,by+.5,bw-1,bh-1);c.setLineDash([])}
    // voiture
    let evp=null;if(S.ev){const vw=sm?50:64,vx=Math.round(x0-vw-(sm?10:26)),vy=gy-4;c.strokeStyle='#F1EFEC';c.lineWidth=1.2;c.beginPath();c.moveTo(vx,vy-6);c.lineTo(vx,vy-16);c.lineTo(vx+vw*.22,vy-17);c.lineTo(vx+vw*.38,vy-28);c.lineTo(vx+vw*.74,vy-28);c.lineTo(vx+vw*.9,vy-17);c.lineTo(vx+vw,vy-15);c.lineTo(vx+vw,vy-6);c.stroke();
      [[.22],[.8]].forEach(([u])=>{c.fillStyle='#0B0B0B';c.beginPath();c.arc(vx+vw*u,vy-5,5,0,6.283);c.fill();c.stroke()});if(ev){c.fillStyle='#FF6D05';c.fillRect(vx+vw*.48,vy-24,vw*.18*((now/900)%1+.02),3)}evp=[vx+vw,vy-14]}
    // pylône
    const gx=Math.round(W-(sm?22:44)),gt=gy-(sm?92:118);c.strokeStyle='rgba(241,239,236,.6)';c.lineWidth=1;c.beginPath();c.moveTo(gx-12,gy);c.lineTo(gx-3,gt);c.lineTo(gx+3,gt);c.lineTo(gx+12,gy);c.moveTo(gx-14,gt+16);c.lineTo(gx+14,gt+16);c.moveTo(gx-10,gt+34);c.lineTo(gx+10,gt+34);
    c.moveTo(gx-9,gy-20);c.lineTo(gx+7,gt+38);c.moveTo(gx+9,gy-20);c.lineTo(gx-7,gt+38);c.stroke();
    // flux d'énergie : chemins + particules
    const Rf=pt(.5,.5),Hs=[x0+fw+D*.5,yt+hh*.66],Bn=[bx+bw/2,by-2],Gp=[gx,gt+16],
      F=[[Rf,Hs,self,0,'#FF6D05'],[Rf,Bn,chg,30,'#FF6D05'],[Bn,Hs,dis,24,'#FF6D05'],[Rf,Gp,Math.max(grd,0),50,'#FF6D05'],[Gp,Hs,Math.max(-grd,0),40,'#F1EFEC'],[Hs,evp,ev,30,'#FF6D05']];
    F.forEach((f,i)=>{if(!f[1])return;const on=f[2]>.05;c.strokeStyle=on?'rgba(241,239,236,.16)':'rgba(241,239,236,.04)';c.lineWidth=1;c.setLineDash([2,4]);c.beginPath();for(let s=0;s<=20;s++){const p=bez(f[0],f[1],f[3],s/20);s?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])}c.stroke();c.setLineDash([]);
      if(on&&!RED){acc[i]+=dt*cl(f[2],0,8)*1.6;while(acc[i]>=1){acc[i]--;P.push({i,t:0,s:.5+Math.random()*.35})}}else acc[i]=0});
    for(let j=P.length-1;j>=0;j--){const p=P[j],f=F[p.i];p.t+=dt*p.s;if(p.t>=1||!f[1]){P.splice(j,1);continue}const q=bez(f[0],f[1],f[3],eo3(p.t)*.15+p.t*.85);c.globalAlpha=Math.min(1,(1-p.t)*4,p.t*6);c.fillStyle=f[4];c.fillRect(q[0]-2,q[1]-2,4,4);c.globalAlpha=1}
    // lecture
    K.tx(c,hm(hr),sm?16:28,sm?40:52,{sz:sm?28:36,w:300,col:'#F1EFEC',up:false});
    const L2=[['Production',fo('p',pr,now),'#FF6D05'],['Conso',fo('c',co,now),'#F1EFEC'],[grd>=0?'Vers le réseau':'Depuis le réseau',fo('g',Math.abs(grd),now),'#86847F']];
    L2.forEach(([a,v,col],i)=>{const x=(sm?16:28)+i*(sm?Math.min(118,(W-32)/3):140),y=sm?62:78;c.fillStyle=col;c.fillRect(x,y-7,6,6);K.tx(c,a,x+11,y,{sz:9});K.tx(c,fmt(v,1)+' kW',x+11,y+17,{sz:13,col:'#F1EFEC',up:false})});
    if(!sm){K.tx(c,'Soleil',ox,oy+(day?30:24),{sz:9,al:'center'});K.tx(c,'Réseau',gx,gy+20,{sz:9,al:'center'});K.tx(c,S.bt?'Batterie '+S.bt+' kWh':'Sans batterie',bx+bw/2,gy+20,{sz:9,al:'center'});if(evp)K.tx(c,ev?'Recharge':'Voiture',evp[0]-(sm?25:32),gy+20,{sz:9,al:'center'})}
  });
  run();
}
})();
