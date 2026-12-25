/* The same module, the same four errors, two ways to 19.0, played on one strip of keyboard. The module is a keycap that jumps from
   switch to switch. Four switches changed in 19.0, each in its own way, and the key falls off for a physical reason:
   one is covered by a blank, one is gone, one has its cross turned, one has lost its spring.
   Upgrade first: you find each of them by falling. Scan first: Pontix lights them up, you replace all four, and the key goes over once. */
import * as E from './engine.js';
const {C,cap,slab,spring,clamp,lerp,ease,paint,still}=E,phone=innerWidth<700,paintTo=(m,c)=>m.material.color.set(c);
const BASE=.05,P=1.66,X=i=>(i-2.5)*P,Z=-.2,REST=.42,HOP=.5,TOP=.98;   // six places: 18.0, the four switches, 19.0
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;e.textContent=x;return e};

export function lane(s,{scan,errors,log,num,now}){
  E.floor(s,-.62);
  const board=slab(6*P+.5,.6,2.5,C.board,.16);board.position.y=-.3;s.scene.add(board);
  const plate=slab(6*P+.16,.04,1.5,'#1a2017',.02);plate.position.set(0,.0,Z);s.scene.add(plate);
  const w=E.world(-.62,[7,4.4]);E.fixed(w,0,-.3,0,3*P+.25,.3,1.25);
  const text=(t,x,c,k=1)=>{const l=E.legend(t,1.25*k,.42,c,1);l.position.set(x,.004,.93);s.scene.add(l);return l};
  text('18.0',X(0),'#c9d3bd');text('19.0',X(5),'#c9d3bd');
  const put=(o,x,y=.02)=>{o.position.set(x,y,Z);s.scene.add(o);return o},pit=x=>put(E.slot(1.2,1.2),x,.05);
  /* a place to land: `push` is how far its switch is pressed down */
  const ends=[0,5].map(i=>{pit(X(i));return{x:X(i),sw:put(E.click(1.1),X(i),BASE),push:0}});

  /* the four switches. `bad` runs from 0, an ordinary switch, to 1, what 19.0 made of it */
  const lamp=x=>{const r=slab(1.36,.06,1.36,C.err,.03);r.material.emissive.set(C.err);r.material.emissiveIntensity=.55;put(r,x,-.03);return r};   // it lies under the pit, so only a frame of it shows
  const make=[
   o=>{const blank=cap('',C.err,{w:1.16,d:1.16,h:.34});put(blank,o.x,2);E.sinks(blank);                              // a blank lies over it
     return()=>{blank.visible=o.bad>.03;blank.position.y=lerp(-.2,.23,o.bad);o.sw.position.y=BASE-o.bad*.5-o.push}},
   o=>()=>{o.sw.position.y=BASE-o.bad*1.2-o.push},                                                                   // nothing there any more
   o=>()=>{o.sw.position.y=BASE-o.push;o.sw.stem.rotation.y=o.bad*Math.PI/4;o.sw.stem.position.y=.19+o.bad*.05;o.sw.stem.scale.set(1+o.bad*.5,1+o.bad*.4,1+o.bad*.5);paintTo(o.sw.stem,o.bad>.5?C.err:E.STEM)},   // its cross is turned
   o=>{const top=new E.Group(),coil=[...Array(9)].map(()=>{const r=new E.Mesh(new E.TorusGeometry(.25,.036,10,32),E.mat('#d9c795',{metalness:.85,roughness:.28}));r.rotation.x=Math.PI/2;r.castShadow=true;top.add(r);return r}),st=new E.Mesh(E.cross(1.35),E.mat(C.err,{roughness:.45}));st.castShadow=true;top.add(st);put(top,o.x,BASE);
     return dt=>{const up=Math.max(0,o.bad*.78+(o.jump||0));spring(o,'sway',0,dt,60,2.2);top.visible=o.bad>.04;o.sw.position.y=BASE-o.push;o.sw.stem.visible=o.bad<.3;top.rotation.z=(o.sway||0)*.5+o.bad*.12;top.rotation.x=(o.sway||0)*.25;coil.forEach((r,i)=>r.position.y=.12+up*i/8);st.position.y=.2+up}}];   // its spring is loose
  const T=errors.map(([code],i)=>{const o={x:X(i+1),bad:0,want:0,known:false,fixed:false,push:0,glow:0};pit(o.x);o.sw=put(E.click(1.1),o.x,BASE);o.lamp=lamp(o.x);o.run=make[i](o);o.q=text('?',o.x,'#7f8b75',.8);o.c=text(code,o.x,'#ffffff');o.c.material=o.c.material.clone();
    o.fix=put(E.click(1.1,'#e9f3e2'),o.x,9);o.fix.children[0].material.color.set(C.ok);o.fix.children[1].material.color.set('#9bd392');o.fy=0;return o});

  /* the module is a rigid body when it falls, and moved by its own jump otherwise */
  const m=cap('your|module',C.acc,{w:1.16,d:1.16,h:.72,scale:.66});s.scene.add(m);for(const c of m.children)c.material=c.material.clone();const body=E.rigid(w,m,.52,.36,.52);E.loose(body,false);body.collisionResponse=false;
  /* Pontix: a lamp that passes over the strip */
  const head=cap('pontix',C.acc,{w:1.9,d:.86,h:.4,scale:.62}),cone=new E.Mesh(new E.CylinderGeometry(.5,.86,1.55,4,1,true),E.mat(C.acc,{transparent:true,opacity:.13,emissive:C.acc,emissiveIntensity:.9,depthWrite:false,side:2})),line=slab(.09,.02,1.62,C.acc,.01);
  cone.rotation.y=Math.PI/4;cone.scale.z=1.25;line.material.emissive.set(C.acc);line.material.emissiveIntensity=2.2;s.scene.add(head,cone,line);

  let st,t,at,n,run,x,y,z,tilt,roll,live=false,clock,lead=0,zoom=1,q=body.quaternion.clone(),next;
  const say=(txt,c)=>log.append(el('li',c,txt)),state=c=>{now.textContent=c},attempt=v=>{run=v;num.textContent=v;if(v&&!still)num.animate([{transform:'translateY(-14px) scale(1.5)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.3,1.6,.5,1)'})},go=to=>{st=to;t=0};
  const spot=i=>i===0?ends[0]:i===5?ends[1]:T[i-1],press=(o,v)=>o.vpush=v,known=(i,txt)=>{T[i].known=true;T[i].want=1;say(txt,'err')};
  function mend(i){const o=T[i];o.fixed=true;o.fy=4.2;o.vfy=0;o.landed=false;o.mark=log.children[i]}
  function reset(){log.textContent='';attempt(scan?0:1);state(scan?'Scanning':'Upgrading');for(const o of T)Object.assign(o,{bad:0,vbad:0,want:0,known:false,fixed:false,push:0,vpush:0,glow:0,jump:0,vjump:0,sway:0,vsway:0,fy:0,landed:false,done:false});
    E.loose(body,false);body.collisionResponse=false;x=X(0);y=REST;z=Z;tilt=roll=0;at=0;n=0;clock=0;next=0;st='rest';t=0}
  reset();
  /* a jump: the key sinks into its switch, is pushed off, leans into the arc and comes down on the next one */
  function leap(dt){const wind=.13,u=(t-wind)/HOP,a=spot(at);if(u<0){a.push=lerp(0,.12,ease(t,0,wind));y=REST-a.push;return}if(!a.off){a.off=true;press(a,-2.2)}
    const k=Math.min(1,u);x=lerp(X(at),X(at+1),k);y=REST+4*TOP*k*(1-k);roll=-Math.sin(k*Math.PI*2)*.13;tilt=0;if(u>=1){a.off=false;at++;x=X(at);roll=0;return true}}
  const settle=()=>{y=REST;press(spot(at),2.6)};
  /* why it falls: each switch lets go of the key in its own way */
  const FALL=[b=>{b.position.y=.66;b.velocity.set(.7,2.6,4.2);b.angularVelocity.set(3.4,.6,-.9)},b=>{b.velocity.set(.1,-1.5,.25);b.angularVelocity.set(1.6,.2,.9)},b=>{b.velocity.set(-1.2,2.2,4.3);b.angularVelocity.set(2.2,-.8,2.7)},b=>{b.velocity.set(-.9,8.4,3.1);b.angularVelocity.set(4.4,1.4,3.4)}];
  const loosen=i=>{body.position.set(x,y,z);body.quaternion.set(0,0,0,1);E.loose(body,true);body.collisionResponse=i!==1;E.cut(m,i===1);FALL[i](body);if(i===3){T[3].vjump=9;T[3].vsway=7}};
  function module(dt){t+=dt;
    if(st==='rest'){y=REST-spot(at).push;if(t>(at?.06:.5)){state('Upgrading');go('leap')}}
    else if(st==='leap'){if(leap(dt)){const i=at-1;if(at===5){settle();state('Through');say('Attempt '+run+': through','ok');go('win')}
        else if(T[i].fixed){settle();go('rest')}
        else{state('Stopped by PTX-'+errors[i][0]);known(i,'Attempt '+run+': PTX-'+errors[i][0]+', '+errors[i][1]);T[i].bad=Math.max(T[i].bad,.6);loosen(i);go('fall')}}}
    else if(st==='fall'){if(t>1.55){state('You fix one');E.loose(body,false);body.collisionResponse=false;body.from=body.position.clone();body.fq=body.quaternion.clone();mend(n);go('back')}}
    // put back on 18.0, the way a hand would do it
    else if(st==='back'){const hole=n===1,u=ease(t,hole?.55:.25,1.25);x=lerp(hole?X(2):body.from.x,X(0),u);z=lerp(hole?Z:body.from.z,Z,u);y=hole?t<.55?lerp(-.9,1.5,ease(t,.1,.55)):lerp(1.5,REST,u)+Math.sin(u*Math.PI)*1.1:lerp(body.from.y,REST,u)+Math.sin(u*Math.PI)*2;if(hole&&t>.6)E.cut(m,false);if(t>1.25){at=0;z=Z;settle();n++;attempt(run+1);go('rest');t=.12}}
    else if(st==='win'){y=REST-ends[1].push}}

  s.step=dt=>{
    if(live||still){clock+=dt;
      if(!scan)module(dt);
      else{const u=(clock-.35)/2.5,px=lerp(X(0)-1,X(5)+1.2,ease(u,0,1)),on=u>0&&u<1,fade=Math.min(ease(u,0,.1),1-ease(u,.9,1));head.visible=cone.visible=line.visible=on;
        if(on){const sp=(px-(head.lx??px))/dt;head.lx=px;head.position.set(px,1.98+(1-fade)*1.6,Z);head.rotation.z=clamp(-sp*.03,-.16,.16);cone.position.set(px,1.02,Z);cone.material.opacity=.13*fade;line.position.set(px,.05,Z);line.scale.setScalar(Math.max(.01,fade))}
        T.forEach((o,i)=>{if(u>0&&!o.known&&px>o.x)known(i,'PTX-'+errors[i][0]+'  '+errors[i][1])});
        if(next<4&&clock>3.7+next*.42){if(!next)state('You fix all four');mend(next++)}
        if(clock>6.2){if(at===0&&!run){attempt(1);state('Upgrading');st='rest';t=.3}module(dt)}else{y=REST-ends[0].push;x=X(0)}}
      if(!scan)head.visible=cone.visible=line.visible=false}
    else{head.visible=cone.visible=line.visible=false;y=REST}
    w.run(dt);
    if(st==='fall'){E.follow(body);}
    else{if(st==='back'){q.copy(body.fq).slerp(new E.Quaternion(),ease(t,.25,1.1),q);m.quaternion.copy(q)}else m.rotation.set(tilt,0,roll);m.position.set(x,y,z);body.position.set(x,y,z)}
    paint(m,st==='fall'?C.err:st==='win'?C.ok:C.acc,dt,7);
    for(const o of ends){spring(o,'push',0,dt,420,19);o.sw.position.y=BASE-clamp(o.push,-.02,.14)}
    if(st==='win')paint(ends[1].sw.children[0],C.ok,dt);else ends[1].sw.children[0].material.color.set(E.HOUSE);
    for(const o of T){spring(o,'push',0,dt,420,19);o.push=clamp(o.push,-.03,.15);spring(o,'jump',0,dt,150,5);
      if(o.fixed){o.vfy-=26*dt;o.fy+=o.vfy*dt;if(o.fy<0){o.fy=0;if(!o.landed){o.landed=true;o.want=0;if(o.mark)o.mark.className='ok'}o.vfy=o.vfy<-1.2?-o.vfy*.3:0}}
      spring(o,'bad',o.want,dt,o.want?230:320,o.want?16:26);o.bad=clamp(o.bad,0,1.12);
      const new_=o.fixed&&o.landed;o.fix.position.y=o.fixed?BASE+o.fy-(o.landed?o.push:0):9;o.fix.visible=o.fixed;o.run(dt);o.sw.visible=!new_&&o.sw.position.y>-.6;
      o.glow+=((o.known?1:0)-o.glow)*(1-Math.exp(-dt*9));o.lamp.position.y=lerp(-.05,.016,o.glow);paint(o.lamp,new_?C.ok:C.err,dt,8);o.lamp.material.emissive.copy(o.lamp.material.color);o.lamp.material.emissiveIntensity=new_?.18:.55;o.lamp.visible=o.glow>.03;o.q.visible=!o.known;o.c.visible=o.known;o.c.material.color.set(new_?'#a9d3a2':'#ffab96')}
    // the camera follows whoever acts, a little
    const busy=live&&st!=='win',to=!busy?0:phone&&scan&&clock<6?0:clamp(x,-2.9,2.9)*(phone?.86:.12);lead+=(to-lead)*(1-Math.exp(-dt*2.4));zoom+=((!busy||scan&&clock<6?1:phone?1.42:1.02)-zoom)*(1-Math.exp(-dt*2));s.zoom=zoom;s.opt.at[0]=lead;s.yaw=s.opt.yaw+Math.sin(s.t*.35)*.03+lead*.03};
  E.settle(s,26);
  return{start(){live=true;E.kick()},replay(){reset();live=true;E.settle(s,26);E.kick()}}}
