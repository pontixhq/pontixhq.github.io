/* Everything on the landing page that moves without WebGL: menus, the report panel, the cards and the wire between the four moments. */
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
export function tiles(still){
  /* menus: a click always works, a mouse may also just point */
  const drops=$$('.drop'),set=(d,on)=>{d.classList.toggle('open',on);d.firstElementChild.setAttribute('aria-expanded',on)},shut=but=>drops.forEach(d=>d!==but&&set(d,false));
  drops.forEach(d=>{const b=d.firstElementChild;let wait,pointed=false;   // opened by pointing: the click that follows must not close it again
    b.onclick=()=>{if(pointed){pointed=false;return}shut(d);set(d,!d.classList.contains('open'))};
    d.onpointerenter=e=>{if(e.pointerType!=='mouse')return;clearTimeout(wait);if(!d.classList.contains('open'))pointed=true;shut(d);set(d,true)};
    d.onpointerleave=e=>{if(e.pointerType==='mouse'){pointed=false;wait=setTimeout(set,220,d,false)}};
    d.onfocusout=e=>{if(e.relatedTarget&&!d.contains(e.relatedTarget))set(d,false)};
    d.onkeydown=e=>{if(e.key==='Escape'){set(d,false);b.focus()}}});
  document.addEventListener('click',e=>{const d=e.target.closest('.drop');if(!d||e.target.closest('.sheet a'))shut()});

  /* the report panel */
  const box=$('.reader .tabs'),T=$$('button',box),S=$$('.screen pre');box.setAttribute('role','tablist');box.setAttribute('aria-label','Who reads the report');
  const pick=n=>T.forEach((t,i)=>{const on=i===n;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;S[i].hidden=!on});
  T.forEach((t,i)=>{t.setAttribute('role','tab');S[i].setAttribute('role','tabpanel');[...S[i].children].forEach((l,k)=>l.style.setProperty('--i',k));
    t.onclick=()=>pick(i);t.onkeydown=e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();const n=(i+d+T.length)%T.length;pick(n);T[n].focus()}}});
  pick(0);if(still)return;

  /* cards fall into place once, and their pictures only move while you can see them */
  const cards=$$('.tile');if(innerWidth>=620)cards.forEach(c=>{if(c.getBoundingClientRect().top>innerHeight)c.classList.add('up')});
  const drop=new IntersectionObserver(L=>{let n=0;for(const e of L)if(e.isIntersecting){drop.unobserve(e.target);e.target.style.transitionDelay=n++*70+'ms';e.target.classList.remove('up');setTimeout(()=>e.target.style.transitionDelay='',900)}},{threshold:.15});
  const live=new IntersectionObserver(L=>L.forEach(e=>e.target.classList.toggle('on',e.isIntersecting)),{threshold:.2});
  cards.forEach(c=>{drop.observe(c);live.observe(c)});$$('.belt').forEach(b=>live.observe(b));

  /* the wire: a drop runs along it as you scroll, stretched by its speed, and each moment lights up when it arrives */
  const track=$('.track'),drip=$('.drip'),stops=$$('.track li:not(.drip)');let raf=0,at=0,v=0,last=0,seen=false;
  const goal=()=>{const r=track.getBoundingClientRect(),h=innerHeight;return Math.min(1,Math.max(0,(h*.72-r.top)/(Math.max(r.height,h*.45))))};
  const run=now=>{const dt=Math.min(.034,(now-(last||now-16))/1000);last=now;const g=goal();v+=(90*(g-at)-17*v)*dt;at+=v*dt;
    const wide=matchMedia('(min-width:940px)').matches,b=track.getBoundingClientRect(),p=stops.map(s=>{const r=s.getBoundingClientRect();return wide?r.left-b.left:r.top-b.top}),end=wide?b.width-14:p[3]+20,x=at*end,s=Math.min(1.1,Math.abs(v)*1.4);
    drip.style.transform=wide?`translate(${x}px,0) scale(${1+s},${1/(1+s*.6)})`:`translate(0,${x}px) scale(${1/(1+s*.6)},${1+s})`;track.style.setProperty('--at',x+'px');
    stops.forEach((s,i)=>s.classList.toggle('on',x>=p[i]-2));
    if(seen&&(Math.abs(g-at)>.0005||Math.abs(v)>.001))raf=requestAnimationFrame(run);else raf=last=0};
  const kick=()=>{if(!raf&&seen)raf=requestAnimationFrame(run)};track.classList.add('moving');
  new IntersectionObserver(([e])=>{seen=e.isIntersecting;kick()}).observe(track);addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick)}
