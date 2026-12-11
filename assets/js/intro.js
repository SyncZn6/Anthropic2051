/* Anthropic 2051 · animation d'entrée (accueil seulement, une fois par session) :
   page blanche, l'astérisque se dessine en points au centre pendant que les traits de la grille du haut de page se tracent en gris clair,
   puis les carrés ainsi dessinés se dissolvent un à un (flou puis blanc) pour laisser voir le site. */
(function(){
  const root=document.documentElement;
  if(!root.classList.contains('intro-on'))return;
  const finish=()=>{root.classList.remove('intro-pre','intro-on')};
  const src=document.querySelector('.logo .ast');
  if(!src){finish();return}
  const W=innerWidth,H=innerHeight,cols=W<700?4:8,c=W/cols,rows=Math.ceil(H/c)+1;
  const rnd=(()=>{let s=20512051;return()=>(s=(s*1664525+1013904223)>>>0)/4294967296})();
  const ov=document.createElement('div');ov.className='ix';ov.setAttribute('aria-hidden','true');

  /* carrés : opaques au départ, ils servent à la dissolution finale */
  const it=document.createElement('div');it.className='ix-t';
  it.style.gridTemplateColumns=`repeat(${cols},${c}px)`;it.style.gridAutoRows=c+'px';it.style.height=(rows*c)+'px';
  const RD=760,SPREAD=620;let last=0;
  for(let i=0;i<cols*rows;i++){const s=document.createElement('span'),x=i%cols,y=Math.floor(i/cols),diag=(x+y)/(cols+rows);
    const d=Math.round((rnd()*.65+diag*.35)*SPREAD);last=Math.max(last,d);
    s.style.setProperty('--r',d+'ms');it.appendChild(s)}
  ov.appendChild(it);

  /* traits de la grille : chaque côté de case est un petit trait indépendant, tracé à son heure, très léger */
  const ln=document.createElement('div');ln.className='ix-l';ov.appendChild(ln);
  const ease='cubic-bezier(.45,0,.15,1)';let endLines=0;
  const seg=(css,from,dl,du)=>{const e=document.createElement('i');e.style.cssText=css+';transform-origin:'+from.o+';transform:'+from.z0;
    ln.appendChild(e);e.animate([{transform:from.z0},{transform:from.z1}],{duration:du,delay:dl,easing:ease,fill:'forwards'});endLines=Math.max(endLines,dl+du)};
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const diag=(x+y)/(cols+rows),t=()=>Math.round(200+diag*750+rnd()*560),du=()=>Math.round(360+rnd()*280);
    seg(`left:${(x+1)*c-1}px;top:${y*c}px;width:1px;height:${c}px`,{o:'top',z0:'scaleY(0)',z1:'scaleY(1)'},t(),du());
    seg(`left:${x*c}px;top:${(y+1)*c-1}px;width:${c}px;height:1px`,{o:'left',z0:'scaleX(0)',z1:'scaleX(1)'},t(),du());
  }

  /* logo animé (animlogo.mov découpé en 86 images, rejouées sur un canvas à 25 i/s : net et sans saccade) */
  const FW=1040,FH=303,COLS=4,NF=86,FPS=36;
  const cv=document.createElement('canvas');cv.className='ix-c';cv.width=FW;cv.height=FH;
  const W0=Math.round(Math.max(150,Math.min(W*.42,Math.min(250,W*.16))));cv.style.width=W0+'px';cv.style.height=Math.round(W0*FH/FW)+'px';
  const g=cv.getContext('2d');
  const sheet=new Image();sheet.decoding='async';
  root.appendChild(ov);root.classList.remove('intro-pre');/* le voile blanc du head cède la place à l'animation */
  const LOGO_MS=NF/FPS*1000;
  const start=()=>{
    ov.appendChild(cv);const t0=performance.now();
    const draw=now=>{const f=Math.min(NF-1,Math.floor((now-t0)/1000*FPS));
      g.clearRect(0,0,FW,FH);g.drawImage(sheet,(f%COLS)*FW,Math.floor(f/COLS)*FH,FW,FH,0,0,FW,FH);
      if(ov.isConnected&&f<NF-1)requestAnimationFrame(draw)};
    requestAnimationFrame(draw);
    const tGo=Math.max(endLines,LOGO_MS)+300;
    setTimeout(()=>{cv.style.opacity=0;/* le logo s'efface avec les carrés */
      ov.classList.add('sw');ln.style.display='none';/* les bords des carrés prennent la place des traits, sans à-coup */
      it.offsetWidth;requestAnimationFrame(()=>it.classList.add('go'));
      setTimeout(()=>{ov.remove();finish()},RD*1.1+SPREAD+250)},tGo);
  };
  sheet.src='assets/img/logo-anim-sheet.webp';
  (sheet.decode?sheet.decode():Promise.reject()).then(start,start);
  setTimeout(()=>{if(ov.isConnected){ov.remove();finish()}},Math.max(endLines,LOGO_MS)+RD+SPREAD+3500);/* filet de sécurité */
})();
