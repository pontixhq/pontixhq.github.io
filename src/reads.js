/* It reads, it never runs. Three piles of files slide under the parsers line by line and go back as they were. Each line leaves
   a key in the index: a row per Odoo version and one for your modules, a column per name. Diff walks the two versions, scan walks
   your row, and only a name that is both gone and used by you is printed. The run key stays under its glass.
   Everything on the board is a function of the clock T, so a part can be tapped to jump to its moment. */
import * as E from './engine.js';
const {C,cap,slab,clamp,lerp,ease,spring,paint,still}=E;
const HAVE=[[0,1,2,3,4,5,6,7],[0,1,3,4,6,8],[0,2,3,5,6]],GONE=HAVE[0].filter(c=>!HAVE[1].includes(c)),HITS=GONE.filter(c=>HAVE[2].includes(c));
const X=c=>-1.93+c*.62,Z=r=>-.55+r*.62,PX=[-2.25,2.25,0],INK=['#93a088','#7cba74',C.acc],TINT=['#e6e0cb','#a5d69d',C.acc],PILE=-3.12,HEAD=-1.72;
const READ=[.5,2.2,3.9],LONG=1.9,WAVE=6.9,DIFF=8.7,SCAN=11.5,STEP=.24,PRINT=14.2,CLEAR=17.4,LOOP=18.6;
const TELL=[[.3,0],[2.9,3],[5.8,4],[8.4,5],[11.2,6],[14,7]],JUMP=[.3,3.7,2,.3,6.7,8.4,11.2,14];   // when each part speaks, and where a tap on it takes the clock
/** moves in short tugs, like paper fed line by line */
const tug=(u,n)=>{u=clamp(u,0,1)*n;const i=Math.min(n-1,Math.floor(u));return(i+ease(u-i,.15,.75))/n};
const hop=(T,at,long,h)=>{const u=(T-at)/long;return u>0&&u<1?4*h*u*(1-u):0};

function sheet(w,d,color,draw){const c=document.createElement('canvas');c.width=300;c.height=Math.round(300*d/w);const g=c.getContext('2d');g.fillStyle='#efe9d6';g.fillRect(0,0,c.width,c.height);g.fillStyle=color;draw(g,c.width,c.height);
  const m=slab(w,.035,d,'#d9d2bc',.015),p=E.picture(c,w-.03,d-.03);p.position.y=.0185;m.add(p);m.page=p;return m}
const code=(n,name)=>(g,w,h)=>{g.fillRect(0,0,w,h*.27);g.fillStyle='#10130f';g.font=`700 ${h*.2}px M,monospace`;g.textBaseline='middle';g.fillText(name,w*.08,h*.145);for(let i=0;i<n;i++){const y=h*(.34+i*.62/n),x=w*(.08+[0,.08,.08,.16,.08,.16,.16,.08,0][i]),l=w*[.5,.42,.6,.36,.5,.44,.3,.55,.4][i];g.fillStyle='#b9b4a0';g.fillRect(x,y,w*.1,h*.035);g.fillStyle='#4c5346';g.fillRect(x+w*.13,y,l-w*.13,h*.035)}};
const found=(g,w,h)=>{g.fillStyle=C.acc;g.fillRect(0,0,w,h*.13);g.fillStyle='#1a1f18';g.font='700 34px M,monospace';g.fillText(HITS.length+' errors',w*.08,h*.29);HITS.forEach((_,i)=>{const y=h*(.4+i*.27);g.fillStyle=C.err;g.fillRect(w*.08,y,w*.09,w*.09);g.fillStyle='#4c5346';g.fillRect(w*.23,y,w*.6,h*.04);g.fillStyle='#b9b4a0';g.fillRect(w*.23,y+h*.09,w*.42,h*.035)})};

export function reads(CHIPS,say){
  let T=still?16.4:0,on=still,auto=true,chip=-1,part=0,drag=null,spin=0,vs=0;
  const s=E.view(document.querySelector('#pipe'),{w:9,h:8.9,pitch:.88,yaw:0,at:[0,0,-.12],shadow:7,enter:()=>{on=true}}),add=(o,x,y,z)=>{o.position.set(x,y,z);s.scene.add(o);return o};E.floor(s,-.6);
  add(slab(7.4,.4,8.6,'#1b2219',.12),0,-.2,.12);
  const cu=E.mat('#a8752f',{metalness:.7,roughness:.35}),trace=(x,z,w,d)=>{const m=new E.Mesh(new E.BoxGeometry(w,.02,d),cu);m.receiveShadow=true;add(m,x,.004,z)};
  for(const x of[-3.42,3.42])for(const z of[-3.9,4.14])trace(x,z,.24,.24);for(const x of PX){trace(x-.3,-2.3,.06,.5);trace(x+.3,-2.3,.06,.5)}
  const word=(t,x,z,w,h,c='#c9d3bd',k=1)=>add(E.legend(t,w,h,c,k),x,.005,z);

  /* the piles. The top file of each goes under the parsers and comes back */
  const cutoff=E.half(0,0,-1,HEAD),piles=PX.map((x,k)=>{const n=HAVE[k].length,name=['18.0','19.0','yours'][k],low=[0,1,2,3].map(i=>add(sheet(1.62,1.24,INK[k],code(n,name)),x+[.03,-.04,.02,0][i],.02+i*.037,PILE+[.03,-.02,.02,0][i]));low.forEach((m,i)=>m.rotation.y=[.05,-.04,.03,-.015][i]);
    const top=add(sheet(1.62,1.24,INK[k],code(n,name)),x,.17,PILE);for(const m of[top,top.page]){m.material.clippingPlanes=[cutoff];m.material.clipShadows=true}
    const beam=add(E.glow(1.75,.7,C.acc,'y'),x,.42,HEAD-.72);beam.rotation.x=-Math.PI/2;beam.rotation.z=Math.PI;
    return{top,low,beam}});
  const head=add(cap('parsers',C.cream,{w:6.6,d:.98,h:.66,scale:.62}),0,.33,HEAD);head.base=C.cream;
  const mouth=add(slab(6,.05,.05,C.acc,.02),0,.1,HEAD+.5);mouth.material.emissive.set(C.acc);

  /* the index: a cell for every name in every row */
  add(slab(5.75,.04,2.02,'#232b20',.02),X(4),.0,Z(1));['18.0','19.0','yours'].forEach((t,r)=>word(t,-2.95,Z(r),1.1,.34));
  const pits=E.many(E.rounded(.53,.02,.53,.01,1),E.mat(C.well,{roughness:.9}),27);for(let i=0;i<27;i++)pits.at(i,X(i%9),.022,Z(Math.floor(i/9)));s.scene.add(pits);
  const K=HAVE.flatMap((L,r)=>L.map((c,j)=>({r,c,at:READ[r]+.3+(j+.5)/L.length*LONG*.86,bad:r===0?GONE.includes(c)&&DIFF:r===2&&HITS.includes(c)&&SCAN}))),keys=E.many(E.capGeo(.48,.34,.48),E.mat('#ffffff',{roughness:.56}),K.length,true),tint=TINT.map(c=>new E.Color(c)),red=new E.Color(C.err),col=new E.Color();
  K.forEach((k,i)=>{keys.at(i,0,-1,0,0,0,0);keys.setColorAt(i,tint[k.r])});s.scene.add(keys);
  const lit=(m,c,e=.8)=>{m.material.emissive.set(c);m.material.emissiveIntensity=e;return m},holes=GONE.map(c=>add(lit(slab(.5,.03,.5,C.err,.01),C.err,.35),X(c),.03,Z(1)));
  /* a glowing outline that walks along the columns */
  const outline=d=>{const g=new E.Group(),b=.05,w=.62,q=[[w+b,b,0,-d/2],[w+b,b,0,d/2],[b,d,-w/2,0],[b,d,w/2,0]].map(([a,c,x,z])=>{const m=lit(slab(a,.05,c,C.acc,.02),C.acc,1.4);m.castShadow=false;m.position.set(x,0,z);g.add(m);return m});s.scene.add(g);g.tone=(c)=>q.forEach(m=>{m.material.color.set(c);m.material.emissive.set(c)});return g},walk=[[outline(1.24),DIFF,Z(.5),GONE],[outline(.62),SCAN,Z(2),HITS]];

  /* what does the work, the report, and the one key nobody presses */
  const key=(t,x,w=1.5)=>{const n=add(cap(t,C.cream,{w,d:.86,h:.5,scale:.66}),x,.27,1.72);n.base=C.cream;return n},index=key('index',-2.6),diff=key('diff',-.92),scan=key('scan',.76),report=key('report',2.55,1.7);
  const page=add(sheet(1.6,1.62,C.acc,found),2.55,.1,1.3);for(const m of[page,page.page]){m.material.clippingPlanes=[E.half(0,0,1,-1.95)];m.material.clipShadows=true}
  const run=add(cap('run',C.moss,{w:1,d:.9,h:.5,scale:.7}),-2.6,.27,3.36);run.base=C.moss;const glass=add(new E.Mesh(E.rounded(1.34,.86,1.24,.1),E.mat('#dff0dc',{transparent:true,opacity:.17,roughness:.06,metalness:.1,depthWrite:false})),-2.6,.44,3.36);word('never pressed',-.72,3.36,2.3,.36,'#93a088');

  /* the nine parts you can tap, in the order of their texts */
  const PART=[piles[0],piles[2],piles[1]].map(p=>({hit:[p.top,p.top.page,...p.low],p})).concat([head,index,diff,scan,report,run].map(n=>({hit:[n.body],n})));PART[8].hit=[glass];PART.forEach(p=>p.y=0);
  const tell=i=>{chip=i;say(CHIPS[i]);PART[i].vy=i===8?0:-3.4;if(i===8)PART[8].vshake=7};if(still)tell(7);
  s.step=dt=>{
    if(!drag){vs+=(-9*(spin-Math.sin(s.t*.4)*.1)-3.4*vs)*dt;spin+=vs*dt}s.yaw=spin;s.zoom=1-Math.abs(spin)*.36;
    if(on&&!still){const was=T;T+=dt;if(T>=LOOP)T-=LOOP;if(auto)for(const[at,i]of TELL)if(at>was&&at<=T||T<was&&at<=T)tell(i)}
    let now=T<READ[0]?-1:T<WAVE-.4?3:T<DIFF-.3?4:T<SCAN-.3?5:T<PRINT-.2?6:T<CLEAR?7:-1;
    PART.forEach((p,i)=>{spring(p,'y',i===now&&i>3?-.1:0,dt,320,15);if(p.n&&i<8){p.n.position.y=(i===3?.33:.27)+clamp(p.y,-.16,.1);paint(p.n,i===now||i===chip&&!auto?C.ok:p.n.base,dt,8)}});
    spring(PART[8],'shake',0,dt,260,5);PART[8].shake=PART[8].shake||0;glass.rotation.z=PART[8].shake*.12;
    let reading=0;piles.forEach((p,k)=>{const u=(T-READ[k])/LONG,go=tug(u,HAVE[k].length),back=ease(T,READ[k]+LONG+.05,READ[k]+LONG+.6),k1=go*(1-back),glow=Math.min(ease(u,0,.1),1-ease(u,.95,1.1));
      p.top.position.set(PX[k],.17+Math.min(1,k1*5)*.1+clamp(PART[[0,2,1][k]].y,-.1,.2),PILE+k1*1.95);p.beam.material.opacity=glow*(.75+.25*Math.sin(s.t*38));reading=Math.max(reading,glow)});
    mouth.material.emissiveIntensity=reading*2.2;
    K.forEach((k,i)=>{const u=clamp((T-k.at)/.55,0,1),out=ease(T,CLEAR+k.c*.05,CLEAR+.35+k.c*.05),a=T-k.at-.55;let y=lerp(.2,.2,u)+4*.75*u*(1-u),spinX=0,m=0;
      if(a>0)y+=-.09*Math.exp(-9*a)*Math.sin(a*26);y+=hop(T,WAVE+k.c*.09+k.r*.05,.34,.16);if(k.r<2)y+=hop(T,DIFF+k.c*STEP,.3,k.bad?.34:.12);else y+=hop(T,SCAN+k.c*STEP,k.bad?.5:.3,k.bad?.7:.12);
      if(k.bad){m=ease(T,k.bad+k.c*STEP,k.bad+k.c*STEP+.16);if(k.r===2)spinX=ease(T,k.bad+k.c*STEP,k.bad+k.c*STEP+.5)*Math.PI*2}
      keys.at(i,lerp(clamp(PX[k.r]+(k.c-4)*.12,-3,3),X(k.c),ease(u,0,1)),y-out*.3,lerp(HEAD+.42,Z(k.r),u),spinX+(1-u)*2.4*(u>0),0,u>0?Math.min(1,u*5)*(1-out)||1e-4:1e-4);keys.setColorAt(i,col.copy(tint[k.r]).lerp(red,m))});keys.instanceColor.needsUpdate=true;
    holes.forEach((h,i)=>h.scale.setScalar(Math.max(1e-3,ease(T,DIFF+GONE[i]*STEP,DIFF+GONE[i]*STEP+.2)*(1-ease(T,CLEAR,CLEAR+.3)))));
    for(const[g,at,z,bad]of walk){const f=(T-at)/STEP+.3,c=clamp(Math.floor(f),0,8),e=ease(f-c,.6,1),k=Math.min(ease(f,-1.2,-.2),1-ease(f,9,9.8));g.visible=k>.01;g.position.set(X(clamp(c+e,0,8)),.3+(1-k)*.8,z);g.scale.setScalar(Math.max(.01,k));g.tone(bad.includes(c)&&f>c&&e<.5?C.err:C.acc)}
    const out=tug((T-PRINT)/1.7,6),off=ease(T,CLEAR,CLEAR+.5);page.position.set(2.55,.1+off*1.2,1.12+out*2.12+off*.5);page.scale.setScalar(Math.max(.01,1-off));page.visible=off<.98};
  const cv=s.cv;
  cv.onpointerdown=e=>{drag={x:e.clientX,m:0};cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!drag)return;const d=e.clientX-drag.x;drag.x=e.clientX;drag.m+=Math.abs(d);spin=clamp(spin+d*.006,-.8,.8);vs=d*.25;if(still){s.step(0);E.draw(s)}};
  cv.onpointerup=e=>{if(drag&&drag.m<6){const h=s.ray(e).intersectObjects(PART.flatMap(p=>p.hit),false)[0],i=h?PART.findIndex(p=>p.hit.includes(h.object)):-1;if(i>=0){auto=false;tell(i);if(i<8&&!still)T=JUMP[i];if(still){s.step(.3);E.draw(s)}}}drag=null};cv.onpointercancel=()=>drag=null;
  E.settle(s,2)}
