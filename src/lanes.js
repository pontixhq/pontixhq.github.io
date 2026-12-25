/* The same module, the same four errors, two ways to 19.0. Every error is a trap in the floor.
   Upgrade first: the traps are hidden and each one throws the module back to the start.
   Scan first: Pontix lights them all up, your fixes stamp them flat, then the module runs once. */
import * as E from './engine.js';
const {C,cap,slab,spring,clamp,lerp,ease,paint,still}=E;
const G=24,Z=-.25,X=i=>-2.45+i*1.62,STOPS=[-4.15,-3.3,X(0),X(0)+.81,X(1),X(1)+.81,X(2),X(2)+.81,X(3),3.35,4.25],HOP=.27;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;e.textContent=x;return e};
/** a block that moves like a cartoon: pivot at its foot, so it can squash */
function toy(s,text,color,o){const g=new E.Group(),b=cap(text,color,o),h=(o.h||.62);b.position.y=h/2;g.add(b);s.scene.add(g);return Object.assign(g,{b,h,q:0,y0:0,
  place(x,y,dt){spring(g,'q',0,dt,330,13);const q=clamp(g.q,-.8,.5);g.position.set(x,Math.max(0,y),Z);g.scale.set(1-q*.45,1+q,1-q*.45)}})}

export function lane(s,{scan,errors,log,num,now}){
  E.floor(s,-.45);
  const board=slab(10,.42,2.5,C.board,.12);board.position.set(0,-.21,0);s.scene.add(board);
  const pad=(t,x)=>{const p=slab(1.15,.05,1.35,C.moss,.02),l=E.legend(t,1.1,.5,'#c9d3bd',1);p.position.set(x,.012,Z);l.position.set(x,.012,.8);s.scene.add(p,l);return p};
  pad('18.0',STOPS[0]);const goal=pad('19.0',STOPS[10]);

  /* the module, with a face */
  const m=toy(s,'your|module',C.acc,{w:1.02,d:1.02,h:.8,scale:.62});E.sinks(m);
  const eyes=[-.17,.17].map(x=>{const e=slab(1,1,.05,'#1a1f18',.02);e.position.set(x+.06,.05,.485);e.castShadow=false;e.bx=x;m.b.add(E.sinks(e));return e}),FACE={calm:[.1,.19,0],fear:[.17,.25,0],hurt:[.24,.06,.55],glad:[.2,.06,0]};
  let face='calm',blink=2;
  const look=(dt)=>{blink-=dt;if(blink<0)blink=2+Math.random()*2;const[w,h,r]=FACE[face],k=1-Math.exp(-dt*26);eyes.forEach((e,i)=>{e.scale.x=lerp(e.scale.x,w,k);e.scale.y=lerp(e.scale.y,face==='calm'&&blink<.12?.03:h,k);e.rotation.z=lerp(e.rotation.z,i?r:-r,k)})};

  /* four traps. `out` runs 0..1 as the trap comes out of the floor; `act` is the time since it went off */
  const red=()=>E.mat(C.err),make=[
   function hole(x){const pit=E.slot(1.22,1.3),rim=[[0,-.68,1.36,.1],[0,.68,1.36,.1],[-.65,0,.1,1.4],[.65,0,.1,1.4]].map(([a,b,w,d])=>{const r=slab(w,.07,d,C.err,.03);r.position.set(x+a,.02,Z+b);return r});pit.position.set(x,.004,Z);s.scene.add(pit,...rim);
    return o=>{const v=o.out>.02;pit.visible=v;pit.scale.setScalar(Math.max(.01,o.out));rim.forEach(r=>{r.visible=v;r.position.y=.02*o.out-.05*(1-o.out)})}},
   function jack(x){const g=new E.Group(),plate=slab(1.15,.16,1.15,C.err,.06),coil=[0,1,2,3,4].map(()=>{const r=new E.Mesh(new E.TorusGeometry(.27,.055,8,24),E.mat('#c9b27a',{metalness:.85,roughness:.28}));r.rotation.x=Math.PI/2;r.castShadow=true;g.add(r);return r});g.add(plate);g.position.set(x,0,Z);E.sinks(g);s.scene.add(g);
    return o=>{const kick=o.act<0?0:o.act<.09?o.act/.09:1+Math.exp(-(o.act-.09)*5)*.28*Math.cos((o.act-.09)*26),top=(o.act<0?.1:lerp(1.15*kick,.1,ease(o.act,1,1.35)))*o.out-.2*(1-o.out);g.visible=o.out>.02;plate.position.y=top;coil.forEach((r,i)=>r.position.y=top*(i+.4)/5.2-.02);o.top=top+.08}},
   function mallet(x){const g=new E.Group(),post=slab(.22,1.95,.22,'#8a6a3a',.05),arm=new E.Group(),rod=slab(.13,1.1,.13,'#c79a55',.04),head=slab(.85,.55,.6,C.err,.1);post.position.y=.97;rod.position.y=-.55;head.position.y=-1.2;arm.add(rod,head);arm.position.set(0,1.78,.9);const pin=slab(.2,.2,1,'#c9b27a',.05);pin.position.set(0,1.78,.42);g.add(post,arm,pin);g.position.set(x+.25,0,Z-.9);E.sinks(g);s.scene.add(g);
    return o=>{g.visible=o.out>.02;g.position.y=-2.4*(1-o.out);const t=o.act;arm.rotation.z=t<0?1.25*o.out:t<.16?lerp(1.25,-1.1,(t/.16)**2):-1.1*Math.exp(-(t-.16)*2.4)*Math.cos((t-.16)*7)}},
   function press(x){const g=new E.Group(),ram=slab(.42,3,.42,'#c9b27a',.06),die=slab(1.35,.5,1.35,C.err,.1);ram.material.metalness=.6;ram.position.y=1.7;die.position.y=.25;g.add(ram,die);g.position.set(x,6,Z);s.scene.add(g);
    return o=>{const t=o.act,up=o.show?2.15:5.6;let y=lerp(5.6,up,o.out);if(t>=0)y=t<.13?lerp(up,.17,(t/.13)**2):t<.5?.17:lerp(.17,up,ease(t,.5,.95));g.visible=o.out>.02;g.position.y=y;ram.castShadow=false;die.castShadow=y<2.4;o.top=y}}];
  const T=errors.map(([code],i)=>{const x=X(i),o={x,out:0,act:-1,want:0,show:scan,known:false,fixed:false,lid:-.2,run:make[i](x)},q=E.legend('?',.8,.66,'#93a088',1),c=E.legend(code,1.5,.62,'#ffc9ba',1),lid=slab(1.2,.3,1.3,C.ok,.06);
    q.position.set(x,.012,.8);c.position.set(x,.012,.8);lid.position.set(x,-.2,Z);s.scene.add(q,c,lid);return Object.assign(o,{q,c,plug:lid})});

  /* Pontix, the light it carries, and your fix */
  const pon=cap('pontix',C.acc,{w:1.7,d:.95,h:.4,scale:.62}),beam=new E.Mesh(new E.CylinderGeometry(.35,1.05,2.05,4,1,true),E.mat(C.acc,{transparent:true,opacity:.26,emissive:C.acc,emissiveIntensity:.9,depthWrite:false}));beam.rotation.y=Math.PI/4;s.scene.add(pon,beam);
  const fix=toy(s,'your|fix',C.ok,{w:1.15,d:1.15,h:.7,scale:.7});

  /* bits that fly: dust, sparks, confetti */
  const bits=[...Array(34)].map(()=>{const b=slab(.13,.13,.13,C.cream,.03);b.visible=false;s.scene.add(b);return{b,v:new E.Vector3(),life:0}});let nb=0;
  const burst=(x,y,n,cols,pow=1)=>{if(still)return;for(let i=0;i<n;i++){const p=bits[nb++%bits.length],a=Math.random()*6.28,r=1+Math.random()*2.4;p.b.visible=true;p.b.position.set(x,y+.1,Z);p.v.set(Math.cos(a)*r*pow,(2.4+Math.random()*3.6)*pow,Math.sin(a)*r*.7*pow);p.life=.7+Math.random()*.7;p.b.material.color.set(cols[i%cols.length])}};
  let shake=0;const thud=(o,q=-6,k=.1)=>{o.vq=q;shake=k};

  let st,t,k,from,n,run,x,y,live=false,clock,cx=0,zoom=1,stomp;
  const say=(txt,c)=>log.append(el('li',c,txt)),state=c=>{now.textContent=c},attempt=v=>{run=v;num.textContent=v;if(v&&!still)num.animate([{transform:'translateY(-14px) scale(1.5)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.3,1.6,.5,1)'})};
  const go=(to)=>{st=to;t=0};
  function reset(){log.textContent='';attempt(scan?0:1);state(scan?'Scanning':'Upgrading');for(const o of T)Object.assign(o,{out:0,act:-1,want:0,known:false,fixed:false,lid:-.2,vlid:0,vout:0});goal.material.color.set(C.moss);x=STOPS[0];y=0;k=0;n=0;clock=0;stomp=-1;face='calm';m.b.rotation.z=0;m.visible=true;pon.visible=beam.visible=fix.visible=false;go(scan?'watch':'idle')}
  reset();
  const known=(i,txt)=>{T[i].known=true;say(txt,'err')};
  function hop(dt,speed=1){const a=STOPS[k],b=STOPS[k+1],u=Math.min(1,t/(HOP/speed));x=lerp(a,b,u);y=Math.sin(u*Math.PI)*.5;m.b.rotation.z=-Math.sin(u*Math.PI)*.1;if(u===1){k++;y=0;m.b.rotation.z=0;t=0;m.vq=-3.6;return true}}
  function module(dt){t+=dt;const i=k>=2&&k%2===0&&k<=8?(k-2)/2:-1,o=T[i];
    if(st==='idle'){if(t>.55){face='calm';state('Upgrading');go('hop')}}
    else if(st==='hop'){if(hop(dt)){const j=k>=2&&k%2===0&&k<=8?(k-2)/2:-1;if(j>=0&&!T[j].fixed){face='fear';T[j].want=1;go('beat')}else if(k===10)win()}}
    // a short, worried stop while the trap comes up
    else if(st==='beat'){m.b.rotation.z=Math.sin(t*46)*.035;if(t>(i===2?.5:.3)){m.b.rotation.z=0;o.act=0;face='hurt';state('Stopped by PTX-'+errors[i][0]);known(i,'Attempt '+run+': PTX-'+errors[i][0]+', '+errors[i][1]);go('gag')}}
    else if(st==='gag'){const end=[.62,.07,.11,.56][i];
      if(i===0)y=-14*t*t*.62;                                    // drops into the hole
      if(i===1)y=Math.max(0,o.top);                               // rides the spring
      if(i===3&&t>.1){m.q=-.72;m.vq=0;if(!o.hit){o.hit=true;shake=.2;burst(x,0,10,[C.cream,C.acc],.8)}}
      if(t>end){o.hit=false;if(i===2){shake=.18;burst(x+.4,.5,9,[C.acc,C.cream],.8)}if(i===1)burst(x,.2,6,[C.cream],.6);if(i===0)burst(x,.1,8,['#59664f',C.cream],.7);from=[x,i===0?0:Math.max(0,y)];go('fly')}}
    // thrown back to the start: a real arc, with whole turns so it lands on its feet
    else if(st==='fly'){const D=[.86,.84,.8,.84][n],u=t/D,vy=(0-from[1])/D+G*D/2;x=lerp(from[0],STOPS[0],Math.min(1,u));y=from[1]+vy*t-G*t*t/2;m.b.rotation.z=Math.min(1,u)*6.2832*[1,2,3,2][n];
      if(u>=1){x=STOPS[0];y=0;m.b.rotation.z=0;m.vq=-7;shake=.12;burst(x,0,6,['#7d8a74',C.cream],.5);state('You fix one');go('rest')}}
    else if(st==='rest'){if(t>.4)face='calm';const o=T[n],u=t-.25;if(u>=.42&&!o.fixed){o.fixed=true;o.want=0;log.lastChild.className='ok';thud(fix,-7,.15);burst(o.x,.1,8,[C.ok,C.cream],.8)}fix.visible=u>0&&u<1.15;if(fix.visible)fix.place(o.x,u<.42?4.4*(1-(u/.42)**2):u<.72?0:4.6*((u-.72)/.43)**2,dt);if(t>1.4){fix.visible=false;n++;k=0;attempt(run+1);go('idle')}}
    else if(st==='win'){y=Math.abs(Math.sin(t*4.4))*.42*Math.exp(-t*.35)}}
  function win(){face='glad';goal.material.color.set(C.ok);state('Through');say('Attempt '+run+': through','ok');shake=.1;burst(x,.9,26,[C.acc,C.ok,C.cream,C.err],1.35);go('win')}

  s.step=dt=>{
    if(live||still){clock+=dt;
      if(!scan)module(dt);
      else{const px=clock<3?lerp(-5.6,5.9,ease(clock,.15,2.75)):9;pon.visible=beam.visible=clock<3;const sp=(px-(pon.lx??px))/dt;pon.lx=px;pon.position.set(px,2.25+Math.sin(clock*7)*.05,Z);pon.rotation.z=clamp(-sp*.035,-.22,.22);beam.position.set(px,1.03,Z);
        T.forEach((o,i)=>{if(clock<3&&px>o.x-.2&&!o.known){o.want=1;known(i,'PTX-'+errors[i][0]+'  '+errors[i][1])}});
        // your fix jumps from trap to trap and stamps each one flat
        const F0=3.5,D=.58,f=(clock-F0)/D;fix.visible=f>0&&f<5.2;if(f>0&&f<5.2){const a=Math.floor(f),u=f-a,fx=[-4.6,...T.map(o=>o.x)],A=a<4?fx[a]:T[3].x,B=a<4?fx[a+1]:8,h=a===0?2.6:1.5,y0=a===0?3.6*(1-u):0;
            if(a!==stomp){if(stomp>=0&&stomp<4){const o=T[stomp];o.fixed=true;o.want=0;log.children[stomp].className='ok';thud(fix,-7,.17);burst(o.x,.1,8,[C.ok,C.cream],.8)}if(a===0)state('You fix all four');stomp=a}
            fix.place(lerp(A,B,u),y0+Math.sin(u*Math.PI)*h,dt)}
        if(clock>6.6){if(st==='watch'){attempt(1);state('Upgrading');go('hop')}module(dt)}else{face=clock>1&&clock<3.4?'fear':clock>5.8?'glad':'calm'}}}
    m.place(x,Math.max(st==='gag'&&n===0&&!scan?-9:0,y),dt);if(st==='gag'&&k===2&&!scan)m.position.y=y;look(dt);paint(m.b,st==='win'?C.ok:face==='hurt'?C.err:C.acc,dt,10);if(st==='win')paint(goal,C.ok,dt);
    for(const o of T){spring(o,'out',o.want,dt,o.want?420:200,o.want?22:24);o.out=clamp(o.out,0,1.15);if(o.act>=0){o.act+=dt;if(!o.want&&o.out<.05)o.act=-1}o.run(o);spring(o,'lid',o.fixed?-.1:-.2,dt,260,18);o.plug.visible=o.lid>-.17;o.plug.position.y=o.lid;o.q.visible=!o.known;o.c.visible=o.known}
    for(const p of bits)if(p.b.visible){p.life-=dt;p.v.y-=G*.7*dt;p.b.position.addScaledVector(p.v,dt);p.b.rotation.x+=dt*9;p.b.rotation.z+=dt*7;if(p.b.position.y<.07){p.b.position.y=.07;p.v.y*=-.35;p.v.x*=.6;p.v.z*=.6}const out=Math.abs(p.b.position.x)>4.95||Math.abs(p.b.position.z)>1.2;p.b.scale.setScalar(clamp(p.life*4,0,1));if(p.life<=0||out)p.b.visible=false}
    // the camera leans in on whoever is acting, and pulls back at the end
    const busy=live&&st!=='win',both=st==='rest',lead=!busy?0:both?(x+T[n].x)/2*.8:scan&&clock<3?clamp(pon.position.x,-3,3)*.35:scan&&clock<6.5?clamp(fix.position.x,-3,3)*.5:clamp(x+.9,-3,3)*.62,zz=!busy?1:both?1.06:scan&&clock<3?1.04:1.22;
    cx+=(lead-cx)*(1-Math.exp(-dt*3.2));zoom+=(zz-zoom)*(1-Math.exp(-dt*2.6));shake*=Math.exp(-dt*9);s.zoom=zoom;s.opt.at[0]=cx+Math.sin(clock*71)*shake*.5;s.opt.at[1]=1.25+Math.sin(clock*83)*shake};
  E.settle(s,24);
  return{start(){live=true;E.kick()},replay(){reset();live=true;E.settle(s,24);E.kick()}}}
