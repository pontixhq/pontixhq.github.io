/* Previous and Next are two drops of water, in the colours of the logo's dots. One drop forms under the line, falls, and the
   impact splits it; the halves run to the edges and lie still. Choose a page and the other half flows over and into it. */
import {hypot,cl,mix,sm,waves,kick,flat,wobble,ripple,surface} from './water.js';
const {min,max,abs,exp,log}=Math,INK='#171b15',H=132,PAD=20,Y=66,SIZE=26,BREAK=92,THIN=2.1;
export function pager(nav){
  const links=[nav.querySelector('.prev'),nav.querySelector('.next')],lone=links.findIndex(l=>!l),two=lone<0;   // lone: the side the first or last page lacks
  const cv=document.createElement('canvas'),S=surface(cv),cx=S.cx;cv.setAttribute('aria-hidden','true');nav.prepend(cv);
  const P=[1,-1].map(dir=>({dir,r:0,x:0,y:Y,vx:0,...waves()})),[A,B]=P,own=two?P:[P[1-lone]],first=own[0],ONE=two?hypot(SIZE,SIZE):SIZE;
  let W=0,phase='wait',t=0,joined=false,met=false,ink=0,neck=THIN,soft=2.5,k=4.5,bits=[],go=-1,raf=0,last=0;
  const home=d=>PAD+(d===B?W-SIZE-1:SIZE+1),gap=()=>B.x-A.x;

  /* ---------- the shape: distances, melted together ---------- */
  let at=0,open=1;
  const ball=(d,x,y)=>{if(d.r<.5)return 1e3;const l=hypot(x-d.x,y-d.y)||1e-6;return l-d.r*(1+ripple(d,(x-d.x)/l))};
  const line=(x,y,x1,y1,x2,y2,w)=>{const ux=x2-x1,uy=y2-y1,s=cl(((x-x1)*ux+(y-y1)*uy)/(ux*ux+uy*uy||1));return hypot(x-x1-ux*s,y-y1-uy*s)-w};
  function field(x,y){at=x;let e=exp(-ball(A,x,y)/k)+exp(-ball(B,x,y)/k);
    if(joined)e+=exp(-line(x,y,A.x,A.y,B.x,B.y,neck)/k);
    if(phase==='hang'){e+=exp(-(y+1)/k);if(neck>.3)e+=exp(-line(x,y,first.x,-6,first.x,first.y,neck)/k)}
    for(const b of bits)e+=exp(-(hypot(x-b.x,y-b.y)-b.r)/k);
    return e>1e-30?-k*log(e):1e3}
  const tint=()=>!two?1-lone:mix(open/(1+exp(cl((A.x+B.x-2*at)/soft,-30,30))),.42,ink);
  function draw(){open=joined&&go<0?sm(gap(),4,34):1;S.draw(field,tint,[[0,0,W+2*PAD,H]]);
    // each arrow rides on its drop and shrinks while the two are one; the way you chose keeps its arrow
    cx.lineWidth=3.6;cx.lineCap=cx.lineJoin='round';cx.strokeStyle=INK;
    for(const d of own){const s=phase!=='run'?0:min(d.r/SIZE,go>=0?(d===P[go]?1:sm(gap(),40,100)):two?sm(gap(),60,130):sm(t,.08,.3)),q=-d.dir;if(s<.05)continue;
      cx.beginPath();cx.moveTo(d.x-q*3*s,d.y-8.5*s);cx.lineTo(d.x+q*5.5*s,d.y);cx.lineTo(d.x-q*3*s,d.y+8.5*s);cx.stroke()}}

  /* ---------- the motion ---------- */
  function step(h){t+=h;const o=first;
    for(const b of bits){b.vy+=1500*h;b.y+=b.vy*h;b.x+=b.vx*h;b.r-=9*h}bits=bits.filter(b=>b.r>.6);
    if(phase==='hang'){                                              // it swells under the line until its weight pulls it off
      const u=cl(t/.42);o.r=ONE*mix(.25,1,sm(u,0,.85));o.y=mix(-ONE*.2,ONE*.86,u*u)+max(0,t-.42)*150;neck=mix(ONE*.8,.2,sm(t,.2,.56));wobble(o,o.r,h,[-.09*sm(u,.4,1),0,0]);
      if(t>.56){phase='fall';t=0;o.vy=170;kick(o,2,3);bits.push({x:o.x,y:5,r:2.6,vx:0,vy:0})}return}
    if(phase==='fall'){o.vy+=2300*h;o.y+=o.vy*h;o.r=ONE;wobble(o,o.r,h,[-.05,0,0]);
      if(o.y>=Y){o.y=Y;t=0;phase='run';kick(o,2,9);kick(o,4,3);
        if(two){Object.assign(B,{x:A.x+1,r:SIZE,vx:170,a:[...A.a],v:[...A.v]});joined=true;neck=SIZE;A.vx=-170}else nav.classList.remove('one')}return}
    if(phase!=='run')return;
    for(const d of own){let to=home(d),K=95,c=13.5,want=[0,0,0];const out=-d.dir;
      if(go>=0&&two){
        if(d===P[go]){if(joined)to+=d.dir*(ONE-SIZE+5);K=200;c=joined?26:19;want=joined?want:[.1*sm(200-gap(),0,120),.06*d.dir*sm(200-gap(),0,120),0]}    // it bulges towards what is coming
        else{to=P[go].x;K=120+1500*t;c=joined?26:11;const s=cl(d.vx*d.dir/1900,0,.2);want=[s,-s*.2*d.dir,0]}}
      else if(go>=0){to+=out*(SIZE+PAD);K=150;c=10;want=[.22*sm(t,0,.12),-.05*out,0];d.r=SIZE*(1-sm(t,.17,.4));if(t>.16&&!met){met=true;bits.push({x:d.x-out*SIZE*1.15,y:d.y+1,r:3.4,vx:out*40,vy:-120})}}
      else if(joined){K=40+700*t*t;c=6;want=[.12,0,0]}                // thick at first, then the neck gives way
      d.vx=cl(d.vx+(K*(to-d.x)-c*d.vx)*h,-1900,1900);d.x+=d.vx*h;wobble(d,d.r,h,want)}
    if(!two)return;
    const d=gap(),sum=mix(SIZE,ONE,1-cl(d/SIZE/2));
    if(go>=0){
      if(!joined&&d<=2*SIZE+18){joined=true;neck=THIN;kick(P[go],3,1.6*P[go].dir);kick(P[1-go],3,1.6*P[1-go].dir)}    // close enough to touch, and surface tension does the rest
      if(joined){neck=min(SIZE*.95,neck+(60+900*neck/SIZE)*h);soft=min(70,soft+95*h);if(met)ink=min(1,ink+3.2*h);k=min(9,k+30*h);
        if(!met&&d<14){met=true;const v=abs(P[1-go].vx);for(const q of P)q.vx*=.12;kick(A,2,-min(7,v/130));kick(A,3,2*(go?1:-1));kick(A,4,1.5);B.v=[...A.v]}}
      A.r=sum}
    else if(joined){neck=mix(SIZE*.95,THIN*.6,sm(d,22,BREAK*.92));A.r=sum;
      if(d>BREAK){joined=false;for(const q of P){kick(q,2,-3);kick(q,3,3*q.dir)}                                       // the neck breaks into beads
        const x=(A.x+B.x)/2;bits.push({x:x-9,y:Y,r:2.4,vx:-30,vy:-60},{x,y:Y,r:3.6,vx:0,vy:-90},{x:x+9,y:Y-1,r:2.1,vx:30,vy:-50});nav.classList.remove('one')}}}
  const calm=()=>phase==='wait'||phase==='run'&&!joined&&go<0&&!bits.length&&own.every(d=>abs(d.vx)<2&&abs(d.x-home(d))<.4&&flat(d));
  function frame(now){let dt=min(.034,(now-(last||now-16))/1000);last=now;while(dt>0){const h=min(dt,1/240);step(h);dt-=h}draw();if(calm()){raf=last=0;return}raf=requestAnimationFrame(frame)}
  const wake=()=>{raf||=requestAnimationFrame(frame)};
  function rest(){phase='run';t=1;joined=met=false;ink=0;k=4.5;soft=2.5;go=-1;bits=[];for(const d of own)Object.assign(d,{r:SIZE,x:home(d),y:Y,vx:0},waves());nav.classList.remove('one')}
  function size(){W=nav.clientWidth;S.size(W+2*PAD,H);if(phase!=='wait'&&go<0)rest();draw()}
  nav.classList.add('live','one');size();new ResizeObserver(()=>{if(nav.clientWidth!==W)size()}).observe(nav);
  new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)&&phase==='wait'){o.disconnect();phase='hang';t=0;first.x=two?PAD+W/2:home(first);first.y=-20;wake()}},{rootMargin:'0px 0px -60px 0px',threshold:.7}).observe(cv);
  links.forEach((l,i)=>l?.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||go>=0)return;e.preventDefault();if(phase!=='run'||joined)rest();go=i;met=false;t=0;kick(P[i],2,two?3:-3);wake();setTimeout(()=>location.href=l.href,two?700:400)}));
  // back with the browser's own button: the page is as you left it, so the drops are too
  addEventListener('pageshow',e=>{if(e.persisted){rest();for(const d of own)kick(d,2,3);wake()}})}
