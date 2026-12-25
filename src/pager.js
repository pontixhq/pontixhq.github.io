/* Previous and Next are two drops of water, in the colours of the logo's dots. One drop forms under the line, falls, and the
   impact splits it; the halves run to the edges. The page you choose pulls the other half over, and they flow into one.
   A free drop wobbles in modes: how fast each one swings and dies out follows Rayleigh and Lamb, sqrt(n(n-1)(n+2)) and (n-1)(2n+1). */
const {min,max,abs,hypot,sqrt,exp,log,PI}=Math,cl=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,sm=(t,a,b)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)};
const CREAM=[238,236,223],AMBER=[232,162,78],INK='#171b15',H=132,PAD=20,FLOOR=70,BREAK=112,THIN=2.1,REST=44;
const RATE=[2,3,4].map(n=>sqrt(n*(n-1)*(n+2)/8)),FADE=[2,3,4].map(n=>(n-1)*(2*n+1)/5);
export function pager(nav){
  const links=[nav.querySelector('.prev'),nav.querySelector('.next')],lone=links.findIndex(l=>!l),only=1-lone;   // lone: the side the first or last page lacks
  const cv=document.createElement('canvas'),cx=cv.getContext('2d');cv.setAttribute('aria-hidden','true');nav.prepend(cv);
  const drop=(R,y,dir)=>({R,r:0,x:0,y,Y:y,vx:0,vy:0,dir,L:0,vL:0,a:[0,0,0],v:[0,0,0]}),A=drop(28,72,1),B=drop(21,62,-1),P=[A,B];
  if(lone>=0){P[only].R=27;P[only].Y=66}
  const ONE=lone<0?hypot(A.R,B.R):P[only].R;
  let W=0,dpr=1,img,px,phase='wait',t=0,joined=false,ink=0,neck=THIN,soft=2.5,bits=[],pull=-1,go=-1,met=false,raf=0,last=0,k=4.5;
  const home=i=>PAD+(i?W-P[1].R-1:P[0].R+1),two=()=>lone<0;
  const kick=(d,n,v)=>d.v[n-2]+=v;

  /* ---------- the shape: signed distances, melted together ---------- */
  let dA=0,dB=0;
  const ball=(d,x,y)=>{const dx=x-d.x,dy=y-d.y,l=hypot(dx,dy)||1e-6,c=dx/l,c2=2*c*c-1;return l-d.r*(1+d.a[0]*c2+d.a[1]*(4*c*c*c-3*c)+d.a[2]*(2*c2*c2-1))};
  const line=(x,y,x1,y1,x2,y2,w)=>{const ux=x2-x1,uy=y2-y1,s=cl(((x-x1)*ux+(y-y1)*uy)/(ux*ux+uy*uy||1));return hypot(x-x1-ux*s,y-y1-uy*s)-w};
  const aim=d=>go<0?-7*d.dir:mix((A.y+B.y)/2-d.y,-7*d.dir,sm(B.x-A.x,150,280));
  // the tail of a resting drop, with the soft bend it has in the logo
  const tail=(d,x,y)=>{const u=(x-d.x)*d.dir,n=d.r+d.L-THIN,s=cl(u,0,n);const q=1-s/max(n,1);return hypot(u-s,y-d.y-aim(d)*sm(s,d.r*.6,n))-THIN-d.r*.62*q*q*q*min(1,d.L/20)};
  function field(x,y){let e=0;dA=dB=1e3;
    if(A.r>.5){dA=ball(A,x,y);e+=exp(-dA/k);if(A.L>1){const q=tail(A,x,y);e+=exp(-q/k);dA=min(dA,q)}}
    if(B.r>.5){dB=ball(B,x,y);e+=exp(-dB/k);if(B.L>1){const q=tail(B,x,y);e+=exp(-q/k);dB=min(dB,q)}}
    if(joined)e+=exp(-line(x,y,A.x,A.y,B.x,B.y,neck)/k);
    if(phase==='hang'){const d=P[lone<0?0:only];e+=exp(-(y+1)/k);if(neck>.3)e+=exp(-line(x,y,d.x,-6,d.x,d.y,neck)/k)}
    for(const b of bits)e+=exp(-(hypot(x-b.x,y-b.y)-b.r)/k);
    return e>1e-30?-k*log(e):1e3}
  const tint=()=>lone===1?0:lone===0?1:mix(open/(1+exp(cl((dB-dA)/soft,-30,30))),.42,ink);
  // the shape is smooth, so it is worked out about once per css pixel and read off in between
  const N=16;let open=1,Q=1,n=17,F,M;
  function draw(){px.fill(0);const w=img.width,h=img.height,far=N*.75/dpr+1.5;open=joined&&go<0?sm(B.x-A.x,4,34):1;
    for(let by=0;by<h;by+=N)for(let bx=0;bx<w;bx+=N){if(field((bx+N/2)/dpr,(by+N/2)/dpr)>far+k)continue;
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){F[j*n+i]=field((bx+i*Q+.5)/dpr,(by+j*Q+.5)/dpr)*dpr;M[j*n+i]=tint()}
      for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const o=j*n+i,f0=F[o],f1=F[o+1],f2=F[o+n],f3=F[o+n+1];if(min(f0,f1,f2,f3)>=.5)continue;
        const m0=M[o],m1=M[o+1],m2=M[o+n],m3=M[o+n+1],X=bx+i*Q,Y=by+j*Q;
        for(let y=Y;y<min(h,Y+Q);y++){const v=(y-Y)/Q,fa=f0+(f2-f0)*v,fb=f1+(f3-f1)*v,ma=m0+(m2-m0)*v,mb=m1+(m3-m1)*v;
          for(let x=X;x<min(w,X+Q);x++){const u=(x-X)/Q,a=.5-fa-(fb-fa)*u;if(a<=0)continue;const m=ma+(mb-ma)*u;
            px[y*w+x]=(min(1,a)*255<<24)|(mix(CREAM[2],AMBER[2],m)<<16)|(mix(CREAM[1],AMBER[1],m)<<8)|mix(CREAM[0],AMBER[0],m)}}}}
    cx.putImageData(img,0,0);
    // each arrow rides on its drop and shrinks while the two are one; the way you chose keeps its arrow
    cx.setTransform(dpr,0,0,dpr,0,0);cx.lineWidth=3.6;cx.lineCap=cx.lineJoin='round';cx.strokeStyle=INK;
    P.forEach((d,i)=>{const s=phase==='hang'||phase==='fall'||d.r<1?0:min(d.r/d.R,go>=0?(i===go?1:sm(abs(A.x-B.x),50,110)):two()?sm(abs(A.x-B.x),60,130):sm(t,.08,.3));if(s<.05)return;
      const q=d.dir*-1;cx.beginPath();cx.moveTo(d.x-q*3*s,d.y-8.5*s);cx.lineTo(d.x+q*5.5*s,d.y);cx.lineTo(d.x-q*3*s,d.y+8.5*s);cx.stroke()})}

  /* ---------- the motion ---------- */
  function wobble(d,h,want){const w0=23*(28/max(12,d.r))**1.5;for(let n=0;n<3;n++){const w=w0*RATE[n],to=want[n];d.v[n]+=(-w*w*(d.a[n]-to)-2*4.6*FADE[n]*d.v[n])*h;d.a[n]=cl(d.a[n]+d.v[n]*h,-.42,.42)}}
  function step(h){t+=h;const S=two()?A:P[only];
    for(const b of bits){b.vy+=1500*h;b.y+=b.vy*h;b.x+=b.vx*h;b.r-=9*h}bits=bits.filter(b=>b.r>.6);
    if(phase==='hang'){                                              // it swells under the line until its weight pulls it off
      const u=cl(t/.42);S.r=ONE*mix(.25,1,sm(u,0,.85));S.y=mix(-ONE*.2,ONE*.86,u*u)+max(0,t-.42)*150;neck=mix(ONE*.8,.2,sm(t,.2,.56));wobble(S,h,[-.09*sm(u,.4,1),0,0]);
      if(t>.56){phase='fall';t=0;S.vy=170;kick(S,2,3);bits.push({x:S.x,y:5,r:2.6,vx:0,vy:0})}return}
    if(phase==='fall'){S.vy+=2300*h;S.y+=S.vy*h;S.r=ONE;wobble(S,h,[-.05,0,0]);
      if(S.y>=FLOOR){S.y=FLOOR;S.vy=0;t=0;phase='run';kick(S,2,9);kick(S,4,3);
        if(two()){B.x=A.x+1;B.y=A.y;B.r=B.R;joined=true;neck=B.R;A.vx=-150;B.vx=170;B.a=[...A.a];B.v=[...A.v]}else nav.classList.remove('one')}return}
    if(phase!=='run')return;
    const gap=()=>B.x-A.x;
    P.forEach((d,i)=>{if(i===lone)return;let to=home(i),K=95,c=13.5,Y=d.Y,len=two()&&!joined?REST:0,want=[0,0,0];
      if(go>=0){
        if(two()){const o=P[1-i];
          if(i===go){if(joined)to+=d.dir*(ONE-d.R+5);K=200;c=joined?26:19;len=joined?0:mix(REST,72,sm(260-gap(),0,170))}
          else{to=o.x;Y=o.y;K=120+1500*t;c=joined?26:11;len=joined?0:gap()<150?46:10;const s=cl(d.vx*d.dir/1900,0,.2);want=[s,-s*.2*d.dir,0]}}
        else{const s=-d.dir;to=home(i)+s*(d.R+PAD);K=150;c=10;want=[.22*sm(t,0,.12),-.05*s,0];d.r=d.R*(1-sm(t,.17,.4));if(t>.16&&!met){met=true;bits.push({x:d.x-s*d.R*1.15,y:d.y+1,r:3.4,vx:s*40,vy:-120})}}}
      else if(joined){K=40+700*t*t;c=6;want=[.12,0,0]}                  // thick at first, then the neck gives way
      else if(pull>=0){if(i!==pull){to+=(home(pull)-to)*.09;len=REST*1.35;want=[.06,.03*d.dir,0]}else{len=two()?REST*1.2:0;want=two()?[.03,0,0]:[.09,.03*-d.dir,0]}}
      d.vx=cl(d.vx+(K*(to-d.x)-c*d.vx)*h,-1900,1900);d.x+=d.vx*h;d.vy+=(150*(Y-d.y)-17*d.vy)*h;d.y+=d.vy*h;d.vL+=(-420*(d.L-len)-24*d.vL)*h;d.L=max(0,d.L+d.vL*h);wobble(d,h,want)});
    if(!two())return;
    const d=gap();
    if(go>=0){
      if(!joined&&d<=A.r+B.r+A.L+B.L-4){joined=true;neck=THIN;kick(P[go],3,1.4*P[go].dir)}          // the tips touch, and surface tension does the rest
      if(joined){neck=min(B.R*.95,neck+(60+900*neck/B.R)*h);soft=min(70,soft+95*h);if(met)ink=min(1,ink+3.2*h);k=min(9,k+30*h);
        if(!met&&d<14){met=true;const v=abs(P[1-go].vx);for(const q of P)q.vx*=.12;kick(A,2,-min(7,v/130));kick(A,3,2*(go?1:-1));kick(A,4,1.5);B.v=[...A.v]}}
      A.r=mix(A.R,ONE,1-cl(d/(A.R+B.R)))}
    else if(joined){neck=mix(B.R*.95,THIN*.7,sm(d,22,BREAK*.9));A.r=mix(A.R,ONE,1-cl(d/(A.R+B.R)));
      if(d>BREAK){joined=false;for(const q of P){q.L=max(4,(d-A.r-B.r)/2-5);q.vL=-420;kick(q,3,3*q.dir)}
        const x=(A.x+B.x)/2,y=(A.y+B.y)/2;bits.push({x,y,r:3.6,vx:0,vy:-90},{x:x+9,y:y-1,r:2.1,vx:30,vy:-50});nav.classList.remove('one')}}}
  const calm=()=>phase==='wait'||phase==='run'&&!joined&&go<0&&!bits.length&&P.every((d,i)=>i===lone||abs(d.vx)+abs(d.vy)+abs(d.vL)<2&&d.v.every(v=>abs(v)<.03)&&d.a.every(v=>abs(v)<.12)&&(pull>=0||abs(d.x-home(i))<.4));
  function frame(now){let dt=min(.034,(now-(last||now-16))/1000);last=now;while(dt>0){const h=min(dt,1/240);step(h);dt-=h}draw();if(calm()&&!(pull<0&&P.some((d,i)=>i!==lone&&d.a.some(v=>abs(v)>.002)))){raf=last=0;return}raf=requestAnimationFrame(frame)}
  const wake=()=>{raf||=requestAnimationFrame(frame)},hold=i=>{if(go<0&&phase==='run'&&!joined){pull=i;wake()}};
  function rest(){phase='run';t=1;joined=met=false;ink=0;k=4.5;soft=2.5;go=pull=-1;bits=[];P.forEach((d,i)=>{if(i===lone)return;Object.assign(d,{r:d.R,x:home(i),y:d.Y,vx:0,vy:0,L:two()?REST:0,vL:0,a:[0,0,0],v:[0,0,0]})});nav.classList.remove('one')}
  function size(){W=nav.clientWidth;dpr=min(3,devicePixelRatio||1);cv.width=Math.round((W+2*PAD)*dpr);cv.height=Math.round(H*dpr);Q=dpr>2.4?4:dpr>1.4?2:1;n=N/Q+1;F=new Float32Array(n*n);M=new Float32Array(n*n);img=cx.createImageData(cv.width,cv.height);px=new Uint32Array(img.data.buffer);
    if(phase==='wait')P.forEach(d=>d.x=PAD+W/2);else if(go<0)rest();draw()}
  nav.classList.add('live','one');size();new ResizeObserver(()=>{if(nav.clientWidth!==W)size()}).observe(nav);
  new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)&&phase==='wait'){o.disconnect();phase='hang';t=0;P.forEach((d,i)=>{d.x=two()?PAD+W/2:home(i);d.y=-20});wake()}},{rootMargin:'0px 0px -60px 0px',threshold:.7}).observe(cv);
  links.forEach((l,i)=>{if(!l)return;
    l.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&hold(i));l.addEventListener('pointerdown',()=>{hold(i);if(pull===i)kick(P[i],2,-2.6)});l.addEventListener('focus',()=>l.matches(':focus-visible')&&hold(i));
    for(const n of['pointerleave','pointercancel','blur'])l.addEventListener(n,()=>hold(-1));
    l.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||go>=0)return;e.preventDefault();if(phase!=='run'||joined)rest();go=i;met=false;t=0;kick(P[i],2,two()?3:-3);wake();setTimeout(()=>location.href=l.href,two()?700:400)})});
  // back with the browser's own button: the page is as you left it, so the drops are too
  addEventListener('pageshow',e=>{if(e.persisted){rest();P.forEach((d,i)=>i!==lone&&kick(d,2,3));wake()}})}
