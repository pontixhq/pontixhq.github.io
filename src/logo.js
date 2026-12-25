/* The Pontix mark in motion: one drop is pulled apart until its neck breaks, then both halves recoil and settle.
   Same measures as the still logo (39 and 29 wide dots, 3.3 strand, 10 gap). Every frame is one closed outline per dot. */
const R1=39,R2=29,W=3.3,TH=1.55,GAP=10,AMP=14,SPAN=78,Y=50;
const {sqrt,exp,log,sin,cos,PI,min,max,hypot,abs}=Math,cl=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,sm=(t,a=0,b=1)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)};
const neck=r=>{const p=TH*r,X=sqrt((r+p)**2-(W+p)**2);return{r,p,X,q:W+p,cut:r*X/(r+p),L:X+W*3.2}},N1=neck(R1),N2=neck(R2);
const C1=R1+2,D=N1.L+GAP+N2.L,M=C1+D*R2*R2/(R1*R1+R2*R2),R0=sqrt(R1*R1+R2*R2),DM=D*1.07,SNAP=DM/(D-GAP),MID=C1+N1.L+GAP/2;
/* half width of a resting dot at distance s from its centre, towards its tip */
const half=(n,s)=>s<=n.cut?sqrt(max(0,n.r*n.r-s*s)):s<n.X?n.q-sqrt(max(0,n.p*n.p-(n.X-s)**2)):W;
/** outline of one half as [distance towards its tip, half width], from back to tip */
export function half1(n,tail,sq){const P=[],e=n.L-W,put=(s,h)=>{const x=s>0?s*tail:s;P.push([x*mix(sq,1,sm(s,0,n.X)),h*mix(1/sq,1,sm(s,0,n.X))])};
  for(let i=0;i<=26;i++){const s=-n.r*cos(i/26*PI*.72);if(s<n.cut)put(s,half(n,s))}
  for(let i=0;i<=22;i++){const s=n.cut+(e-n.cut)*i/22;put(s,half(n,s))}
  for(let i=1;i<=6;i++)put(e+W*sin(i/6*PI/2),W*cos(i/6*PI/2));return P}
/** outline while it is still one drop, its two centres d apart, and where its colour changes */
export function whole1(d,sq){const c1=M-d*(M-C1)/D,c2=c1+d,E=sm(d,0,R1+R2),r2=R2,r1=sqrt(R0*R0-R2*R2*E),k=mix(5,9,sm(d,0,60)),w=mix(R2*.9,W,sm(d,20,DM*.93)),b=sm(d/DM,.6,1),T=d/(D-GAP),jx=c1+N1.L*T;
  const F=(x,y)=>{const a=hypot(x-c1,y)-r1,q=hypot(x-c2,y)-r2,z=hypot(x-cl(x,c1,c2),y)-w,m=min(a,q,z);return m-k*log(exp((m-a)/k)+exp((m-q)/k)+exp((m-z)/k))+k*.02};
  const root=(g,a,z)=>{for(let i=0;i<15;i++){const c=(a+z)/2;g(c)<0?a=c:z=c}return(a+z)/2},xl=root(x=>F(x,0),c1,c1-90),xr=root(x=>F(x,0),c2,c2+90),P=[];
  for(let i=0;i<=72;i++){const u=(1-cos(i/72*PI))/2,x=mix(xl,xr,u);let h=i%72?root(y=>F(x,y),0,80):0;
    if(b){const s1=x-c1,s2=c2-x,g=x<jx?(s1<-R1?0:half(N1,s1>0?s1/T:s1)):(s2<-R2?0:half(N2,s2>0?s2/T:s2));h=mix(h,g,b)}
    P.push([M+(x-M)*mix(sq,1,E),h*mix(1/sq,1,E)])}
  return{P,seam:mix(M+R0+14,jx,sm(d,4,DM*.5)),soft:mix(20,1.2,sm(d,20,DM*.85)),c1,c2}}
export{N1,N2,R1,R2,M,C1,D,DM,SNAP,Y};
export const f=v=>v.toFixed(2);
/** how far the S bend lifts the point at x, and its slope there */
export function lift(x,d,bend){const a=AMP*bend*sm(d,0,D*.9),u=cl((x-M-(MID-M)*d/D)/SPAN,-1,1);return[-a*sin(u*PI/2),abs(u)<1?-a*cos(u*PI/2)*PI/2/SPAN:0]}
/** where the logo's own axis lies when its dots sit at p and q, drawn at scale S: the distance along it (less what the S bend adds),
    and the transform. Dots on top of each other keep the last angle, `turn`. */
export function axis(p,q,S,turn=0,bend=1){
  const s=hypot(q.x-p.x,q.y-p.y),c1=d=>M-d*(M-C1)/D,ends=d=>{const a=c1(d);return[a,lift(a,d,bend)[0],lift(a+d,d,bend)[0]]};let d=s/S;
  for(let i=0;i<4;i++){const[,y1,y2]=ends(d);d=sqrt(max(0,s*s/S/S-(y2-y1)**2))}
  const[a,y1,y2]=ends(d);if(s>3)turn=Math.atan2(q.y-p.y,q.x-p.x)-Math.atan2(y2-y1,max(d,.01));
  return{d,turn,t:`translate(${f(p.x)} ${f(p.y)}) rotate(${f(turn*180/PI)}) scale(${S}) translate(${f(-a)} ${f(-Y-y1)})`}}
/** draws the two dots of an svg logo, as one drop or as two */
export function mark(svg,id){
  const A=svg.querySelector('.a'),B=svg.querySelector('.b'),rest=[A.getAttribute('d'),B.getAttribute('d')],NS=svg.namespaceURI;
  // while the drop is whole, one shape carries both colours and the border between them travels to the neck
  const g=document.createElementNS(NS,'linearGradient'),J=document.createElementNS(NS,'path'),s0=document.createElementNS(NS,'stop'),s1=document.createElementNS(NS,'stop');
  g.id=id;g.setAttribute('gradientUnits','userSpaceOnUse');s0.setAttribute('stop-color',A.getAttribute('fill'));s1.setAttribute('stop-color',B.getAttribute('fill'));s0.setAttribute('offset',0);s1.setAttribute('offset',1);g.append(s0,s1);
  J.setAttribute('fill',`url(#${id})`);J.style.display='none';svg.prepend(g);svg.insertBefore(J,A);
  const show=one=>{J.style.display=one?'':'none';A.style.display=B.style.display=one?'none':''};
  return{draw(one,d,bend,tail,sq){
    const bow=(x,y)=>{const[s,k]=lift(x,d,bend),h=hypot(1,k);return f(x-k/h*y)+' '+f(Y+s+y/h)},outline=P=>'M'+P.map(([x,h])=>bow(x,-h)).join('L')+'L'+P.reverse().map(([x,h])=>bow(x,h)).join('L')+'Z',dot=(n,c,sg)=>outline(half1(n,tail,sq).map(([x,h])=>[c+sg*x,h]));
    show(one);if(one){const w=whole1(d,sq);g.setAttribute('x1',w.seam-w.soft);g.setAttribute('x2',w.seam+w.soft);g.setAttribute('y1',0);g.setAttribute('y2',0);J.setAttribute('d',outline(w.P))}
    else{const c1=M-d*(M-C1)/D;A.setAttribute('d',dot(N1,c1,1));B.setAttribute('d',dot(N2,c1+d,-1))}},
  rest(){show(false);A.setAttribute('d',rest[0]);B.setAttribute('d',rest[1])},move(t){for(const p of[A,B,J])p.setAttribute('transform',t)}}}
export function logo(svg,still){
  const m=mark(svg,'pontix-drop'),letters=[...svg.querySelectorAll('.w path')];
  let mode='rest',t=0,d=D,vd=0,tail=1,vt=0,sq=1,vs=0,bend=1,vb=0,from=D,held=false,raf=0,last=0,hit=9;
  const spring=(x,v,to,k,c,h)=>{v+=(-k*(x-to)-c*v)*h;return[x+v*h,v]};
  function step(h){t+=h;hit+=h;
    if(mode==='join'){                                            // both dots rush back into one
      const u=min(1,t/.32);d=mix(from,0,u*u*(1.6-.6*u));tail=mix(tail,SNAP,1-exp(-h*26));[bend,vb]=[mix(bend,1,h*8),0];sq=1;if(u===1){mode='one';t=0;d=0;sq=1;vs=-3.6}}
    else if(mode==='one'){[sq,vs]=spring(sq,vs,held?.93:1,430,15,h);if(!held&&t>.26){mode='pull';t=0}}
    else if(mode==='pull'){                                       // slow at first, the neck gives way faster and faster
      const u=min(1,t/.7);d=DM*(.32*sm(u,0,.55)+.68*u*u*u);[sq,vs]=spring(sq,vs,1+.1*sin(u*PI),300,20,h);if(u===1){mode='free';t=0;d=DM;vd=70;tail=SNAP;vt=-8.5;sq=1.05;vs=-2.2;bend=1;vb=5.5;hit=0}}
    else if(mode==='free'){[d,vd]=spring(d,vd,D,210,9,h);[tail,vt]=spring(tail,vt,1,330,11,h);[sq,vs]=spring(sq,vs,1,300,9.5,h);[bend,vb]=spring(bend,vb,1,150,6.5,h);d=max(d,(N1.L+N2.L)*tail+3);if(t>2){mode='rest';d=D;tail=sq=bend=1}}}
  // the letters feel the snap one after another, and lean in while the dots join
  function word(){const lean=mode==='join'?sm(t,0,.32):mode==='one'?1:mode==='pull'?1-sm(t,0,.6):0;letters.forEach((l,i)=>{const a=hit-.03-i*.05,k=a>0?exp(-a*5.2)*sin(a*19):0;l.setAttribute('transform',`translate(${f(k*9-lean*(7-i))} ${f(-max(0,k)*11+min(0,k)*-4)})`)})}
  function frame(now){let dt=min(.034,(now-(last||now-16))/1000);last=now;while(dt>0){const h=min(dt,1/120);step(h);dt-=h}
    if(mode==='rest'){m.rest();letters.forEach(l=>l.removeAttribute('transform'));raf=last=0;return}
    const one=mode==='one'||mode==='pull'||(mode==='join'&&d<=(N1.L+N2.L)*tail);m.draw(one,d,bend,tail,sq);word();raf=requestAnimationFrame(frame)}
  return{press(hold=false){if(still)return;held=hold;if(mode==='join'||mode==='one')return;from=d;t=0;mode='join';if(!raf)raf=requestAnimationFrame(frame)},release(){held=false},get busy(){return mode!=='rest'}}}
