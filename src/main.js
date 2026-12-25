import * as E from './engine.js';
import {logo} from './logo.js';
import {codeScenes} from './codes.js';
import {lane as buildLane} from './lanes.js';
const {C,cap,slab,socket,spring,clamp,lerp,still}=E;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const {F,FAM,LANE,CHIPS}=JSON.parse($('#data').textContent);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const later=(ms,f)=>setTimeout(f,still?0:ms);

/* the logo: hold it and the two dots stay one, let go and they split */
const home=$('.home'),mark2=logo($('.logo'),still);
home.addEventListener('pointerdown',()=>{mark2.press(true);addEventListener('pointerup',mark2.release,{once:true});addEventListener('pointercancel',mark2.release,{once:true})});
home.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!mark2.busy)mark2.press()});home.addEventListener('contextmenu',e=>{if(E.phone)e.preventDefault()});
home.addEventListener('click',e=>{e.preventDefault();if(!mark2.busy)mark2.press();scrollTo({top:0,behavior:still?'auto':'smooth'})});

/* copy buttons work even without WebGL */
$$('.copy').forEach(b=>b.onclick=async()=>{const n=$('#'+b.dataset.for);let t='Copied';try{await navigator.clipboard.writeText(n.textContent)}catch{getSelection().selectAllChildren(n);t='Selected'}b.textContent=t;b.classList.add('done');setTimeout(()=>{b.textContent='Copy';b.classList.remove('done')},1600)});

/* ---------- moving the page to what you asked for ---------- */
let origin=null;
/** bring a detail panel into view, unless it already is, and remember where the visitor came from */
function reveal(panel,from){origin=from;const r=panel.getBoundingClientRect();if(r.top<64||r.top>innerHeight*.4)panel.scrollIntoView({behavior:still?'auto':'smooth',block:'start'});panel.querySelector('h3').focus({preventScroll:true})}
$$('.back').forEach(b=>b.onclick=()=>{const t=origin||$(b.dataset.to);t.scrollIntoView({behavior:still?'auto':'smooth',block:t.offsetHeight>innerHeight*.8?'start':'center'})});
/** the numbered steps beside a scene; `at` marks the one that is playing */
const stepList=(ol,items)=>{ol.textContent='';items.forEach(t=>ol.append(el('li','',t)));let on=-1;return n=>{if(n===on)return;on=n;[...ol.children].forEach((li,i)=>{li.className=i===n?'on':i<n?'past':''})}};

/* ---------- findings list ---------- */
const rows=$$('#rows button'),proof=$('#proof'),ev=$('#ev');let bench,cur=0,mark=()=>{};
function select(i){cur=i;const f=F[i];rows.forEach((r,k)=>r.setAttribute('aria-pressed',k===i));
  $('#p-code').textContent=(f.sev==='warn'?'Warning':'Error')+' PTX-'+f.code;$('#p-title').textContent=f.title;proof.dataset.sev=f.sev;mark=stepList($('#p-steps'),f.steps);mark(still?2:0);
  const dl=el('dl');for(const[k,v,c]of[['Pontix says',f.msg],['Your module, at',f.at,'m'],['Odoo source, evidence',f.src,'m'],['Why it matters',f.why],['What you do',f.fix]])dl.append(el('dt','',k),el('dd',c,v));ev.replaceChildren(dl);if(bench)bench.show(i)}
const tour=setInterval(()=>{if(bench&&bench.on&&!still&&bench.t>7.5)select((cur+1)%F.length)},400);
function open(i,from){clearInterval(tour);select(i);reveal(proof,from)}
rows.forEach((r,i)=>r.onclick=()=>open(i,r));$('#p-next').onclick=()=>{clearInterval(tour);select((cur+1)%F.length)};select(0);

/* ---------- code families ---------- */
const fam=$$('#fam button'),stage=$('#stage');let board,acts,famAt=0,step=()=>{};
function family(i){famAt=i;const f=FAM[i];fam.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));if(board)board.press(i);
  $('#c-code').textContent='PTX-'+f.key;$('#c-title').textContent=f.title;$('#c-what').textContent=f.text;$('#c-miss').textContent=f.miss;step=stepList($('#c-steps'),f.steps);step(still?2:0);
  $('#c-list').replaceChildren(...f.codes.map(([c,sev,t])=>{const li=el('li',sev);li.append(el('code','',c),el('span','',t));return li}));if(acts)acts.show(i)}
const visit=(i,from)=>{family(i);reveal(stage,from)};
fam.forEach((b,i)=>{b.onclick=()=>visit(i,b);b.onpointerenter=e=>{if(e.pointerType==='mouse'&&board)board.press(i)}});
$('#c-next').onclick=()=>family((famAt+1)%FAM.length);$('#c-prev').onclick=()=>family((famAt+FAM.length-1)%FAM.length);

async function scenes(){
  try{await Promise.race([Promise.all([document.fonts.load('700 40px M'),document.fonts.load('800 40px A')]),new Promise(r=>setTimeout(r,1500))])}catch{}
  if(!E.start()){document.documentElement.classList.add('nogl');mark2.press();return}
  const jobs=[hero,benchScene,pipeline,()=>lane(1,false),()=>lane(2,true),families,()=>{acts=codeScenes($('#acts'),n=>step(n));acts.show(famAt)},...$$('.tray').map(c=>()=>tray(c)),finale];
  $('#replay').onclick=()=>lanes.forEach(a=>a.replay());
  for(const job of jobs){job();E.prepare();await new Promise(r=>setTimeout(r,16))}mark2.press()}

/* ---------- 1. hero: your module's keys on a board of Odoo sockets ---------- */
function hero(){
  const narrow=innerWidth<700,cols=narrow?5:6,rws=30/cols,P=1.09,cv=$('#hero');
  const s=E.view(cv,narrow?{w:7.7,h:7.9,pitch:.92,yaw:-.3,at:[0,-.1,.35],shadow:6}:{w:9.6,h:8.1,pitch:.8,yaw:-.52,at:[.1,-.2,.5],shadow:7});
  const W=cols*P+.35,D=rws*P+.35,w=E.world(-.85,narrow?[3.3,4.3]:[4.5,4.1]);E.floor(s,-.85);
  const base=slab(W,.7,D,C.board,.16);base.position.y=-.36;s.scene.add(base);E.fixed(w,0,-.36,0,W/2,.35,D/2);
  // legend | finding index
  const bad=[['fields|.first',3],['uom_|po_id',1],['fields|.first',3],['fields|.first',3],['product|_uom',2],['fields|.first',3],['18.0|.2.0.3',0],['fields|.first',3],['fields|.first',3],['read_|group',4],['fields|.first',3]];
  const filler=['self','env','def','super','create','write','search','api','browse','mapped','sudo','copy','xpath','record','field','return','import','class','for'];
  const at=[2,5,7,9,11,14,16,18,21,24,27],K=[];let f=0;
  const pits=E.many(E.rounded(1.02,.06,1.02,.03),E.mat(C.well,{roughness:.9}),30),stems=E.many(E.rounded(.204,.1,.204,.03),E.mat('#39452f'),30);s.scene.add(pits,stems);
  for(let i=0;i<30;i++){const x=(i%cols-(cols-1)/2)*P,z=(Math.floor(i/cols)-(rws-1)/2)*P,b=at.indexOf(i),so=socket(x,z,1.02,1.02,true);s.scene.add(so);pits.at(i,x,.005,z);stems.at(i,x,.06,z);
    const n=b<0?cap(filler[f],f++%4===3?C.moss:C.cream,{scale:.54}):cap(bad[b][0],C.cream,{scale:.54});n.position.set(x,.36,z);s.scene.add(n);
    const k=E.rigid(w,n,.46,.31,.46);E.loose(k,false);Object.assign(k,{so,home:[x,.36,z],find:b<0?-1:bad[b][1],warn:b>=0&&bad[b][1]===4,mode:'in',y:0,wait:0,dip:0});K.push(k)}
  const read=$('#read'),sw=$$('#ver button');let target=18,auto=true;
  const say=(t,c='')=>{read.textContent=t;read.className=c};
  function flip(v){if(v===target)return;target=v;hold.drop();sw.forEach(b=>b.setAttribute('aria-pressed',b.value==v));
    for(const k of K){if(k.find<0)continue;k.wait=.12+Math.hypot(k.home[0]+3,k.home[2]+3)*.09;k.next=v===19?(k.warn?'warn':'pop'):'back'}
    say(v===19?'19.0: ten references lost their socket, one only warns. Tap a key.':'18.0: every key has a socket.',v===19?'err':'ok');E.kick()}
  sw.forEach(b=>b.onclick=()=>{auto=false;flip(+b.value);E.settle(s,4)});
  const hold=E.grab(s,K,{can:k=>k.mode==='out',lift:1.8,bound:narrow?[3,4]:[4.2,3.8],tap:k=>{k.vdip=-7;if(k.find<0)say('This key still fits. It is a filler key, not a finding.');else if(target===18)say('Fits on 18.0. Flip to 19.0 to see what happens.','ok');else{const{code:c,sev,msg,at:where}=F[k.find];say((sev==='warn'?'Warning':'Error')+' PTX-'+c+'  '+where+'\n'+msg,sev);later(260,()=>open(k.find,$('.play')))}}});
  const red=new E.Color(C.err),amb=new E.Color(C.warn);
  s.step=dt=>{
    if(auto&&s.t>1.7){auto=false;flip(19)}
    px+=(tx-px)*(1-Math.exp(-dt*4));py+=(ty-py)*(1-Math.exp(-dt*4));s.yaw=s.opt.yaw+Math.sin(s.t*.35)*.05+px*.09;s.pitch=s.opt.pitch+py*.05;
    for(const k of K){k.so.step(dt);spring(k,'dip',0,dt,420,15);
      if(k.next&&(k.wait-=dt)<=0){const m=k.next;k.next=null;
        if(m==='pop'){k.mode='out';k.so.shut=true;E.loose(k,true);const a=Math.atan2(k.home[2],k.home[0])+(Math.random()-.5);k.velocity.set(Math.cos(a)*(1.6+Math.random()*2),8.5+Math.random()*3.5,Math.sin(a)*1.4+1.5+Math.random()*1.2);k.angularVelocity.set((Math.random()-.5)*11,(Math.random()-.5)*5,(Math.random()-.5)*11)}
        else if(m==='warn')k.mode='warn';
        else{k.mode='back';k.so.shut=false;k.type=E.Body.KINEMATIC;k.collisionResponse=false;k.u=0;k.from=k.position.clone();k.fq=k.quaternion.clone()}}
      k.node.body.material.color.lerp(k.mode==='out'?red:k.mode==='warn'?amb:k.node.tint,1-Math.exp(-dt*9));
      if(k.mode==='back'){k.u=Math.min(1,k.u+dt*1.5);const u=k.u*k.u*(3-2*k.u);k.position.set(lerp(k.from.x,k.home[0],u),lerp(k.from.y,k.home[1],u)+Math.sin(u*Math.PI)*1.6,lerp(k.from.z,k.home[2],u));k.fq.slerp(k.fq.clone().set(0,0,0,1),u,k.quaternion);
        if(k.u===1){k.mode='in';k.quaternion.set(0,0,0,1);k.position.set(...k.home);k.velocity.set(0,0,0);k.collisionResponse=true;E.loose(k,false);k.vdip=-5}}
      if(k.mode==='out'&&k.position.y<-4){k.position.set(0,4,2);k.velocity.set(0,0,0)}}
    hold.run(w,dt);
    for(const k of K){E.follow(k);if(k.mode==='in')k.node.position.y+=Math.max(-.2,k.dip*.6);if(k.mode==='warn'){k.lift=lerp(k.lift||0,.26,1-Math.exp(-dt*7));k.node.position.y+=k.lift+Math.sin(s.t*9)*.03+k.dip*.4;k.node.rotation.z=Math.sin(s.t*7)*.07}else k.lift=0}};
  E.settle(s,5)}
let px=0,py=0,tx=0,ty=0;addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1}});

/* ---------- 2. bench: one finding, moved from the 18.0 socket to the 19.0 board ---------- */
function benchScene(){
  const s=bench=E.view($('#bench'),{w:7.8,h:5.4,pitch:.62,yaw:-.28,at:[.1,.1,.1],shadow:5}),w=E.world(-1.3,[3.5,2.25]);E.floor(s,-1.3);
  const A=slab(2.5,.7,2.2,C.board,.14),B=slab(3.5,.7,2.2,C.board,.14);A.position.set(-2.35,-.36,0);B.position.set(1.7,-.36,0);s.scene.add(A,B);E.fixed(w,-2.35,-.36,0,1.25,.35,1.1);E.fixed(w,1.7,-.36,0,1.75,.35,1.1);
  for(const[t,x]of[['18.0',-2.35],['19.0',1.7]]){const l=E.legend(t,1,.34,'#93a088');l.position.set(x,0,.88);s.scene.add(l)}
  const from=socket(-2.35,-.12),to=socket(.95,-.12),alt=socket(2.45,-.12);s.scene.add(from,to,alt);
  const names=['18.0|.2.0.3','uom_|po_id','product|_uom','fields|.first','read_|group'],keys=names.map(n=>{const k=cap(n,C.cream,{scale:.42});k.visible=false;s.scene.add(k);return k});
  const tag=E.legend('product|_uom_id',.8,.8,'#a9d3a2',.42);tag.position.set(2.45,.12,-.12);s.scene.add(tag);
  const b=E.rigid(w,keys[0],.46,.31,.46),arc=(u,a,z,h,d=-.12)=>[lerp(a,z,u),.36+Math.sin(u*Math.PI)*h,lerp(-.12,d,u)],col={err:new E.Color(C.err),warn:new E.Color(C.warn),ok:new E.Color(C.ok)};
  let i=0,ph;
  s.show=n=>{keys[i].visible=false;i=n;s.t=0;ph='sit';b.node=keys[n];b.node.visible=true;b.node.body.material.color.copy(b.node.tint);E.loose(b,false);b.collisionResponse=false;b.position.set(-2.35,.36,-.12);b.quaternion.set(0,0,0,1);b.y=2.6;b.vy=0;from.shut=false;to.shut=n>0&&n<4;tag.visible=alt.visible=n===2;if(still)E.settle(s,4);else E.kick()};
  s.step=dt=>{const t=s.t;s.yaw=-.28+Math.sin(t*.5)*.08;[from,to,alt].forEach(o=>o.step(dt));
    const paint=c=>b.node.body.material.color.lerp(col[c],1-Math.exp(-dt*9));
    if(ph==='sit'){b.vy-=30*dt;b.y+=b.vy*dt;if(b.y<0){b.y=0;b.vy=b.vy<-1?-b.vy*.35:0}b.position.y=.36+b.y;if(t>1.1)ph='fly'}
    else if(ph==='fly'){const u=clamp((t-1.1)/.75,0,1);b.position.set(...arc(u,-2.35,i===0?1.5:.95,1.6,i===0?1.72:-.12));b.quaternion.setFromEuler(0,0,-Math.sin(u*Math.PI)*.35);
      if(u===1){E.loose(b,i!==4);b.collisionResponse=true;if(i===4){ph='seat';b.vy=-5}else{ph='free';if(i===0){b.velocity.set(1.2,-3,.5);b.angularVelocity.set(1.2,0,-1)}else{b.position.y=.62;b.velocity.set(.6,5.4,i===2?0:3.7);b.angularVelocity.set(i===2?5:6,.6,0)}}}}
    else if(ph==='seat'){spring(b,'y',0,dt,300,12);b.position.set(.95,.36+b.y*.4+Math.abs(Math.sin(t*11))*.05,-.12);b.quaternion.setFromEuler(0,0,Math.sin(t*9)*.045);paint('warn')}
    else if(ph==='free'){paint('err');if(i===2&&t>2.35){ph='move';E.loose(b,false);b.collisionResponse=false;b.from=b.position.clone();b.fq=b.quaternion.clone();b.u=0}}
    else if(ph==='move'){b.u=Math.min(1,b.u+dt*1.5);const u=b.u*b.u*(3-2*b.u);b.position.set(lerp(b.from.x,2.45,u),lerp(b.from.y,.36,u)+Math.sin(u*Math.PI)*.9,lerp(b.from.z,-.12,u));b.fq.slerp(b.fq.clone().set(0,0,0,1),u,b.quaternion);paint(u>.6?'ok':'err')}
    if(ph==='free')w.run(dt);mark(ph==='sit'?0:t<(i===2?2.35:3)?1:2);E.follow(b)};
  s.show(cur);E.settle(s,4)}

/* ---------- 3. pipeline: Pontix as a circuit board ---------- */
function pipeline(){
  const s=E.view($('#pipe'),{w:8.7,h:9.5,pitch:.86,yaw:0,at:[0,0,.1],shadow:7});E.floor(s,-.6);
  const pcb=slab(7.3,.4,8.6,'#1b2219',.12);pcb.position.y=-.2;s.scene.add(pcb);
  for(const x of[-3.3,3.3])for(const z of[-3.95,3.95]){const h=new E.Mesh(new E.BoxGeometry(.28,.02,.28),E.mat(C.acc,{metalness:.8,roughness:.3}));h.position.set(x,.01,z);s.scene.add(h)}
  const N=[[-2.3,-3.2,1.9,'18.0|source',C.moss],[0,-3.2,1.9,'your|modules',C.acc],[2.3,-3.2,1.9,'19.0|source',C.moss],[0,-1.45,3.4,'parsers',C.cream],[0,.05,3.4,'index',C.cream],[-1.5,1.6,1.9,'diff',C.cream],[1.5,1.6,1.9,'scan',C.cream],[1.5,3.15,1.9,'report',C.acc]].map(([x,z,wd,name,c])=>{const n=cap(name,c,{w:wd,d:.92,h:.46,scale:name.includes('|')?.6:.62});n.base=c;n.position.set(x,.25,z);s.scene.add(n);const led=new E.Mesh(new E.BoxGeometry(.1,.05,.1),E.mat('#4f6b47',{emissive:C.ok,emissiveIntensity:0}));led.position.set(x+wd/2-.14,.03,z+.6);s.scene.add(led);return{n,led,x,z,y:0,lit:0}});
  // each trace is a list of points; pads run under the chips
  const T=[[0,3,[[-2.3,-3.2],[-2.3,-2.3],[-1.2,-2.3],[-1.2,-1.45]]],[1,3,[[0,-3.2],[0,-1.45]]],[2,3,[[2.3,-3.2],[2.3,-2.3],[1.2,-2.3],[1.2,-1.45]]],[3,4,[[-.8,-1.45],[-.8,.05]]],[3,4,[[.8,-1.45],[.8,.05]]],[4,5,[[-1.5,.05],[-1.5,1.6]]],[4,6,[[1.5,.05],[1.5,1.6]]],[5,6,[[-1.5,1.6],[1.5,1.6]]],[6,7,[[1.5,1.6],[1.5,3.15]]]];
  const cu=E.mat('#a8752f',{metalness:.7,roughness:.35});
  const tr=T.map(([a,b,p],k)=>{let len=0;const seg=p.slice(1).map((q,j)=>{const o=p[j],l=Math.hypot(q[0]-o[0],q[1]-o[1]),m=new E.Mesh(new E.BoxGeometry(Math.abs(q[0]-o[0])+.07,.02,Math.abs(q[1]-o[1])+.07),cu);m.position.set((o[0]+q[0])/2,.006,(o[1]+q[1])/2);m.receiveShadow=true;s.scene.add(m);len+=l;return{o,q,l}});
    const bit=slab(.2,.16,.2,a===1?C.acc:C.ok,.05);bit.material.emissive.set(a===1?C.acc:C.ok);bit.material.emissiveIntensity=.9;s.scene.add(bit);return{a,b,seg,len,bit,d:-.4*k,v:0}});
  let spin=0,vs=0,drag=null,chip=-1,next=0,auto=!still;const tell=i=>{chip=i;$('#chip b').textContent=CHIPS[i][0];$('#chip span').textContent=CHIPS[i][1];N[i].vy=-4.5;N[i].lit=1.6};
  if(still)tell(0);
  s.step=dt=>{if(!drag){vs+=(-9*(spin-Math.sin(s.t*.4)*.12)-3.4*vs)*dt;spin+=vs*dt}s.yaw=spin;s.zoom=1-Math.abs(spin)*.3;
    if(auto&&s.t>next){next=s.t+3.4;tell((chip+1)%N.length)}
    N.forEach((c,i)=>{const lift=i===chip?.16:0;spring(c,'y',lift,dt,260,13);E.paint(c.n,i===chip?C.ok:c.n.base,dt,7);c.lit*=Math.exp(-dt*3);c.n.position.y=.25+c.y;c.led.material.emissiveIntensity=c.lit*3});
    for(const p of tr){p.v=Math.min(2.6,p.v+3*dt);p.d+=p.v*dt;if(p.d>p.len){p.d=-1.1-Math.random()*.5;p.v=.6;const c=N[p.b];c.vy=(c.vy||0)-1.5;c.lit=1}
      let r=Math.max(0,p.d);for(const g of p.seg){if(r<=g.l){p.bit.position.set(lerp(g.o[0],g.q[0],r/g.l),.1,lerp(g.o[1],g.q[1],r/g.l));break}r-=g.l}p.bit.visible=p.d>0}};
  const cv=s.cv;
  cv.onpointerdown=e=>{drag={x:e.clientX,m:0};cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!drag)return;const d=e.clientX-drag.x;drag.x=e.clientX;drag.m+=Math.abs(d);spin=clamp(spin+d*.006,-.8,.8);vs=d*.25;if(still){s.yaw=spin;E.draw(s)}};
  cv.onpointerup=e=>{if(drag&&drag.m<6){const L=N.map(n=>n.n.body),h=s.ray(e).intersectObjects(L)[0];if(h){auto=false;tell(L.indexOf(h.object));if(still){s.step(.3);E.draw(s)}}}drag=null};cv.onpointercancel=()=>drag=null;
  E.settle(s,2)}

/* ---------- 4. two lanes: the same four errors, met one by one or listed first ---------- */
const lanes=[];
function lane(id,scan){let a;const s=E.view($('#lane'+id),{w:10.3,h:5.1,pitch:.5,yaw:-.2,at:[0,1.25,.1],shadow:6.5,enter:()=>a.start()});
  a=buildLane(s,{scan,errors:LANE,log:$('#log'+id),num:$('#n'+id),now:$('#now'+id)});lanes.push(a)}

/* ---------- 5. eight keys, one per code family ---------- */
function families(){
  const L=FAM.map(f=>f.key),s=E.view($('#keys'),{w:5.6,h:3.9,pitch:.88,yaw:-.3,at:[0,0,.05],shadow:4.5});E.floor(s,-.5);
  const b=slab(5.05,.6,2.75,C.board,.16);b.position.y=-.2;s.scene.add(b);
  const K=L.map((t,i)=>{const n=cap(t,i%3===1?C.moss:C.cream,{w:1.08,d:1.08,h:.72,scale:.75}),x=(i%4-1.5)*1.18,z=(i<4?-.6:.6);n.position.set(x,.46,z);s.scene.add(n);return{n,y:0,down:false}}),acc=new E.Color(C.acc);let on=-1,till=0;
  s.press=i=>{on=i;till=s.t+.16;K[i].vy=-6;if(still){s.step(.2);E.draw(s)}E.kick()};
  board=s;
  s.step=dt=>{s.yaw=-.3+Math.sin(s.t*.45)*.05;K.forEach((k,i)=>{const to=i===on?(s.t<till?-.3:-.14):0;spring(k,'y',to,dt,520,17);k.y=Math.max(-.34,k.y);k.n.position.y=.46+k.y;k.n.body.material.color.lerp(i===on?acc:k.n.tint,1-Math.exp(-dt*14))})};
  s.cv.onclick=e=>{const M=K.map(k=>k.n.body),h=s.ray(e).intersectObjects(M)[0];if(h)visit(M.indexOf(h.object),s.cv)};
  s.cv.onpointermove=e=>{if(e.pointerType==='mouse')s.cv.style.cursor=s.ray(e).intersectObjects(K.map(k=>k.n.body))[0]?'pointer':''};
  addEventListener('keydown',e=>{if(!s.on||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const i='mfpajrtd'.indexOf(e.key.toLowerCase());if(i>=0)visit(i,s.cv);else if(e.key.toLowerCase()==='x')visit(5,s.cv)});
  family(0)}

/* ---------- 6. validation: a key per result, an empty socket per miss ---------- */
function tray(cv){
  const on=+cv.dataset.on,all=+cv.dataset.all,cols=12,rw=Math.ceil(all/cols),P=.62;
  const s=E.view(cv,{w:8.9,h:4.3,pitch:.92,yaw:0,at:[0,.1,0],shadow:5,enter:()=>{if(!still)drop()}});E.floor(s,-.36);
  const b=slab(cols*P+.3,.36,rw*P+.3,C.board,.1);b.position.y=-.18;s.scene.add(b);
  const pits=E.many(E.rounded(.54,.02,.54,.01,1),E.mat(C.well,{roughness:.9}),all),keys=E.many(E.capGeo(.54,.34,.54),E.mat(C.ok),on,true);s.scene.add(pits,keys);
  const K=[];for(let i=0;i<all;i++){const x=(i%cols-(cols-1)/2)*P,z=(Math.floor(i/cols)-(rw-1)/2)*P;pits.at(i,x,.006,z);if(i<on){keys.at(i,x,.18,z,0,0,still?1:0);K.push({x,z,y:0,vy:0,r:0,vr:0,d:still?0:1e9,i})}}
  function drop(){for(const k of K){k.y=2.6+Math.random()*.6;k.vy=0;k.d=k.i*.028;k.r=(Math.random()-.5)*3;k.vr=0;k.rest=false;keys.at(k.i,k.x,0,k.z,0,0,0)}E.kick()}
  s.step=dt=>{s.yaw=Math.sin(s.t*.4)*.1;for(const k of K){if(k.rest||(k.d-=dt)>0)continue;k.vy-=26*dt;k.y+=k.vy*dt;if(k.y<0){k.y=0;k.vy=k.vy<-1.2?-k.vy*.34:0}spring(k,'r',0,dt,60,9);k.rest=!k.y&&!k.vy&&Math.abs(k.r)+Math.abs(k.vr)<.002;keys.at(k.i,k.x,.18+k.y,k.z,k.r,k.r*.6)}};
  cv.onclick=()=>{if(!still)drop()}}

/* ---------- 7. finale: six keys to throw around ---------- */
function finale(){
  const narrow=innerWidth<700,z=narrow?1.05:1.6,s=E.view($('#toss'),{...(narrow?{w:7.4,h:5.6,pitch:.42,yaw:0,at:[0,1.5,0],shadow:6}:{w:13,h:5.4,pitch:.36,yaw:0,at:[0,1.6,0],shadow:8}),enter:()=>still||drop()}),w=E.world(0,narrow?[3.4,1.3]:[6.6,1.5]);E.floor(s,0);
  const B=[...'PONTIX'].map((c,i)=>{const n=cap(c,i===5?C.acc:i%2?C.moss:C.cream,{w:z,h:z*.72,d:z,scale:1.05}),ink=i%2&&i<5?'#e6e0cb':'#1a1f18';for(let a=0;a<4;a++){const f=new E.Group(),q=E.legend(c,z*.7,z*.56,ink,1.05);q.rotation.x=-.06;q.position.z=z*.478;f.rotation.y=a*Math.PI/2;f.add(q);n.add(f)}s.scene.add(n);return E.rigid(w,n,z*.47,z*.36,z*.47)});
  const drop=()=>B.forEach((b,i)=>{E.loose(b,true);b.position.set((i-2.5)*z*1.07,3.4+i*.75,(Math.random()-.5)*.3);b.velocity.set(0,-1,0);b.angularVelocity.set((Math.random()-.5)*.7,(Math.random()-.5)*.6,(Math.random()-.5)*.7);b.quaternion.setFromEuler(.12,(Math.random()-.5)*.25,0)});drop();
  const hold=E.grab(s,B,{min:z*.4,bound:narrow?[2.8,.8]:[5.6,.9],tap:b=>{b.wakeUp();b.velocity.set((Math.random()-.5)*3,8.5,(Math.random()-.5)*2);b.angularVelocity.set((Math.random()-.5)*12,(Math.random()-.5)*6,(Math.random()-.5)*12)}});
  s.step=dt=>{hold.run(w,dt);for(const b of B){if(b.position.y<-3||b.position.y>14){b.position.set(0,4,0);b.velocity.set(0,0,0)}E.follow(b)}};
  $('#again').onclick=()=>{drop();E.settle(s,4);E.kick()};E.settle(s,4)}

scenes();
