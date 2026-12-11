/* Anthropic 2051 · Engineering : hub (laboratoires, entraînements en direct), atelier de puces, salle des modèles. Tout est fictif. */
(function(){
const {$,$$,RED,cl,lerp,eo3,OUT,fmt,eur,ico,countTo,cascade,stage,seg,range,hub,tmr,dlong,intro,rnd,p2}=K;
const CO=[
 {k:'lagos',n:'Claude Lagos',m:'Modèle',l:'Le modèle sobre : assez petit pour vivre dans une montre, un véhicule ou un robot de cuisine.',st:[['Version','4.1'],['Sortie','2041'],['Énergie par réponse','0,3 Wh'],['Machines équipées','2,4 Md']]},
 {k:'oracle',n:'Claude Oracle',m:'Modèle',l:'La grande révolution : un seul modèle pour les problèmes à l\'échelle d\'une planète.',st:[['Version','6.2'],['Sortie','2047'],['Langues','400'],['Problèmes ouverts résolus','1 120']]},
 {k:'chip',n:'Photon',m:'Puces',l:'Des puces photoniques gravées en 1,4 nm, qui calculent avec de la lumière et très peu de chaleur.',st:[['Gravure','1,4 nm'],['Efficacité','× 40'],['Usines','9'],['Puces par an','210 M']]},
 {k:'dc',n:'Mesh',m:'Calcul',l:'Des centres de calcul alimentés à 100 % par Anthropic Energy, refroidis par immersion.',st:[['Centres','212'],['Puissance','31 GW'],['Énergie','100 % Energy'],['Eau consommée','0 L']]},
 {k:'lens',n:'Lens',m:'Interprétabilité',l:'Chaque modèle est lu de l\'intérieur, neurone par neurone, avant de sortir du laboratoire.',st:[['Neurones lus','94 %'],['Chercheurs','6 200'],['Rapports','ouverts'],['Lecture','avant sortie']]},
 {k:'shield',n:'Aegis',m:'Sécurité',l:'Des équipes qui attaquent nos modèles chaque jour pour que personne d\'autre n\'y réussisse.',st:[['Tests par jour','2 M'],['Équipes rouges','140'],['Correction','6 h'],['Incident grave','0']]},
 {k:'arm',n:'Forge',m:'Robotique',l:'Des bras, des mains et des chaînes de fabrication qui apprennent en regardant.',st:[['Robots','14 M'],['Chaînes','3 100'],['Gestes appris','9 Md'],['Accident','0']]}];
const OPS=['Entraînement Oracle 6.3 · étape 8 412','Évaluation sécurité Lagos 4.2','Gravure du lot P3-0412','Lecture de circuits : couche 48','Distillation Lagos Nano','Revue d\'équipe rouge','Test du robot Forge-9','Bascule de refroidissement'];
const gen=n=>{const co=[CO[1],CO[5],CO[2],CO[4],CO[0],CO[5],CO[6],CO[3]][n%8];return{c:[OPS[n%8],{ic:co.k,t:co.n},'GR-'+p2(2+n*5%40)]}};
const book=hub('engineering',{CO,gen,words:['En file','Chauffe','En cours','Retard'],key:'fil-eng',pre:'EG'});

/* ---------- atelier de puces ---------- */
const P=$('[data-fp=engineering-puces]');
if(P){
  const AR=['Photon P1','Photon P2','Lattice X'];const S={ar:1,co:1024,me:128,nd:3};const kp={};$$('[data-k]',P).forEach(e=>kp[e.dataset.k]=e);let prev={},V={};
  const calc=()=>{const nf={5:1,3:1.35,1.4:1.9}[S.nd],nw={5:1,3:.78,1.4:.55}[S.nd],np={5:1,3:1.4,1.4:2.2}[S.nd],ny={5:.6,3:1,1.4:1.6}[S.nd];
    const tops=S.co*[.9,1.6,2.8][S.ar]*nf,w=S.co*[.22,.38,.55][S.ar]*nw+S.me*.9,pr=700+S.co*[2.2,3.6,6][S.ar]*np+S.me*[9,9,14][S.ar],yl=cl(97-S.co/4096*20*ny-(S.ar===2?4:0),38,98);
    return{tops,w,eff:tops/w,pr,yl,cl:w<250?'Air':w<650?'Liquide':'Immersion'}};
  const run=()=>{V=calc();const t={tp:V.tops>=1000?fmt(V.tops/1000,1)+' POPS':fmt(V.tops,0)+' TOPS',w:fmt(V.w,0)+' W',eff:fmt(V.eff,1)+' TOPS/W',pr:eur(Math.round(V.pr)),yl:fmt(V.yl,0)+' %',cl:V.cl};
    for(const k in t){if(k==='cl'){kp[k].textContent=t[k];continue}countTo(kp[k],t[k],{ms:600,from:prev[k]||0})}prev={tp:V.tops>=1000?V.tops/1000:V.tops,w:V.w,eff:V.eff,pr:V.pr,yl:V.yl};
    const bad=V.yl<70;$('[data-note]',P).innerHTML=`<b>${AR[S.ar]} · ${fmt(S.co,0)} cœurs.</b> ${V.eff>6?'Cette configuration est parmi les plus sobres de la gamme.':'Plus de cœurs ou une gravure plus fine améliorent l\'efficacité.'} ${bad?'Attention : à cette taille, moins de '+Math.round(V.yl)+' % des puces gravées sont bonnes, le prix grimpe.':'Rendement de gravure correct : le prix reste stable.'}`;
    $('.l1',P).textContent=`${AR[S.ar]} · ${S.nd} nm`;$('.l2',P).textContent=`${fmt(Math.min(S.co,4096),0)} cœurs · ${S.me} Go`};
  $('select',P).addEventListener('change',e=>{S.ar=+e.target.value;run()});$$('input[type=range]',P).forEach(r=>range(r,v=>fmt(v,0)+' cœurs',()=>{S.co=+r.value;run()}));
  seg(P,'[data-me]',b=>{S.me=+b.dataset.me;run()});seg(P,'[data-nd]',b=>{S.nd=+b.dataset.nd;run()});
  $('[data-order]',P).addEventListener('click',()=>book({mis:`Lot de 1 000 · ${AR[S.ar]}`,veh:`${S.co} cœurs · ${S.me} Go · ${S.nd} nm`,date:'Livraison sous 6 semaines',cost:eur(Math.round(V.pr)*1000)}));
  const fo=K.follow(5);let gk='',tC=0,PK=[];
  stage($('canvas',P),(c,W,H,now,st)=>{const t=RED?0:now/1000,sm=W<560;K.dots(c,W,H,.03);
    const n=cl(Math.round(S.co/16),4,256),cols=Math.ceil(Math.sqrt(n)),rows=Math.ceil(n/cols),key=n+'|'+S.me+'|'+S.ar+'|'+S.nd;if(key!==gk){gk=key;tC=now}
    const top=sm?78:104,bot=sm?52:64,side=Math.min(W*(sm?.86:.74),H-top-bot-20),cx=W/2,cy=top+(H-top-bot)/2,x0=cx-side/2,y0=cy-side/2;
    // substrat et billes de soudure
    c.fillStyle='rgba(241,239,236,.035)';c.fillRect(x0,y0,side,side);c.strokeStyle='rgba(241,239,236,.45)';c.lineWidth=1;c.strokeRect(x0+.5,y0+.5,side-1,side-1);
    const pn=sm?16:22;for(let i=0;i<pn;i++){const u=(i+.5)/pn*side;c.fillStyle='rgba(241,239,236,.28)';[[x0+u,y0+5],[x0+u,y0+side-5],[x0+5,y0+u],[x0+side-5,y0+u]].forEach(([x,y])=>c.fillRect(x-1.5,y-1.5,3,3))}
    // piles de mémoire HBM
    const ms=S.me/64,mw=side*.15,mg=side*.05,iy=y0+side*.08,ih=side*.84,die=[x0+mg+mw+mg,iy,side-2*(mg+mw+mg),ih];
    const stH=(ih-(ms-1)*8)/ms,lay=[8,12,16][Math.round(Math.log2(ms))]||8;
    for(let m=0;m<ms;m++)[x0+mg,x0+side-mg-mw].forEach((xx,j)=>{const yy=iy+m*(stH+8);c.fillStyle='#0B0B0B';c.fillRect(xx,yy,mw,stH);c.strokeStyle='rgba(241,239,236,.6)';c.strokeRect(xx+.5,yy+.5,mw-1,stH-1);
      c.strokeStyle='rgba(241,239,236,.12)';for(let k=1;k<lay;k++){const y=Math.round(yy+stH*k/lay)+.5;c.beginPath();c.moveTo(xx+3,y);c.lineTo(xx+mw-3,y);c.stroke()}
      if(!sm||m===0)K.tx(c,'HBM',xx+mw/2,yy+stH/2+3,{sz:8,al:'center',col:'#86847F'})});
    // bus mémoire ↔ cœur, avec paquets
    const bus=[];for(let m=0;m<ms;m++)for(let b=0;b<3;b++){const y=iy+m*(stH+8)+stH*(b+1)/4;bus.push([x0+mg+mw,y,die[0],y],[die[0]+die[2],y,x0+side-mg-mw,y])}
    c.strokeStyle='rgba(241,239,236,.18)';bus.forEach(b=>{c.beginPath();c.moveTo(b[0],Math.round(b[1])+.5);c.lineTo(b[2],Math.round(b[3])+.5);c.stroke()});
    if(!RED&&Math.random()<.3+S.co/4096)PK.push({b:Math.floor(Math.random()*bus.length),t:0,d:Math.random()<.5?1:-1});
    for(let j=PK.length-1;j>=0;j--){const p=PK[j],b=bus[p.b];p.t+=.03;if(!b||p.t>=1){PK.splice(j,1);continue}const u=p.d>0?p.t:1-p.t;c.fillStyle='#FF6D05';c.fillRect(lerp(b[0],b[2],u)-2,b[1]-1.5,4,3)}
    // cœur : tuiles qui apparaissent en vague, champ de chaleur mobile
    c.fillStyle='#0B0B0B';c.fillRect(...die);c.strokeStyle='#F1EFEC';c.lineWidth=1.2;c.strokeRect(die[0]+.5,die[1]+.5,die[2]-1,die[3]-1);
    const g=die[2]>200?3:2,cw=(die[2]-8)/cols,ch=(die[3]-8)/rows,hot=.55+cl(V.w/900,0,1)*.45,HS=[[.3+.2*Math.sin(t*.5),.35+.2*Math.cos(t*.4)],[.7+.15*Math.cos(t*.37),.6+.22*Math.sin(t*.55)],[.5+.3*Math.sin(t*.23+2),.5+.3*Math.cos(t*.31)]];
    const temp=(u,v)=>HS.reduce((a,h)=>a+Math.exp(-((u-h[0])**2+(v-h[1])**2)/.05),0)/1.25*hot;
    let hv=null;const el=now-tC;
    for(let i=0;i<n;i++){const r=Math.floor(i/cols),q=i%cols,ap=RED?1:eo3(cl((el-(q+r)*28)/320,0,1));if(ap<=0)continue;const x=die[0]+4+q*cw,y=die[1]+4+r*ch,u=(q+.5)/cols,v=(r+.5)/rows,T=temp(u,v),w=Math.max(1,cw-g),h=Math.max(1,ch-g),s=.6+.4*ap;
      c.fillStyle=T>.78?`rgba(255,109,5,${.55+.45*cl((T-.78)/.22,0,1)})`:`rgba(241,239,236,${(.08+.42*T)*ap})`;c.fillRect(x+w*(1-s)/2,y+h*(1-s)/2,w*s,h*s);
      if(st.mx!=null&&st.mx>=x&&st.mx<x+cw&&st.my>=y&&st.my<y+ch)hv={i,q,r,x,y,w,h,T}}
    // en-tête
    const L=sm?16:28;K.tx(c,AR[S.ar],L,sm?40:50,{sz:sm?26:34,w:300,col:'#F1EFEC',up:false});K.tx(c,`${fmt(n,0)} tuiles · ${S.co} cœurs · ${S.me} Go · ${String(S.nd).replace('.',',')} nm`,L,sm?60:72,{sz:10});
    if(!sm){const gx=W-L-120,gy=40;const gr=c.createLinearGradient(gx,0,gx+120,0);gr.addColorStop(0,'rgba(241,239,236,.1)');gr.addColorStop(.75,'rgba(241,239,236,.55)');gr.addColorStop(.76,'#FF6D05');gr.addColorStop(1,'#FF6D05');c.fillStyle=gr;c.fillRect(gx,gy,120,6);
      K.tx(c,'Chaleur',gx,gy-8,{sz:9});K.tx(c,'35 °C',gx,gy+20,{sz:9});K.tx(c,fmt(48+hot*50,0)+' °C',gx+120,gy+20,{sz:9,al:'right'})}
    if(hv){c.strokeStyle='#FF6D05';c.lineWidth=1.5;c.strokeRect(hv.x-1,hv.y-1,hv.w+2,hv.h+2);const bw=150,bh=58,bx=hv.x+cw+10+bw>W?hv.x-10-bw:hv.x+cw+10,by=cl(hv.y-10,4,H-bh-4);
      c.fillStyle='rgba(11,11,11,.94)';c.fillRect(bx,by,bw,bh);c.strokeStyle='rgba(241,239,236,.3)';c.lineWidth=1;c.strokeRect(bx+.5,by+.5,bw-1,bh-1);
      K.tx(c,`Tuile ${hv.q+1}·${hv.r+1}`,bx+10,by+18,{sz:10,col:'#FF6D05'});K.tx(c,fmt(35+hv.T*60,0)+' °C',bx+10,by+40,{sz:13,col:'#F1EFEC',up:false});K.tx(c,fmt(V.tops/n*(1-.15*hv.T),1)+' TOPS',bx+bw-10,by+40,{sz:13,col:'#F1EFEC',al:'right',up:false})}
  });
  run();
}

/* ---------- salle des modèles ---------- */
const M=$('[data-fp=engineering-modeles]');
if(M){
  const MD=[{n:'Claude Lagos Nano 4.1',lat:80,tps:210,cost:.02,L:3,b:[58,52,44,50,96]},{n:'Claude Lagos 4.1',lat:190,tps:120,cost:.3,L:5,b:[79,76,70,72,98]},{n:'Claude Oracle 6.2',lat:520,tps:70,cost:3.2,L:7,b:[94,93,92,90,99]},{n:'Claude Oracle 6.2 Deep',lat:1400,tps:25,cost:12,L:9,b:[98,97,97,94,99]}];
  const BN=['Raisonnement','Code','Science','Vision','Sûreté'],TK=[0,1,2,3];
  const PR=[['Résume un contrat en trois lignes',['Le contrat engage le fournisseur à livrer avant le 1er mars, avec pénalité de 2 % par semaine de retard. Le client peut résilier sans frais si la qualité baisse. Les données restent chez le client.','En trois lignes : (1) livraison avant le 1er mars, pénalité de 2 % par semaine ; (2) résiliation libre si la qualité baisse sous le seuil du contrat ; (3) données hébergées chez le client, jamais réutilisées. Point d\'attention : la clause 9 laisse le fournisseur modifier les prix après deux ans.']],
 ['Écris une fonction qui trie des trajets',['def trier(trajets):\n    return sorted(trajets, key=lambda t: (t.duree, t.prix))','def trier(trajets, critere="duree"):\n    cles = {"duree": lambda t: (t.duree, t.prix),\n            "prix": lambda t: (t.prix, t.duree),\n            "co2": lambda t: (t.co2, t.duree)}\n    return sorted(trajets, key=cles[critere])\n# Stable, en O(n log n). Ajoutez un critère en une ligne.']],
 ['Explique la fusion nucléaire à un enfant',['Deux toutes petites boules de matière se serrent si fort qu\'elles n\'en font plus qu\'une, et ça fait de la lumière et de la chaleur. C\'est ce que fait le Soleil.','Imagine deux aimants qui se repoussent. Si tu les pousses très, très fort, ils finissent par coller. Ce choc libère de la chaleur, comme un feu d\'artifice. Le Soleil le fait à chaque seconde, et nous apprenons à le faire en petit sur Terre, sans danger.']]];
  const S={md:1,tk:0,cx:200,pr:0};const kp={};$$('[data-k]',M).forEach(e=>kp[e.dataset.k]=e);let prev={};const bars=$('[data-bars]',M),term=$('[data-term]',M),pl=$('[data-prompts]',M);let boost=0,streamT=0;
  pl.innerHTML=PR.map((p,i)=>`<button type="button" class="${i===0?'on':''}" data-pi="${i}">${p[0]}</button>`).join('');
  const show=(txt)=>{term.textContent=txt};show('Choisissez une question, puis lancez la génération.');
  const run=()=>{const m=MD[S.md],f=1+S.cx/1000*.9,lat=Math.round(m.lat*f);const t={lat:lat>=1000?fmt(lat/1000,1)+' s':lat+' ms',tps:m.tps+' jetons/s',cost:(m.cost<1?fmt(m.cost,2):fmt(m.cost*(1+S.cx/4000),1))+' €'};
    for(const k in t)countTo(kp[k],t[k],{ms:500,from:prev[k]||0});prev={lat:lat>=1000?lat/1000:lat,tps:m.tps,cost:m.cost};
    const order=[S.tk,...[0,1,2,3,4].filter(i=>i!==S.tk)];bars.innerHTML=order.map(i=>`<li><span>${BN[i]}</span><span class="b"><i></i></span><span>${m.b[i]} / 100</span></li>`).join('');
    requestAnimationFrame(()=>requestAnimationFrame(()=>$$('.b i',bars).forEach((e,j)=>e.style.transform=`scaleX(${m.b[order[j]]/100})`)));
    $('.l1',M).textContent=m.n;$('.l2',M).textContent=m.L*2+' couches simulées'};
  const stream=()=>{clearInterval(streamT);const m=MD[S.md],txt=(S.md>=2?PR[S.pr][1][1]:PR[S.pr][1][0]),pre=S.md===3?'Je réfléchis… (raisonnement étendu, 12 étapes)\n\n':'',tk=txt.split(/(?=[ \n])/);let i=0;show('');boost=1;
    const per=RED?9999:Math.max(1,Math.round(m.tps/28));let pr=pre;term.textContent='';const cur=document.createElement('span');cur.className='cur2';
    streamT=setInterval(()=>{for(let k=0;k<per&&i<tk.length;k++)pr+=tk[i++];term.textContent=pr;term.appendChild(cur);if(i>=tk.length){clearInterval(streamT);cur.remove();boost=0}},RED?0:1000/Math.max(6,m.tps/Math.max(1,per)))};
  $('select',M).addEventListener('change',e=>{S.md=+e.target.value;run()});seg(M,'[data-tk]',b=>{S.tk=+b.dataset.tk;run()});range($('[data-f=cx]',M),v=>fmt(v,0)+' k jetons',()=>{S.cx=+$('[data-f=cx]',M).value;run()});
  pl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.pr=+b.dataset.pi;$$('button',pl).forEach(x=>x.classList.toggle('on',x===b));clearInterval(streamT);boost=0;show('Prêt : « '+PR[S.pr][0]+' »')});
  $('[data-gen]',M).addEventListener('click',stream);
  $('[data-dep]',M).addEventListener('click',()=>{const m=MD[S.md];book({mis:'Accès API · '+m.n,veh:fmt(S.cx,0)+' k jetons de contexte',date:'Clé envoyée à l\'instant',cost:(m.cost<1?fmt(m.cost,2):fmt(m.cost,1))+' € / M jetons'})});
  let mk=-1,tM=0,NET=null,PU=[],TOK=[],ACT=[],last=0,acc=0,wi=0;
  const build=(W,H,sm)=>{const m=MD[S.md],L=m.L,R=rnd(11+S.md),pl=sm?40:70,pr=sm?60:150,top=sm?92:118,bot=sm?64:78,cols=[];
    for(let l=0;l<L;l++){const n=l===0||l===L-1?4:5+((l*3)%4)+(S.md>1?2:0),x=pl+(W-pl-pr)*l/(L-1),gap=Math.min(sm?28:50,(H-top-bot)/n);cols.push([...Array(n)].map((_,i)=>[x,top+(H-top-bot)/2+(i-(n-1)/2)*gap]))}
    const E=cols.slice(0,-1).map((col,l)=>col.map((a,i)=>cols[l+1].map((b,j)=>j).filter(j=>R()<.55||j===i%cols[l+1].length)));return{cols,E,pr}};
  const bz=(a,b,u)=>{const mx=(a[0]+b[0])/2,v=1-u;return[v*v*v*a[0]+3*v*v*u*mx+3*v*u*u*mx+u*u*u*b[0],v*v*v*a[1]+3*v*v*u*a[1]+3*v*u*u*b[1]+u*u*u*b[1]]};
  stage($('canvas',M),(c,W,H,now,st)=>{const dt=last?Math.min(.1,(now-last)/1000):0;last=now;const m=MD[S.md],sm=W<560,key=S.md+'|'+W+'|'+H;
    if(key!==mk){const sameM=mk.toString().split('|')[0]==S.md;mk=key;NET=build(W,H,sm);ACT=NET.cols.map(col=>col.map(()=>0));PU=[];if(!sameM)tM=now}
    K.dots(c,W,H,.03);const {cols,E}=NET,L=cols.length,el=now-tM,ap=l=>RED?1:eo3(cl((el-l*110)/380,0,1));
    // arêtes
    c.lineWidth=1;for(let l=0;l<L-1;l++){const a0=Math.min(ap(l),ap(l+1));if(a0<=0)continue;cols[l].forEach((a,i)=>E[l][i].forEach(j=>{const b=cols[l+1][j],v=Math.max(ACT[l][i],ACT[l+1][j]);c.strokeStyle=`rgba(241,239,236,${(.06+v*.3)*a0})`;c.beginPath();c.moveTo(a[0],a[1]);c.bezierCurveTo((a[0]+b[0])/2,a[1],(a[0]+b[0])/2,b[1],b[0],b[1]);c.stroke()}))}
    // impulsions
    const sp=(.6+m.tps/160)*(boost?2.4:1);if(!RED&&ap(L-1)>.9){acc+=dt*sp*(boost?14:5);while(acc>=1){acc--;PU.push({l:-1,i:0,j:Math.floor(Math.random()*cols[0].length),u:0})}}
    for(let k=PU.length-1;k>=0;k--){const p=PU[k];p.u+=dt*sp*2.6;let a,b;if(p.l<0){b=cols[0][p.j];a=[b[0]-(sm?28:52),b[1]]}else{a=cols[p.l][p.i];b=cols[p.l+1][p.j]}
      if(p.u>=1){const nl=p.l+1;ACT[nl][p.j]=1;if(nl>=L-1){PU.splice(k,1);const words=(S.md>=2?PR[S.pr][1][1]:PR[S.pr][1][0]).split(/\s+/);const busy=TOK.some(o=>o.y===b[1]&&o.w&&o.t<.5);TOK.push({x:b[0],y:b[1],t:0,w:busy?'':words[wi++%words.length]});continue}
        const nx=E[nl][p.j];p.l=nl;p.i=p.j;p.j=nx[Math.floor(Math.random()*nx.length)];p.u=0;continue}
      const q=p.l<0?[lerp(a[0],b[0],p.u),a[1]]:bz(a,b,p.u);c.fillStyle=p.l<0?'rgba(241,239,236,.8)':'#FF6D05';c.fillRect(q[0]-1.5,q[1]-1.5,3,3)}
    // nœuds
    cols.forEach((col,l)=>{const a0=ap(l);if(a0<=0)return;col.forEach((p,i)=>{const v=ACT[l][i];ACT[l][i]=Math.max(0,v-dt*2.2);const s=(5+v*5)*(.4+.6*a0);
      if(v>.45){c.fillStyle='#FF6D05';c.fillRect(p[0]-s/2,p[1]-s/2,s,s)}else{c.fillStyle='#0B0B0B';c.fillRect(p[0]-s/2,p[1]-s/2,s,s);c.strokeStyle=`rgba(241,239,236,${(.45+v)*a0})`;c.lineWidth=1;c.strokeRect(p[0]-s/2+.5,p[1]-s/2+.5,s-1,s-1)}})});
    // jetons de sortie
    for(let k=TOK.length-1;k>=0;k--){const o=TOK[k];o.t+=dt*.7;if(o.t>=1){TOK.splice(k,1);continue}const x=o.x+14+eo3(o.t)*(NET.pr-30),a=Math.min(1,o.t*5,(1-o.t)*2.5);c.globalAlpha=a;if(sm||!o.w){c.fillStyle='#FF6D05';c.fillRect(x,o.y-2,4,4)}else K.tx(c,o.w,x,o.y+4,{sz:12,col:'#F1EFEC',up:false});c.globalAlpha=1}
    if(TOK.length>(sm?12:22))TOK.splice(0,TOK.length-(sm?12:22));
    // repères
    const L0=sm?16:28;K.tx(c,m.n.replace('Claude ',''),L0,sm?40:50,{sz:sm?26:34,w:300,col:'#F1EFEC',up:false});K.tx(c,`${L*2} couches simulées · ${m.tps} jetons/s${boost?' · génération':''}`,L0,sm?60:72,{sz:10,col:boost?'#FF6D05':'#86847F'});
    const by=H-(sm?40:52);K.tx(c,'Entrée',cols[0][0][0],by,{sz:9,al:'center'});K.tx(c,'Sortie',cols[L-1][0][0],by,{sz:9,al:'center'});
    for(let l=1;l<L-1;l++){c.fillStyle='rgba(241,239,236,.25)';c.fillRect(cols[l][0][0]-.5,by-10,1,4)}
  });
  run();
}
})();
