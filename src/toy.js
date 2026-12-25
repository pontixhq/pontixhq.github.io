/* The flat name at the end of the page. Both dots and all six letters are on springs: pull one, let go, watch the rest follow.
   The dots join as soon as their tips touch, and break apart again at the same distance as the logo in the header. */
import {mark,lift,f,N1,N2,R1,R2,M,C1,D,DM,SNAP,Y} from './logo.js';
const {hypot,atan2,cos,sin,exp,min,max,abs,PI}=Math,cl=(v,a,b)=>max(a,min(b,v)),REACH=N1.L+N2.L;
export function toy(svg){
  const m=mark(svg,'pontix-toy'),paths=[...svg.querySelectorAll('.w path')],small=matchMedia('(max-width:700px)');
  const L=paths.map(p=>{const b=p.getBBox();return{p,hx:b.x+b.width/2,hy:b.y+b.height/2,w:b.width/2,h:b.height/2,x:0,y:0,a:0,vx:0,vy:0,va:0}});
  const P=[R1,R2].map(r=>({r,x:0,y:0,vx:0,vy:0,hx:0,hy:0}));
  let S=1,joined=false,merge=0,loose=0,tail=1,vt=0,sq=1,vs=0,turn=0,wave=9,held=null,grip=null,raf=0,last=0;
  const c1=d=>M-d*(M-C1)/D;
  /* wide screens keep the logo on one line, phones put the dots above the name, as wide as the name */
  function layout(){
    const x0=L[0].hx-L[0].w,x1=L[5].hx+L[5].w,s=small.matches;S=s?(x1-x0)/(D+R1+R2):1;
    const ox=s?(x0+x1)/2-S*(C1+(D+R2-R1)/2):0,oy=s?-160:0;
    P.forEach((p,i)=>{const x=i?C1+D:C1;p.hx=ox+S*x;p.hy=oy+S*(Y+lift(x,D,1)[0]);p.r=S*(i?R2:R1);p.x=p.hx;p.y=p.hy;p.vx=p.vy=0});
    svg.setAttribute('viewBox',s?`${f(x0-14)} -176 ${f(x1-x0+28)} 294`:'0 -4 572 110');joined=false;merge=0;place(D,1);m.rest()}
  /** lay the logo's own axis over the two dots, wherever they are */
  function place(d,bend){const a=c1(d),y1=lift(a,d,bend)[0],y2=lift(a+d,d,bend)[0],[p,q]=P;
    if(hypot(q.x-p.x,q.y-p.y)>3)turn=atan2(q.y-p.y,q.x-p.x)-atan2(y2-y1,max(d,.01));
    m.move(`translate(${f(p.x)} ${f(p.y)}) rotate(${f(turn*180/PI)}) scale(${S}) translate(${f(-a)} ${f(-Y-y1)})`)}
  /** distance along that axis: the straight distance less what the S bend adds */
  const along=()=>{const s=hypot(P[1].x-P[0].x,P[1].y-P[0].y)/S;let d=s;for(let i=0;i<4;i++){const a=c1(d),h=lift(a+d,d,1)[0]-lift(a,d,1)[0];d=Math.sqrt(max(0,s*s-h*h))}return d};
  const pull=(o,x,y,k,c,h)=>{o.vx+=(k*(x-o.x)-c*o.vx)*h;o.vy+=(k*(y-o.y)-c*o.vy)*h;o.x+=o.vx*h;o.y+=o.vy*h};
  function step(h){
    const[p,q]=P,s=hypot(q.x-p.x,q.y-p.y)||1,ux=(q.x-p.x)/s,uy=(q.y-p.y)/s;let d=along();wave+=h;loose=joined&&!merge&&!P.includes(held)?loose+h:0;
    if(merge&&(merge-=h)<=0){merge=0;vs=-3}
    const mx=(p.hx*R1*R1+q.hx*R2*R2)/(R1*R1+R2*R2),my=(p.hy+q.hy)/2;
    P.forEach((o,i)=>{const e=i?1:-1;
      if(o===held)pull(o,grip.x,grip.y,900,52,h);
      else if(merge)pull(o,mx,my,420,34,h);
      else if(loose)pull(o,o.hx+e*D*S*.16,o.hy,12+420*loose*loose,5,h);            // still one drop: apart slowly, then faster, until the neck breaks
      else{const lean=P[1-i]===held?cl((s-D*S)*.16,-20,34):0;pull(o,o.hx-e*ux*lean,o.hy-e*uy*lean,150,10,h)}});
    d=along();
    if(!joined&&(held||merge)&&d<=REACH*tail){joined=true;vs=1.5}
    else if(joined&&d>=DM){joined=false;tail=SNAP;vt=-8.5;sq=1.05;vs=-2.2;wave=0;p.vx-=ux*90*S;p.vy-=uy*90*S;q.vx+=ux*130*S;q.vy+=uy*130*S}
    vt+=(-330*(tail-1-.32*cl((d-D)/150,0,1))-13*vt)*h;tail+=vt*h;if(!joined&&!held)tail=min(tail,max(.7,(d-3)/REACH));
    vs+=(-300*(sq-1)-11*vs)*h;sq+=vs*h;
    L.forEach((l,i)=>{
      const at=.03+i*.05;if(wave>=at&&wave-h<at){l.vy-=230;l.va+=(i%2?1:-1)*2.4}      // the snap runs through the word
      if(l===held)pull(l,grip.x,grip.y,700,42,h);
      else{let x=0,y=0;for(const n of[L[i-1],L[i+1]])if(n){x+=.3*n.x;y+=.3*n.y}pull(l,x,y,190,9,h)}
      l.va+=(-150*(l.a-cl(l.vx*.0006,-.5,.5))-8*l.va)*h;l.a+=l.va*h;
      for(const o of P){const cx=l.hx+l.x,cy=l.hy+l.y,nx=o.x-cl(o.x,cx-l.w,cx+l.w),ny=o.y-cl(o.y,cy-l.h,cy+l.h),g=hypot(nx,ny);
        if(l===held||g>=o.r)continue;
        // a dot over a letter shoves it aside: straight away from the dot, or up or down when it sits right on top
        const wx=g>.5?-nx/g:0,wy=g>.5?-ny/g:o.y>cy?-1:1,push=min((o.r-g)*40,1500)*h*9;l.vx+=wx*push;l.vy+=wy*push;l.va+=cl((o.x-cx)/l.w,-1,1)*wy*push*.012}
    })}
  const quiet=()=>!held&&!merge&&!joined&&wave>.5&&abs(tail-1)+abs(vt)+abs(sq-1)+abs(vs)<.02&&P.every(o=>abs(o.x-o.hx)+abs(o.y-o.hy)<.3&&hypot(o.vx,o.vy)<3)&&L.every(l=>abs(l.x)+abs(l.y)<.3&&hypot(l.vx,l.vy)<3&&abs(l.a)+abs(l.va)<.02);
  function frame(now){let dt=min(.034,(now-(last||now-16))/1000);last=now;while(dt>0){const h=min(dt,1/120);step(h);dt-=h}
    if(quiet()){for(const o of P){o.x=o.hx;o.y=o.hy;o.vx=o.vy=0}for(const l of L){l.x=l.y=l.a=l.vx=l.vy=l.va=0;l.p.removeAttribute('transform')}place(D,1);m.rest();raf=last=0;return}
    const d=along();m.draw(joined,d,1,tail,sq);place(d,1);
    for(const l of L)l.p.setAttribute('transform',`translate(${f(l.x)} ${f(l.y)}) rotate(${f(l.a*180/PI)} ${f(l.hx)} ${f(l.hy)})`);raf=requestAnimationFrame(frame)}
  const go=()=>{raf||=requestAnimationFrame(frame)},tap=()=>{if(!merge&&!joined){merge=.46;go()}};
  const at=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const pick=e=>{const c=at(e),o=P.map(o=>[hypot(c.x-o.x,c.y-o.y)-o.r,o]).sort((a,b)=>a[0]-b[0])[0];
    return[o[0]<10?o[1]:L.find(l=>abs(c.x-l.hx-l.x)<l.w+3&&abs(c.y-l.hy-l.y)<l.h+8),c]};
  let off,down;
  svg.addEventListener('touchstart',e=>{if(pick(e.changedTouches[0])[0])e.preventDefault()},{passive:false});    // a finger on a piece moves the piece, not the page
  svg.addEventListener('pointerdown',e=>{if(held||e.button)return;const[o,c]=pick(e);if(!o)return;held=o;off={x:o.x-c.x,y:o.y-c.y};grip={x:o.x,y:o.y};down={x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId,far:false};svg.setPointerCapture(e.pointerId);svg.classList.add('held');go()});
  svg.addEventListener('pointermove',e=>{if(!held||e.pointerId!==down.id)return;const c=at(e);grip={x:c.x+off.x,y:c.y+off.y};if(hypot(e.clientX-down.x,e.clientY-down.y)>6)down.far=true});
  const up=e=>{if(!held||e.pointerId!==down.id)return;const o=held;held=null;svg.classList.remove('held');if(e.type==='pointerup'&&!down.far&&e.timeStamp-down.t<400){if(P.includes(o))tap();else{o.vy-=420;o.va+=(Math.random()<.5?-1:1)*9}}go()};
  svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
  svg.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tap()}});
  small.addEventListener('change',layout);layout();
  new IntersectionObserver((n,o)=>{if(n[0].isIntersecting){o.disconnect();tap()}},{threshold:.9}).observe(svg)}
