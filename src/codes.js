/* Eight short scenes, one per code family. Each runs on 18.0 first, then the plate turns to 19.0 and something gives. */
import * as E from './engine.js';
const {C,cap,slab,socket,spring,clamp,lerp,ease,paint,still}=E;
const TURN=2.6,LOOP=8.5;
export function codeScenes(cv,onStep){
  const s=E.view(cv,{w:7.6,h:5.3,pitch:.5,yaw:-.3,at:[0,.38,0],shadow:5.5});E.floor(s,-.45);
  const base=slab(6.9,.42,3,C.board,.12);base.position.y=-.21;s.scene.add(base);
  // version plate: one slab, a legend on each side
  const plate=new E.Group(),pb=slab(1.25,.16,.62,C.moss,.06),up=E.legend('18.0',1,.5,'#e6e0cb'),dn=new E.Group(),dl=E.legend('19.0',1,.5,'#e6e0cb');up.position.y=.085;dl.position.y=.085;dn.add(dl);dn.rotation.x=Math.PI;plate.add(pb,up,dn);plate.body=pb;plate.position.set(-2.65,.22,1.08);s.scene.add(plate);
  // a block that will go away: it sits on its slot and sinks into the board
  const sinker=(g,o,x,y,z,w,d)=>{add(g,E.slot(w+.1,d+.1),x,.004,z);return add(g,E.sinks(o),x,y,z)};
  const add=(g,o,x,y,z)=>{o.position.set(x,y,z);g.add(o);return o},drop=(o,dt)=>{o.vy=(o.vy||0)-22*dt;o.py+=o.vy*dt;if(o.py<0){o.py=0;o.vy=o.vy<-1?-o.vy*.34:0}return o.py};
  const spark=(c=C.acc)=>{const b=slab(.24,.24,.24,c,.07);b.material.emissive.set(c);b.material.emissiveIntensity=.8;return b};
  /* a small rigid world per scene that needs one: everything on the board top, y = 0 */
  const mini=()=>{const w=E.world(-.45,[3.4,1.45]);E.fixed(w,0,-.21,0,3.45,.21,1.5);return w};
  const build=[
  function M(g){const w=mini(),a=add(g,cap('depends|A',C.moss,{w:1.25,d:1.2,h:.8,scale:.7}),-.85,.4,-.2),b=sinker(g,cap('depends|B',C.cream,{w:1.25,d:1.2,h:.8,scale:.7}),.85,.4,-.2,1.25,1.2),top=add(g,cap('your|module',C.acc,{w:2.7,d:1.1,h:.7,scale:.7}),0,1.15,-.2);
    const A=E.fixed(w,-.85,.4,-.2,.6,.4,.58),B=E.fixed(w,.85,.4,-.2,.6,.4,.58),T=E.rigid(w,top,1.3,.35,.52);let gone;
    return{reset(){gone=false;B.collisionResponse=true;b.vis=0;b.position.y=.4;T.position.set(0,1.16,-.2);T.quaternion.set(0,0,0,1);E.loose(T,false);top.body.material.color.copy(top.tint);b.body.material.color.copy(b.tint)},
      step(t,dt){if(t>TURN+.5){paint(b,C.err,dt);b.position.y=.4-ease(t,TURN+.6,TURN+1.1)*1.4}if(t>TURN+.95&&!gone){gone=true;B.collisionResponse=false;E.loose(T,true)}w.run(dt);E.follow(T);if(gone)paint(top,C.err,dt,4)}}},
  function F(g){const w=mini(),so=socket(.6,-.1,1.35,1.35),k=cap('partner|_ref',C.cream,{w:1.3,d:1.3,h:.8,scale:.6});g.add(so,k);const K=E.rigid(w,k,.6,.4,.6);let out;
    return{reset(){out=false;so.shut=false;so.y=-.2;k.py=2.4;k.vy=0;K.position.set(.6,.45,-.1);K.quaternion.set(0,0,0,1);E.loose(K,false);k.body.material.color.copy(k.tint)},
      step(t,dt){so.step(dt);if(!out)K.position.y=.45+(t<TURN?drop(k,dt):0);if(t>TURN+.6&&!out){out=true;so.shut=true;E.loose(K,true);K.velocity.set(-2.2,8,1.2);K.angularVelocity.set(3,1,5)}w.run(dt);E.follow(K);if(out)paint(k,C.err,dt)}}},
  function P(g){const core=sinker(g,cap('core|method',C.moss,{w:1.7,d:1.3,h:.75,scale:.62}),.7,.38,-.15,1.7,1.3),mine=add(g,cap('your|override',C.acc,{w:1.7,d:1.3,h:.6,scale:.62}),.7,1.06,-.15),call=add(g,spark(C.ok),-3,.3,-.15);
    return{reset(){core.position.y=.38;mine.py=0;mine.vy=0;mine.lift=0;mine.position.y=1.06;mine.rotation.z=0;for(const n of[core,mine])n.body.material.color.copy(n.tint)},
      step(t,dt){const u=(t<TURN?t/1.2:(t-TURN-1.9)/1.6)%1.08;if(t>TURN+.5){paint(core,C.err,dt);core.position.y=.38-ease(t,TURN+.6,TURN+1.1)*1.3}
        if(t<TURN){call.visible=true;call.scale.setScalar(1);const near=u>.75;call.position.set(lerp(-3,.7,Math.min(1,u/.75)),near?.3+(u-.75)*3.2:.3,-.15);if(u>.95&&!mine.hit){mine.hit=true;mine.vlift=2.2}if(u<.5)mine.hit=false;spring(mine,'lift',0,dt,240,10);mine.position.y=1.06+Math.max(0,mine.lift)}
        else if(t>TURN+.95){if(mine.py===0&&!mine.fell){mine.fell=true;mine.py=.76}mine.position.y=.3+drop(mine,dt);paint(mine,C.err,dt,4);call.visible=t>TURN+1.9;const v=clamp((t-TURN-1.9)/2.4,0,1);call.position.set(lerp(-1.7,3.1,v),.14,1.05);call.scale.setScalar(1-ease(v,.86,1))}else call.visible=false;if(t<.1)mine.fell=false}}},
  function A(g){const names=['env','api','fields|.first'],K=names.map((n,i)=>{const so=socket(.1+i*1.35,-.55,1.2,1.2),k=add(g,E.sinks(cap(n,i%2?C.moss:C.cream,{w:1.16,d:1.16,h:.7,scale:.6})),.1+i*1.35,.4,-.55);g.add(so);return{so,k,dip:0}}),me=add(g,cap('your|code',C.acc,{w:1.3,d:1.1,h:.7,scale:.62}),-2.2,.36,-.55),b=add(g,spark(),0,0,0);let hop;
    return{reset(){hop=-1;K.forEach(o=>{o.so.shut=false;o.so.y=-.2;o.k.position.y=.4;o.k.body.material.color.copy(o.k.tint);o.k.visible=true});b.vy=0;me.body.material.color.copy(me.tint)},
      step(t,dt){const L=K[2];K.forEach(o=>{o.so.step(dt);spring(o,'dip',0,dt,380,14);if(o!==L||t<TURN)o.k.position.y=.4+Math.max(-.2,o.dip)});
        if(t>TURN+.4){paint(L.k,C.err,dt);L.k.position.y=.4-ease(t,TURN+.5,TURN+1)*1.3;L.so.shut=t>TURN+.9;L.k.visible=L.k.position.y>-.6}
        const go=(u,x)=>b.position.set(lerp(-2.2,x,u),.95+Math.sin(u*Math.PI)*1.1,-.55);
        if(t<TURN){const n=Math.floor(t/.85),u=(t%.85)/.62;b.visible=n<3;if(n<3){go(Math.min(1,u),.1+n*1.35);if(u>=1&&hop!==n){hop=n;K[n].vdip=-4}}}
        else{const u=(t-TURN-1.5)/.7;b.visible=u>0;if(u>0&&u<1){go(u,2.8);b.py=.75;b.vy=0;b.x=2.8}else if(u>=1){b.py=b.py||0;b.vy-=22*dt;b.py+=b.vy*dt;b.x+=dt*(b.vx||0);const f=b.x>3.4?.13:.22;b.x=Math.min(b.x,3.2);if(b.py<f){b.py=f;b.vy=b.vy<-1?-b.vy*.5:0;b.vx=.45}b.position.set(b.x,b.py,-.55+(b.x-2.8)*.8);paint(b,C.err,dt);paint(me,C.err,dt,3)}else{b.vx=0;b.material.color.set(C.acc)}}}}},
  function J(g){const core=sinker(g,cap('@web|file',C.cream,{w:1.5,d:1.3,h:1.3,scale:.7}),1.5,.65,-.2,1.5,1.3),plug=new E.Group(),pb=cap('patch',C.acc,{w:1.15,d:.8,h:.72,scale:.75});plug.add(pb);for(const z of[-.18,.18]){const m=new E.Mesh(new E.BoxGeometry(.42,.1,.12),E.mat('#c9b27a',{metalness:.85,roughness:.28}));m.position.set(.72,0,z);m.castShadow=true;plug.add(m)}g.add(plug);
    for(const z of[-.18,.18]){const h=new E.Mesh(new E.BoxGeometry(.03,.16,.18),E.mat(C.well));h.position.set(-.72,-.05,z);core.add(E.sinks(h))}
    // cable: a chain of points that keep their distance and fall
    const n=16,P=[...Array(n)].map((_,i)=>({x:-3.2+i*.2,y:.2,z:-.2,ox:-3.2+i*.2,oy:.2})),seg=P.slice(1).map(()=>{const m=new E.Mesh(new E.CylinderGeometry(.075,.075,1,8),E.mat('#75866d',{roughness:.7}));m.castShadow=true;g.add(m);return m}),d=new E.Vector3(),y=new E.Vector3(0,1,0);
    return{reset(){plug.px=-1.4;plug.py=.24;plug.vy=0;plug.vx=0;plug.rotation.z=0;core.position.y=.65;core.body.material.color.copy(core.tint);pb.body.material.color.copy(pb.tint)},
      step(t,dt){if(t<TURN+.8){plug.px=lerp(-1.4,-.02,ease(t,.35,.8));plug.vx=-3.4;plug.py=.24;plug.vy=3.4;if(t>1&&t<TURN)paint(pb,C.ok,dt)}else{plug.vx*=Math.exp(-dt*1.6);plug.px=Math.max(-1.7,plug.px+plug.vx*dt);drop(plug,dt);paint(pb,C.err,dt);plug.rotation.z=lerp(plug.rotation.z,.09,dt*3)}
        if(t>TURN+.4){paint(core,C.err,dt);core.position.y=.65-ease(t,TURN+.75,TURN+1.3)*1.9}
        plug.position.set(plug.px,.38+plug.py,-.2);const tail=[plug.px-.58,.38+plug.py];
        for(const p of P){const vx=(p.x-p.ox)*.97,vy=(p.y-p.oy)*.97;p.ox=p.x;p.oy=p.y;p.x+=vx;p.y+=vy-14*dt*dt;if(p.y<.08)p.y=.08}
        for(let k=0;k<14;k++){P[0].x=-3.35;P[0].y=.08;P[n-1].x=tail[0];P[n-1].y=tail[1];for(let i=1;i<n;i++){const a=P[i-1],b=P[i],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1e-4,c=(l-.205)/l/2;a.x+=dx*c;a.y+=dy*c;b.x-=dx*c;b.y-=dy*c}}
        P[n-1].x=tail[0];P[n-1].y=tail[1];seg.forEach((m,i)=>{const a=P[i],b=P[i+1];d.set(b.x-a.x,b.y-a.y,0);const l=d.length();m.position.set((a.x+b.x)/2,(a.y+b.y)/2,-.2);m.scale.y=l*1.12;m.quaternion.setFromUnitVectors(y,d.normalize())})}}},
  function X(g){const N=['form','sheet','group','field'].map((n,i)=>sinker(g,cap(n,i%2?C.moss:C.cream,{w:1.15,d:1,h:.5,scale:.7}),-1.9+i*1.3,.26,-.75+i*.18,1.15,1)),lens=new E.Group(),ring=new E.Mesh(new E.TorusGeometry(.62,.085,12,40),E.mat('#d9cfae',{metalness:.7,roughness:.3})),grip=new E.Mesh(new E.CylinderGeometry(.09,.11,1.05,14),E.mat(C.acc)),glass=new E.Mesh(new E.CylinderGeometry(.6,.6,.03,40),E.mat('#cfe8d2',{transparent:true,opacity:.22,roughness:.05}));
    ring.rotation.x=Math.PI/2;grip.rotation.set(Math.PI/2,0,-.6,'YXZ');grip.position.set(.42,0,1.02);grip.rotation.set(Math.PI/2,0,0);grip.rotateZ(-.4);ring.castShadow=grip.castShadow=true;lens.add(ring,grip,glass);lens.body=ring;g.add(lens);const o={x:0,z:0,y:0};
    return{reset(){N.forEach(n=>{n.position.y=.26;n.body.material.color.copy(n.tint);n.visible=true});Object.assign(o,{x:-3,z:.6,y:1.6,vx:0,vy:0,vz:0});ring.material.color.set('#d9cfae')},
      step(t,dt){const second=t>TURN+1.2,u=second?t-TURN-1.2:t-.2,i=clamp(Math.floor(u/.5),0,3),to=N[i].position,found=u>1.7;spring(o,'x',to.x,dt,95,13);spring(o,'z',to.z,dt,95,13);spring(o,'y',found?.86:1.15,dt,95,11);lens.position.set(o.x,o.y,o.z);lens.rotation.set(.12+(o.vz||0)*.03,0,-(o.vx||0)*.045);
        if(found&&t<TURN)paint(N[3],C.ok,dt);if(t>TURN+.4){paint(N[3],C.err,dt);N[3].position.y=.26-ease(t,TURN+.5,TURN+1)*1;N[3].visible=N[3].position.y>-.6}if(second&&found){paint(ring,C.err,dt);lens.rotation.z+=Math.sin(t*13)*.07*Math.exp(-(u-1.7)*1.4)}}}},
  function T(g){const w=mini(),demo=sinker(g,cap('demo|data',C.cream,{w:1.5,d:1.3,h:.9,scale:.65}),.2,.45,-.2,1.5,1.3),test=add(g,cap('your|test',C.acc,{w:1.3,d:1.1,h:.7,scale:.65}),.2,1.25,-.2),lamp=add(g,new E.Mesh(new E.BoxGeometry(.5,.5,.5),E.mat('#33402f',{emissive:C.ok,emissiveIntensity:0})),2.3,.26,-.2),D=E.fixed(w,.2,.45,-.2,.72,.45,.62),K=E.rigid(w,test,.6,.35,.5);lamp.castShadow=true;let off;
    return{reset(){off=false;D.collisionResponse=true;demo.position.y=.45;demo.visible=true;K.position.set(.2,1.27,-.2);K.quaternion.set(0,0,0,1);E.loose(K,false);test.body.material.color.copy(test.tint);demo.body.material.color.copy(demo.tint);lamp.material.emissive.set(C.ok);lamp.material.emissiveIntensity=0;lamp.material.color.set('#33402f')},
      step(t,dt){if(t<TURN){lamp.material.emissiveIntensity=ease(t,.7,1)*1.1}else if(!off)lamp.material.emissiveIntensity*=Math.exp(-dt*6);if(t>TURN+.4){demo.position.y=.45-ease(t,TURN+.5,TURN+1)*1.6;demo.visible=demo.position.y>-.8}if(t>TURN+.8&&!off){off=true;D.collisionResponse=false;E.loose(K,true);K.angularVelocity.set(1.5,0,2.4)}w.run(dt);E.follow(K);if(off){paint(test,C.err,dt,5);if(t>TURN+1.5){lamp.material.emissive.set(C.err);lamp.material.emissiveIntensity=1.1*(Math.sin(t*9)>-.2?1:.25)}}}}},
  function D(g){const w=mini(),X=[-1.5,0,1.5],heads=['name','qty','old|column'].map((n,i)=>sinker(g,cap(n,i===2?C.cream:C.moss,{w:1.25,d:.8,h:.4,scale:.62}),X[i],.21,.55,1.25,.8)),cubes=[];X.forEach((x,i)=>{for(let r=0;r<4;r++){const q=slab(.95,.34,.62,i===2?C.acc:'#8c9a80',.07);g.add(q);q.body=q;cubes.push({i,home:[x,.18+r*.36,-.45],b:E.rigid(w,q,.47,.17,.31)})}});let off;
    return{reset(){off=false;heads[2].position.y=.21;heads[2].visible=true;heads[2].body.material.color.copy(heads[2].tint);for(const c of cubes){c.b.position.set(...c.home);c.b.quaternion.set(0,0,0,1);E.loose(c.b,false);c.b.node.material.color.set(c.i===2?C.acc:'#8c9a80')}},
      step(t,dt){if(t>TURN+.4){paint(heads[2],C.err,dt);heads[2].position.y=.21-ease(t,TURN+.5,TURN+1)*1;heads[2].visible=heads[2].position.y>-.5}if(t>TURN+1.1&&!off){off=true;for(const c of cubes)if(c.i===2){E.loose(c.b,true);c.b.velocity.set(.8+Math.random()*1.4,1.5+c.home[1]*2.2,1.8+Math.random()*2);c.b.angularVelocity.set(Math.random()*6,Math.random()*4-2,Math.random()*6-3)}}
        w.run(dt);for(const c of cubes){E.follow(c.b);if(off&&c.i===2)paint(c.b.node,C.err,dt,3)}}}}];
  const A=build.map(f=>{const g=new E.Group(),a=f(g);g.visible=false;s.scene.add(g);a.g=g;return a});let on=-1;
  s.show=i=>{if(on>=0)A[on].g.visible=false;on=i;A[i].g.visible=true;A[i].reset();s.t=0;plate.rotation.x=0;plate.body.material.color.set(C.moss);s.step(0);if(still)E.settle(s,6.5);else E.kick()};
  s.step=dt=>{if(on<0)return;if(s.t>LOOP&&!still){s.t=0;A[on].reset()}const t=s.t;s.yaw=-.3+Math.sin(t*.5)*.06;
    plate.rotation.x=ease(t,TURN-.2,TURN+.35)*Math.PI;plate.position.y=.1+Math.sin(ease(t,TURN-.2,TURN+.35)*Math.PI)*.5;paint(plate,t>TURN?C.err:C.moss,dt);A[on].step(t,dt);onStep(t<TURN-.2?0:t<TURN+1.7?1:2)};
  return s}
