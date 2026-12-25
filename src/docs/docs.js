import {pager} from '../pager.js';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const recall=k=>{try{return localStorage.getItem(k)}catch{return null}},keep=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};

/* commands for several shells: one switch for the whole site, remembered in this browser */
const NAME={bash:'macOS, Linux',powershell:'PowerShell',bat:'cmd'},win=/win/i.test(navigator.userAgentData?.platform||navigator.platform||'');
function shell(os){$$('.os').forEach(g=>{$$('[data-os]',g).forEach(d=>d.classList.toggle('show',d.dataset.os===os));$$('[role=tab]',g).forEach(t=>{const on=t.dataset.for===os;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1})})}
$$('.os').forEach((g,n)=>{const bar=document.createElement('div');bar.setAttribute('role','tablist');bar.setAttribute('aria-label','Shell');
  $$('[data-os]',g).forEach(d=>{const t=document.createElement('button');t.type='button';t.textContent=NAME[d.dataset.os];t.dataset.for=d.dataset.os;t.id=`t${n}${d.dataset.os}`;t.setAttribute('role','tab');d.id=`p${n}${d.dataset.os}`;t.setAttribute('aria-controls',d.id);d.setAttribute('role','tabpanel');d.setAttribute('aria-labelledby',t.id);bar.append(t)});
  g.prepend(bar);g.classList.add('on');
  bar.onclick=e=>{const os=e.target.dataset.for;if(!os)return;const y=g.getBoundingClientRect().top;shell(os);keep('pontix-shell',os);scrollBy({top:g.getBoundingClientRect().top-y,behavior:'instant'})};   // blocks above may change height
  bar.onkeydown=e=>{const T=[...bar.children],i=T.indexOf(e.target),d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const t=T[(i+d+T.length)%T.length];t.click();t.focus()}}});
const known=recall('pontix-shell');shell(NAME[known]?known:win?'powershell':'bash');

$$('.copy').forEach(b=>b.onclick=async()=>{const p=b.previousElementSibling;let t='Copied';try{await navigator.clipboard.writeText(p.textContent.replace(/\u200b/g,''))}catch{getSelection().selectAllChildren(p);t='Selected'}b.textContent=t;b.classList.add('done');setTimeout(()=>{b.textContent='Copy';b.classList.remove('done')},1600)});

/* the finding taken apart: a part and its explanation light up together */
const parts=$$('.anatomy [data-part]'),light=k=>parts.forEach(e=>{e.classList.toggle('on',e.dataset.part===k);if(e.matches('button'))e.setAttribute('aria-pressed',e.dataset.part===k)});
parts.forEach(e=>e.addEventListener('click',ev=>{if(ev.target.closest('a'))return;light(e.dataset.part);if(e.matches('button')){const d=$(`dl [data-part=${e.dataset.part}]`),r=d.getBoundingClientRect();if(r.bottom>innerHeight||r.top<120)d.scrollIntoView({block:'center'})}}));
if(parts.length)light('sev');

/* codes: search, severity, and links that open their entry */
const q=$('#q');if(q){let sev='';const all=$$('.fam details'),text=new Map(all.map(d=>[d,d.textContent.toLowerCase()]));
  const run=()=>{const words=q.value.toLowerCase().split(/\s+/).filter(Boolean);let n=0;for(const d of all){const ok=(!sev||d.dataset.sev===sev)&&words.every(w=>text.get(d).includes(w));d.hidden=!ok;n+=ok}
    $$('.fam').forEach(f=>f.hidden=!$('details:not([hidden])',f));$('#count').textContent=n===1?'1 code':`${n} codes`;$('#none').hidden=n>0};
  q.oninput=run;$('.find').onsubmit=e=>{e.preventDefault();const d=all.find(d=>!d.hidden);if(d&&q.value){d.open=true;d.scrollIntoView()}};
  $$('.find button').forEach(b=>b.onclick=()=>{sev=b.dataset.sev;$$('.find button').forEach(x=>x.setAttribute('aria-pressed',x===b));run()});
  all.forEach(d=>d.addEventListener('toggle',()=>{if(d.open&&d.matches(':hover,:focus-within'))history.replaceState(null,'','#'+d.id)}))}
const open=()=>{let d;try{d=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}if(d?.matches('details')){if(d.hidden&&q){q.value='';$('.find [data-sev=""]').click()}d.open=true;d.scrollIntoView({behavior:'instant'})}};
addEventListener('hashchange',open);open();

/* where you are on the page; on a phone the menu closes after a choice */
const menu=$('.menu'),narrow=matchMedia('(max-width:860px)'),fit=()=>menu.open=!narrow.matches;fit();narrow.addEventListener('change',fit);menu.addEventListener('click',e=>{if(narrow.matches&&e.target.closest('a'))menu.open=false});
const links=new Map($$('.menu ul ul a').map(a=>[decodeURIComponent(a.hash.slice(1)),a])),heads=$$('main h2[id],main .more[id]').filter(h=>links.has(h.id));
const spy=new IntersectionObserver(()=>{const h=heads.filter(h=>h.getBoundingClientRect().top<200).pop();links.forEach((a,id)=>a.classList.toggle('on',id===h?.id))},{rootMargin:'-190px 0px 0px 0px'});heads.forEach(h=>spy.observe(h));

const step=$('.step');if(step&&!matchMedia('(prefers-reduced-motion:reduce)').matches)pager(step);
