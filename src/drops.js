/* Water in the cards and on the wire between the four moments. */
import {hypot,cl,mix,sm,waves,kick,flat,wobble,ripple,surface,written} from './water.js';
const {exp,log,sqrt,sin,min,max,abs,PI}=Math;
/** a canvas over `host` that only runs while it can be seen; step says whether there is more to come */
function sheet(host,fit,step,draw,mode){const cv=document.createElement('canvas'),S=surface(cv);cv.className='wet';cv.setAttribute('aria-hidden','true');host.append(cv);let raf=0,last=0,seen=false,W=0,H=0;
  const size=()=>{W=host.clientWidth;H=host.clientHeight;if(!W||!H)return;S.size(W,H,mode);fit(W,H);draw(S)};
  const frame=now=>{let dt=min(.034,(now-(last||now-16))/1000),more=true;last=now;while(dt>0){const h=min(dt,1/120);more=step(h);dt-=h}draw(S);if(seen&&more!==false)raf=requestAnimationFrame(frame);else raf=last=0};
  const wake=()=>{if(!raf&&seen&&W)raf=requestAnimationFrame(frame)};
  new ResizeObserver(()=>{if(host.clientWidth!==W||host.clientHeight!==H){size();wake()}}).observe(host);new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen&&!W)size();wake()}).observe(host);return wake}
const ball=(d,x,y,r=d.r)=>{const l=hypot(x-d.x,y-d.y)||1e-6;return l-r*(1+ripple(d,(x-d.x)/l))};
const seg=(x,y,x1,y1,x2,y2,w)=>{const ux=x2-x1,uy=y2-y1,s=cl(((x-x1)*ux+(y-y1)*uy)/(ux*ux+uy*uy||1));return hypot(x-x1-ux*s,y-y1-uy*s)-w};

/* a drop that keeps jumping at the ways out of the box, and never gets through */
export function kept(art){
  const doors=[...art.querySelectorAll('.leds li')],R=15,G=1500,d={r:R,x:0,y:0,vx:0,vy:0,...waves()};let wall=0,ground=0,x0=0,n=0,t=0,mode='sit',bits=[],Y=[];
  art.classList.add('drawn');
  const aim=()=>{const T=.5,yy=Y[n];d.vx=(wall-R-d.x)/T;d.vy=(yy-d.y-.5*G*T*T)/T;kick(d,2,4)};
  sheet(art,(w,h)=>{const a=art.getBoundingClientRect(),l=doors[0].parentElement.getBoundingClientRect();wall=l.left-a.left-2;ground=l.bottom-a.top-5;art.style.setProperty('--floor',a.bottom-l.bottom+'px');x0=min(R+7,wall*.4);Y=doors.map(e=>{const r=e.getBoundingClientRect();return r.top-a.top+r.height/2});if(mode==='sit'){d.x=x0;d.y=ground-R}},h=>{
    t+=h;const sit=ground-R;
    if(mode==='sit'){wobble(d,R,h,[t>.45?.2:0,0,0]);if(t>.7){mode='fly';aim()}}                       // it crouches, then jumps
    else if(mode==='fly'){d.vy+=G*h;d.x+=d.vx*h;d.y+=d.vy*h;const s=cl(hypot(d.vx,d.vy)/2600,0,.2);wobble(d,R,h,[abs(d.vx)>abs(d.vy)?s:-s,0,0]);
      if(d.x>=wall-R){mode='slide';t=0;d.x=wall-R*.72;d.a=[-.1,.03,0];d.v=[-7,1,0];const o=doors[n];o.classList.add('hit');setTimeout(()=>o.classList.remove('hit'),420);for(let i=0;i<4;i++)bits.push({x:wall-5,y:d.y-8+i*5,r:2.2+i%2,vx:-70-i*45,vy:-190+i*80})}}
    else if(mode==='slide'){d.vy=t<.16?20:d.vy+G*.8*h;d.y+=d.vy*h;d.x+=(wall-R-3-d.x)*(1-exp(-h*7));wobble(d,R,h,[t<.16?-.24:-.08,0,0]);if(d.y>=sit){d.y=sit;mode='back';t=0;kick(d,2,8)}}
    else{d.vx+=(70*(x0-d.x)-13*d.vx)*h;if(t<.2)d.vx*=.9;d.x+=d.vx*h;wobble(d,R,h,[cl(abs(d.vx)/900,0,.18),0,0]);if(t>.6&&abs(d.x-x0)<1&&abs(d.vx)<8){mode='sit';t=0;n=(n+1)%doors.length}}
    for(const b of bits){b.vy+=G*h;b.x+=b.vx*h;b.y+=b.vy*h;if(b.y>ground-2){b.y=ground-2;b.vx*=.9;b.r-=4*h}}bits=bits.filter(b=>b.r>.6)},
  S=>S.draw((x,y)=>{const k=4;let e=exp(-ball(d,x,y)/k);if(mode==='sit'||mode==='back')e+=exp(-seg(x,y,d.x-R*.3,ground-3,d.x+R*.3,ground-3,2)/k);if(mode==='slide')e+=exp(-seg(x,y,wall-1,Y[n],wall-1,max(Y[n],d.y),1.2)/k);for(const b of bits)e+=exp(-(hypot(x-b.x,y-b.y)-b.r)/2.5);return e>1e-30?max(-k*log(e),x-wall,y-ground):99},()=>1,
    [[d.x-R*2.2,d.y-R*2.2,wall+2,ground+3],[0,0,wall+2,ground+3]]))}

/* a drop swallows the old name on its way out, and leaves the new one on its way back. The old name stays above it, struck through,
   and the next example slides in from below, so nothing changes unseen */
export function renamed(art){
  const NAMES=[['users','user_ids','a field of res.groups','high'],['hr.contract','hr.version','a model','medium'],['web_editor','html_editor','a module','high']],top=art.querySelector('.was'),low=art.querySelector('.sure');
  const d={r:9,x:-40,y:0,...waves()},words={};let W=0,H=0,size=26,i=0,t=0,X=-60,phase='read',old,neu,text,tone=0,at=0;
  const word=s=>words[s]||=written(s,`700 ${size}px M,monospace`,size),all=()=>[top,art.querySelector('.wet'),low],
    slide=(e,a,b,duration,delay=0)=>e.animate([a,b].map(y=>({transform:`translateY(${y}px)`,opacity:y?0:1})),{duration,delay,fill:'both',easing:b?'cubic-bezier(.5,0,.9,.5)':'cubic-bezier(.2,1.3,.4,1)'}),
    was=()=>{const s=document.createElement('s');s.textContent=NAMES[i][0];top.append(', was ',s);slide(s,8,0,380);slide(low,14,0,420,650)},
    say=()=>{top.textContent=NAMES[i][2];low.textContent='confidence: '+NAMES[i][3];old=word(NAMES[i][0]);neu=word(NAMES[i][1]);text=old;tone=0};
  document.fonts.load('700 26px M').then(()=>sheet(art,(w,h)=>{W=w;H=h;size=min(40,w/7.7);for(const k in words)delete words[k];d.y=h/2-2;for(const e of all())e?.getAnimations().forEach(a=>a.cancel());low.style.opacity=0;phase='read';t=0;say()},h=>{
    t+=h;const full=q=>sqrt(64+q.area*.8/PI);
    if(phase==='read'){d.x=X=-60;if(t>1.5){phase='eat';t=0}}
    else if(phase==='eat'){const u=t/1.05,x=mix(-26,old.w+40,u*u*(3-2*u));d.vx=(x-d.x)/h;d.x=X=x;d.r=mix(8,full(old),sm(x,0,old.w));if(u>=1){phase='turn';t=0;kick(d,2,-9);kick(d,3,5);text=neu;tone=1}}
    else if(phase==='turn'){d.vx=0;d.x+=(max(old.w,neu.w)+26-d.x)*(1-exp(-h*9));X=1e3;if(t>.42){phase='write';t=0;d.from=d.x;was()}}
    else if(phase==='write'){const u=t/1.05,x=mix(d.from,-34,u*u*(3-2*u));d.vx=(x-d.x)/h;d.x=X=x;d.r=mix(full(neu),7,1-sm(x,0,neu.w));if(u>=1){phase='hold';t=0;X=-60}}
    else if(phase==='hold'){if(t>2.1){phase='leave';t=0;all().forEach((e,n)=>slide(e,0,-26,240,n*50))}}
    else if(t>.38){phase='read';t=0;i=(i+1)%NAMES.length;say();d.x=X=-60;all().slice(0,2).forEach((e,n)=>slide(e,30,0,460,n*90))}
    const s=cl(abs(d.vx||0)/1900,0,.2);wobble(d,d.r,h,[phase==='turn'?0:s,0,0]);d.dy=sin(t*9)*(phase==='eat'||phase==='write'?2.2:0)},
  S=>{const y0=d.y,moving=phase==='eat'||phase==='turn'||phase==='write';S.draw((x,y)=>{const k=2.6,a=max(text.at(x,y-y0),X-x);let e=a<30?exp(-a/k):0;at=0;if(moving){const l=hypot(x-d.x,y-y0-(d.dy||0))||1e-6,b=l-d.r*(1+ripple(d,(x-d.x)/l)),q=exp(-b/k);at=1/(1+exp(cl((b-a)/5,-20,20)));e+=q}return e>1e-30?-k*log(e):99},()=>moving?mix(tone,1,at):tone,
    [[max(0,X-4),y0-size,text.w+4,y0+size],[d.x-d.r*1.5,y0-d.r*1.5,d.x+d.r*1.5,y0+d.r*1.5]])},'fine'));art.classList.add('drawn')}

/* the wire: it fills as you scroll, and the drop at its end merges with every moment it reaches */
export function wire(track,stops){
  const host=document.createElement('li');host.className='drip';host.setAttribute('role','presentation');host.setAttribute('aria-hidden','true');track.append(host);track.classList.add('moving');
  const wide=matchMedia('(min-width:940px)'),R=9.5,O=22,d={r:R,p:0,speed:0,...waves()},N=stops.map(()=>({r:0,...waves(),on:false}));let P=[],end=1,flatWay=true,b={};
  const goal=()=>{const r=track.getBoundingClientRect(),h=innerHeight;return cl((h*.74-r.top)/max(r.height,h*.42))};
  const wake=sheet(host,(w,h)=>{flatWay=wide.matches;const a=host.getBoundingClientRect();P=stops.map(s=>{const r=s.getBoundingClientRect();return(flatWay?r.left-a.left:r.top-a.top+(3))+9.5});end=flatWay?w-O:P[P.length-1];track.style.setProperty('--tail',flatWay?'0px':track.offsetHeight-end+12+'px')},h=>{
    const to=mix(P[0],end,goal());d.speed=cl(d.speed+(70*(to-d.p)-14*d.speed)*h,-1500,1500);d.p=max(P[0],d.p+d.speed*h);wobble(d,R,h,[cl(abs(d.speed)/1500,0,.26),0,0]);
    N.forEach((n,i)=>{const on=d.p>=P[i]-4;if(on!==n.on){n.on=on;stops[i].classList.toggle('on',on);if(on){kick(n,2,7);kick(d,2,-5)}else kick(d,2,4)}n.r+=((on?R+1:0)-n.r)*(1-exp(-h*11));wobble(n,R,h)});
    return abs(to-d.p)>.2||abs(d.speed)>2||!flat(d)||N.some(n=>!flat(n)||abs(n.r-(n.on?R+1:0))>.05)},
  S=>{const c=O-.5,p0=P[0],way=(s,n)=>{const k=5;let e=exp(-(hypot(s-cl(s,p0,d.p),n)-1.7)/2.2);const near=(o,q,r)=>{if(r<.6)return;const u=s-q,l=hypot(u,n)||1e-6,v=l-r*(1+ripple(o,u/l));if(v<30)e+=exp(-v/k)};near(d,d.p,R);N.forEach((o,i)=>near(o,P[i],o.r));return e>1e-30?-2.6*log(e):99};
    const box=(a,b)=>flatWay?[a,0,b,2*O]:[0,a,2*O,b];S.draw((x,y)=>flatWay?way(x,y-c):way(y,x-c),()=>1,[box(p0-O,d.p+O),...P.filter((_,i)=>N[i].r>.6).map(q=>box(q-O,q+O))])},'fine');
  addEventListener('scroll',wake,{passive:true})}
