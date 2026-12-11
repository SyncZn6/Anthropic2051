/* Anthropic Sports — terrains 3D en points pour chaque sport (même rendu que le foot : glisser pour tourner)
   Chaque sport décrit son terrain réel en mètres (lignes, buts, filets, relief), ses joueurs et son ballon. */
(function(){
const cvs=[...document.querySelectorAll('canvas[data-court]')];if(!cvs.length)return;
const RED=matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=Math.PI*2,PI=Math.PI;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=f=>f*f*(3-2*f),lerp=(a,b,f)=>a+(b-a)*f;
const rnd=k=>{const x=Math.sin(k*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const seg01=(t,a,b)=>clamp((t-a)/(b-a));
const wob=(b,i,t,a=1.4)=>[b[0]+Math.sin(t*.5+i*1.7)*a+Math.sin(t*.19+i)*a*.6,b[1]+Math.cos(t*.43+i*2.3)*a*.85];
function spline(P,closed,n=12){const o=[],N=P.length,g=i=>closed?P[(i+N)%N]:P[Math.max(0,Math.min(N-1,i))],M=closed?N:N-1;
  for(let i=0;i<M;i++){const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let j=0;j<n;j++){const u=j/n,u2=u*u,u3=u2*u;
    o.push([0,1].map(k=>.5*(2*b[k]+(-a[k]+c[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u2+(-a[k]+3*b[k]-3*c[k]+d[k])*u3)))}}
  if(!closed)o.push(P[N-1]);return o}
function Path(P,closed){const L=[0],M=P.length+(closed?1:0);for(let i=1;i<M;i++){const a=P[i-1],b=P[i%P.length];L.push(L[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
  const len=L[L.length-1];
  return{len,P,at(d){d=closed?((d%len)+len)%len:clamp(d,0,len);let lo=0,hi=L.length-1;while(hi-lo>1){const m=(lo+hi)>>1;L[m]<=d?lo=m:hi=m}
    const a=P[lo],b=P[(lo+1)%P.length],f=(d-L[lo])/((L[lo+1]-L[lo])||1),dx=b[0]-a[0],dy=b[1]-a[1],h=Math.hypot(dx,dy)||1;return[a[0]+dx*f,a[1]+dy*f,dx/h,dy/h]}}}
const offs=(P,w,closed)=>{const p=Path(P,closed);return P.map((q,i)=>{const t=p.at(p.len*i/P.length+.01);return[[q[0]-t[3]*w,q[1]+t[2]*w],[q[0]+t[3]*w,q[1]-t[2]*w]]})};

/* ---- constructeur de points ---- */
function G(sp){
  const s=Math.max(sp.w,sp.h)/2,E=sp.E||2.4,st=s*.0135,ox=sp.ox||0,oy=sp.oy||0,SZ=sp.sz||1,g={pts:[],s};
  const nx=x=>(x+ox-sp.w/2)/s,nz=y=>(y+oy-sp.h/2)/s,ny=z=>z/s*E;
  const P=(x,y,z,c)=>g.pts.push([nx(x),ny(z||0),nz(y),c||0]);g.dot=P;
  g.seg=(x1,y1,x2,y2,c=0,z=0,z2=z)=>{const L=Math.hypot(x2-x1,y2-y1,z2-z),n=Math.max(1,Math.round(L/st));for(let i=0;i<=n;i++){const f=i/n;P(x1+(x2-x1)*f,y1+(y2-y1)*f,z+(z2-z)*f,c)}};
  g.dash=(x1,y1,x2,y2,c=0,z=0)=>{const L=Math.hypot(x2-x1,y2-y1),n=Math.max(1,Math.round(L/(st*4)));for(let i=0;i<n;i++){const a=i/n,b=(i+.55)/n;g.seg(x1+(x2-x1)*a,y1+(y2-y1)*a,x1+(x2-x1)*b,y1+(y2-y1)*b,c,z)}};
  g.arc=(cx,cy,r,a0,a1,c=0,z=0,ry=r)=>{const n=Math.max(4,Math.round(Math.abs(a1-a0)*Math.max(r,ry)/st));for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;P(cx+Math.cos(a)*r,cy+Math.sin(a)*ry,z,c)}};
  g.circ=(cx,cy,r,c=0,z=0,ry=r)=>g.arc(cx,cy,r,0,TAU,c,z,ry);
  g.rect=(x,y,w,h,c=0,z=0)=>{g.seg(x,y,x+w,y,c,z);g.seg(x+w,y,x+w,y+h,c,z);g.seg(x+w,y+h,x,y+h,c,z);g.seg(x,y+h,x,y,c,z)};
  g.poly=(pts,c=0,z=0,closed=true)=>{for(let i=0;i<pts.length-(closed?0:1);i++){const a=pts[i],b=pts[(i+1)%pts.length];g.seg(a[0],a[1],b[0],b[1],c,z)}};
  g.vl=(x,y,h,c=0,z0=0)=>g.seg(x,y,x,y,c,z0,z0+h);
  g.grid=(x0,y0,x1,y1,dx,dy,c=3,zf)=>{for(let x=x0;x<=x1+1e-6;x+=dx)for(let y=y0;y<=y1+1e-6;y+=dy)P(x,y,zf?zf(x,y):0,c)};
  g.body=(x,y,z,hx,hy,hz,c,th=.007)=>{for(let k=0;k<=9;k++){const f=k/9,X=nx(x+(hx-x)*f),Z=nz(y+(hy-y)*f),Y=ny(z+(hz-z)*f);g.pts.push([X,Y,Z,c],[X+th,Y,Z,c],[X,Y,Z+th,c])}};
  g.man=(x,y,c,h=1.8,z=0)=>{h*=SZ;g.body(x,y,z,x,y,z+h,c);const X=nx(x),Z=nz(y);for(let a=0;a<6;a++){const u=a/6*TAU;g.pts.push([X+Math.cos(u)*.013,ny(z),Z+Math.sin(u)*.013,c])}};
  g.ball=(x,y,z)=>P(x,y,z,4);
  g.trail=(pf,t,dt=.03)=>{for(let q=0;q<12;q++){const p=pf(t-q*dt);P(p[0],p[1],p[2],q?5:4)}};
  g.sz=SZ;return g}

/* ---- trajectoires ---- */
const flight=(pts,dur,lift)=>t=>{const n=pts.length,u=((t/dur)%n+n)%n,k=Math.floor(u),f=ease(u-k),a=pts[k],b=pts[(k+1)%n],l=typeof lift==='function'?lift(k):lift;
  return[lerp(a[0],b[0],f),lerp(a[1],b[1],f),lerp(a[2]||0,b[2]||0,f)+Math.sin(Math.PI*(u-k))*l]};
function passes(g,P,seq,t,dur,lift,zb=1.2){const n=seq.length,u=(t/dur)%n,k=Math.floor(u),f=u-k,e=ease(f),A=P[seq[k]],B=P[seq[(k+1)%n]];
  for(let q=0;q<10;q++){const ff=Math.max(0,e-q*.03);g.dot(lerp(A[0],B[0],ff),lerp(A[1],B[1],ff),zb+Math.sin(ff*PI)*lift,q?5:4)}}

/* sports collectifs : phases d'attaque qui alternent d'un camp à l'autre */
function team(o){return function(t,g){
  const per=o.per||10,u=t/per,k=Math.floor(u),ph=(u-k)*per,tr=ease(clamp(ph/(o.tr||2))),mir=p=>[o.W-p[0],p[1]];
  const cfg=kk=>((kk%2)+2)%2===0?{A:o.OA,B:o.DB}:{A:o.DB.map(mir),B:o.OA.map(mir)};
  const c0=cfg(k-1),c1=cfg(k),pos=side=>c1[side].map((p,i)=>{const q=lerp2(c0[side][i],p,tr);return wob(q,i+(side==='B'?20:0),t,o.amp||1.4)}),A=pos('A'),B=pos('B');
  A.forEach(p=>g.man(p[0],p[1],1,1.8));B.forEach(p=>g.man(p[0],p[1],2,1.8));
  const offA=k%2===0,P=offA?A:B,gx=offA?o.G[0]:o.W-o.G[0],gy=o.G[1],last=P[o.seq[o.seq.length-1]];
  const pass=o.pass||1.15,tp=Math.min(ph,per*.7);
  if(ph<per*.7)passes(g,P,o.seq,t,pass,o.lift||.6,o.zb||1.2);
  else{const f=seg01(ph,per*.7,per*.7+(o.shot||1.1)),e=ease(f);const q0=P[o.seq[Math.floor((per*.7/pass)%o.seq.length)]]||last;
    for(let q=0;q<10;q++){const ff=Math.max(0,e-q*.04);g.dot(lerp(q0[0],gx,ff),lerp(q0[1],gy,ff),lerp(1.8,o.G[2],ff)+Math.sin(ff*PI)*(o.shotLift||2.2),q?5:4)}}
  if(o.extra)o.extra(t,g,A,B)}}
const lerp2=(a,b,f)=>[lerp(a[0],b[0],f),lerp(a[1],b[1],f)];
/* moitié de terrain dessinée des deux côtés */
const mirror=(g,W)=>({seg:(a,b,c,d,...r)=>g.seg(W-a,b,W-c,d,...r),dash:(a,b,c,d,...r)=>g.dash(W-a,b,W-c,d,...r),arc:(cx,cy,r,a0,a1,...q)=>g.arc(W-cx,cy,r,PI-a1,PI-a0,...q),
  rect:(x,y,w,h,...r)=>g.rect(W-x-w,y,w,h,...r),vl:(x,y,h,...r)=>g.vl(W-x,y,h,...r),circ:(cx,cy,...r)=>g.circ(W-cx,cy,...r),dot:(x,y,...r)=>g.dot(W-x,y,...r),grid:g.grid});
const both=(g,W,fn)=>{fn(g);fn(mirror(g,W))};

/* raquettes : échanges avec rebond (tennis, badminton, tennis de table) */
function racket(o){return{...o.base,
  build:o.build,
  step(t,g){const D=o.D,hit=(k,s)=>{const sd=((k%2)+2)%2,x=sd?o.xR:o.xL,y=lerp(o.y0,o.y1,rnd(k*3+1));return[x+(rnd(k+9)-.5)*o.jx*(sd?1:-1),y]},
    pl=s=>{const k0=Math.floor(t/D-s);let kk=k0-((k0-s)%2+2)%2;const f=ease(clamp((t-kk*D)/(2*D))),a=hit(kk),b=hit(kk+2);return lerp2(a,b,f)};
    const pa=pl(0),pb=pl(1);g.man(pa[0],pa[1],1,o.h);g.man(pb[0],pb[1],2,o.h);
    const pf=tt=>{const k=Math.floor(tt/D),f=tt/D-k,a=hit(k),b=hit(k+1),sd=((k%2)+2)%2,bx=sd?lerp(o.netX-o.b0,o.netX-o.b1,rnd(k+5)):lerp(o.netX+o.b0,o.netX+o.b1,rnd(k+5)),by=lerp(o.y0,o.y1,rnd(k*3+4));
      if(o.bounce){if(f<.5){const u=f/.5;return[lerp(a[0],bx,u),lerp(a[1],by,u),o.hz*(1-u)+4*o.lift*u*(1-u)]}const u=(f-.5)/.5;return[lerp(bx,b[0],u),lerp(by,b[1],u),o.hz*u+4*o.lift2*u*(1-u)]}
      return[lerp(a[0],b[0],f),lerp(a[1],b[1],f),o.hz+4*(o.lift+(rnd(k)*o.lift*.3))*f*(1-f)]};
    g.trail(pf,t);if(o.extra)o.extra(t,g)}}}

/* combat : deux adversaires qui tournent, frappent et vont au sol */
function fighters(g,t,o){
  const ph=(t%o.T),C=o.c,r=o.r,A0=t*o.w,dx=Math.cos(A0),dy=Math.sin(A0);
  const sep=o.sep*(1+.18*Math.sin(t*2.1));
  let aP=[C[0]-dx*sep/2,C[1]-dy*sep/2],bP=[C[0]+dx*sep/2,C[1]+dy*sep/2],th=0,crouch=0;
  if(o.ground){const f1=seg01(ph,o.ground[0],o.ground[1]),f2=seg01(ph,o.ground[2],o.ground[3]);th=ease(f1)*(1-ease(f2));crouch=th}
  const f=[bP[0]-aP[0],bP[1]-aP[1]],fl=Math.hypot(f[0],f[1])||1,fx=f[0]/fl,fy=f[1]/fl,h=o.h;
  /* adversaire B couché ou projeté */
  const lie=th>0;
  if(lie){bP=[lerp(bP[0],C[0]+fx*sep*.5,th),lerp(bP[1],C[1]+fy*sep*.5,th)];aP=[lerp(aP[0],bP[0]-fx*.9,th),lerp(aP[1],bP[1]-fy*.9,th)]}
  const hx=bP[0]+fx*Math.sin(th*PI/2)*h,hy=bP[1]+fy*Math.sin(th*PI/2)*h,hz=Math.cos(th*PI/2)*h;
  g.body(bP[0],bP[1],0,hx,hy,hz,2);
  g.body(aP[0],aP[1],0,aP[0]+fx*.35*crouch,aP[1]+fy*.35*crouch,h*(1-.4*crouch),1);
  /* bras : coups de poing / saisies */
  const arms=(p,dir,c,ph0)=>{for(let s=-1;s<=1;s+=2){const ext=o.strike?Math.max(0,Math.sin((t*o.strike+ph0+(s>0?.5:0))*PI))**6*.9:.1;
    const sx=p[0]-dir[1]*.2*s,sy=p[1]+dir[0]*.2*s,tx=sx+dir[0]*(.35+ext),ty=sy+dir[1]*(.35+ext);
    g.seg(sx,sy,tx,ty,c,h*.8,h*.72);if(o.glove)g.dot(tx,ty,h*.72,4)}};
  if(!lie||th<.5){arms(aP,[fx,fy],1,0);if(!lie)arms(bP,[-fx,-fy],2,.5)}
  return{aP,bP,dir:[fx,fy]}}

/* ---- registre des sports ---- */
const SP={};const reg=(k,s)=>{SP[k]=s};

/* BASKETBALL : 28 × 15 m, raquettes, ligne à 3 points, panneaux */
reg('basketball',{w:34,h:21,ox:3,oy:3,E:1.1,tilt:.62,yaw:.3,zoom:.98,cy:.46,cell:4,sz:1.05,
  build(g){g.rect(0,0,28,15);g.seg(14,0,14,15);g.circ(14,7.5,1.8);g.arc(14,7.5,.3,0,TAU);
    both(g,28,h=>{h.rect(0,5.05,5.8,4.9);h.arc(5.8,7.5,1.8,-PI/2,PI/2);h.dash(5.8,5.7,5.8,5.7);h.seg(0,.9,2.99,.9);h.seg(0,14.1,2.99,14.1);h.arc(1.575,7.5,6.75,-1.36,1.36);h.arc(1.575,7.5,1.25,-PI/2,PI/2);
      h.seg(1.2,6.6,1.2,8.4,0,2.9);h.seg(1.2,6.6,1.2,8.4,0,3.95);h.seg(1.2,6.6,1.2,6.6,0,2.9,3.95);h.seg(1.2,8.4,1.2,8.4,0,2.9,3.95);h.seg(1.2,7.5,1.575,7.5,0,3.05);h.circ(1.575,7.5,.23,4,3.05);
      h.vl(-.9,7.5,3.4);h.seg(-.9,7.5,1.2,7.5,0,3.4);h.rect(.4,2,.001,.001,0)});
    g.grid(1,1,27,14,2,1.9,3)},
  step:team({W:28,H:15,per:9,tr:2,amp:1.1,seq:[0,1,3,2,4,0,2,3],G:[26.4,7.5,3.05],pass:1.1,lift:.9,shotLift:3,
    OA:[[19,7.5],[21,2.8],[21,12.2],[24.5,5],[24.5,10]],DB:[[20.5,7.5],[22.5,3.5],[22.5,11.5],[25.8,6],[25.8,9]]})});

/* HOCKEY SUR GLACE : 60 × 26 m, coins arrondis, lignes rouge et bleues, cercles de mise au jeu */
const rink=(g,z,c=0)=>{const R=8.5;g.seg(R,0,60-R,0,c,z);g.seg(60,R,60,26-R,c,z);g.seg(60-R,26,R,26,c,z);g.seg(0,26-R,0,R,c,z);
  g.arc(R,R,R,PI,1.5*PI,c,z);g.arc(60-R,R,R,1.5*PI,TAU,c,z);g.arc(60-R,26-R,R,0,.5*PI,c,z);g.arc(R,26-R,R,.5*PI,PI,c,z)};
reg('hockey',{w:68,h:34,ox:4,oy:4,E:1.7,tilt:.62,yaw:.28,zoom:.98,cy:.46,cell:4,sz:1.15,
  build(g){rink(g,0);rink(g,1.2);rink(g,.6,3);g.seg(30,0,30,26,5);g.seg(30,0,30,26,5,.01);g.seg(30,0,30,26,0,0);g.seg(30-7.6,0,30-7.6,26,0);g.seg(30+7.6,0,30+7.6,26,0);g.seg(30-7.5,0,30-7.5,26,0);g.seg(30+7.5,0,30+7.5,26,0);
    g.circ(30,13,4.5);g.circ(30,13,.3);[14.5,45.5].forEach(x=>[6.5,19.5].forEach(y=>{g.circ(x,y,4.5,0);g.circ(x,y,.3,0)}));
    both(g,60,h=>{h.seg(4,3.6,4,22.4);h.arc(4,13,1.8,-PI/2,PI/2);h.rect(2.9,12.1,1.1,1.8,0);h.seg(2.9,12.1,2.9,12.1,0,0,1.2);h.seg(2.9,13.9,2.9,13.9,0,0,1.2);h.seg(2.9,12.1,2.9,13.9,0,1.2);h.seg(4,12.1,4,12.1,0,0,1.2);h.seg(4,13.9,4,13.9,0,0,1.2);h.seg(4,12.1,4,13.9,0,1.2);h.circ(11,6.5,.3,0)});
    g.grid(2,2,58,24,3,2.7,3)},
  step:team({W:60,H:26,per:9,tr:1.8,amp:2,seq:[0,1,2,3,1,4,2],G:[58.5,13,.6],pass:.9,lift:.3,shotLift:.4,zb:.15,shot:.7,
    OA:[[42,13],[44,5],[44,21],[50,9],[50,17],[57,13]],DB:[[46,13],[47,6],[47,20],[52,11],[52,15],[55.5,13]]})});

/* HANDBALL : 40 × 20 m, zone de 6 m, jet franc 7 m, buts de 3 × 2 m */
reg('handball',{w:46,h:26,ox:3,oy:3,E:1.5,tilt:.62,yaw:.28,zoom:.98,cy:.46,cell:4,sz:1.15,
  build(g){g.rect(0,0,40,20);g.seg(20,0,20,20);
    both(g,40,h=>{h.seg(0,8.5,0,8.5,0,0,2);h.seg(0,11.5,0,11.5,0,0,2);h.seg(0,8.5,0,11.5,0,2);h.seg(-1,8.5,-1,8.5,3,0,2);h.seg(-1,11.5,-1,11.5,3,0,2);h.seg(-1,8.5,-1,11.5,3,2);h.seg(-1,8.5,0,8.5,3,2);h.seg(-1,11.5,0,11.5,3,2);
      h.arc(0,8.5,6,-PI/2,0);h.seg(6,8.5,6,11.5);h.arc(0,11.5,6,0,PI/2);
      const nine=(a0,a1,cy)=>h.arc(0,cy,9,a0,a1);for(let i=0;i<9;i++){const a=i/9;h.arc(0,8.5,9,-PI/2+a*PI/2,-PI/2+(a+.5/9)*PI/2);h.arc(0,11.5,9,(i/9)*PI/2,(i+.5)/9*PI/2)}h.dash(9,8.5,9,11.5);
      h.seg(7,9.8,7,10.2);h.seg(4,9.8,4,10.2)});
    g.grid(1,1,39,19,2.2,2,3)},
  step:team({W:40,H:20,per:8,tr:1.7,amp:1,seq:[0,1,2,3,4,5,3,2],G:[39,10,1.6],pass:.85,lift:.7,shotLift:1.6,
    OA:[[26,10],[29,4],[29,16],[31,7.5],[31,12.5],[33.5,10],[1,10]],DB:[[32,10],[32,5],[32,15],[32.5,7.8],[32.5,12.2],[33,10],[38.7,10]]})});

/* RUGBY : 100 m + 2 × 10 m d'en-but, lignes des 22 m, des 10 m et des 5 m, poteaux en H */
reg('rugby',{w:132,h:80,ox:6,oy:5,E:2.2,tilt:.58,yaw:.25,zoom:1.02,cy:.46,cell:4,sz:1.6,
  build(g){g.rect(0,0,120,70);g.seg(60,0,60,70);g.rect(10,0,100,70);
    both(g,120,h=>{h.seg(32,0,32,70);h.dash(50,0,50,70);h.dash(10,5,60,5);h.dash(10,65,60,65);h.dash(10,15,60,15);h.dash(10,55,60,55);
      h.vl(10,32.2,12);h.vl(10,37.8,12);h.seg(10,32.2,10,37.8,0,3.05);h.seg(10,32.2,10,32.2,0,3.05,12);h.vl(10,35,0)});
    g.grid(3,3,117,67,6,5.5,3)},
  step:team({W:120,H:70,per:11,tr:2.4,amp:2.2,seq:[8,9,10,11,12,13,14],G:[118,35,0],pass:1.05,lift:1,shotLift:2.5,zb:1,
    OA:[[74,33],[75,35.5],[74,38],[76,34],[76,37],[77,33],[77,39],[78,36],[68,38],[64,45],[60,52],[56,58],[70,28],[66,22],[62,16]],
    DB:[[82,12],[82,19],[82,26],[82,33],[82,40],[82,47],[82,54],[82,61],[90,20],[90,35],[90,50],[97,35],[102,25],[102,45],[108,35]]})});

/* VOLLEYBALL : 18 × 9 m, filet à 2,43 m, lignes des 3 m */
reg('volleyball',{w:28,h:19,ox:5,oy:5,E:1.05,tilt:.6,yaw:.3,zoom:1,cy:.46,cell:4,sz:1.2,
  build(g){g.rect(0,0,18,9);g.seg(9,0,9,9);g.seg(6,0,6,9);g.seg(12,0,12,9);g.dash(6,-1.75,6,0);g.dash(6,9,6,10.75);g.dash(12,-1.75,12,0);g.dash(12,9,12,10.75);
    [2.43,2.08,1.73,1.38,1.05].forEach(z=>g.seg(9,0,9,9,0,z));for(let y=0;y<=9;y+=.5)g.seg(9,y,9,y,3,1.05,2.43);
    g.vl(9,-.6,2.6);g.vl(9,9.6,2.6);g.vl(9,-2,1.6);g.man(9,-2,0,.7,1.6);g.rect(-3,-3.5,24,16,3);
    g.grid(.5,.5,17.5,8.5,1.5,1.5,3)},
  step(t,g){const A=[[6.2,2],[6.2,4.5],[6.2,7],[1.8,1.6],[1.8,4.5],[1.8,7.4]],B=A.map(p=>[18-p[0],p[1]]);
    A.forEach((p,i)=>{const q=wob(p,i,t,.8);g.man(q[0],q[1],1,1.85,Math.max(0,Math.sin(t*1.7+i))**14*.55)});B.forEach((p,i)=>{const q=wob(p,i+9,t,.8);g.man(q[0],q[1],2,1.85,Math.max(0,Math.sin(t*1.7+i+2))**14*.55)});
    const pf=flight([[-1,8,2.6],[13.5,3,.7],[12,4.4,2.6],[10.6,6,3.2],[6.4,5.2,.6],[5.5,4.4,2.6],[7.8,3,3.2],[14.5,5,.6],[16,6,2.5],[12.5,4,3.1],[5,2.5,.6],[3,3.8,2.5]],.95,t=>t%2?2.6:1.2);g.trail(pf,t,.025)}});

/* TENNIS : 23,77 × 10,97 m, couloirs, lignes de service, filet à 0,914 m */
const netMesh=(g,x,y0,y1,top,bot,step=.5)=>{[top,(top+bot)/2,bot].forEach(z=>g.seg(x,y0,x,y1,0,z));for(let y=y0;y<=y1+1e-6;y+=step)g.seg(x,y,x,y,3,bot,top)};
reg('tennis',racket({base:{w:40,h:26,ox:0,oy:0,E:1.3,tilt:.6,yaw:.3,zoom:1,cy:.47,cell:4,sz:1.3},D:1.25,xL:3.5,xR:36.5,y0:8,y1:18,jx:2,netX:20,b0:2,b1:9,hz:1,lift:1.6,lift2:.9,bounce:1,h:1.85,
  build(g){const x0=8.115,y0=7.515,L=23.77,W=10.97,nx=x0+L/2;g.rect(x0,y0,L,W);g.seg(x0,y0+1.37,x0+L,y0+1.37);g.seg(x0,y0+W-1.37,x0+L,y0+W-1.37);g.seg(nx-6.4,y0+1.37,nx-6.4,y0+W-1.37);g.seg(nx+6.4,y0+1.37,nx+6.4,y0+W-1.37);g.seg(nx-6.4,y0+W/2,nx+6.4,y0+W/2);g.seg(x0,y0+W/2,x0+.3,y0+W/2);g.seg(x0+L-.3,y0+W/2,x0+L,y0+W/2);
    netMesh(g,nx,y0-.91,y0+W+.91,.914,0,.4);g.vl(nx,y0-.91,1.07);g.vl(nx,y0+W+.91,1.07);g.vl(nx,y0-2.6,2.4);g.man(nx,y0-2.6,0,.6,2.4);g.rect(1,1,38,24,3);
    [[x0-2,y0-1.5],[x0-2,y0+W+1.5],[x0+L+2,y0-1.5],[x0+L+2,y0+W+1.5],[x0+4,y0-2.2],[x0+L-4,y0+W+2.2],[nx+6,y0-2.2],[nx-6,y0+W+2.2]].forEach(p=>g.man(p[0],p[1],0,1.3));
    g.grid(8,7.5,32,18.5,2.4,2.2,3)}}));

/* BADMINTON : 13,4 × 6,1 m, couloirs, lignes de service courtes et longues, filet à 1,55 m */
reg('badminton',racket({base:{w:22,h:14,ox:0,oy:0,E:1.1,tilt:.6,yaw:.3,zoom:.98,cy:.47,cell:4,sz:1.2},D:.85,xL:5.2,xR:16.8,y0:4.6,y1:9.4,jx:1.2,netX:11,b0:1,b1:5,hz:2.1,lift:3.2,lift2:2,bounce:0,h:1.8,
  build(g){const x0=4.3,y0=3.95,L=13.4,W=6.1,nx=x0+L/2;g.rect(x0,y0,L,W);g.seg(x0,y0+.46,x0+L,y0+.46);g.seg(x0,y0+W-.46,x0+L,y0+W-.46);g.seg(nx-1.98,y0,nx-1.98,y0+W);g.seg(nx+1.98,y0,nx+1.98,y0+W);g.seg(x0+.76,y0,x0+.76,y0+W);g.seg(x0+L-.76,y0,x0+L-.76,y0+W);g.seg(x0,y0+W/2,nx-1.98,y0+W/2);g.seg(nx+1.98,y0+W/2,x0+L,y0+W/2);
    netMesh(g,nx,y0-.3,y0+W+.3,1.55,.8,.25);g.vl(nx,y0-.3,1.55);g.vl(nx,y0+W+.3,1.55);g.rect(1,1,20,12,3);g.grid(4.5,4,17.5,10,1.6,1.5,3)}}));

/* TENNIS DE TABLE : table 2,74 × 1,525 m, filet 15,25 cm, barrières */
reg('tennis-de-table',racket({base:{w:12,h:8,ox:0,oy:0,E:1,tilt:.6,yaw:.3,zoom:.98,cy:.47,cell:3,sz:1.2},D:.62,xL:1.4,xR:10.6,y0:2.6,y1:5.4,jx:.8,netX:6,b0:.3,b1:1.2,hz:.4,lift:.7,lift2:.4,bounce:1,h:1.75,
  build(g){const x0=4.63,y0=3.24,L=2.74,W=1.525;g.rect(x0,y0,L,W);g.seg(x0,y0+W/2,x0+L,y0+W/2,3);g.seg(x0+L/2,y0,x0+L/2,y0+W);
    [.76,.7,.5,.2,0].forEach(z=>g.seg(x0,y0,x0+L,y0,3,z));[.76,.7].forEach(z=>g.seg(x0,y0+W,x0+L,y0+W,3,z));[[x0+.2,y0+.2],[x0+L-.2,y0+.2],[x0+.2,y0+W-.2],[x0+L-.2,y0+W-.2]].forEach(p=>g.vl(p[0],p[1],.76));
    netMesh(g,x0+L/2,y0-.15,y0+W+.15,.9,.76,.12);g.rect(.3,.4,11.4,7.2,3);g.rect(.3,.4,11.4,7.2,3,.75);g.man(6,1,0,1.7);g.vl(6,1,.9);g.grid(1,1,11,7,1.1,1,3)}}));

/* JUDO : aire de combat 10 × 10 m, zone de danger, tatamis, arbitre */
reg('judo',{w:24,h:24,E:1.4,tilt:.62,yaw:.3,zoom:1,cy:.47,cell:3,sz:1.1,
  build(g){g.rect(3,3,18,18,0);g.rect(5,5,14,14,0);g.rect(7,7,10,10,5);for(let i=7;i<=17;i+=2){g.seg(i,3,i,21,3);g.seg(3,i,21,i,3)}
    [[2,2],[22,2],[2,22],[22,22]].forEach(p=>g.rect(p[0]-.5,p[1]-.5,1,1,0));g.rect(9,22.5,6,1.2,0);g.man(10,23,0,1.1);g.man(14,23,0,1.1);g.man(12,1,0,1.1)},
  step(t,g){const f=fighters(g,t,{T:12,c:[12,12],r:3,sep:1.4,w:.5,h:1.75,ground:[6,7.2,10,11.5]});
    const a=t*.5+2.4;g.man(12+Math.cos(a)*4.5,12+Math.sin(a)*4.5,0,1.75)}});

/* BOXE : ring 6,1 m, trois cordes, poteaux aux coins rouge et bleu, juges autour */
reg('boxe',{w:16,h:16,E:1.4,tilt:.6,yaw:.35,zoom:1,cy:.47,cell:3,sz:1.1,
  build(g){g.rect(3,3,10,10);g.rect(4.2,4.2,7.6,7.6,0,.8);[.5,.95,1.4].forEach(z=>g.rect(4.2,4.2,7.6,7.6,0,z));
    [[4.2,4.2,1],[11.8,4.2,2],[4.2,11.8,2],[11.8,11.8,1]].forEach(p=>{g.vl(p[0],p[1],1.5,p[2]);g.dot(p[0],p[1],1.6,p[2])});
    g.rect(1.5,1.5,13,13,3,.01);[[8,1.5],[14.5,8],[8,14.5],[1.5,8]].forEach(p=>g.man(p[0],p[1],0,1.1));g.grid(4.4,4.4,11.6,11.6,1.2,1.2,3)},
  step(t,g){const f=fighters(g,t,{T:20,c:[8,8],r:2,sep:1.3,w:.45,h:1.8,strike:1.3,glove:1});const a=t*.45+PI;g.man(8+Math.cos(a)*1.9,8+Math.sin(a)*1.9,0,1.75)}});

/* MMA : octogone de 9,75 m de côté à côté, grillage de 1,7 m */
const octo=(c,r)=>Array.from({length:8},(_,i)=>[c[0]+Math.cos(PI/8+i*PI/4)*r,c[1]+Math.sin(PI/8+i*PI/4)*r]);
reg('mma',{w:20,h:20,E:1.4,tilt:.6,yaw:.3,zoom:1,cy:.47,cell:3,sz:1.1,
  build(g){const O=octo([10,10],5.28);g.poly(O,0,0);[.4,.9,1.4,1.75].forEach(z=>g.poly(O,z>1.7?0:3,z));O.forEach(p=>g.vl(p[0],p[1],1.75));
    for(let i=0;i<8;i++){const a=O[i],b=O[(i+1)%8];for(let k=1;k<6;k++)g.vl(lerp(a[0],b[0],k/6),lerp(a[1],b[1],k/6),1.75,3)}
    g.circ(10,10,1.6,5);g.circ(10,10,4.2,0);g.poly(octo([10,10],6.4),3,.01);[[2,10],[18,10],[10,2],[10,18]].forEach(p=>g.man(p[0],p[1],0,1.1))},
  step(t,g){fighters(g,t,{T:18,c:[10,10],r:3,sep:1.3,w:.5,h:1.82,strike:1.5,glove:1,ground:[7,8.4,14,15.5]});const a=t*.4+1;g.man(10+Math.cos(a)*3.2,10+Math.sin(a)*3.2,0,1.78)}});

/* ESCALADE : mur de bloc de 4,5 m en dévers, prises, grimpeurs, tapis */
reg('escalade',{w:18,h:14,E:1.5,tilt:.38,yaw:.25,zoom:1,cy:.52,cell:3,sz:1,
  build(g){const wy=z=>12-z*.35;for(let z=0;z<=4.8;z+=.8)g.seg(2,wy(z),16,wy(z),0,z);for(let x=2;x<=16;x+=1.4)g.seg(x,wy(0),x,wy(4.8),3,0,4.8);
    g.rect(1,3.5,16,8.5,3);g.rect(1,3.5,16,8.5,0,.25);g.rect(1,3.5,16,8.5,0,.01);[[3,5],[9,5],[15,5]].forEach(p=>g.man(p[0],p[1],0,1.1));
    for(let i=0;i<70;i++){const x=2.3+rnd(i)*13.4,z=.3+rnd(i+90)*4.2;g.dot(x,wy(z)-.15,z,3)}
    for(let i=0;i<16;i++){g.dot(5+rnd(i+300)*2.5,wy(.5+i*.28)-.2,.5+i*.28,0);g.dot(11+rnd(i+400)*2.5,wy(.6+i*.27)-.2,.6+i*.27,0)}},
  step(t,g){const wy=z=>12-z*.35,climb=(x0,c,ph)=>{const u=((t*.18+ph)%1),z=.4+u*3.9,x=x0+Math.sin(z*1.7)*1.1,sw=Math.sin(t*2.4+ph*9);
      const bx=x,by=wy(z+1)-.55,bz=z+1,hand=[[x-.6,wy(z+1.9)-.25,z+1.9+(sw>0?.3:0)],[x+.6,wy(z+1.7)-.25,z+1.7+(sw>0?0:.3)]],foot=[[x-.35,wy(z)-.25,z],[x+.35,wy(z+.3)-.25,z+.3]];
      g.body(bx,by,bz-.3,bx,by,bz+.5,c);[...hand,...foot].forEach(p=>{g.seg(bx,by,p[0],p[1],c,bz+(p[2]>bz?.4:-.2),p[2])})};
    climb(6,1,0);climb(12,2,.5);
    const f=seg01((t*.18)%1,.9,1);g.dot(9,wy(5),5,4)}});

/* SPORT AUTOMOBILE : circuit urbain, bords, stand, voies des stands, 20 monoplaces */
const CIR=spline([[40,120],[40,60],[70,30],[120,22],[170,40],[205,30],[250,40],[272,75],[250,105],[205,100],[185,128],[215,150],[170,160],[110,150],[80,128],[60,150]],true,10),CP=Path(CIR,true),CED=offs(CIR,5.5,true);
reg('sport-automobile',{w:310,h:180,ox:0,oy:0,E:3,tilt:.62,yaw:.2,zoom:1.02,cy:.47,cell:3,sz:1,
  build(g){g.poly(CED.map(e=>e[0]),0);g.poly(CED.map(e=>e[1]),0);for(let i=0;i<CIR.length;i+=8){const e=CED[i];g.seg(e[0][0],e[0][1],e[0][0],e[0][1],5,0,.01);g.dot(e[0][0],e[0][1],0,i%16?1:5)}
    const s0=CP.at(0);g.seg(s0[0]-s0[3]*7,s0[1]+s0[2]*7,s0[0]+s0[3]*7,s0[1]-s0[2]*7,4);
    for(let d=-70;d<30;d+=5){const p=CP.at(d),q=[p[0]-p[3]*17,p[1]+p[2]*17];g.dot(q[0],q[1],0,0);g.dot(q[0]-p[3]*3,q[1]+p[2]*3,0,0)}
    for(let d=-60;d<20;d+=7){const p=CP.at(d);g.vl(p[0]-p[3]*20,p[1]+p[2]*20,7)}
    for(let d=0;d<CP.len;d+=40){const p=CP.at(d),e=[p[0]+p[3]*9,p[1]-p[2]*9];g.vl(e[0],e[1],5)}
    g.grid(10,10,300,170,14,12,3)},
  step(t,g){const N=20,L=CP.len,D=[];for(let i=0;i<N;i++)D.push(t*62-i*13.5+Math.sin(t*(.22+.017*i)+i*2.1)*17);
    const car=(d,lat,c,drs)=>{const p=CP.at(d),hx=p[2],hy=p[3],nx=-hy,ny=hx,X=p[0]+nx*lat,Y=p[1]+ny*lat;for(let k=-2;k<=2;k++){const x=X-hx*k*1.6,y=Y-hy*k*1.6;g.dot(x,y,.9,c);g.dot(x-hy*1.2,y+hx*1.2,.5,c);g.dot(x+hy*1.2,y-hx*1.2,.5,c)}g.dot(X,Y,2,c);if(drs)g.dot(X,Y,4.2,4)};
    let lead=-1e9,li=0;for(let i=0;i<N;i++){if(D[i]>lead){lead=D[i];li=i}}
    for(let i=0;i<N;i++){let gap=1e9,ahead=-1;for(let j=0;j<N;j++){if(j===i)continue;const dd=((D[j]-D[i])%L+L)%L;if(dd<gap){gap=dd;ahead=j}}
      const near=gap<12?1-gap/12:0,lat=(i%2?1:-1)*3.4*Math.sin(near*PI/2)*(D[i]>D[ahead]-L/2?1:1);car(D[i],lat,i%2?2:1,near>.5&&D[i]%L!==0)}
    const Lp=CP.at(lead);g.dot(Lp[0],Lp[1],7,4);g.vl(Lp[0],Lp[1],7,5)}});

/* CYCLISME : montée d'une étape de montagne, route en lacets, peloton, échappée, arche d'arrivée */
const RY=x=>70+46*Math.sin(x/21)*(1-x/520),RZ=x=>x*.22+4*Math.sin(x/9)*0;
reg('cyclisme',{w:420,h:150,E:1.7,tilt:.52,yaw:.12,zoom:1.02,cy:.5,cell:3,sz:3.2,
  build(g){const gz=(x,y)=>x*.22+7*Math.sin(y/17)+Math.max(0,Math.abs(y-70)-30)*.12;for(let x=0;x<=410;x+=2){const y=RY(x),y2=RY(x+2);g.seg(x,y-4,x+2,y2-4,0,RZ(x),RZ(x+2));g.seg(x,y+4,x+2,y2+4,0,RZ(x),RZ(x+2))}
    g.grid(0,0,420,150,9,8,3,gz);for(let x=40;x<=400;x+=40){g.vl(x,RY(x)+7,5,0,RZ(x));g.dot(x,RY(x)+7,6,5)}
    g.vl(404,RY(404)-6,9,0,RZ(404));g.vl(404,RY(404)+6,9,0,RZ(404));g.seg(404,RY(404)-6,404,RY(404)+6,4,RZ(404)+9);
    for(let i=0;i<50;i++){const x=rnd(i)*420,y=rnd(i+50)<.5?rnd(i+9)*40:110+rnd(i+11)*38;g.vl(x,y,10+rnd(i+3)*8,3,x*.22)}},
  step(t,g){const P=(t*20)%360+20,rid=(x,y,c,z)=>g.body(x,y,RZ(x),x,y,RZ(x)+1.8*7*.2+.0,c);
    const ka=Math.floor(t/9),tt=t%9,att=seg01(tt,1,3.2)*(1-seg01(tt,5.5,8.5));for(let i=0;i<26;i++){const at=(i===(ka*5+3)%12?34*att:0),sw=Math.sin(t*.9+i*1.7)*2.2,x=P-i*2.4-rnd(i)*6+at,y=RY(x)+(rnd(i+7)-.5)*9+sw+(at>2?-3:0);g.man(x,y,i%2?2:1,1.7,RZ(x))}
    for(let i=0;i<3;i++){const x=P+38+i*2.2;g.man(x,RY(x)+(i-1)*1.4,4,1.7,RZ(x))}
    g.dot(P+36,RY(P+36)+9,RZ(P+36)+2,4);const mx=P+44;g.body(mx,RY(mx)-6,RZ(mx),mx,RY(mx)-6,RZ(mx)+2,0)}});

/* GOLF : trou de 400 m, fairway en dogleg, bunkers, étang, drapeau, quatre joueurs */
const GC=spline([[20,70],[80,66],[150,58],[220,60],[290,78],[350,86],[395,80]],false,12),GP=Path(GC,false),GE=offs(GC,17,false);
reg('golf',{w:420,h:150,E:2.2,tilt:.5,yaw:.14,zoom:1.02,cy:.5,cell:3,sz:5,
  build(g){g.poly(GE.map(e=>e[0]),0,0,false);g.poly(GE.map(e=>e[1]),0,0,false);const R=offs(GC,30,false);g.poly(R.map(e=>e[0]),3,0,false);g.poly(R.map(e=>e[1]),3,0,false);
    g.circ(395,80,14,0);g.circ(395,80,12.5,3);g.circ(20,70,4,0,0,2.6);g.circ(340,100,7,0,0,4);g.circ(375,62,6,0,0,3.5);g.circ(230,45,9,0,0,5);g.circ(255,104,16,0,0,9);g.grid(240,98,270,112,4,3,3);
    g.vl(395,80,6,4);g.seg(395,80,399,80.5,4,6,5.2);
    for(let i=0;i<90;i++){const x=30+rnd(i)*380,top=rnd(i+3)<.5,y=top?4+rnd(i+9)*30:112+rnd(i+11)*30;g.vl(x,y,6+rnd(i+5)*8,0)}g.grid(5,5,415,145,10,9,3)},
  step(t,g){const legs=[[[20,70],[170,57],3.2,48],[[170,57],[300,79],3,38],[[300,79],[388,83],2.4,26],[[388,83],[395,80],1.6,0]],W=2.2,T=legs.reduce((a,l)=>a+l[2]+W,0)+1.5,u=t%T;
    let acc=0,ball=[20,70,.3],stand=[20,70];for(let i=0;i<legs.length;i++){const l=legs[i],f=clamp((u-acc)/l[2]);
      if(u>=acc&&u<acc+l[2]){const e=i===3?f:f;ball=[lerp(l[0][0],l[1][0],e),lerp(l[0][1],l[1][1],e),Math.sin(f*PI)*l[3]+.3];stand=l[0]}
      else if(u>=acc+l[2]&&u<acc+l[2]+W){ball=[l[1][0],l[1][1],.3];stand=lerp2(l[0],l[1],ease(seg01(u,acc+l[2],acc+l[2]+W)))}
      else if(u<acc){}acc+=l[2]+W}
    if(u>=acc){ball=[395,80,0];stand=[395,80]}
    for(let q=0;q<12;q++){const uu=u-q*.04;g.dot(ball[0],ball[1],ball[2],q?5:4)}
    [[-2,2,1],[2,2.5,2],[-3,-2,0],[3,-2.6,0]].forEach(p=>g.man(stand[0]+p[0]*3,stand[1]+p[1]*3,p[2],1.8))}});

/* SKI : slalom de 400 m en pente, 23 portes rouges et bleues, filets, arrivée */
const GATES=Array.from({length:23},(_,k)=>[60+(k%2?14:-14),40+k*15.5]),SK=Path(spline([[60,6],...GATES,[60,400]],false,10),false),gz=y=>(420-y)*.3;
reg('ski',{w:130,h:430,E:1.6,tilt:.5,yaw:1.25,zoom:1.05,cy:.5,cell:3,sz:2.4,
  build(g){g.seg(2,0,2,420,0,gz(0),gz(420));g.seg(118,0,118,420,0,gz(0),gz(420));g.seg(2,0,2,420,3,gz(0)+1.4,gz(420)+1.4);g.seg(118,0,118,420,3,gz(0)+1.4,gz(420)+1.4);
    GATES.forEach((p,k)=>{const c=k%2?2:1;[-3,3].forEach(o=>g.seg(p[0]+o,p[1],p[0]+o,p[1],c,gz(p[1]),gz(p[1])+2.3)),g.dash(p[0]-3,p[1],p[0]+3,p[1],c,gz(p[1])+2.2)});
    g.rect(40,2,40,6,0,gz(5));g.vl(30,408,4,0,gz(408));g.vl(90,408,4,0,gz(408));g.seg(30,408,90,408,4,gz(408)+4);g.grid(0,0,120,420,10,12,3,(x,y)=>gz(y))},
  step(t,g){for(let i=0;i<4;i++){const d=((t*30-i*80)%(SK.len+30)+SK.len+30)%(SK.len+30),p=SK.at(d);g.man(p[0],p[1],i%2?2:1,1.8,gz(p[1]));
      for(let q=1;q<9;q++){const r=SK.at(Math.max(0,d-q*1.8));g.dot(r[0],r[1],gz(r[1]),5)}}}});

/* SURF : houle qui avance vers la plage, ligne de départ, un surfeur sur la vague */
reg('surf',{w:200,h:150,E:2.2,tilt:.55,yaw:.35,zoom:1.05,cy:.5,cell:3,sz:2.2,
  build(g){g.seg(0,132,200,132,0);for(let x=0;x<=200;x+=6)g.dot(x,132+Math.sin(x/18)*2,0,0);g.vl(170,138,8,0);g.vl(30,138,6,0);g.grid(0,134,200,150,12,5,3)},
  step(t,g){const yf=(t*9)%140,amp=(Math.sin(t*0)+1)*5.5,H=(x,y)=>{const d=(y-yf)/7;return amp*Math.exp(-d*d)*(1+.3*Math.sin(x/15))};
    for(let x=0;x<=200;x+=5)for(let y=0;y<=130;y+=4){const z=H(x,y)+Math.sin(x/9+t)*.25,hh=z>amp*.7;g.dot(x,y,z,hh?1:(z>amp*.2?0:3))}
    for(let i=0;i<7;i++){const p=[30+i*26+Math.sin(t*.4+i)*3,78+Math.cos(t*.3+i*2)*5];g.man(p[0],p[1],2,1.8,Math.sin(t*1.3+i)*.2);g.seg(p[0]-1.5,p[1],p[0]+1.5,p[1],0,.1)}
    const sx=40+(yf/140)*120,sy=yf+4,sz=H(sx,sy);g.man(sx,sy,1,1.8,sz);g.seg(sx-2,sy,sx+2,sy,4,sz,sz)}});

/* VOILE : parcours au vent (bouée au vent, porte sous le vent, ligne de départ), 10 voiliers qui louvoient et se croisent */
const VX=190;
reg('voile',{w:380,h:262,E:2,tilt:.6,yaw:3.39,zoom:1.04,cy:.5,cell:3,sz:1,
  build(g){const ring=(x,y,c)=>{g.circ(x,y,4,c);g.circ(x,y,2.4,c);g.vl(x,y,7,c)};ring(VX,36,4);ring(VX-24,226,0);ring(VX+24,226,0);ring(70,200,0);g.vl(310,200,9,0);g.seg(310,200,310,200,0,9,9);
    g.seg(70,200,310,200,1);g.dash(VX,36,70,200,0);g.dash(VX,36,310,200,0);g.dash(VX-24,226,VX+24,226,0);
    for(let k=0;k<6;k++)g.circ(VX+(k-2.5)*40,12,1.6,3);g.grid(10,6,370,256,14,11,3)},
  step(t,g){const T=72,u=(t%T)/T,N=10;for(let i=0;i<N;i++){let x,y,hx,hy;const lag=i*.012+rnd(i)*.03,tw=1+(i%3)*.12;
      if(u<.5){const p=clamp(u*2-lag),f=q=>VX+Math.sin(q*13*tw+i*1.3)*(1-q*.8)*115+(i-5)*4;x=f(p);const x1=f(p+.004);y=200-p*164;hx=x1-x;hy=-.66}
      else{const p=clamp((u-.5)*2-lag);x=lerp(VX,VX+(i%2?24:-24),p)+Math.sin(p*9+i)*10*(1-p);y=lerp(36,226,p);hx=0;hy=1}
      const hl=Math.hypot(hx,hy)||1;hx/=hl;hy/=hl;const c=i%2?2:1,B=2.6;
      for(let k=-3;k<=3;k++)g.dot(x+hx*k*B*1.2,y+hy*k*B*1.2,.5,c);g.vl(x,y,8*B/1.4,c,.5);
      for(let a=0;a<6;a++)for(let b=1;b<=5;b++)g.dot(x-hx*a*.9*B,y-hy*a*.9*B+0,.9+b*(2.2-a*.3)*B/1.4,c);
      for(let q=1;q<9;q++)g.dot(x-hx*(8+q*4),y-hy*(8+q*4),0,5)}
    for(let c=0;c<14;c++)for(let q=0;q<5;q++){const wy=((t*12+c*37+q*7)%252)+6;g.dot(14+c*27+Math.sin(c*2)*6,wy,.3,q?5:0)}
    const cb=[310,206];g.seg(cb[0]-5,cb[1],cb[0]+5,cb[1],2,.5);g.vl(cb[0],cb[1],4,0)}});

/* AVIRON : bassin de 6 couloirs, bouées, huit de pointe à 8 rameurs, pales animées */
reg('aviron',{w:320,h:80,E:2.6,tilt:.5,yaw:.12,zoom:1.04,cy:.5,cell:3,sz:1,
  build(g){for(let l=0;l<=6;l++){g.dash(0,10+l*9.5,320,10+l*9.5,l%6?3:0)}for(let x=0;x<=320;x+=12)for(let l=0;l<=6;l++)g.dot(x,10+l*9.5,.15,3);
    g.seg(0,4,320,4,0);g.seg(0,76,320,76,0);for(let x=5;x<315;x+=11){g.vl(x,0,6+rnd(x)*6,3);g.vl(x+3,79,6+rnd(x+5)*6,3)}},
  step(t,g){for(let m=0;m<7;m++){const x=((m*50-(t*6)%50)+350)%350-10;g.vl(x,4,3,0);g.vl(x,76,3,0)}
    for(let b=0;b<6;b++){const x0=60+Math.sin(t*(.2+.035*b)+b*1.3)*52+b*8-20,y=14.7+b*9.5,ph=t*1.9+b*.4,c=b%2?2:1;g.seg(x0-9,y,x0+9,y,c,.25);
      for(let r=0;r<8;r++){const rx=x0-6+r*1.55,sl=Math.sin(ph*TAU/2.1+r*0)*.35;g.body(rx+sl,y,.3,rx+sl*.4,y,1.1,c);const sw=Math.sin(ph*PI)*.7;
        [-1,1].forEach(s=>{const side=(r%2?1:-1)*s;if(s===1)g.seg(rx,y,rx-sw*1.2,y+(r%2?3.2:-3.2),c,.35,.2)})}}}});

/* SPRINT / ATHLÉTISME : piste de 400 m à 8 couloirs, stade, 8 coureurs */
const TR=(d,lane)=>{const r=36.5+lane*1.22+.6,L=84.39,per=2*L+TAU*r;d=((d%per)+per)%per;const cx=92,cy=50;
  if(d<L)return[cx-L/2+d,cy+r];if(d<L+PI*r){const a=(d-L)/r;return[cx+L/2+Math.sin(a)*r,cy+Math.cos(a)*r]}if(d<2*L+PI*r)return[cx+L/2-(d-L-PI*r),cy-r];const a=(d-2*L-PI*r)/r;return[cx-L/2-Math.sin(a)*r,cy-Math.cos(a)*r]};
reg('sprint',{w:190,h:104,E:2.4,tilt:.62,yaw:.2,zoom:1.04,cy:.47,cell:3,sz:2.6,
  build(g){for(let l=0;l<=8;l++){const r=36.5+l*1.22,L=84.39,cx=92,cy=50;g.seg(cx-L/2,cy+r,cx+L/2,cy+r,0);g.seg(cx-L/2,cy-r,cx+L/2,cy-r,0);g.arc(cx+L/2,cy,r,-PI/2,PI/2,0);g.arc(cx-L/2,cy,r,PI/2,PI*1.5,0)}
    [4,8].forEach(z=>{const r=56,L=84.39,cx=92,cy=50;g.seg(cx-L/2,cy+r,cx+L/2,cy+r,3,z);g.seg(cx-L/2,cy-r,cx+L/2,cy-r,3,z);g.arc(cx+L/2,cy,r,-PI/2,PI/2,3,z);g.arc(cx-L/2,cy,r,PI/2,PI*1.5,3,z)});
    g.seg(92+25,50+36.5,92+25,50+46.3,4);g.rect(92-42,50-22,84,44,0);g.circ(92,50,9,0);g.seg(92,28,92,72,0);g.grid(52,30,132,70,5,4,3);g.seg(92+42-.01,50+36.5,92+42-.01,50+46.3,4)},
  step(t,g){for(let l=0;l<8;l++){const stagger=l*(2*PI*1.22)*1,d=t*(8.4+rnd(l)*.6)-(7-l)*3.1+30+Math.sin(t*(.5+.07*l)+l*2)*9,p=TR(d+0,l);g.man(p[0],p[1],l%2?2:1,1.85)}}});

/* ÉQUITATION : manège 80 × 40 m, 10 obstacles (chandeliers + barres), cheval et cavalier au saut */
const FEN=[[14,28],[28,12],[44,10],[60,22],[68,34],[52,32],[34,32],[18,20],[26,18],[40,20]],HP=Path(spline([[6,34],...FEN,[72,8]],false,16),false);
reg('equitation',{w:84,h:44,ox:2,oy:2,E:2,tilt:.6,yaw:.28,zoom:1.02,cy:.47,cell:3,sz:1.5,
  build(g){g.rect(0,0,80,40);g.rect(0,0,80,40,3,.5);FEN.forEach((f,i)=>{const p=HP.at(HP.len*(.07+.085*i)),n=[-p[3],p[2]];[-2.2,2.2].forEach(o=>g.vl(f[0]+n[0]*o,f[1]+n[1]*o,1.7,0));[1.1,1.4].forEach(z=>g.seg(f[0]-n[0]*2.2,f[1]-n[1]*2.2,f[0]+n[0]*2.2,f[1]+n[1]*2.2,i%2?5:0,z));g.dot(f[0],f[1]+n[1]*0,.2,4)});
    g.rect(-3,16,2.4,6,0);g.vl(40,-2,2.6);g.man(40,-2,0,.8,2.6);g.grid(1,1,79,39,4,3.5,3)},
  step(t,g){const d=(t*7.5)%(HP.len+30),p=HP.at(d);let z=0;FEN.forEach((f,i)=>{const q=HP.at(HP.len*(.07+.085*i)),dd=Math.hypot(p[0]-f[0],p[1]-f[1]);if(dd<3.2)z=Math.max(z,Math.sin((1-dd/3.2)*PI/2)*1.4)});
    const hx=p[2],hy=p[3];for(let k=-3;k<=3;k++){g.dot(p[0]+hx*k*.35*1.5,p[1]+hy*k*.35*1.5,1.2*1.4+z,1)}for(const s of[-1,1])for(const k of[-2,2]){const lx=p[0]+hx*k*.55*1.5,ly=p[1]+hy*k*.55*1.5;g.seg(lx-hy*s*.35,ly+hx*s*.35,lx-hy*s*.35,ly+hx*s*.35,1,z,z+1.4)}
    g.seg(p[0]+hx*1.2,p[1]+hy*1.2,p[0]+hx*2.1,p[1]+hy*2.1,1,1.8+z,2.2+z);g.body(p[0],p[1],1.7+z,p[0]+hx*.2,p[1]+hy*.2,2.7+z,4);
    const w=[6,34];g.man(w[0]-3,w[1]+3,2,1.4)}});

/* BASEBALL : diamant de 27,4 m, monticule, lignes de faute, clôture à 96 m, 9 défenseurs, frappeur et coureur */
const HB=[70,122],BS={1:[89.4,102.6],2:[70,83.2],3:[50.6,102.6]},MD=[70,103.6];
reg('baseball',{w:140,h:132,E:2.6,tilt:.6,yaw:.1,zoom:1.04,cy:.5,cell:3,sz:2.4,
  build(g){g.arc(HB[0],HB[1],96,-.75*PI,-.25*PI,0,0);g.arc(HB[0],HB[1],96,-.75*PI,-.25*PI,3,3);g.seg(HB[0],HB[1],HB[0]-68,HB[1]-68,0);g.seg(HB[0],HB[1],HB[0]+68,HB[1]-68,0);
    g.vl(HB[0]-67.9,HB[1]-67.9,9,0);g.vl(HB[0]+67.9,HB[1]-67.9,9,0);g.poly([HB,BS[1],BS[2],BS[3]],3);g.arc(MD[0],MD[1],28.9,-.84*PI,-.16*PI,0);
    g.circ(MD[0],MD[1],2.7,0);Object.values(BS).forEach(b=>g.rect(b[0]-.5,b[1]-.5,1,1,4));g.circ(HB[0],HB[1],1,0);g.rect(HB[0]-3.2,HB[1]-1.6,1.4,3.2,0);g.rect(HB[0]+1.8,HB[1]-1.6,1.4,3.2,0);g.circ(HB[0]-12,HB[1]+5,2,0);
    g.rect(HB[0]-30,HB[1]+3,16,5,0);g.rect(HB[0]+14,HB[1]+3,16,5,0);
    for(let x=0;x<=140;x+=6)for(let y=0;y<=130;y+=6){const dx=x-HB[0],dy=y-HB[1],r=Math.hypot(dx,dy),a=Math.atan2(dy,dx);if(r<94&&a<-.27*PI&&a>-.73*PI)g.dot(x,y,0,3)}},
  step(t,g){const T=12,u=t%T,F={P:MD,C:[70,126],1:[86,98],2:[78,86],S:[60,87],3:[54,98],L:[40,52],CF:[70,34],R:[100,52]},tgt=[44,50];
    const lf=lerp2(F.L,tgt,ease(seg01(u,1.9,5.1)));Object.entries(F).forEach(([k,p])=>g.man(k==='L'?lf[0]:p[0],k==='L'?lf[1]:p[1],1,1.85));
    const bat=[HB[0]-4,HB[1]-.5];const run=u<2?bat:u<5.1?lerp2(HB,BS[1],ease(seg01(u,2,5))):lerp2(BS[1],BS[2],ease(seg01(u,5.5,8.4)));g.man(u<2?bat[0]:run[0],u<2?bat[1]:run[1],2,1.85);
    g.man(HB[0]-12,HB[1]+3,2,1.85);g.man(96,108,2,1.85);g.man(42,108,2,1.85);g.man(BS[1][0]-0,BS[1][1]-3,0,1.85);
    let b=[MD[0],MD[1],1.7];if(u<1.2)b=[MD[0],MD[1],1.7];else if(u<1.9){const f=seg01(u,1.2,1.9);b=[lerp(MD[0],HB[0],f),lerp(MD[1],HB[1],f),lerp(1.8,1,f)]}
    else if(u<5.1){const f=seg01(u,1.9,5.1);b=[lerp(HB[0],tgt[0],f),lerp(HB[1],tgt[1],f),1+Math.sin(f*PI)*32]}
    else if(u<7){const f=seg01(u,5.3,7);b=[lerp(tgt[0],BS[2][0],f),lerp(tgt[1],BS[2][1],f),1.5+Math.sin(f*PI)*8]}
    else if(u<9.5){b=[BS[2][0],BS[2][1],1.2]}else{const f=seg01(u,9.5,11.5);b=[lerp(BS[2][0],MD[0],f),lerp(BS[2][1],MD[1],f),1.4+Math.sin(f*PI)*3]}
    g.dot(b[0],b[1],b[2],4);g.dot(b[0],b[1],0,5)}});

/* ---- rendu : même moteur que le football (points, perspective, glisser pour tourner) ---- */
const COL=[a=>`rgba(255,255,255,${(a*.5).toFixed(3)})`,a=>`rgba(255,255,255,${a.toFixed(3)})`,a=>`rgba(134,132,127,${a.toFixed(3)})`,a=>`rgba(255,255,255,${(a*.12).toFixed(3)})`,a=>`rgba(255,109,5,${a.toFixed(3)})`,a=>`rgba(255,109,5,${(a*.45).toFixed(3)})`];
const PRI=[2,4,3,0,6,5];
cvs.forEach(cv=>{const sp=SP[cv.dataset.court];if(!sp)return;
  const g0=G(sp);sp.build(g0);const BASE=g0.pts,cell=sp.cell||3,tilt=sp.tilt||.6;
  const ctx=cv.getContext('2d');let W,H,dpr,yaw=sp.yaw||.3,drag=null,vis=false,user=-1e4,raf=0,last=0;
  let FS=1,FC=0,dir=1;const y0=yaw;
  const fit=()=>{const ct=Math.cos(tilt),st=Math.sin(tilt);let mx=.01,a0=1e9,a1=-1e9;for(const yw of[y0-.3,y0,y0+.3]){const ca=Math.cos(yw),sa=Math.sin(yw);for(const [x,y,z] of BASE){const X=x*ca-z*sa,Z=x*sa+z*ca,Y=y*ct+Z*st,Z2=Z*ct-y*st,f=2.6/(2.6+Z2);mx=Math.max(mx,Math.abs(X*f));a0=Math.min(a0,Y*f);a1=Math.max(a1,Y*f)}}
    FS=Math.min(W*.5/mx,H*.88/(a1-a0))*(sp.zoom||1);FC=H*.54+(a1+a0)/2*FS};
  const size=()=>{dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;fit()};size();addEventListener('resize',()=>{size();if(RED)frame(0)});
  cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;drag={x:e.clientX,y:yaw};cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'});
  cv.addEventListener('pointermove',e=>{if(drag){yaw=drag.y+(e.clientX-drag.x)*.006;user=performance.now();if(RED)frame(0)}});
  const up=()=>{drag=null;cv.style.cursor=''};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  const req=()=>{if(!raf&&!RED)raf=requestAnimationFrame(frame)};
  function frame(ts){raf=0;const t=ts/1000,dt=Math.min(.05,(ts-(last||ts))/1000);last=ts;if(!drag&&ts-user>2500&&!RED){yaw+=dt*.07*dir;if(yaw>y0+.3)dir=-1;if(yaw<y0-.3)dir=1}
    const g=G(sp);sp.step(RED?0:t,g);const pts=BASE.concat(g.pts);
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    const S=FS,cx=W/2,cy=FC,ca=Math.cos(yaw),sa=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt),occ=new Map();
    for(const [x,y,z,c] of pts){const X=x*ca-z*sa,Z=x*sa+z*ca,Y=y*ct+Z*st,Z2=Z*ct-y*st,f=2.6/(2.6+Z2),px=Math.round((cx+X*S*f)/cell),py=Math.round((cy-Y*S*f)/cell),key=(px+4096)*16384+py+4096,d=(1-Z2)/2,o=occ.get(key);
      if(!o||PRI[c]>PRI[o[1]]||(PRI[c]===PRI[o[1]]&&d>o[0]))occ.set(key,[d,c,px,py])}
    for(const [d,c,px,py] of occ.values()){const a=Math.max(.3,Math.min(1,.3+d*.85)),s=cell*(c===1||c===4?.82:c===3?.5:.64);ctx.fillStyle=COL[c](a);ctx.fillRect(px*cell-s/2,py*cell-s/2,s,s)}
    if(vis)req()}
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis){if(RED)frame(0);else req()}}).observe(cv)});
})();
