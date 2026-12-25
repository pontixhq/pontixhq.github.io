/* Things arrive as you scroll to them, once: headings word by word, rows one after the other, the keys beside the questions get pressed.
   Only what is below the screen when the page opens is held back, so nothing flashes and links to a section still work. */
const $$=(s,e=document)=>[...e.querySelectorAll(s)];
const WHAT='.lead,.report #rows li,.tabs button,.screen,.lane>h3,.lane>p,.count,#fam li,.fit>div,.stat,.limits li,.ask details,.steps>div,.next li,.cols4>div,.split .lead,#chip,.track li:not(.drip)>*,.end .hint';
export function reveal(){
  const below=e=>e.getBoundingClientRect().top>innerHeight*.96;
  for(const h of $$('main h2')){if(!below(h))continue;h.replaceChildren(...h.textContent.split(' ').flatMap((w,i)=>{const s=document.createElement('span');s.className='word';s.textContent=w;s.style.setProperty('--i',i);return i?[' ',s]:[s]}));h.classList.add('wait')}
  const list=$$(WHAT).filter(below);list.forEach(e=>e.classList.add('wait'));
  const io=new IntersectionObserver(L=>{let n=0;for(const e of L.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top||a.boundingClientRect.left-b.boundingClientRect.left)){const t=e.target,d=t.matches('h2')?0:n++*70;io.unobserve(t);
      t.style.setProperty('--d',d+'ms');t.classList.replace('wait','come');if(t.matches('.stat'))count(t.querySelector('strong'),d);setTimeout(()=>{t.classList.remove('come');t.style.removeProperty('--d')},d+1700)}},{rootMargin:'0px 0px -7% 0px'});
  $$('.wait').forEach(e=>io.observe(e))}
/** "37 of 47" counts up with the keys that drop into the tray under it */
function count(el,delay){const text=el.textContent,to=parseInt(text),rest=text.slice(String(to).length),t0=performance.now()+delay;el.setAttribute('aria-label',text);
  const f=now=>{const u=Math.min(1,Math.max(0,(now-t0)/1150)),k=Math.round(to*(1-(1-u)**3));el.textContent=k+rest;if(u<1)requestAnimationFrame(f);else el.removeAttribute('aria-label')};requestAnimationFrame(f)}
/** questions open and close with their height, and opening one closes the other */
export function unfold(){const D=$$('.ask details'),run=new Map();
  const move=(d,open)=>{const from=d.offsetHeight;run.get(d)?.cancel();if(open)d.open=true;d.classList.toggle('shut',!open);const to=open?d.scrollHeight:d.firstElementChild.offsetHeight+1;d.style.overflow='hidden';
    const a=d.animate({height:[from+'px',to+'px']},{duration:open?420:300,easing:open?'cubic-bezier(.3,1.25,.5,1)':'cubic-bezier(.4,0,.2,1)'});run.set(d,a);a.onfinish=()=>{run.delete(d);d.style.overflow='';d.classList.remove('shut');if(!open)d.open=false}};
  D.forEach(d=>{d.removeAttribute('name');d.firstElementChild.addEventListener('click',e=>{e.preventDefault();const open=!d.open||d.classList.contains('shut');if(open)D.forEach(o=>o!==d&&o.open&&!o.classList.contains('shut')&&move(o,false));move(d,open)})})}
