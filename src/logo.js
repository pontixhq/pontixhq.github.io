/* The Pontix logo as water: two drops and six letters. Press it and the drops flow into one, which is then pulled apart until its
   neck breaks. With `play` every piece can be dragged as well: a letter that touches a drop melts into it, and a drop let go
   gives its letters back. The still logo is the svg itself; this only draws while something moves. */
import {hypot,cl,mix,sm,waves,kick,flat,wobble,ripple,surface,outline} from './water.js';
const {sqrt,exp,log,sin,cos,PI,min,max,abs,atan2}=Math;
/* the measures of the still logo: 39 and 29 wide dots, 3.3 strand, 10 gap */
const R=[39,29],W=3.3,TH=1.55,GAP=10,AMP=14,SPAN=78,Y=50,K=4.5,PAD=170;
const neck=r=>{const p=TH*r,X=sqrt((r+p)**2-(W+p)**2);return{r,p,X,q:W+p,L:X+W*3.2}},N=R.map(neck);
const C1=R[0]+2,D=N[0].L+GAP+N[1].L,M=C1+D*R[1]**2/(R[0]**2+R[1]**2),MID=C1+N[0].L+GAP/2,SNAP=1.07*D/(D-GAP),f=v=>v.toFixed(2);
/* the S bend of the logo's axis: how far it is lifted at x, and its slope there */
let sag=0,tilt=0;const lift=(x,d,a=AMP*sm(d,0,D*.9))=>{const u=(x-M-(MID-M)*d/D)/SPAN;if(u>=1||u<=-1){tilt=0;return sag=u<0?a:-a}const s=sin(u*PI/2);tilt=-a*sqrt(1-s*s)*PI/2/SPAN;return sag=-a*s};
/* distance to one dot and its tail; s runs from the dot's centre towards the tip */
function dot(n,s,y,tail,w){const l=hypot(s,y)||1e-6,wave=n.r*ripple(w,s/l)*(1-sm(s,0,n.X));if(s>0)s/=tail;y=abs(y);const e=n.L-W;
  return(s<=0||y*n.X>=s*n.q?hypot(s,y)-n.r:s<n.X?n.p-hypot(s-n.X,y-n.q):s<e?y-W:hypot(s-e,y)-W)-wave}
export function logo(svg,play){
  const dots=[svg.querySelector('.a'),svg.querySelector('.b')],small=matchMedia('(max-width:700px)'),cv=document.createElement('canvas'),S2=surface(cv);
  cv.setAttribute('aria-hidden','true');cv.style.cssText='position:absolute;pointer-events:none;display:none';svg.after(cv);
  const L=[...svg.querySelectorAll('.w path')].map(p=>{const b=p.getBBox();return{p,b,hx:b.x+b.width/2,hy:b.y+b.height/2,w:b.width/2,h:b.height/2,x:0,y:0,a:0,vx:0,vy:0,va:0,in:-1,melt:0,tie:-1,wet:false,sdf:null}});
  const P=R.map(()=>({r:0,x:0,y:0,vx:0,vy:0,hx:0,hy:0,...waves()}));
  let S=1,u=1,ox=0,oy=0,cw=0,ch=0,n=N,d=D,joined=false,met=false,merge=0,loose=0,tail=1,vt=0,ink=0,turn=0,wave=9,spit=0,held=null,keep=false,grip=null,bits=[],raf=0,last=0;
  const kg=i=>L.reduce((s,l)=>s+(l.in===i||l.tie===i?l.sdf.area*sm(l.melt,.35,1):0),0)/PI/S/S,reach=()=>(n[0].L+n[1].L),texture=l=>l.sdf||=outline(l.p.getAttribute('d'),l.b.x,l.b.y,l.b.width,l.b.height);
  /* wide screens keep the logo on one line, phones put the dots above the name, as wide as the name */
  function layout(){
    const x0=L[0].hx-L[0].w,x1=L[5].hx+L[5].w,s=play&&small.matches;S=s?(x1-x0)/(D+R[0]+R[1]):1;
    const X=s?(x0+x1)/2-S*(C1+(D+R[1]-R[0])/2):0,T=s?-160:0;
    P.forEach((p,i)=>{const x=i?C1+D:C1;p.hx=X+S*x;p.hy=T+S*(Y+lift(x,D));p.r=S*R[i]});
    if(play)svg.setAttribute('viewBox',s?`${f(x0-14)} -176 ${f(x1-x0+28)} 294`:'0 -4 572 110');
    const t=s?`translate(${f(X)} ${T}) scale(${S})`:'';for(const p of dots)t?p.setAttribute('transform',t):p.removeAttribute('transform');rest()}
  /* the canvas covers the page around the logo, so a piece can leave its own box */
  function room(){const r=svg.getBoundingClientRect(),o=svg.parentElement.getBoundingClientRect(),w=document.documentElement.clientWidth,p=play?PAD:14,l=play?0:r.left-p,
      below=play?min(p,document.documentElement.scrollHeight-scrollY-r.bottom):p;
    const m=svg.getScreenCTM();u=m.a;ox=m.e-l;oy=m.f-(r.top-p);cw=play?w:r.width+2*p;ch=r.height+p+below;cv.style.left=l-o.left+'px';cv.style.top=r.top-p-o.top+'px';cv.style.width=cw+'px';cv.style.height=ch+'px';S2.size(cw,ch,play)}
  const show=on=>{cv.style.display=on?'block':'none';for(const p of dots)p.style.visibility=on?'hidden':''};
  function rest(){cancelAnimationFrame(raf);raf=last=0;joined=met=false;merge=loose=ink=spit=0;tail=1;vt=0;wave=9;bits=[];held=null;n=N;
    P.forEach((o,i)=>Object.assign(o,{x:o.hx,y:o.hy,vx:0,vy:0,r:S*R[i]},waves()));for(const l of L){Object.assign(l,{x:0,y:0,a:0,vx:0,vy:0,va:0,in:-1,melt:0,tie:-1,wet:false});l.p.removeAttribute('transform');l.p.style.visibility=''}show(false)}

  /* ---------- the shape ---------- */
  /* where the logo's own axis lies while its dots sit where they are: their distance along it, less what the S bend adds */
  let fx=0,fy=0,fc=1,fs=0;
  function place(){const[p,q]=P,s=hypot(q.x-p.x,q.y-p.y);d=s/S;let a,y1,y2;for(let i=0;i<5;i++){a=M-d*(M-C1)/D;y1=lift(a,d);y2=lift(a+d,d);if(i<4)d=sqrt(max(0,s*s/S/S-(y2-y1)**2))}
    if(s>3)turn=atan2(q.y-p.y,q.x-p.x)-atan2(y2-y1,max(d,.01));fx=a;fy=y1;fc=cos(turn);fs=sin(turn)}
  let one=null,tint=0,bow=0;
  function shape(){bow=AMP*sm(d,0,D*.9);const g=reach()+GAP,dm=1.07*g,T=d/reach(),c=M-d*(M-C1)/D,E=sm(d,0,n[0].r+n[1].r);
    one=joined?{c,T,r1:sqrt(n[0].r**2+n[1].r**2*(1-E)),k:mix(5,9,sm(d,0,60)),w:mix(n[1].r*.9,W,sm(d,20,dm*.93)),b:sm(d/dm,.6,1),seam:mix(M+hypot(...R)+14,c+n[0].L*T,sm(d,4,dm*.5)),soft:mix(20,1.2,sm(d,20,dm*.85))}:null}
  function marks(wx,wy){const X=wx-P[0].x,Y=wy-P[0].y,x=(X*fc+Y*fs)/S+fx,y=(Y*fc-X*fs)/S+fy;let a=x,v=0;for(let i=0;i<2;i++){lift(a,d,bow);const h=hypot(1,tilt);v=(y-sag)*h;a=x+tilt/h*v}
    const c=one?one.c:M-d*(M-C1)/D,own=R[1]**2/n[1].r**2;
    if(!one){const p=dot(n[0],a-c,v,tail,P[0]),q=dot(n[1],c+d-a,v,tail,P[1]);tint=p<q?0:own;return min(p,q)*S}
    const la=hypot(a-c,v)||1e-6,lb=hypot(a-c-d,v)||1e-6,k=one.k,p=la-one.r1*(1+ripple(P[0],(a-c)/la)),q=lb-n[1].r*(1+ripple(P[1],(c+d-a)/lb)),z=hypot(a-cl(a,c,c+d),v)-one.w,m=min(p,q,z);
    let e=m-k*log(exp((m-p)/k)+exp((m-q)/k)+exp((m-z)/k));if(one.b)e=mix(e,min(dot(n[0],a-c,v,one.T,P[0]),dot(n[1],c+d-a,v,one.T,P[1])),one.b);
    tint=own*mix(sm(a,one.seam-one.soft,one.seam+one.soft),.38,ink);return e*S}
  let wet=[];
  let e=0,amber=0,all=0;const add=(q,t)=>{if(q>40)return;e+=exp(-q/K);const g=exp(-max(q,-14)/9);all+=g;amber+=g*t};
  function field(px,py){const x=(px-ox)/u,y=(py-oy)/u,m=marks(x,y);if(!wet.length&&!bits.length)return m*u;
    const t=tint;e=amber=all=0;if(m>40){e=exp(-m/K);all=1e-9;amber=t*1e-9}else add(m,t);
    for(const l of wet){const X=x-l.hx-l.x,Y=y-l.hy-l.y;if(l.melt<1){const c=cos(l.a),s=sin(l.a),g=l.sdf.at(l.hx+X*c+Y*s,l.hy+Y*c-X*s),r=sqrt(l.sdf.area/PI);add(l.melt?mix(g,hypot(X,Y)-r*(1-sm(l.melt,.5,1)),sm(l.melt,0,.6)):g,0)}
      if(l.tie>=0){const o=P[l.tie],vx=o.x-l.hx-l.x,vy=o.y-l.hy-l.y,s=cl((X*vx+Y*vy)/(vx*vx+vy*vy||1));add(hypot(X-vx*s,Y-vy*s)-l.neck,l.tie*(R[1]/n[1].r)**2*s)}}
    for(const b of bits)add(hypot(x-b.x,y-b.y)-b.r,b.t);
    tint=amber/all;return-K*log(e)*u}
  function draw(){place();shape();const B=[],box=(x,y,a,b=a)=>B.push([ox+(x-a)*u,oy+(y-b)*u,ox+(x+a)*u,oy+(y+b)*u]);
    const[p,q]=P;if(joined)box((p.x+q.x)/2,(p.y+q.y)/2,abs(p.x-q.x)/2+p.r+q.r+20,abs(p.y-q.y)/2+p.r+q.r+20);else P.forEach((o,i)=>box(o.x,o.y,max(o.r*1.45,n[i].L*S*tail)+6));
    wet=L.filter(l=>l.wet);for(const l of wet){box(l.hx+l.x,l.hy+l.y,hypot(l.w,l.h)+8);if(l.tie>=0){const o=P[l.tie],x=l.hx+l.x,y=l.hy+l.y;box((x+o.x)/2,(y+o.y)/2,abs(x-o.x)/2+16,abs(y-o.y)/2+16)}}for(const b of bits)box(b.x,b.y,b.r+4);
    S2.draw(field,()=>tint,B);
    for(const l of L){l.p.style.visibility=l.wet?'hidden':'';l.p.setAttribute('transform',`translate(${f(l.x)} ${f(l.y)}) rotate(${f(l.a*180/PI)} ${f(l.hx)} ${f(l.hy)})`)}}

  /* ---------- the motion ---------- */
  const pull=(o,x,y,k,c,h)=>{o.vx+=(k*(x-o.x)-c*o.vx)*h;o.vy+=(k*(y-o.y)-c*o.vy)*h;o.x+=o.vx*h;o.y+=o.vy*h};
  const splash=(x,y,r,t,vx=0,vy=0)=>bits.push({x,y,r,t,vx,vy});
  function step(h){
    const[p,q]=P;place();n=P.map((o,i)=>{const g=kg(i),r=g?sqrt(R[i]**2+g):R[i];o.r=S*r;return g?neck(r):N[i]});
    const s=hypot(q.x-p.x,q.y-p.y)||1,ux=(q.x-p.x)/s,uy=(q.y-p.y)/s,tips=reach(),wide=1.07*(tips+GAP);wave+=h;loose=joined&&!merge&&!P.includes(held)?loose+h:0;
    if(merge&&(merge-=h)<=0){merge=keep?h:0;if(!merge){kick(p,2,2.5);kick(q,2,2.5)}}
    const mx=(p.hx*R[0]**2+q.hx*R[1]**2)/(R[0]**2+R[1]**2),my=(p.hy+q.hy)/2;
    P.forEach((o,i)=>{const e=i?1:-1;
      if(o===held)pull(o,grip.x,grip.y,900,52,h);
      else if(merge)pull(o,mx,my,420,34,h);
      else if(loose)pull(o,o.hx+e*D*S*.16,o.hy,12+420*loose*loose,5,h);            // still one drop: apart slowly, then faster, until the neck breaks
      else{const lean=P[1-i]===held?cl((s-D*S)*.16,-20,34):0;pull(o,o.hx-e*ux*lean,o.hy-e*uy*lean,150,10,h)}
      const v=hypot(o.vx,o.vy)||1,c=(o.vx*ux+o.vy*uy)/v;wobble(o,o.r*u,h,[cl(v/2600/S,0,.13)*(2*c*c-1),0,0])});
    place();
    if(!joined&&(held||merge)&&d<=tips*tail){joined=true;met=false;kick(p,3,2.5);kick(q,3,2.5)}
    else if(joined&&d>=wide){joined=false;tail=SNAP;vt=-8.5;wave=0;p.vx-=ux*90*S;p.vy-=uy*90*S;q.vx+=ux*130*S;q.vy+=uy*130*S;kick(p,2,-3);kick(q,2,-4);kick(p,3,-3);kick(q,3,-3);
      const t=n[0].L/tips,x=p.x+ux*s*t,y=p.y+uy*s*t;splash(x-4*S,y,3.6*S,0,-ux*30,-70*S);splash(x+5*S,y,2.4*S,1,ux*50,-40*S)}
    if(joined){const near=d<16;if(near&&!met){met=true;for(const o of P){const v=hypot(o.vx,o.vy);kick(o,2,-min(6,2+v/160/S));kick(o,4,2)}}ink=near?min(1,ink+3.2*h):ink*exp(-h*3.5)}else ink=0;
    vt+=(-330*(tail-1-.32*cl((d-D)/150))-13*vt)*h;tail+=vt*h;if(!joined&&!held)tail=min(tail,max(.7,(d-3)/tips));
    for(const b of bits){b.vy+=620*h;b.x+=b.vx*h;b.y+=b.vy*h;b.r-=(2.5+b.r)*h}bits=bits.filter(b=>b.r>.5);
    const inside=L.filter(l=>l.in>=0);
    if(held||merge)spit=.2;else if(inside.length&&(spit-=h)<=0){                 // let go, and the drop gives its letters back one by one
      const l=inside.reduce((a,b)=>b.when>a.when?b:a),o=P[l.in];spit=.13;l.tie=l.in;l.in=-1;l.neck=9;const x=l.hx-o.x,y=l.hy-o.y,g=hypot(x,y)||1;l.vx=x/g*300;l.vy=y/g*300-90;kick(o,2,2.4);kick(o,3,1.6)}
    L.forEach((l,i)=>{
      const at=.03+i*.05;if(wave>=at&&wave-h<at){l.vy-=230;l.va+=(i%2?1:-1)*2.4}      // the snap runs through the word
      if(l===held)pull(l,grip.x,grip.y,700,42,h);
      else if(l.in>=0){const o=P[l.in];pull(l,o.x-l.hx,o.y-l.hy,520,30,h)}
      else{let x=0,y=0;for(const n of[L[i-1],L[i+1]])if(n&&n.in<0&&n.tie<0&&l.tie<0){x+=.3*n.x;y+=.3*n.y}pull(l,x,y,l.melt?130:190,l.melt?17:9,h)}
      l.melt=cl(l.melt+(l.in>=0?3.4:-2.6)*h);l.va+=(-150*(l.a-cl(l.vx*.0006,-.5,.5))-8*l.va)*h;l.a+=l.va*h;l.wet=false;if(!play)return;
      const cx=l.hx+l.x,cy=l.hy+l.y;
      if(l.tie>=0){const o=P[l.tie],g=hypot(cx-o.x,cy-o.y)-o.r*.7;far=min(75,.8*(hypot(l.hx-o.hx,l.hy-o.hy)-o.r*.7));l.neck=mix(9,1.2,cl(g/far));if(g>far){const x=(cx+o.x)/2,y=(cy+o.y)/2;splash(x,y,3,l.tie*.7,0,-40);kick(o,3,1.5);l.tie=-1}l.wet=true}
      if(l.in>=0||l.melt)l.wet=true;
      if(l.in<0&&l.tie<0)P.forEach((o,j)=>{const nx=o.x-cl(o.x,cx-l.w,cx+l.w),ny=o.y-cl(o.y,cy-l.h,cy+l.h),g=hypot(nx,ny);if(g>o.r+22||l.in>=0)return;
        if(l===held||o===held){texture(l);l.wet=true;                             // touching: surface tension draws them together, then the letter melts in
          if(hypot(cx-o.x,cy-o.y)<o.r+l.w*.3){l.in=j;l.when=performance.now()+i;kick(o,2,3);kick(o,3,2);if(l===held){held=o;grip.x+=l.hx;grip.y+=l.hy}}
          else if(g<o.r+6&&l!==held){l.vx+=(o.x-cx)*9*h;l.vy+=(o.y-cy)*9*h}}
        else if(g<o.r+9){                                                                // a drop on its way home shoves a letter aside
          const wx=g>.5?-nx/g:0,wy=g>.5?-ny/g:o.y>cy?-1:1,push=min((o.r+9-g)*40,1500)*h*9;l.vx+=wx*push;l.vy+=wy*push;l.va+=cl((o.x-cx)/l.w,-1,1)*wy*push*.012}})})}
  const quiet=()=>!held&&!merge&&!joined&&wave>.5&&!bits.length&&abs(tail-1)+abs(vt)<.02&&P.every(o=>abs(o.x-o.hx)+abs(o.y-o.hy)<.3&&hypot(o.vx,o.vy)<3&&flat(o))&&L.every(l=>l.in<0&&l.tie<0&&!l.melt&&abs(l.x)+abs(l.y)<.3&&hypot(l.vx,l.vy)<3&&abs(l.a)+abs(l.va)<.02);
  function frame(now){let dt=min(.034,(now-(last||now-16))/1000);last=now;while(dt>0){const h=min(dt,1/120);step(h);dt-=h}
    if(quiet()){rest();return}draw();raf=requestAnimationFrame(frame)}
  const go=()=>{if(!raf){room();show(true);draw();raf=requestAnimationFrame(frame)}},tap=()=>{if(!merge&&!joined){merge=.46;go()}};
  layout();addEventListener('resize',()=>{if(raf)rest()});if(play)small.addEventListener('change',layout);
  const api={press(hold){keep=hold;tap()},release(){keep=false},get busy(){return!!raf}};if(!play)return api;

  /* ---------- hands ---------- */
  const at=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const pick=e=>{const c=at(e),o=P.map(o=>[hypot(c.x-o.x,c.y-o.y)-o.r,o]).sort((a,b)=>a[0]-b[0])[0];
    return[o[0]<10?o[1]:L.find(l=>l.in<0&&abs(c.x-l.hx-l.x)<l.w+3&&abs(c.y-l.hy-l.y)<l.h+8),c]};
  let off,down;const aim=c=>{const o=P.includes(held)?{x:0,y:0,r:held.r}:{x:held.hx,y:held.hy,r:held.h};   // a piece stays within the canvas
    grip={x:cl(c.x+off.x+o.x,-ox/u+o.r,(cw-ox)/u-o.r)-o.x,y:cl(c.y+off.y+o.y,-oy/u+o.r,(ch-oy)/u-o.r)-o.y}};
  svg.addEventListener('touchstart',e=>{if(pick(e.changedTouches[0])[0])e.preventDefault()},{passive:false});    // a finger on a piece moves the piece, not the page
  svg.addEventListener('pointerdown',e=>{if(held||e.button)return;const[o,c]=pick(e);if(!o)return;go();held=o;off={x:o.x-c.x,y:o.y-c.y};grip={x:o.x,y:o.y};down={x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId,far:false,o};svg.setPointerCapture(e.pointerId);svg.classList.add('held')});
  svg.addEventListener('pointermove',e=>{if(!held||e.pointerId!==down.id)return;if(held!==down.o){down.o=held;off={x:0,y:0}}aim(at(e));if(hypot(e.clientX-down.x,e.clientY-down.y)>6)down.far=true});
  const up=e=>{if(!held||e.pointerId!==down.id)return;const o=held;held=null;svg.classList.remove('held');if(e.type==='pointerup'&&!down.far&&e.timeStamp-down.t<400){if(P.includes(o))tap();else{o.vy-=420;o.va+=(Math.random()<.5?-1:1)*9}}go()};
  svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
  svg.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap()}});
  new IntersectionObserver((n,o)=>{if(n[0].isIntersecting){o.disconnect();tap();L.forEach((l,i)=>setTimeout(texture,900+i*60,l))}},{threshold:.9}).observe(svg);return api}
