/* Previous and Next are the two dots of the logo. At the end of a page one drop splits and its halves run to the edges;
   the page you choose pulls the other half over, and they are one again when it opens. */
import {mark,axis,f,N1,N2,R1,R2,DM,SNAP} from './logo.js';
const {min,max,abs,hypot}=Math,REACH=N1.L+N2.L,S=.7,NS='http://www.w3.org/2000/svg';
export function pager(nav){
  const links=[nav.querySelector('.prev'),nav.querySelector('.next')],svg=document.createElementNS(NS,'svg'),P=[{r:R1*S,y:50,x:0,v:0},{r:R2*S,y:38,x:0,v:0}];
  svg.setAttribute('aria-hidden','true');svg.innerHTML='<path class="a" d="" fill="#eeecdf"/><path class="b" d="" fill="#e8a24e"/>'+['M7-9L-3 0L7 9','M-6-8L3 0L-6 8'].map(d=>`<path class="w" d="${d}" fill="none" stroke="#171b15" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  nav.prepend(svg);const m=mark(svg,'pontix-pager'),arrows=[...svg.querySelectorAll('.w')],lone=links.findIndex(l=>!l);
  if(lone>=0){svg.querySelector(lone?'.b':'.a').style.visibility='hidden';arrows[lone].style.display='none'}   // the first and last page have one way to go
  let W=0,joined=lone<0,out=false,t=0,tail=1,vt=0,sq=1,vs=0,turn=0,pull=-1,go=-1,raf=0,last=0;
  const home=i=>i?W-P[1].r-1:P[0].r+1;
  function size(){W=nav.clientWidth;svg.setAttribute('viewBox',`0 0 ${W} 88`);if(!out)P.forEach((p,i)=>p.x=i===lone?home(i):W/2);else if(go<0)P.forEach((p,i)=>{p.x=home(i);p.v=0});draw()}
  function step(h){t+=h;
    P.forEach((p,i)=>{let to=home(i),k=120,c=13;
      if(go>=0){if(lone<0){to=i===go?home(i):P[go].x;k=i===go?200:420;c=i===go?20:30}else{to=home(i)+(go?1:-1)*90;k=160;c=16}}
      else if(!out)to=p.x;
      else if(joined){to=home(i);k=8+900*t*t;c=6}                       // still one drop: slowly at first, then the neck gives way
      else if(pull>=0&&i!==pull)to+=(home(pull)-to)*.13;                 // the other dot leans towards the one you touch
      p.v+=(k*(to-p.x)-c*p.v)*h;p.x+=p.v*h});
    const a=axis(...P,S,turn),d=a.d;
    if(joined&&out&&go<0&&d>=DM){joined=false;tail=SNAP;vt=-8;vs=-2.2;nav.classList.remove('one')}
    else if(!joined&&go>=0&&lone<0&&d<=REACH*tail){joined=true;vs=2.4}
    const far=pull>=0||go>=0?1.45:1.18;vt+=(-300*(tail-far)-14*vt)*h;tail+=vt*h;if(!joined)tail=min(tail,max(.6,(d-3)/REACH));
    vs+=(-320*(sq-(pull>=0&&go<0?.95:1))-12*vs)*h;sq+=vs*h}
  function draw(){const a=axis(...P,S,turn);turn=a.turn;m.move(a.t);m.draw(joined,a.d,1,tail,sq);
    // each arrow rides on its dot, and is gone while the two are one
    const show=lone<0?max(0,min(1,(a.d-70)/60)):1;P.forEach((p,i)=>{arrows[i].setAttribute('transform',`translate(${f(p.x)} ${f(p.y)}) scale(${f(show)})`)})}
  const quiet=()=>out&&!joined&&go<0&&abs(vt)+abs(vs)<.02&&P.every((p,i)=>abs(p.v)<2&&(pull>=0&&i!==pull||abs(p.x-home(i))<.4));
  function frame(now){let dt=min(.034,(now-(last||now-16))/1000);last=now;while(dt>0){const h=min(dt,1/120);step(h);dt-=h}draw();if(quiet()){raf=last=0;return}raf=requestAnimationFrame(frame)}
  const wake=()=>{raf||=requestAnimationFrame(frame)},hold=i=>{if(go<0&&out){pull=i;wake()}};
  nav.classList.add('live','one');size();new ResizeObserver(()=>{if(nav.clientWidth!==W)size()}).observe(nav);
  new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();out=true;t=0;if(lone>=0)nav.classList.remove('one');wake()}},{rootMargin:'0px 0px -90px 0px'}).observe(svg);
  links.forEach((l,i)=>{if(!l)return;
    l.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&hold(i));l.addEventListener('pointerdown',()=>hold(i));l.addEventListener('focus',()=>l.matches(':focus-visible')&&hold(i));
    for(const n of['pointerleave','pointercancel','blur'])l.addEventListener(n,()=>hold(-1));
    l.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||go>=0)return;e.preventDefault();go=i;out=true;vs=-1.6;wake();setTimeout(()=>location.href=l.href,lone<0?430:260)})});
  // coming back with the browser's own button: the page is as you left it, so let the drop split again
  addEventListener('pageshow',e=>{if(e.persisted){go=pull=-1;joined=lone<0;out=true;t=0;P.forEach((p,i)=>{p.x=lone<0?W/2:home(i);p.v=0});wake()}})}
