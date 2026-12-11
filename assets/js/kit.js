/* Anthropic 2051 · boîte à outils commune des filiales développées (Health, Bank, Energy, Engineering).
   Reprend les animations de la v0.12 (Mobility) : sélecteur de compagnies, tableau à palettes, chiffres qui comptent,
   réservations avec billet, cartes en canvas. Concept fictif. */
(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RED=matchMedia('(prefers-reduced-motion:reduce)').matches;
const io3=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,eo3=t=>1-Math.pow(1-t,3),eo5=t=>1-Math.pow(1-t,5),cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const OUT='cubic-bezier(.16,1,.3,1)',INOUT='cubic-bezier(.65,0,.35,1)';
const fmt=(n,d=0)=>{const s=Math.abs(n).toFixed(d).split('.');return(n<0?'−':'')+s[0].replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(s[1]?','+s[1]:'')};
const eur=n=>fmt(n,n<100?2:0)+' €';
const p2=n=>String(n).padStart(2,'0'),hm=m=>{m=((Math.round(m)%1440)+1440)%1440;return p2(Math.floor(m/60))+':'+p2(m%60)};
const ico=k=>window.AIC?AIC.svg(k):'',idraw=el=>{if(window.AIC)AIC.draw(el)};
/* chiffres qui comptent */
const NUM=/^([−+-]?)(\d{1,3}(?:[   ]\d{3})+|\d+)(?:,(\d+))?(.*)$/s,SPC=/[   ]/;
const pnum=t=>{const m=String(t).match(NUM);return m?(m[1]==='−'||m[1]==='-'?-1:1)*parseFloat(m[2].replace(/[   ]/g,'')+(m[3]?'.'+m[3]:'')):null};
function countTo(el,txt,{ms=900,from=0,delay=0}={}){txt=String(txt);const m=txt.match(NUM);cancelAnimationFrame(el.__raf);clearTimeout(el.__to);
  if(!m||RED){el.textContent=txt;return}
  const sign=m[1],dp=(m[3]||'').length,rest=m[4],grp=SPC.test(m[2]),to=Math.abs(pnum(txt)),sp=(m[2].match(SPC)||[' '])[0];from=Math.abs(from||0);
  const show=v=>{let[i,d]=v.toFixed(dp).split('.');if(grp||i.length>4)i=i.replace(/\B(?=(\d{3})+(?!\d))/g,sp);el.textContent=sign+i+(d?','+d:'')+rest};
  show(from);el.__to=setTimeout(()=>{const t0=performance.now();const f=now=>{const k=cl((now-t0)/ms);show(lerp(from,to,eo3(k)));if(k<1)el.__raf=requestAnimationFrame(f);else el.textContent=txt};el.__raf=requestAnimationFrame(f)},delay)}
/* palettes : chaque caractère défile puis se pose */
const GL='ABCDEFGHIJKLMNOPRSTUVZ',GD='0123456789';
function flap(el,txt,{dur=420,stag=30,delay=0}={}){txt=String(txt);if(el.__t===txt)return;el.__t=txt;cancelAnimationFrame(el.__fr);
  if(RED||document.hidden){el.textContent=txt;return}
  const old=el.textContent,n=Math.max(old.length,txt.length),t0=performance.now()+delay;
  const f=now=>{let out='',done=true;const tick=Math.floor(now/60);
    for(let i=0;i<n;i++){const k=(now-t0-i*stag)/dur,ch=txt[i]||'';if(k>=1){out+=ch;continue}done=false;if(k<0){out+=old[i]||'';continue}
      if(/[\s:,.%€'·\/−+-]/.test(ch)||!ch){out+=ch;continue}const set=/\d/.test(ch)?GD:GL;out+=set[(tick*7+i*13)%set.length]}
    el.textContent=out;if(!done)el.__fr=requestAnimationFrame(f);else el.textContent=txt};el.__fr=requestAnimationFrame(f)}
/* apparition en cascade */
function cascade(els,{delay=0,step=70,dy=18,icons=true}={}){els.forEach((e,i)=>{if(!RED)e.animate([{opacity:0,transform:`translateY(${dy}px)`},{opacity:1,transform:'none'}],{duration:750,delay:delay+i*step,easing:OUT,fill:'backwards'});
  if(icons)setTimeout(()=>e.querySelectorAll('svg.ic').forEach(s=>idraw(s)),delay+i*step)})}
/* repère carré qui s'élargit */
function ring(ctx,x,y,now,per=2600,off=0,col='255,255,255'){const k=((now+off)%per)/per,r=6+k*18;ctx.strokeStyle=`rgba(${col},${(1-k)*.55})`;ctx.lineWidth=1;ctx.strokeRect(x-r,y-r,r*2,r*2)}
/* canvas animé : taille, densité, visibilité, boucle */
function stage(cv,draw,{always=true}={}){const ctx=cv.getContext('2d');const S={ctx,W:0,H:0,dpr:1,vis:true,raf:0,mx:null,my:null};
  const size=()=>{S.dpr=Math.min(2,devicePixelRatio||1);S.W=cv.clientWidth;S.H=cv.clientHeight;cv.width=S.W*S.dpr;cv.height=S.H*S.dpr};
  const frame=now=>{S.raf=0;if(!S.vis)return;ctx.setTransform(S.dpr,0,0,S.dpr,0,0);ctx.clearRect(0,0,S.W,S.H);draw(ctx,S.W,S.H,now,S);if(!RED&&always)S.raf=requestAnimationFrame(frame)};
  S.go=()=>{if(RED||!always){requestAnimationFrame(frame);return}if(!S.raf&&S.vis)S.raf=requestAnimationFrame(frame)};
  new IntersectionObserver(es=>{S.vis=es[0].isIntersecting;S.go()}).observe(cv);
  addEventListener('resize',()=>{size();S.go()});
  cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();S.mx=e.clientX-r.left;S.my=e.clientY-r.top;if(!always||RED)S.go()});cv.addEventListener('pointerleave',()=>{S.mx=S.my=null;if(!always||RED)S.go()});
  size();S.go();return S}
/* sélecteur de compagnies (mêmes classes que Mobility) */
function companies(root,CO,{go}={}){const ul=$('.mb-list',root),card=$('.mb-card',root);let cur=-1,auto=!RED,inView=false;
  ul.innerHTML='<li class="mb-hl" aria-hidden="true"><i></i></li>'+CO.map((c,i)=>`<li><button type="button" role="tab" aria-selected="false" data-i="${i}"><i class="cap">0${i+1}</i><span class="mb-li">${ico(c.k)}</span><b>${c.n}</b><span class="cap">${c.m}</span></button></li>`).join('');
  const hl=$('.mb-hl',ul),bar=$('i',hl),btns=$$('button',ul),ill=$('.mb-ill',card);
  [...card.children].forEach((e,k)=>e.style.setProperty('--k',k));
  const place=()=>{const b=btns[cur];if(!b)return;const li=b.parentNode;hl.style.transform=`translate(${li.offsetLeft}px,${li.offsetTop}px)`;hl.style.height=b.offsetHeight+'px';hl.style.width=b.offsetWidth+'px';
    if(ul.scrollWidth>ul.clientWidth+4)ul.scrollTo({left:li.offsetLeft-(ul.clientWidth-li.offsetWidth)/2,behavior:RED?'auto':'smooth'})};
  const words=s=>s.split(' ').map(w=>`<span class="w">${[...w].map((ch,j)=>`<span style="--j:${j}">${ch}</span>`).join('')}</span>`).join(' ');
  function fill(c){ill.innerHTML=ico(c.k);$('.mb-mode',card).textContent=c.m;const nm=$('.mb-name',card);nm.innerHTML=words(c.n);nm.setAttribute('aria-label',c.n);$('.mb-line',card).textContent=c.l;
    $('.mb-st',card).innerHTML=c.st.map(([k,v])=>`<div><dt class="cap mute">${k}</dt><dd>${v}</dd></div>`).join('');
    $$('.mb-st dd',card).forEach((d,i)=>countTo(d,c.st[i][1],{ms:1000,delay:260+i*70}));
    const g=$('.mb-go',card);if(g){g.firstChild.textContent=(go?go(c):'Découvrir ')+'';if(c.href)g.href=c.href}}
  function cycle(){bar.style.animation='none';void bar.offsetWidth;bar.style.animation=''}
  function sel(i,user){if(user&&auto){auto=false;root.classList.add('man')}if(i===cur)return;const first=cur<0;cur=i;
    btns.forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-selected',k===i)});place();if(auto)cycle();idraw(btns[i]);
    if(first||RED){fill(CO[i]);card.classList.add('in');idraw(ill);return}
    card.classList.remove('in');card.classList.add('out');clearTimeout(card.__t);
    card.__t=setTimeout(()=>{card.classList.remove('out');fill(CO[cur]);void card.offsetWidth;card.classList.add('in');idraw(ill)},190)}
  ul.addEventListener('click',e=>{const b=e.target.closest('button');if(b)sel(+b.dataset.i,true)});
  ul.addEventListener('keydown',e=>{const d=e.key==='ArrowDown'||e.key==='ArrowRight'?1:e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();const n=(cur+d+CO.length)%CO.length;sel(n,true);btns[n].focus()});
  bar.addEventListener('animationend',()=>{if(auto)sel((cur+1)%CO.length)});
  const hold=()=>root.classList.toggle('hold',!inView||root.matches(':hover'));
  root.addEventListener('mouseenter',hold);root.addEventListener('mouseleave',hold);
  new IntersectionObserver(es=>{inView=es[0].isIntersecting;hold()},{threshold:.35}).observe(root);
  addEventListener('resize',place);if(document.fonts)document.fonts.ready.then(place);
  root.classList.add('hold');if(RED)root.classList.add('man');sel(0);return{sel}}
/* tableau en direct : lignes identifiées, cellules à palettes, sorties repliées, entrées qui montent.
   step() renvoie la liste des lignes : {id, c:[texte | {ic, t}], cls, pg (0..1)} */
function board(root,step,{period=3600,head}={}){const ol=$('.kb-rows',root);const E=new Map();let started=false,timer=0;
  const cell=(c)=>typeof c==='object'?c:{t:c};
  function mk(r){const e=document.createElement('li');e.innerHTML=r.c.map((c0,ci)=>{const c=cell(c0);return c.ic?`<span class="cp"><i class="mb-mi">${ico(c.ic)}</i><em></em></span>`:`<span${ci===0?' class="tm"':ci===r.c.length-1?' class="st"':''}></span>`}).join('')+'<i class="pg" aria-hidden="true"></i>';E.set(r.id,e);return e}
  function upd(r,e,delay=0){[...e.children].forEach((s,i)=>{if(i>=r.c.length)return;const c=cell(r.c[i]);const tgt=c.ic?$('em',s):s;flap(tgt,c.t,{delay:delay+i*55,stag:i?22:30})});
    e.className=r.cls||'';$('.pg',e).style.transform=`scaleX(${r.pg||0})`}
  function render(first){const rows=step(first);if(head)head(first);const ids=new Set(rows.map(r=>r.id));
    [...E.keys()].forEach(id=>{if(ids.has(id))return;const e=E.get(id);E.delete(id);const h=e.offsetHeight;if(RED){e.remove();return}
      e.animate([{height:h+'px',opacity:1},{height:'0px',opacity:0,paddingTop:'0px',paddingBottom:'0px',borderBottomWidth:'0px'}],{duration:700,easing:INOUT}).onfinish=()=>e.remove()});
    let fresh=0;rows.forEach((r,i)=>{let e=E.get(r.id);if(!e){e=mk(r);ol.appendChild(e);const d=first?i*80:250+fresh*90;fresh++;if(!RED)e.animate([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],{duration:800,delay:d,easing:OUT,fill:'backwards'});upd(r,e,d)}else upd(r,e)})}
  new IntersectionObserver(es=>{const v=es[0].isIntersecting;if(v){if(!started){started=true;render(true)}if(!timer)timer=setInterval(()=>render(false),RED?60000:period)}else if(timer){clearInterval(timer);timer=0}},{threshold:.15}).observe(root)}
/* réservations : billet de confirmation + liste « mes … » ; m = {mis, veh, date, cost} */
function booking(key,prefix){const modal=$('[data-k-modal]'),mine=$('[data-k-mine]');
  const load=()=>{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch(e){return[]}},save=a=>{try{localStorage.setItem(key,JSON.stringify(a))}catch(e){}};
  const list=fresh=>{if(!mine)return;const a=load();mine.hidden=!a.length;$('ul',mine).innerHTML=a.map((m,i)=>`<li class="${fresh&&i===a.length-1?'nw':''}"><b>${m.ref}</b><span>${m.mis}</span><span>${m.veh}</span><span>${m.date}</span><span>${m.cost}</span><button type="button" data-rm="${i}" aria-label="Annuler">Annuler</button></li>`).join('')};
  const shut=()=>{if(!modal||modal.hidden)return;if(RED){modal.hidden=true;return}modal.classList.add('bye');setTimeout(()=>{modal.hidden=true;modal.classList.remove('bye')},260)};
  if(modal){modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('[data-close]'))shut()});addEventListener('keydown',e=>{if(e.key==='Escape')shut()})}
  if(mine)mine.addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(!b)return;const li=b.closest('li');const go=()=>{const a=load();a.splice(+b.dataset.rm,1);save(a);list()};
    if(RED)go();else li.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(24px)'}],{duration:320,easing:INOUT}).onfinish=go});
  list();
  return m=>{const a=load();m.ref=prefix+'-2051-'+String(Math.floor(1000+Math.random()*9000));a.push(m);save(a);list(true);
    if(modal){Object.keys(m).forEach(k=>{const e=$(`[data-tk=${k}]`,modal);if(e)e.textContent=m[k]});modal.hidden=false;$('[data-close]',modal).focus()}}}
/* curseur de sélection : sous-titres de range avec valeur qui compte */
function seg(root,sel,cb){$$(sel,root).forEach(b=>b.addEventListener('click',()=>{$$(sel,root).forEach(x=>x.classList.toggle('on',x===b));idraw(b);cb(b)}))}

/* horaire simulé pour les tableaux en direct : gen(n) → {c:[col2,col3,col4]} ; words = [prévu, appel, en cours, retard] */
function sched(root,{gen,words,rows=8,tick=2}){const d0=new Date();let clock=(d0.getHours()*60+d0.getMinutes())%1380,first=true;const tm=n=>n*4+(n*5%3),now=$('.mb-now',root);
  const step=()=>{if(!first)clock=(clock+tick)%1380;first=false;const out=[];
    for(let n=Math.max(0,Math.floor(clock/4)-2);out.length<rows;n++){const d=tm(n)-clock;if(d<-2)continue;const g=gen(n),late=n%7===3&&d>3;
      const w=late?words[3]:d>9?words[0]:d>3?words[1]:words[2];out.push({id:'r'+n,c:[hm(tm(n)+(late?7:0)),...g.c,w],cls:late?'late':d<=3?'brd':d<=0?'gone':'',pg:cl(1-d/16)})}
    return out};
  return{step,head:()=>{if(now)now.textContent=hm(clock)}}}
/* valeur de curseur (range) : affiche la valeur formatée à côté */
function range(r,fmtv,cb){const o=r.closest('.mp-f').querySelector('output');const f=()=>{if(o)o.textContent=fmtv(+r.value);r.style.setProperty('--p',((r.value-r.min)/(r.max-r.min)*100)+'%')};r.addEventListener('input',()=>{f();cb()});f()}
/* trace une fois, puis hors de vue ne dessine plus : renvoie un animateur d'entrée 0→1 */
function intro(ms=1400){let t0=performance.now();return{reset(){t0=performance.now()},k(now){return cl((now-t0)/ms)}}}

/* hub d'une filiale : sélecteur, tableau en direct, liste « mes … » ; renvoie la fonction de réservation */
function hub(k,{CO,gen,words,key,pre}){const co=$(`[data-fil-co=${k}]`),bd=$(`[data-fil-board=${k}]`);
  if(co){const g=$('.mb-go',co),t=g.firstChild.textContent;companies(co,CO,{go:()=>t})}
  if(bd){const s=sched(bd,{gen,words});board(bd,s.step,{head:s.head})}
  return booking(key,pre)}
/* date par défaut = demain ; texte long */
const tmr=(d=1)=>{const x=new Date();x.setFullYear(2051);x.setDate(x.getDate()+d);return x};
const dlong=x=>x.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
const iso=x=>x.getFullYear()+'-'+p2(x.getMonth()+1)+'-'+p2(x.getDate());
/* aléa déterministe */
const rnd=seed=>{let s=(seed|0)||1;return()=>{s=(s*1664525+1013904223)|0;return((s>>>0)%100000)/100000}};

/* v0.17 · outils de dessin communs aux visualisations (passe animations) */
/* valeur qui glisse vers sa cible (amorti, indépendant de la fréquence d'images) */
function follow(rate=7){const V={},L={};const f=(k,v,now)=>{if(V[k]==null||RED){V[k]=v;L[k]=now;return v}const dt=Math.min(.1,Math.max(0,(now-L[k])/1000));L[k]=now;V[k]+=(v-V[k])*(1-Math.exp(-rate*dt));return V[k]};f.set=(k,v)=>{V[k]=v};return f}
/* tableau de valeurs qui glisse vers un autre (morph entre deux états) */
function morph(rate=6){let cur=null;let t0=0;return(arr,now)=>{if(!cur||cur.length!==arr.length||RED){cur=arr.slice();t0=now;return cur}const dt=Math.min(.1,Math.max(0,(now-t0)/1000));t0=now;const a=1-Math.exp(-rate*dt);for(let i=0;i<arr.length;i++)cur[i]+=(arr[i]-cur[i])*a;return cur}}
/* fond en trame de points, comme les cartes Mobility */
function dots(c,W,H,a=.06,step=11){c.fillStyle=`rgba(241,239,236,${a})`;for(let y=(H/2)%step;y<H;y+=step)for(let x=(W/2)%step;x<W;x+=step)c.fillRect(x-1,y-1,2,2)}
/* texte à la police du site */
function tx(c,s,x,y,{sz=11,w=500,col='#86847F',al='left',ls=.6,up=true}={}){c.font=`${w} ${sz}px AS,system-ui,sans-serif`;c.fillStyle=col;c.textAlign=al;if('letterSpacing' in c)c.letterSpacing=(sz<14?ls:0)+'px';c.fillText(up&&sz<14?String(s).toUpperCase():s,x,y);c.textAlign='left';if('letterSpacing' in c)c.letterSpacing='0px'}
/* icône en image pour les canvas, et étiquette carrée reliée à un point */
const IMG={};function icoImg(k,col='#F1EFEC'){const id=k+col;if(IMG[id])return IMG[id];const s=(window.AIC?AIC.svg(k):'').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ').replace(/currentColor/g,col).replace('stroke-width="1.5"','stroke-width="2"').replace(/class="a"/g,'stroke="#FF6D05"').replace(/class="af"/g,'fill="#FF6D05" stroke="none"');
  const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);IMG[id]=im;return im}
function tag(c,k,x,y,W,H,{s=30,side=-1,label}={}){const im=icoImg(k),bx=cl(side<0?x-12-s:x+12,4,W-s-4),by=cl(y-s-14,4,H-s-4);
  c.strokeStyle='rgba(241,239,236,.35)';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(side<0?bx+s:bx,by+s);c.stroke();
  c.fillStyle='#0B0B0B';c.fillRect(bx,by,s,s);c.strokeRect(bx+.5,by+.5,s-1,s-1);if(im.complete&&im.naturalWidth)c.drawImage(im,bx+3,by+3,s-6,s-6);
  if(label)tx(c,label,side<0?bx-8:bx+s+8,by+s/2+4,{col:'#F1EFEC',al:side<0?'right':'left'})}

window.K={follow,morph,dots,tx,icoImg,tag,hub,tmr,dlong,iso,rnd,sched,range,intro,$,$$,RED,io3,eo3,eo5,cl,lerp,OUT,INOUT,fmt,eur,hm,p2,ico,idraw,countTo,pnum,flap,cascade,ring,stage,companies,board,booking,seg};
})();
