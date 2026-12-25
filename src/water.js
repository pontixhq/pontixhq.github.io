/* Water, shared by the logo, the big name and the Previous and Next drops: how a drop wobbles, and how a surface is drawn. */
const {min,max,sqrt,PI}=Math;
/** the same as Math.hypot for two numbers, and many times faster: it runs for every sample of a surface */
export const hypot=(x,y)=>sqrt(x*x+y*y);
export const cl=(v,a=0,b=1)=>max(a,min(b,v)),mix=(a,b,t)=>a+(b-a)*t,sm=(t,a=0,b=1)=>{t=cl((t-a)/(b-a));return t*t*(3-2*t)};
/* Each swing is solved exactly for its time step. A stepped version gained energy at some refresh rates (75 Hz) and never came to rest.
   A free drop swings in modes. How fast each swings and dies out follows Rayleigh and Lamb: sqrt(n(n-1)(n+2)) and (n-1)(2n+1). */
const RATE=[2,3,4].map(n=>sqrt(n*(n-1)*(n+2)/8)),FADE=[2,3,4].map(n=>(n-1)*(2*n+1)/5);
export const waves=()=>({a:[0,0,0],v:[0,0,0]}),kick=(d,n,v)=>d.v[n-2]+=v,flat=d=>d.v.every(v=>v*v<1e-3)&&d.a.every(a=>a*a<4e-6);
export function wobble(d,r,h,want=[0,0,0]){const w0=23*(28/cl(r,14,50))**1.5;
  for(let n=0;n<3;n++){const w=w0*RATE[n],c=min(4.6*FADE[n],w*.98),s=sqrt(w*w-c*c),x=d.a[n]-want[n],v=d.v[n],e=Math.exp(-c*h),C=Math.cos(s*h),S=Math.sin(s*h)/s;
    d.a[n]=want[n]+e*(x*(C+c*S)+v*S);d.v[n]=e*(v*(C-c*S)-x*w*w*S);if(d.a[n]>.42||d.a[n]<-.42){d.a[n]=cl(d.a[n],-.42,.42);d.v[n]=0}}}
/** how much further out the surface is, as a part of the radius, where c is the cosine of the angle to the drop's axis */
export const ripple=(d,c)=>{const c2=2*c*c-1;return d.a[0]*c2+d.a[1]*(4*c*c*c-3*c)+d.a[2]*(2*c2*c2-1)};
const CREAM=[238,236,223],AMBER=[232,162,78],N=16,paint=(m,a=255)=>(a<<24)|(mix(CREAM[2],AMBER[2],m)<<16)|(mix(CREAM[1],AMBER[1],m)<<8)|mix(CREAM[0],AMBER[0],m);
/** Draws whatever `field` says is inside, as distances in css px. `tone` is asked right after it: 0 is cream, 1 is amber.
    The shape is smooth, so it is worked out about once per css px, or every second one
    when everything on it is big, and read off in between. Only blocks near `boxes` are looked at. */
export function surface(cv){const cx=cv.getContext('2d');let dpr=1,Q=1,n=17,F,M,img,px,cols,rows,used=[],due;
  return{cx,size(w,h,mode){const big=mode===true;dpr=min(big?2:3,devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
    Q=big?dpr>1.4?4:2:mode==='fine'?dpr>1.4?2:1:w*h<2e4?1:dpr>2.4?4:dpr>1.4?2:1;n=N/Q+1;F=new Float32Array(n*n);M=new Float32Array(n*n);img=cx.createImageData(cv.width,cv.height);px=new Uint32Array(img.data.buffer);cols=Math.ceil(cv.width/N);rows=Math.ceil(cv.height/N);due=new Uint8Array(cols*rows);used=[]},
  draw(field,tone,boxes){const w=img.width,h=img.height,far=N*.75/dpr+2,deep=N*.82/dpr+1;let l=1e9,t=1e9,r=0,b=0;
    const touch=(X,Y)=>{l=min(l,X);t=min(t,Y);r=max(r,X+N);b=max(b,Y+N)};
    for(const o of used){const X=o%cols*N,Y=(o/cols|0)*N;touch(X,Y);for(let y=Y;y<min(h,Y+N);y++)px.fill(0,y*w+X,y*w+min(w,X+N))}
    used=[];due.fill(0);
    for(const[x0,y0,x1,y1]of boxes)for(let j=max(0,(y0*dpr/N|0)-1);j<=min(rows-1,y1*dpr/N+1);j++)for(let i=max(0,(x0*dpr/N|0)-1);i<=min(cols-1,x1*dpr/N+1);i++)due[(j|0)*cols+i]=1;
    for(let o=0;o<due.length;o++){if(!due[o])continue;const bx=o%cols*N,by=(o/cols|0)*N;const mid=field((bx+N/2)/dpr,(by+N/2)/dpr);if(mid>far)continue;
      used.push(o);touch(bx,by);
      if(mid<-deep){                                                                   // a block well inside only needs its colour
        const c=(x,y)=>{field((bx+x)/dpr,(by+y)/dpr);return tone()},m0=c(0,0),m1=c(N,0),m2=c(0,N),m3=c(N,N),x1=min(w,bx+N),turn=max(m0,m1,m2,m3)-min(m0,m1,m2,m3);
        if(turn<.15){for(let y=by;y<min(h,by+N);y++){if(turn<.004){px.fill(paint(m0),y*w+bx,y*w+x1);continue}const v=(y-by)/N,a=m0+(m2-m0)*v,b=(m1+(m3-m1)*v-a)/N;for(let x=bx;x<x1;x++)px[y*w+x]=paint(a+b*(x-bx))}continue}}
      for(let j=0;j<n;j++)for(let i=0;i<n;i++){F[j*n+i]=field((bx+i*Q+.5)/dpr,(by+j*Q+.5)/dpr)*dpr;M[j*n+i]=tone()}
      for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const o=j*n+i,f0=F[o],f1=F[o+1],f2=F[o+n],f3=F[o+n+1];if(min(f0,f1,f2,f3)>=.5)continue;
        const m0=M[o],m1=M[o+1],m2=M[o+n],m3=M[o+n+1],X=bx+i*Q,Y=by+j*Q;
        for(let y=Y;y<min(h,Y+Q);y++){const v=(y-Y)/Q,fa=f0+(f2-f0)*v,fb=f1+(f3-f1)*v,ma=m0+(m2-m0)*v,mb=m1+(m3-m1)*v;
          for(let x=X;x<min(w,X+Q);x++){const u=(x-X)/Q,a=.5-fa-(fb-fa)*u;if(a<=0)continue;const m=ma+(mb-ma)*u;
            px[y*w+x]=paint(m,min(1,a)*255)}}}}
    if(r)cx.putImageData(img,0,0,l,t,r-l,b-t);cx.setTransform(dpr,0,0,dpr,0,0)}}}
/** The distance to the outline of a path, sampled `z` times per unit within `pad` of its box: exact Euclidean distances, with the
    half-covered pixels at the edge used to place it between two pixels. */
export const outline=(d,x,y,w,h)=>distances(x,y,w,h,3,8,g=>g.fill(new Path2D(d)));
/** the same for a line of text: it starts at x = 0 and its x-height is centred on y = 0 */
export function written(text,font,size){const m=document.createElement('canvas').getContext('2d');m.font=font;const w=m.measureText(text).width;return Object.assign(distances(0,-size,w,size*2,3,6,g=>{g.font=font;g.fillText(text,0,size*.27)}),{w})}
function distances(x,y,w,h,z,pad,ink){
  const W=Math.ceil((w+2*pad)*z),H=Math.ceil((h+2*pad)*z),c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});c.width=W;c.height=H;
  g.setTransform(z,0,0,z,(pad-x)*z,(pad-y)*z);ink(g);const A=g.getImageData(0,0,W,H).data,out=new Float32Array(W*H),inn=new Float32Array(W*H);let area=0;
  for(let i=0;i<W*H;i++){const a=A[i*4+3]/255;area+=a;out[i]=a===1?0:a===0?1e9:max(0,.5-a)**2;inn[i]=a===1?1e9:a===0?0:max(0,a-.5)**2}
  const S=max(W,H),f=new Float64Array(S),v=new Int32Array(S),e=new Float64Array(S+1);
  const line=(G,o,s,n)=>{let k=0;for(let q=0;q<n;q++)f[q]=G[o+q*s];v[0]=0;e[0]=-1e20;e[1]=1e20;
    for(let q=1;q<n;q++){let p;for(;;){const r=v[k];p=(f[q]-f[r]+q*q-r*r)/(q-r)/2;if(p>e[k])break;k--}v[++k]=q;e[k]=p;e[k+1]=1e20}
    k=0;for(let q=0;q<n;q++){while(e[k+1]<q)k++;const r=v[k];G[o+q*s]=f[r]+(q-r)**2}};
  for(const G of[out,inn]){for(let i=0;i<W;i++)line(G,i,W,H);for(let j=0;j<H;j++)line(G,j*W,1,W)}
  for(let i=0;i<W*H;i++)out[i]=(sqrt(out[i])-sqrt(inn[i]))/z;
  return{area:area/z/z,at(px,py){let u=(px-x+pad)*z-.5,t=(py-y+pad)*z-.5;const U=cl(u,0,W-1.01),T=cl(t,0,H-1.01),i=U|0,j=T|0,a=U-i,b=T-j,o=j*W+i;
    return mix(mix(out[o],out[o+1],a),mix(out[o+W],out[o+W+1],a),b)+hypot(u-U,t-T)/z}}}
