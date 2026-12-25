/* Four small worlds for the cards, built from the same keys and boards as the scenes above them. Each one plays its story in a loop. */
import * as E from './engine.js';
const {C,cap,slab,socket,spring,lerp,ease,paint}=E;
/** the version chip in the corner of a card */
const version=art=>{const v=art.querySelector('.ver');let now='18.0';return n=>{if(n===now||!v)return;now=n;v.textContent=n;v.classList.toggle('new',n==='19.0')}};
/** the camera leans a little towards the mouse */
function lean(s,cv,yaw,pitch){let x=0,y=0,tx=0,ty=0;const t=cv.closest('.tile');t.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=t.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5});t.addEventListener('pointerleave',()=>{tx=ty=0});
  return dt=>{const k=1-Math.exp(-dt*5);x+=(tx-x)*k;y+=(ty-y)*k;s.yaw=yaw+Math.sin(s.t*.4)*.05+x*.34;s.pitch=pitch+y*.2}}
/** plays step(t,dt) over and over; reset() puts everything back */
const loop=(s,len,look,reset,step)=>{let t=len;s.step=dt=>{look(dt);t+=dt;if(t>=len){t=0;reset()}step(t,dt)}};
/** a falling thing with a short bounce, for parts that need no solver */
const fall=(o,dt)=>{o.v=(o.v||0)-30*dt;o.y+=o.v*dt;if(o.y<0){o.y=0;o.v=o.v<-1.4?-o.v*.32:0}return o.y};
const back=(b,home,u)=>{const e=ease(u,0,1);b.position.set(lerp(b.from.x,home[0],e),lerp(b.from.y,home[1],e)+Math.sin(e*Math.PI)*1.5,lerp(b.from.z,home[2],e));b.fq.slerp(b.fq.clone().set(0,0,0,1),e,b.quaternion)};
const lift=b=>{E.loose(b,false);b.collisionResponse=false;b.from=b.position.clone();b.fq=b.quaternion.clone()};

/* a quantity written in keys; the last two lose their socket and roll off the board */
function digits(cv,ver){
  const s=E.view(cv,{w:innerWidth<620?8.6:7.7,h:4,pitch:.82,yaw:-.14,at:[.25,.1,.45],shadow:6}),w=E.world(-.62,[4.1,2.5]),P=1.12;E.floor(s,-.62);
  const base=slab(6*P+.4,.56,1.62,C.board,.16);base.position.y=-.3;s.scene.add(base);E.fixed(w,0,-.3,0,3*P+.2,.28,.81);
  const K=[...'2.3412'].map((c,i)=>{const x=(i-2.5)*P,so=socket(x,0,1.02,1.02),k=cap(c,i>3?C.acc:C.cream,{scale:.95});if(c==='.'){k.children[1].position.z=.13;k.children[1].position.y+=.035}k.position.set(x,.34,0);s.scene.add(so,k);const b=E.rigid(w,k,.46,.31,.46);E.loose(b,false);return Object.assign(b,{so,home:[x,.34,0],dip:0,out:false})}),lost=K.slice(4);
  let state=-1;
  loop(s,8.4,lean(s,cv,-.14,.82),()=>{state=0},(t,dt)=>{
    ver(t>2&&t<7?'19.0':'18.0');
    for(const[i,b]of K.entries()){b.so.step(dt);spring(b,'dip',0,dt,380,14);if(t>.9+i*.1&&t-dt<=.9+i*.1)b.vdip=-3.4}                     // a wave of taps: all six digits are read
    if(state===0&&t>2.5){state=1;lost.forEach((b,i)=>{b.so.shut=true;b.out=true;E.loose(b,true);b.collisionResponse=true;b.velocity.set(-1.1+i*1.9,6.4+i*1.1,3.5-i*.3);b.angularVelocity.set(5+i*2,1.5,-4-i*2)})}
    if(state===1&&t>7){state=2;lost.forEach(b=>{b.so.shut=false;lift(b)})}
    if(state===2){const u=(t-7)/.95;lost.forEach(b=>back(b,b.home,u));if(u>=1){state=3;lost.forEach(b=>{b.out=false;b.position.set(...b.home);b.quaternion.set(0,0,0,1);b.vdip=-5})}}
    w.run(dt);for(const b of K){E.follow(b);if(!b.out)b.node.position.y+=Math.max(-.2,b.dip*.6);if(b.home[0]>1.2)paint(b.node,state===1?C.err:C.acc,dt)}})}

/* a change in Odoo runs up the cables, through the OCA module, into yours */
function chain(cv,ver){
  const s=E.view(cv,{w:9.9,h:4.7,pitch:.74,yaw:-.12,at:[0,.1,.15],shadow:6.5});E.floor(s,-.5);
  const base=slab(9.3,.4,3.7,C.board,.14);base.position.y=-.24;s.scene.add(base);
  const node=(n,c,x,z,wd=2.2)=>{const k=cap(n,c,{w:wd,d:1.12,h:.6,scale:.66});k.position.set(x,.27,z);s.scene.add(k);return{k,x,z,hop:0,tip:0,base:c}};
  const you=node('your|module',C.acc,-3.35,0),oca=node('OCA|module',C.cream,.05,0,2),sale=node('sale',C.moss,3.4,-.98),stock=node('sale_|stock',C.moss,3.4,.98),N=[you,oca,sale,stock];
  const B=17,W=[[oca,you,-1,1],[sale,oca,-1,1],[stock,oca,-1,1]].map(([a,b])=>({a,b,amp:0,red:-1,ok:-1})),beads=E.many(E.rounded(.17,.17,.17,.08,4),E.mat('#ffffff',{roughness:.45}),B*W.length,true),col=new E.Color();s.scene.add(beads);
  const bit=()=>{const b=slab(.3,.3,.3,C.ok,.12);b.material.emissive.set(C.ok);b.material.emissiveIntensity=.7;s.scene.add(b);return b},bits=W.map(bit);
  const at=(c,u)=>{const x0=c.a.x-(c.a===oca?1:1.1),x1=c.b.x+(c.b===you?1.1:1),z0=c.a.z,z1=c.b.z+(c.a===oca?0:c.a.z*.22);return[lerp(x0,x1,u),.22+Math.sin(u*Math.PI)*(.62+c.amp*Math.sin(u*Math.PI*2))+(c.a.hop+(c.b.hop-c.a.hop)*u),lerp(z0,z1,ease(u,0,1))]};
  const send=(c,t,from,len,key)=>{const u=(t-from)/len;if(u<0||u>1)return;c[key]=u};
  const hit=(n,v)=>{n.vhop=v;n.vtip=v*.5};
  loop(s,8.8,lean(s,cv,-.12,.74),()=>{W.forEach(c=>c.red=-1);N.forEach(n=>n.bad=false)},(t,dt)=>{
    ver(t>2.6&&t<8?'19.0':'18.0');W.forEach(c=>c.ok=-1);
    if(t<2.6){send(W[1],t,.1,.9,'ok');send(W[2],t,.35,.9,'ok');send(W[0],t,1.35,.9,'ok')}
    const on=(x,f)=>{if(t>=x&&t-dt<x)f()};on(1.25,()=>hit(oca,1));on(2.25,()=>hit(you,1));
    on(3,()=>{stock.bad=true;hit(stock,4)});on(4.35,()=>{oca.bad=true;hit(oca,3.6)});on(5.6,()=>{you.bad=true;hit(you,4.6)});
    if(t>3.35)W[2].red=Math.min(1,(t-3.35)/1);if(t>4.7)W[0].red=Math.min(1,(t-4.7)/.9);
    if(t>8)W.forEach(c=>c.red=-1),N.forEach(n=>n.bad=false);
    for(const n of N){spring(n,'hop',0,dt,150,8);spring(n,'tip',0,dt,120,7);n.k.position.y=.27+Math.abs(n.hop);n.k.rotation.z=n.tip*.3;n.k.rotation.x=n.tip*.12;paint(n.k,n.bad?C.err:n.base,dt)}
    W.forEach((c,j)=>{const run=c.red>=0&&c.red<1?c.red:c.ok;spring(c,'amp',run>=0?Math.sin(run*Math.PI)*.35:0,dt,90,5);
      for(let i=0;i<B;i++){const u=i/(B-1);beads.at(j*B+i,...at(c,u));beads.setColorAt(j*B+i,col.set(c.red>=u?C.err:'#8b9a80'))}beads.instanceColor.needsUpdate=true;
      const b=bits[j];b.visible=run>=0;if(run>=0){b.position.set(...at(c,run));b.rotation.set(run*7,0,run*9);b.material.color.set(c.red>=0?C.err:C.ok);b.material.emissive.set(c.red>=0?C.err:C.ok)}})})}

/* keys pressed in order; each press clears the findings that only followed from it, and the first clears the most */
function order(cv){
  const s=E.view(cv,{w:7.6,h:4.7,pitch:.72,yaw:-.18,at:[0,.05,.1],shadow:5.5}),w=E.world(-.7,[3.4,2]);E.floor(s,-.7);
  const base=slab(7,.6,3.7,'#2a3226',.18);base.position.y=-.32;s.scene.add(base);E.fixed(w,0,-.32,0,3.5,.3,1.85);
  const pit=slab(6.5,.05,1.85,C.well,.02);pit.position.set(0,-.01,-.72);s.scene.add(pit);
  for(const[x,z,hx,hz]of[[0,.35,3.4,.1],[0,-1.78,3.4,.1],[-3.35,-.7,.1,1.1],[3.35,-.7,.1,1.1]])E.fixed(w,x,2,z,hx,2.1,hz);                                             // the pit has walls you do not see
  const K=[...'MFPXJD'].map((c,i)=>{const k=cap(c,C.cream,{w:.95,d:.95,h:.6,scale:.95});k.position.set((i-2.5)*1.1,.3,1.08);s.scene.add(k);return{k,dip:0,on:false}});
  const clears=[9,4,3,2,1,1],F=[];clears.forEach((n,g)=>{for(let i=0;i<n;i++){const m=slab(.44,.44,.44,C.err,.1);s.scene.add(m);const b=E.rigid(w,m,.22,.22,.22);b.g=g;F.push(b)}});
  const mix=F.map((b,i)=>[Math.sin(i*12.9)*4e4%1,b]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  loop(s,9.4,lean(s,cv,-.18,.72),()=>{K.forEach(k=>k.on=false);mix.forEach((b,i)=>{b.gone=0;b.node.scale.setScalar(1);b.node.visible=true;b.node.material.color.set(C.err);b.collisionResponse=true;b.position.set(-2.8+(i%10)*.62,2.6+(i/10|0)*.9+(i%3)*.3,-1.2+(i*7%3)*.5);b.quaternion.setFromEuler(i,i*2,i*3);E.loose(b,true)})},(t,dt)=>{
    K.forEach((o,i)=>{const at=2.4+i*.85;if(t>=at&&!o.on){o.on=true;o.vdip=-5;F.forEach((b,j)=>{if(b.g===i){b.gone=.001+(j%5)*.05;}})}spring(o,'dip',o.on?-.16:0,dt,340,15);o.k.position.y=.3+Math.max(-.27,o.dip);paint(o.k,o.on?C.ok:C.cream,dt)});
    w.run(dt);
    for(const b of F){if(b.gone){b.gone+=dt;if(b.gone>.25&&!b.up){b.up=true;b.wakeUp();b.velocity.set(0,5.4,0);b.angularVelocity.set(6,3,5);b.collisionResponse=false}paint(b.node,C.ok,dt,12);const k=1-ease(b.gone,.45,.8);b.node.scale.setScalar(Math.max(.001,k));if(k<=0){b.node.visible=false;if(b.type!==2)E.loose(b,false)}}else b.up=false;E.follow(b)}})}

/* a table of three columns; the board under the third one opens */
function columns(cv,ver){
  const s=E.view(cv,{w:innerWidth<620?8.4:7.7,h:4.9,pitch:.76,yaw:-.22,at:[.05,-.1,.1],shadow:5.5}),w=E.world(-9);E.floor(s,-1.5);
  const X=[-2.3,-.02,2.3],main=slab(4.6,.42,3.7,C.board,.14);main.position.set(-1.16,-.21,0);s.scene.add(main);E.fixed(w,-1.16,-.21,0,2.3,.21,1.85);
  const flap=new E.Group(),lid=slab(2.2,.42,3.7,'#39452f',.14);lid.position.set(1.12,-.21,0);flap.add(lid);flap.position.x=1.17;s.scene.add(flap);const fb=E.fixed(w,2.29,-.21,0,1.1,.21,1.85);fb.type=E.Body.KINEMATIC;
  const L=[[1.75,1.2],[1.35,1.7],[1.6,1.5]],drops=[];
  X.forEach((x,c)=>{const put=(n,z,hx,hy,hz)=>{n.position.set(x,hy,z);s.scene.add(n);if(c===2){const b=E.rigid(w,n,hx,hy,hz);E.loose(b,false);drops.push(Object.assign(b,{home:[x,hy,z],y:0}))}};
    put(cap(['name','phone','mobile'][c],c===2?C.acc:C.moss,{w:2,d:.8,h:.5,scale:.72}),-1.25,.96,.25,.38);
    for(let r=0;r<3;r++){const wd=[1.8,1.4,1.65][(r+c)%3];put(slab(wd,.3,.5,C.cream,.12),-.38+r*.78,wd/2,.15,.25)}});
  const g={a:0};let open=false;
  loop(s,8.6,lean(s,cv,-.22,.76),()=>{},(t,dt)=>{
    ver(t>2&&t<6.6?'19.0':'18.0');const want=t>2.7&&t<5.6?-1.42:0;spring(g,'a',want,dt,want?70:110,want?7:13);g.a=Math.min(g.a,.03);flap.rotation.z=g.a;
    fb.position.set(1.17+Math.cos(g.a)*1.12+Math.sin(g.a)*.21,Math.sin(g.a)*1.12-Math.cos(g.a)*.21,0);fb.quaternion.setFromEuler(0,0,g.a);
    if(t>2.7&&t<5.6&&!open){open=true;drops.forEach(b=>E.loose(b,true))}
    if(t>6.2&&open){open=false;drops.forEach((b,i)=>{E.loose(b,false);b.quaternion.set(0,0,0,1);b.y=4+i*1.1;b.v=0;b.node.visible=true})}
    w.run(dt);for(const b of drops){if(!open)b.position.set(b.home[0],b.home[1]+(b.y?fall(b,dt):0),b.home[2]);E.follow(b);b.node.visible=b.node.position.y>-3.4;paint(b.node,t>2.1&&t<6?C.err:b===drops[0]?C.acc:C.cream,dt)}})}

const SCENE={digits,chain,order,columns};
/** one job per card, so the page can prepare them one after the other */
export const cardScenes=()=>[...document.querySelectorAll('.art[data-scene]')].filter(a=>SCENE[a.dataset.scene]).map(art=>()=>{const cv=document.createElement('canvas');art.append(cv);art.classList.add('drawn');SCENE[art.dataset.scene](cv,version(art))});
