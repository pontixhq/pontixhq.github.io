/* Everything on the landing page that moves without WebGL: menus, the report panel, the cards and the wire between the four moments. */
import {reveal,unfold} from './reveal.js';
import {kept,renamed,wire} from './drops.js';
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
  reveal();unfold();

  /* cards fall into place once, and their pictures only move while you can see them */
  const cards=$$('.tile');if(innerWidth>=620)cards.forEach(c=>{if(c.getBoundingClientRect().top>innerHeight)c.classList.add('up')});
  const drop=new IntersectionObserver(L=>{let n=0;for(const e of L)if(e.isIntersecting){drop.unobserve(e.target);e.target.style.transitionDelay=n++*70+'ms';e.target.classList.remove('up');setTimeout(()=>e.target.style.transitionDelay='',900)}},{threshold:.15});
  const live=new IntersectionObserver(L=>L.forEach(e=>e.target.classList.toggle('on',e.isIntersecting)),{threshold:.2});
  cards.forEach(c=>{drop.observe(c);live.observe(c)});const belt=new IntersectionObserver(L=>L.forEach(e=>e.target.classList.toggle('on',e.isIntersecting)));$$('.belt').forEach(b=>belt.observe(b));

  kept($('[data-scene=kept]'));renamed($('[data-scene=renamed]'));wire($('.track'),$$('.track li'))}
