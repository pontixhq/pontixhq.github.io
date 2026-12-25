// One WebGL renderer for the whole page; each scene is copied into its own 2D canvas.
import {WebGLRenderer,Scene,PerspectiveCamera,PMREMGenerator,DirectionalLight,Mesh,MeshStandardMaterial,MeshBasicMaterial,ShadowMaterial,PlaneGeometry,BoxGeometry,BufferGeometry,Float32BufferAttribute,RepeatWrapping,TorusGeometry,CylinderGeometry,InstancedMesh,Object3D,Group,CanvasTexture,SRGBColorSpace,NeutralToneMapping,PCFShadowMap,Raycaster,Vector2,Vector3,Quaternion,Plane,Color} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {World,Body,Box,Vec3,Plane as CPlane,Material,ContactMaterial} from 'cannon-es';
export {Mesh,Group,Vector3,Quaternion,Color,Body,BoxGeometry,TorusGeometry,CylinderGeometry};

export const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const C={cream:'#e6e0cb',moss:'#46543f',board:'#232b20',well:'#0d100c',err:'#e8593c',warn:'#e8b13e',acc:'#e8a24e',ok:'#7cba74',line:'#3a4636'};
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
/** damped spring: moves o[k] to `to`, keeping its speed in o['v'+k] */
export function spring(o,k,to,dt,stiff=170,damp=13){const v='v'+k;o[v]=(o[v]||0)+(-stiff*(o[k]-to)-damp*(o[v]||0))*dt;o[k]+=o[v]*dt}

let R,env;const views=[];
export function start(){
  const cv=document.createElement('canvas');
  try{R=new WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch{return false}
  R.toneMapping=NeutralToneMapping;R.toneMappingExposure=.92;R.shadowMap.enabled=true;R.shadowMap.type=PCFShadowMap;R.setScissorTest(true);R.localClippingEnabled=true;
  holder.append(cv);const p=new PMREMGenerator(R);env=p.fromScene(new RoomEnvironment(),.04).texture;p.dispose();return true}

export const phone=matchMedia('(pointer:coarse)').matches;
const FOV=26,TAN=Math.tan(FOV*Math.PI/360),SHADOW=phone?1536:2048;
/* Sharpness: 2x to 2.5x the CSS size. A slow GPU steps down, but never below what the screen needs to look sharp (2x on phones). */
const FULL=clamp(devicePixelRatio||1,2,2.5),FLOOR=Math.min(devicePixelRatio||1,2);let dens=FULL,shadowMap=null;

/* The scene you look at is the real WebGL canvas, laid over its own spot in the page, so nothing is copied per frame.
   Any other visible scene shows its last picture and is refreshed less often. */
let live=null;const holder=document.createElement('div');holder.className='live';holder.setAttribute('aria-hidden','true');
/** opt: w,h = world size that must fit; pitch,yaw = camera; at = look-at; shadow = light reach */
export function view(cv,opt){
  const s={cv,g:cv.getContext('2d'),scene:new Scene(),cam:new PerspectiveCamera(FOV,1,.1,200),yaw:opt.yaw||0,pitch:opt.pitch||.8,zoom:1,t:0,on:false,seen:0,owed:0,opt,step(){}};
  s.scene.environment=env;s.scene.environmentIntensity=.42;
  const l=s.sun=new DirectionalLight('#fff2dc',3.1),d=opt.shadow||6;l.position.set(-d*.7,d*1.7,d*.55);l.castShadow=true;l.shadow.mapSize.setScalar(SHADOW);
  Object.assign(l.shadow.camera,{left:-d,right:d,top:d,bottom:-d,near:.1,far:d*4});l.shadow.bias=-.0006;l.shadow.normalBias=.03;l.shadow.radius=2;s.scene.add(l);
  const rim=new DirectionalLight('#8fd0a0',.9);rim.position.set(4,3,-6);s.scene.add(rim);
  s.size=()=>{const b=cv.getBoundingClientRect();s.W=b.width;s.H=b.height;s.d=Math.min(dens,Math.sqrt(4.5e6/Math.max(1,s.W*s.H)));cv.width=Math.round(s.W*s.d);cv.height=Math.round(s.H*s.d);s.cam.aspect=s.W/Math.max(1,s.H)};
  s.ray=e=>{const r=cv.getBoundingClientRect();ray.setFromCamera(new Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),s.cam);return ray};
  views.push(s);
  new IntersectionObserver(([e])=>{s.on=e.isIntersecting;s.seen=e.intersectionRect.height*e.intersectionRect.width;if(s.on)kick()},{threshold:[0,.15,.3,.45,.6,.75,.9,1]}).observe(cv);
  if(opt.enter)new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();opt.enter(s)}},{threshold:.4}).observe(cv);
  return s}
const ray=new Raycaster();
function paintGL(s){const w=s.cv.width,h=s.cv.height,el=R.domElement,sh=s.sun.shadow;
  if(el.width<w||el.height<h){R.setSize(Math.max(el.width,w),Math.max(el.height,h),false);if(live)place()}
  const o=s.opt,dist=Math.max(o.h/2/TAN,o.w/2/(TAN*s.cam.aspect))/s.zoom,at=o.at||[0,0,0];
  s.cam.position.set(at[0]+Math.sin(s.yaw)*Math.cos(s.pitch)*dist,at[1]+Math.sin(s.pitch)*dist,at[2]+Math.cos(s.yaw)*Math.cos(s.pitch)*dist);s.cam.lookAt(...at);s.cam.updateProjectionMatrix();
  // every scene draws its shadows into the same map, one after the other
  if(shadowMap)sh.map=shadowMap;R.setViewport(0,0,w,h);R.setScissor(0,0,w,h);R.clear();R.render(s.scene,s.cam);shadowMap=shadowMap||sh.map}
const copy=s=>{const w=s.cv.width,h=s.cv.height,el=R.domElement;s.g.clearRect(0,0,w,h);s.g.drawImage(el,0,el.height-h,w,h,0,0,w,h)};
function place(){const s=live,el=R.domElement,cv=s.cv,p=cv.parentElement;if(holder.parentElement!==p){if(getComputedStyle(p).position==='static')p.style.position='relative';p.append(holder)}
  const a=cv.getBoundingClientRect(),b=p.getBoundingClientRect();holder.style.cssText=`left:${a.left-b.left}px;top:${a.top-b.top}px;width:${s.W}px;height:${s.H}px`;el.style.cssText=`width:${el.width/s.d}px;height:${el.height/s.d}px`}
/** draw one frame of a scene that is not the live one (or any scene, with reduced motion) */
export function draw(s){if(!s.W||!s.H||!R)return;paintGL(s);if(s===live)return;copy(s);if(live)paintGL(live)}
function makeLive(s){if(live===s)return;if(live){paintGL(live);copy(live)}live=s;place();s.g.clearRect(0,0,s.cv.width,s.cv.height)}

/* `hot`: something falls here right now, so on a phone this scene gets the full frame rate first. `idle`: nothing moves, keep the last picture */
const rank=s=>s.seen*(phone&&s.hot?20:1);export const isLive=s=>s===live;
let raf=0,last=0,slow=0,turn=0,next=0,moved=0;addEventListener('scroll',()=>{moved=performance.now()},{passive:true});
function tick(now){const raw=last?(now-last)/1000:.016,dt=clamp(raw,.001,.034);last=now;const on=views.filter(s=>s.on&&s.W),busy=performance.now()-moved<140;
  if(on.length){const best=on.reduce((a,b)=>rank(b)>rank(a)?b:a);if(!live||!live.on||rank(best)>rank(live)*1.25&&!(phone&&live.hot))makeLive(best);
    // the others take turns; on a phone they wait until the page stops moving
    const rest=on.filter(s=>s!==live&&!s.idle);rest.forEach(s=>s.owed=Math.min(s.owed+dt,.05));turn++;
    const quick=!phone&&slow<6,every=phone?3:quick?1:2;                                    // a computer that keeps up gives them more turns
    if(rest.length&&!(phone&&busy)&&turn%every===0)for(let i=quick&&rest.length>2?2:1;i--;){const s=rest[next++%rest.length];s.t+=s.owed;s.step(s.owed);s.owed=0;paintGL(s);copy(s)}
    live.t+=dt;live.step(dt);paintGL(live)}
  // weak GPU: after a run of slow frames draw fewer pixels, but only while the page is at rest
  if(raw<.5)slow=raw>.027?slow+1:Math.max(0,slow-1);if(slow>50&&!busy&&dens>FLOOR){dens=Math.max(FLOOR,dens*.85);slow=0;resize()}
  raf=on.length?requestAnimationFrame(tick):0;if(!on.length)last=0}
export function kick(){if(!raf&&!still)raf=requestAnimationFrame(tick)}
/** reduced motion: run a scene silently to its resting state, then show that */
export function settle(s,sec){if(!still)return;for(let i=0;i<sec*60;i++){s.t+=1/60;s.step(1/60)}draw(s)}
/** size new scenes and draw them once, so their textures and shaders are ready before anyone scrolls to them */
export function prepare(){for(const s of views)if(!s.ready){s.ready=true;s.size();if(!still)s.step(.001);draw(s)}}
export function resize(){for(const s of views)if(s.ready)s.size();if(live){place();paintGL(live)}for(const s of views)if(s.ready&&s!==live&&(s.on||still))draw(s)}
let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw){rw=innerWidth;resize()}else if(live)place()});

/* ---------- parts ---------- */
export const mat=(color,o={})=>new MeshStandardMaterial({color,roughness:.5,metalness:0,...o});
const geos={};
/** plastic with a fine grain, like a real keycap */
let grain;const plastic=color=>{if(!grain){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),p=g.createImageData(128,128);for(let i=0;i<p.data.length;i+=4){p.data[i]=p.data[i+1]=p.data[i+2]=118+Math.random()*20;p.data[i+3]=255}g.putImageData(p,0,0);grain=new CanvasTexture(c);grain.wrapS=grain.wrapT=RepeatWrapping}
  return mat(color,{roughness:.56,bumpMap:grain,bumpScale:.35,vertexColors:true})};
/* the profile of a keycap, as parts of its shorter side: how far the walls lean in, how deep the finger dish is, how round the edges are */
const LEAN=.095,DISH=.052,EDGE=.085,dish=(x,z,hx,hz)=>{const r=(Math.abs(x/hx)**5+Math.abs(z/hz)**5)**.2;return 1-Math.min(1,r)**2};
/** a keycap: leaning walls, rounded edges, a dish on top, and hollow below with the stem that holds it on its switch */
function capGeo(w,h,d){const id=[w,h,d].join();if(geos[id])return geos[id];
  const m=Math.min(w,d),lean=LEAN*m,f=Math.min(EDGE*m,h*.3),P=[],U=[],I=[],S=[],n=6,ring=4*(n+1)+1;
  const shade=v=>{for(let i=0;i<ring;i++)S.push(v,v,v)},loop=(inset,y,k=1,r=.1*m,light=1)=>{shade(light);const hx=w/2-inset,hz=d/2-inset;r=Math.min(r,hx,hz);let along=0,px,pz;for(let i=0;i<ring;i++){const c=Math.floor(i/(n+1))%4,a=((i%(n+1))/n+c)*Math.PI/2,sx=c===0||c===3?1:-1,sz=c<2?1:-1,x=(sx*(hx-r)+Math.cos(a)*r)*k,z=(sz*(hz-r)+Math.sin(a)*r)*k;if(i)along+=Math.hypot(x-px,z-pz);px=x;pz=z;P.push(x,y,z);U.push(along*1.6,(y+inset+(1-k)*m)*1.6)}return P.length/3-ring};
  const join=(a,b)=>{for(let i=0;i<ring-1;i++)I.push(a+i,b+i,a+i+1,a+i+1,b+i,b+i+1)},chain=(...R)=>{for(let i=1;i<R.length;i++)join(R[i-1],R[i])};
  const wall=[];for(let i=0;i<=5;i++){const u=i/5;wall.push(loop(lean*(u*.8+u*u*.2),-h/2+u*(h-f),1,lerp(.1,.17,u)*m,.8+.2*Math.min(1,u*2.5)))}
  for(let i=1;i<=5;i++){const a=i/5*Math.PI/2;wall.push(loop(lean+f*(1-Math.cos(a)),h/2-f+f*Math.sin(a),1,.17*m))}
  for(let i=5;i>=0;i--){const k=i/6+.001;wall.push(loop(lean+f,h/2-DISH*m*(1-k*k),k,.17*m))}chain(...wall);
  const t=.085*m,roof=-h/2+h*.6;chain(loop(t,-h/2,1,.1*m,.85),loop(0,-h/2,1,.1*m,.85));                                              // the lip
  chain(loop(t+lean*.6,roof,1,.1*m,.16),loop(t+lean*.35,lerp(-h/2,roof,.5),1,.1*m,.3),loop(t,-h/2,1,.1*m,.6));chain(loop(t+lean*.6,roof,.001,.1*m,.2),loop(t+lean*.6,roof,1,.1*m,.16));               // the hollow
  const post=(r,y,light)=>{shade(light);for(let i=0;i<ring;i++){const a=i/(ring-1)*Math.PI*2;P.push(Math.cos(a)*r,y,Math.sin(a)*r);U.push(i/ring,y)}return P.length/3-ring},r=.17*m;low=-h/2+h*.08;chain(post(r,low,.72),post(r,roof,.2));chain(post(r*.56,low,.95),post(r,low,.95));chain(post(.001,low,.08),post(r*.56,low,.12));
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(P,3));g.setAttribute('uv',new Float32BufferAttribute(U,2));g.setAttribute('color',new Float32BufferAttribute(S,3));g.setIndex(I);g.computeVertexNormals();
  // the first and last point of a ring are the same place: give them one normal, or a seam shows
  const N=g.attributes.normal;for(let o=0;o<P.length/3;o+=ring){const a=new Vector3().fromBufferAttribute(N,o).add(new Vector3().fromBufferAttribute(N,o+ring-1)).normalize();N.setXYZ(o,a.x,a.y,a.z);N.setXYZ(o+ring-1,a.x,a.y,a.z)}
  return geos[id]=g}
/** a flat label bent into the dish of a keycap */
function bend(label,w,d,tw,td){const id=['l',w,d].join();if(!geos[id]){const m=Math.min(w,d),g=new PlaneGeometry(tw,td,8,8),p=g.attributes.position,hx=w/2-(LEAN+EDGE)*m,hz=d/2-(LEAN+EDGE)*m;for(let i=0;i<p.count;i++)p.setZ(i,-DISH*m*dish(p.getX(i),p.getY(i),hx,hz));g.computeVertexNormals();geos[id]=g}label.geometry=geos[id]}
/** text drawn once to a texture; '|' breaks the line. The same text shares one texture */
const TEX=phone?288:512,inked={};
export function legend(text,w,d,color='#1a1f18',scale=1){const u=Math.min(w,d),id=[text,color,scale,(w/u).toFixed(2),(d/u).toFixed(2)].join('~');
  if(!inked[id]){const c=document.createElement('canvas');c.width=Math.round(TEX*w/u);c.height=Math.round(TEX*d/u);
    const g=c.getContext('2d'),L=text.split('|');let f=TEX*.586*scale;g.font=`700 ${f}px M,monospace`;const m=Math.max(...L.map(t=>g.measureText(t).width));f=Math.min(f,f*c.width*.84/m,c.height*.8/(L.length*1.15));
    g.font=`700 ${f}px M,monospace`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;L.forEach((t,i)=>g.fillText(t,c.width/2,c.height/2+(i-(L.length-1)/2)*f*1.15));
    const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());R.initTexture(t);inked[id]=new MeshStandardMaterial({map:t,transparent:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2})}
  const q=new Mesh(new PlaneGeometry(w,d),inked[id]);q.rotation.x=-Math.PI/2;q.receiveShadow=true;return q}
export function cap(text,color=C.cream,{w=1,h=.62,d=1,ink,scale}={}){const g=new Group(),m=new Mesh(capGeo(w,h,d),plastic(color));m.castShadow=m.receiveShadow=true;g.add(m);
  if(text){const u=Math.min(w,d)*.29,tw=w-u,td=d-u,l=legend(text,tw,td,ink||(color===C.moss||color===C.board?'#e6e0cb':'#1a1f18'),scale);bend(l,w,d,tw,td);l.position.y=h/2+.006;g.add(l)}
  g.body=m;g.tint=new Color(color);g.h=h;return g}
export function slab(w,h,d,color=C.board,r=.12){const m=new Mesh(new RoundedBoxGeometry(w,h,d,4,Math.min(r,h/2)),mat(color,{roughness:.62}));m.castShadow=m.receiveShadow=true;return m}
/** a socket in a board: a dark pit; its lid closes when the target version has nothing there */
/** the cross on top of a switch, and the switch under a keycap: a dark housing with that cross */
export const cross=k=>mergeGeometries([new BoxGeometry(.27*k,.16,.09*k),new BoxGeometry(.09*k,.16,.27*k)]);
export const STEM='#c98f45',HOUSE='#2f3a29';
export function click(k=1,color=STEM){const g=new Group(),box=slab(.72*k,.1,.72*k,HOUSE,.045),top=slab(.44*k,.05,.44*k,'#3d4a35',.02),st=new Mesh(cross(k),mat(color,{roughness:.45}));box.position.y=.055;top.position.y=.12;st.position.y=.19;st.castShadow=true;g.add(box,top,st);g.stem=st;return g}
export function socket(x,z,w=1.02,d=1.02,bare=false){const g=new Group(),pit=new Mesh(new RoundedBoxGeometry(w,.06,d,3,.03),mat(C.well,{roughness:.9})),stem=click(Math.min(w,d)*.96),lid=slab(w*.97,.3,d*.97,C.err,.08);
  pit.position.y=.005;pit.receiveShadow=true;lid.position.y=-.2;lid.visible=false;lid.material.emissive.set(C.err);lid.material.emissiveIntensity=.28;g.add(lid);if(!bare)g.add(pit,stem);g.position.set(x,0,z);g.lid=lid;g.y=-.2;g.shut=false;
  g.step=dt=>{spring(g,'y',g.shut?-.04:-.2,dt,240,17);lid.visible=g.y>-.17;lid.position.y=g.y;stem.position.y=g.sink=-Math.max(0,g.y+.2)*2;stem.visible=stem.position.y>-.3};return g}
/** a drawn canvas lying flat */
export function picture(c,w,d){const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());R.initTexture(t);const m=new Mesh(new PlaneGeometry(w,d),mat('#ffffff',{map:t,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;m.receiveShadow=true;return m}
/** a sheet of light that fades out: along 'y' downwards, along 'x' to the left; its sides are soft */
const lights={};
export function glow(w,h,color,way){if(!lights[way]){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),p=g.createImageData(64,64);for(let i=0;i<4096;i++){const x=(i%64+.5)/64,y=((i>>6)+.5)/64,u=way==='x'?x:1-y,v=way==='x'?y:x;p.data[i*4]=p.data[i*4+1]=p.data[i*4+2]=255;p.data[i*4+3]=255*u**1.6*Math.min(1,Math.min(v,1-v)*9)}g.putImageData(p,0,0);lights[way]=new CanvasTexture(c)}
  return new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({color,map:lights[way],transparent:true,depthWrite:false,side:2,toneMapped:false}))}
/** what lies on one side of a plane; the rest is cut off */
export const half=(x,y,z,d)=>new Plane(new Vector3(x,y,z),d);
const dum=new Object3D();
/** many equal parts in one draw call; at(i,x,y,z) moves one, scale 0 hides it */
export function many(geo,material,n,cast=false){const m=new InstancedMesh(geo,material,n);m.castShadow=cast;m.receiveShadow=true;m.frustumCulled=false;m.at=(i,x,y,z,rx=0,rz=0,k=1)=>{dum.position.set(x,y,z);dum.rotation.set(rx,0,rz);dum.scale.setScalar(k);dum.updateMatrix();m.setMatrixAt(i,dum.matrix);m.instanceMatrix.needsUpdate=true};return m}
export const rounded=(w,h,d,r,seg=3)=>new RoundedBoxGeometry(w,h,d,seg,r);
export {capGeo};
export function floor(s,y,size=60){const f=new Mesh(new PlaneGeometry(size,size),new ShadowMaterial({opacity:.5}));f.rotation.x=-Math.PI/2;f.position.y=y;f.receiveShadow=true;s.scene.add(f)}

/** things that sink into a board (its top is y = 0) are cut off there, so nothing shows below the board */
const top=[new Plane(new Vector3(0,1,0),0)];
/** the same cut, switched on and off */
export const cut=(node,on)=>node.traverse(o=>{if(o.material&&!!o.material.clippingPlanes!==on){o.material.clippingPlanes=on?top:null;o.material.clipShadows=on;o.material.needsUpdate=true}});
export function sinks(node){node.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.clippingPlanes=top;o.material.clipShadows=true}});return node}
/** the slot a sunk block leaves behind */
export function slot(w,d){const m=new Mesh(new RoundedBoxGeometry(w,.02,d,3,.01),mat(C.well,{roughness:.9}));m.receiveShadow=true;return m}

/* ---------- rigid bodies ---------- */
export function world(floorY,bounds){const w=new World({gravity:new Vec3(0,-24,0)});w.allowSleep=true;w.solver.iterations=12;
  const m=new Material();w.defaultContactMaterial=new ContactMaterial(m,m,{friction:.42,restitution:.32});
  const f=new Body({mass:0,shape:new CPlane()});f.quaternion.setFromEuler(-Math.PI/2,0,0);f.position.y=floorY;w.addBody(f);
  if(bounds)for(const[x,z,a]of[[-bounds[0],0,Math.PI/2],[bounds[0],0,-Math.PI/2],[0,-bounds[1],0],[0,bounds[1],Math.PI]]){const b=new Body({mass:0,shape:new CPlane()});b.quaternion.setFromEuler(0,a,0);b.position.set(x,0,z);w.addBody(b)}
  w.run=dt=>w.step(1/60,dt,3);return w}
export const fixed=(w,x,y,z,hx,hy,hz)=>{const b=new Body({mass:0,shape:new Box(new Vec3(hx,hy,hz))});b.position.set(x,y,z);w.addBody(b);return b};
export function rigid(w,node,hx,hy,hz){const b=new Body({mass:1,shape:new Box(new Vec3(hx,hy,hz)),sleepSpeedLimit:.35,sleepTimeLimit:.4,angularDamping:.12,linearDamping:.02});b.node=node;b.position.copy(node.position);w.addBody(b);return b}
/** loose = moved by physics; otherwise it stands still and other bodies hit it */
export function loose(b,on){b.type=on?Body.DYNAMIC:Body.STATIC;b.mass=on?1:0;b.updateMassProperties();b.velocity.set(0,0,0);b.angularVelocity.set(0,0,0);b.previousPosition.copy(b.position);b.interpolatedPosition.copy(b.position);b.previousQuaternion.copy(b.quaternion);b.interpolatedQuaternion.copy(b.quaternion);b.wakeUp()}
/** moving bodies are drawn between two physics steps, so any screen rate looks smooth */
export const follow=b=>{const live=b.type===Body.DYNAMIC&&b.sleepState!==Body.SLEEPING;b.node.position.copy(live?b.interpolatedPosition:b.position);b.node.quaternion.copy(live?b.interpolatedQuaternion:b.quaternion)};

/** Grab loose bodies with mouse or finger. A touch that misses them still scrolls the page.
 *  A held body is moved by hand, not by the solver: it cannot fight with the keys under it, but it still pushes loose ones.
 *  lift = height to carry at (top-down scenes); without it the body moves in a plane that faces the camera. */
export function grab(s,bodies,{tap,can=()=>true,lift,min=0,bound=[9,9]}={}){const pl=new Plane(),hit=new Vector3(),n=new Vector3();let g=null;
  const pick=e=>{const L=bodies.map(b=>b.node.body),h=s.ray(e).intersectObjects(L)[0];return h&&{b:bodies[L.indexOf(h.object)],p:h.point}};
  const drop=()=>{if(g&&g.hold){const b=g.b,v=g.v,c=x=>clamp(x,-13,13);loose(b,true);b.velocity.set(c(v.x),c(v.y),c(v.z));b.angularVelocity.set(c(v.z*.7),0,c(-v.x*.7))}g=null};
  s.cv.addEventListener('touchstart',e=>{const h=pick(e.touches[0]);if(h&&can(h.b))e.preventDefault()},{passive:false});
  s.cv.addEventListener('pointerdown',e=>{if(g)return;const h=pick(e);if(!h)return;g={b:h.b,id:e.pointerId,x:e.clientX,y:e.clientY,ok:can(h.b)&&!still,to:new Vector3().copy(h.b.position),v:new Vector3()};
    if(lift)pl.set(n.set(0,1,0),-lift);else{s.cam.getWorldDirection(n);n.y=0;pl.setFromNormalAndCoplanarPoint(n.normalize(),h.b.node.position)}if(g.ok)s.cv.setPointerCapture(e.pointerId)});
  s.cv.addEventListener('pointermove',e=>{if(!g){if(e.pointerType==='mouse')s.cv.style.cursor=(h=>h?(can(h.b)?'grab':'pointer'):'')(pick(e));return}if(e.pointerId!==g.id)return;
    if(Math.hypot(e.clientX-g.x,e.clientY-g.y)>7)g.moved=true;if(!g.ok||!g.moved)return;
    if(!g.hold){g.hold=true;const b=g.b;b.type=Body.KINEMATIC;b.mass=0;b.updateMassProperties();b.wakeUp();g.p=new Vector3().copy(b.position)}
    if(s.ray(e).ray.intersectPlane(pl,hit))g.to.set(clamp(hit.x,-bound[0],bound[0]),lift||clamp(hit.y,min,12),clamp(hit.z,-bound[1],bound[1]))});
  s.cv.addEventListener('pointerup',e=>{if(!g||e.pointerId!==g.id)return;const b=!g.moved&&g.b;drop();if(b&&tap)tap(b)});s.cv.addEventListener('pointercancel',drop);
  return{drop,run(w,dt){if(g&&g.hold){const b=g.b,k=1-Math.exp(-dt*20),q=b.quaternion.clone();n.copy(g.to).sub(g.p).multiplyScalar(k);g.p.add(n);g.v.lerp(n.divideScalar(dt),1-Math.exp(-dt*16));b.velocity.copy(g.v);b.angularVelocity.set(0,0,0);
      q.setFromEuler(clamp(g.v.z*.035,-.5,.5),0,clamp(-g.v.x*.035,-.5,.5));b.quaternion.slerp(q,1-Math.exp(-dt*11),q);w.run(dt);b.position.copy(g.p);b.quaternion.copy(q)}else w.run(dt)}}}

/* ---------- story helpers ---------- */
/** 0 before a, 1 after b, smooth in between */
export const ease=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)};
const wash=new Color();
export const paint=(node,color,dt,rate=9)=>(node.body||node).material.color.lerp(wash.set(color),1-Math.exp(-dt*rate));
