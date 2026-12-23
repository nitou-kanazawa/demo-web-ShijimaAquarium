// 館内の窓を、のぞく向きに合わせて立体に見せる。動かない物は、通路に沿った9か所から撮った絵と遠さ（tools/loopz.mjs）から組み立て直し、
// 生きものは1匹ずつの板として、水槽の中の本当の場所に浮かべる。寸法は水槽の単位で、窓の大きさに合わせて縮める
import * as THREE from 'three';
const B=import.meta.env.BASE_URL,ES='varying vec3 E;varying vec3 q;varying vec2 uv_;varying float vz;varying vec2 pz;';
// 遠さは s=z/(z+カメラの距離)。目からの線は、どの絵の上でも s についてまっすぐになるので、少しずつたどって、ぶつかる所を探す
const TRACE=`uniform sampler2D pc,pd,pv;uniform float dz,dp,k,on,by,mar;uniform vec4 bx;uniform vec2 sz;
vec2 at(int i,vec2 u){return vec2(u.x,1.-(float(i)+1.-u.y)/10.);}
float ph(int i,vec2 u){ivec2 r=textureSize(pd,0);int h=r.y/10;return texelFetch(pd,ivec2(clamp(int(u.x*float(r.x)),0,r.x-1),(9-i)*h+clamp(int(u.y*float(h)),1,h-2)),0).r;}
float vh(vec2 u){ivec2 r=textureSize(pv,0);return texelFetch(pv,ivec2(clamp(int(u.x*float(r.x)),0,r.x-1),clamp(int(u.y*float(r.y/2)),1,r.y/2-3)),0).g;}
float vm(vec2 u){float y=vh(u);if(y<.92){vec2 e=1.6/vec2(textureSize(pv,0))*vec2(1.,2.);y=min(y,min(min(vh(u+vec2(e.x,0.)),vh(u-vec2(e.x,0.))),min(vh(u+vec2(0.,e.y)),vh(u-vec2(0.,e.y)))));}return y;}
float vx(int i){return i>8?0.:(float(i)-4.)*.2875*bx.x;}
float tol(int i,vec2 u,float h){vec2 e=1./vec2(textureSize(pd,0))*vec2(1.,10.);float a=max(max(abs(ph(i,u+vec2(e.x,0.))-h),abs(ph(i,u-vec2(e.x,0.))-h)),max(abs(ph(i,u+vec2(0.,e.y))-h),abs(ph(i,u-vec2(0.,e.y))-h)));return a<.16?a*1.6:0.;}
vec4 trace(int i,vec2 o,vec2 g,float zc){ float d=i>8?dz:dp,M=bx.z/(d+bx.z),tm=zc/(d+zc);vec2 A=o/bx.xy+.5,G=(g*d-o+vec2(vx(i),0.))/bx.xy;
  float px=length(G*tm*vec2(textureSize(pd,0))*vec2(1.,.1)),N=clamp(px*.5,8.,80.),pt=0.,beh=0.;vec2 fall=A+G*tm;float fz=zc;
  for(float n=1.;n<=N;n++){float t=tm*n/N;vec2 u=A+G*t;if(u.x<-.002||u.x>1.002||u.y<-.01||u.y>1.01)return vec4(fall,fz,0.);float h=ph(i,u)*M; if(t>=h){ if(beh<.5){float a=pt,b=t;for(int j=0;j<6;j++){float m=(a+b)*.5;if(m>=ph(i,A+G*m)*M)b=m;else a=m;} float hb_=ph(i,A+G*b);if(b-hb_*M<.010+tol(i,A+G*b,hb_)*M)return vec4(A+G*b,b*d/(1.-b),1.);beh=1.;} else if(t-h<.008)return vec4(A+G*t,t*d/(1.-t),1.); } else if(beh>.5){beh=0.;fall=A+G*t;fz=t*d/(1.-t);} pt=t; }
  return vec4(fall,fz,beh>.5||fz<zc?0.:1.); }
`;
// 壁に穴をあけない窓（丸窓と小窓）は、穴の形で切り抜き、壁のすぐ手前の薄いすき間に奥行きを押し縮めて描く
const HOLE='uniform vec4 hs[8];float hole(vec2 p){float a=0.;for(int i=0;i<8;i++){vec4 h=hs[i];if(h.z<=0.)continue;float d=h.w<0.?length(p-h.xy)-h.z:max(abs(p.x-h.x)-h.z,abs(p.y-h.y)-h.w);a=max(a,1.-smoothstep(-1.,1.,d/max(fwidth(p.x)+fwidth(p.y),1e-5)));}return a;}';
export const LIT=`vec3 lit(vec3 c,vec3 w,vec2 e,float uB_){float b=min(e.x,e.y);c*=mix(.55,1.,smoothstep(0.,.10,b));if(uP>.001){vec3 T=torch(w,vec3(0.,0.,0.))*25.;c=c*(1.+2.4*T)+T*(.0012+.03*c);}return c*1.12*uB_;}`;
// 読み込みは、近い窓から2つずつ。絵は別の処理で開いてもらい、1コマに1枚だけ送るので、歩みが止まらない
const Q=[],next=()=>new Promise(f=>requestAnimationFrame(f)),pic=async u=>createImageBitmap(await get(u),{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'});let busy=0;
const get=async u=>{const a=await fetch(u);if(!a.ok)throw new Error(u);return a.blob();};
const pump=()=>{while(busy<2&&Q.length){busy++;Q.shift()().catch(()=>{}).finally(()=>{busy--;pump();});}};
export const queue=(o,k,job)=>{ if(o[k]||(o.bad||0)>3)return;o[k]=1;Q.push(async()=>{try{await job();}catch(e){o.bad=(o.bad||0)+1;throw e;}finally{o[k]=0;}});pump(); };
export const movie=async f=>URL.createObjectURL(await get(B+'assets/w/'+f+'.mp4'));
export class Deep{
  constructor(w,U,flat,g,D,TORCH,DEC,r){ this.w=w;this.r=r;this.g=g;this.D=D;this.flat=flat;this.dec=DEC;this.torch=TORCH; this.U={...U,sz:{value:new THREE.Vector2(w.W,w.H)},wz:{value:new THREE.Vector2(w.W,w.H)},pc:{value:null},pd:{value:null},pv:{value:null},dz:{value:1},dp:{value:1},on:{value:0},by:{value:1},mar:{value:0},mw:{value:new THREE.Matrix4()},hs:{value:Array.from({length:8},()=>new THREE.Vector4())},bx:{value:new THREE.Vector4(1,1,1,1)}};
    const m=this.m=new THREE.Mesh(flat.geometry,new THREE.ShaderMaterial({uniforms:this.U,vertexShader:ES+'varying vec3 w;void main(){q=position;uv_=uv;E=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;vec4 a=modelMatrix*vec4(position,1.);w=a.xyz;a=viewMatrix*a;vz=a.z;pz=vec2(projectionMatrix[2][2],projectionMatrix[3][2]);gl_Position=projectionMatrix*a;}',
      defines:w.bare?{BARE:1}:{},transparent:!!w.bare,fragmentShader:'\n#ifdef BARE\n#define ZF (.010*s/bx.z)\n#else\n#define ZF 1.\n#endif\n'+HOLE+ES+'varying vec3 w;'+TORCH+TRACE+DEC+LIT+`uniform vec3 eye;uniform vec2 wz;vec4 hit(int i,vec2 o,vec2 g,float z,vec4 cy){float d=dp;vec2 u=o/bx.xy+.5+(g*d-o+vec2(vx(i),0.))/bx.xy*(z/(d+z));return vec4(u,z,length((u-.5)*bx.xy-cy.xy)<cy.z*.99?1.:0.);}
vec4 view(vec3 q,vec2 ax,vec2 ay){ float s=bx.x/sz.x;vec3 r=q-E;vec2 o=q.xy*s,g=r.xy/max(-r.z,.02),hb=vec2(bx.w,by)*.5;
  vec2 oc=o;if(hs[0].w>0.){vec4 cy=hs[0];float bd=1e9;for(int l=0;l<8;l++)if(hs[l].z>0.){vec2 a=abs(o-hs[l].xy)-hs[l].zw;float d=max(a.x,a.y);if(d<bd){bd=d;cy=hs[l];}}hb=cy.zw+.015;oc=o-cy.xy;}
  float zc=bx.z;for(int i=0;i<2;i++){float e=abs(g[i]);if(e>1e-4)zc=min(zc,(hb[i]-oc[i]*sign(g[i]))/e);}zc=max(zc,.001);
  // いちばん近い向きの絵で探し、陰で見えなければ隣の絵で探す。境目では2枚を混ぜる
  float f=clamp((o.x-g.x*dp)/(.2875*bx.x)+4.,0.,8.);int i=int(floor(f+.5)),j=f>float(i)||i==0?i+1:i-1;if(j>8)j=7;
  float mx=smoothstep(.30,.5,abs(f-float(i)))*.5;vec4 h,h2;int i2=i;
  if(mar<0.){ // 丸窓の奥は筒なので、ぶつかる所を計算で出し、そこが穴ごしに見える絵を選ぶ
    vec4 cy=hs[0];for(int l=1;l<8;l++)if(hs[l].z>0.&&length(o-hs[l].xy)<length(o-cy.xy))cy=hs[l];float R=cy.z+.012;vec2 e=o-cy.xy;float qa=dot(g,g),qb=dot(e,g),qc=dot(e,e)-R*R;zc=clamp(qa>1e-6?(-qb+sqrt(max(0.,qb*qb-qa*qc)))/qa:bx.z,.0005,bx.z);
    #define CY(n) hit(n,o,g,zc,cy)
    h=CY(i);h2=CY(j);i2=j;if(h2.w<.5)mx=0.;if(h.w<.5){if(h2.w>.5){h=h2;i=j;}else for(int l=0;l<9;l++){int n=i+(l%2==0?1:-1)*(l/2+1);if(n<0||n>8)continue;vec4 b=CY(n);if(b.w>.5){h=b;i=n;break;}}mx=0.;}
    h.w=1.; }
  else h=h2=trace(i,o,g,zc);
  if(mar>=0.&&(h.w<.5||mx>.001)){h2=trace(j,o,g,zc);i2=j;if(h.w<.5){for(int l=1;l<8&&h2.w<.5;l++){int e=i+(l%2==1?-1:1)*(l/2+1);if(e<0||e>8||e==j)continue;vec4 b=trace(e,o,g,zc);if(b.w>.5){h2=b;i2=e;}}if(h2.w>.5){h=h2;i=i2;}mx=0.;}else if(h2.w<.5)mx=0.;}
  vec2 lo=vec2(.002,.008),hi=vec2(.998,.992); vec3 c=dec(textureGrad(pc,at(i,clamp(h.xy,lo,hi)),ax,ay).rgb);if(mx>.001)c=mix(c,dec(textureGrad(pc,at(i2,clamp(h2.xy,lo,hi)),ax,ay).rgb),mx);
  // 光のゆらめき：正面からも見えている所は、映像の明るさの変わり方を写す
  if(k>.01&&on>.5){vec2 u=(o+g*h.z)*dz/(dz+h.z)/bx.xy+.5,v=clamp(u,lo,hi);float s0=h.z/(dz+h.z),M=bx.z/(dz+bx.z);
    if(abs(ph(9,u)*M-s0)<.02){float n=1.;for(int l=0;l<9;l++)n=min(n,vh(v+vec2(l%3-1,l/3-1)*vec2(.006,.02)));if(n>.95){vec3 a=dec(textureLod(pv,vec2(v.x,.5+v.y*.5),1.).rgb),b=dec(textureLod(pc,at(9,v),1.5).rgb);c*=mix(vec3(1.),clamp((a+.01)/(b+.01),.6,1.7),k);}}}
  // くらげは透けるので、背景より明るい分だけを、水槽のまん中の面に重ねる
  if(mar<0.&&on>.5){vec2 v=clamp((o-g*mar)*dz/(dz-mar)/bx.xy+.5,lo,hi);c+=k*max(vec3(0.),dec(textureLod(pv,vec2(v.x,.5+v.y*.5),0.).rgb)-dec(textureLod(pc,at(9,v),.5).rgb)-.0004);}
  // 蛇とクジラは、正面の映像の体を、厚みのある形としてたどる
  if(mar>0.&&k>.01&&on>.5){ float M=bx.z/(dz+bx.z);vec2 A=o/bx.xy+.5,G=(g*dz-o)/bx.xy;float tm=h.z/(dz+h.z),px=length(G*tm*vec2(textureSize(pv,0))*vec2(1.,.5)),N=clamp(px*.4,12.,80.),pt=0.,in0=0.;
    for(float n=1.;n<=N;n++){float t=tm*n/N;vec2 e=A+G*t;if(e.x<0.||e.x>1.||e.y<0.||e.y>1.)break;float y=vm(e),now=y<.92&&t>=y/.9*M?1.:0.;if(now>.5){float a=pt,b=t;if(in0<.5)for(int l=0;l<6;l++){float m=(a+b)*.5,z=vm(A+G*m);if(z<.92&&m>=z/.9*M)b=m;else a=m;}
      if(b-vm(A+G*b)/.9*M<mar/dz*(1.-b)*(1.-b)){vec2 v=clamp(A+G*b,lo,hi);c=mix(c,dec(textureGrad(pv,vec2(v.x,.5+v.y*.5),ax*vec2(1.,5.),ay*vec2(1.,5.)).rgb),k);h.z=b*dz/(1.-b);break;}}in0=now;pt=t;} }
  return vec4(c,1.+(h.z/s)*ZF/max(-r.z,.02)); }
  // 1画素を2点で描いてならし、輪郭のギザギザをおさえる
  void main(){ float al=1.;
#ifdef BARE
  al=hole(q.xy*bx.x/sz.x);if(al<.01)discard;
#endif
  vec3 qx=dFdx(q),qy=dFdy(q);vec2 ax=dFdx(uv_)*vec2(.8,.08),ay=dFdy(uv_)*vec2(.8,.08);vec4 A=view(q+qx*.25+qy*.125,ax,ay),B=view(q-qx*.25-qy*.125,ax,ay);vec3 c=lit((A.rgb+B.rgb)*.5,w,al<2.&&hs[0].z>0.?vec2(1.):min(uv_,1.-uv_)*wz,uB); if(uP>.001){vec3 lm=vec3(eye.xy+vec2(.10,-.22),-eye.z);float l=dot(normalize(q-eye),normalize(lm-eye));c+=vec3(1.,.92,.78)*uP*uB*(.26*pow(max(l,0.),26000.)+.030*pow(max(l,0.),1500.)+.007*pow(max(l,0.),160.))*smoothstep(.90,.985,dot(normalize(w-uL),uD));}
  gl_FragColor=vec4(c,al); float z=vz*max(A.w,B.w);gl_FragDepth=clamp((pz.x*z+pz.y)/(-z)*.5+.5,0.,1.); }`})); m.position.copy(flat.position);m.visible=false;m.renderOrder=w.bare?1:0;g.add(m);
    const f=this.f=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:this.U,vertexShader:ES+`attribute vec4 c;attribute float e;varying float vp;uniform float dz;uniform vec4 bx;uniform vec2 sz;varying vec4 C;varying float al;varying vec3 P;varying vec2 cr;void main(){ float s=bx.x/sz.x;E=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;vec3 L=vec3(c.xy,-c.z)/s;vec2 d=E.xz-L.xz;float a=atan(d.x,max(d.y,.01))*.62;
      P=L+(vec3(cos(a),0.,-sin(a))*position.x+vec3(0.,1.,0.)*position.y)*c.w/s;cr=position.xy;uv_=(c.xy+position.xy*c.w)*dz/(dz+c.z)/bx.xy+.5;C=c;al=e;vec4 V=modelViewMatrix*vec4(P,1.);vp=V.z;pz=vec2(projectionMatrix[2][2],projectionMatrix[3][2]);gl_Position=projectionMatrix*V;}`,
      defines:this.w.bare?{BARE:1}:{},fragmentShader:HOLE+ES+'varying float vp;varying vec4 C;varying float al;varying vec3 P;varying vec2 cr;'+this.torch+`uniform sampler2D pv;uniform float dz,k;uniform vec4 bx;uniform vec2 sz;uniform mat4 mw;`+this.dec+LIT+`void main(){ if(uv_.x<.001||uv_.x>.999||uv_.y<.004||uv_.y>.996)discard; float M=bx.z/(dz+bx.z),s=C.z/(dz+C.z),tol=C.w*.75*dz/((dz+C.z)*(dz+C.z))+.016;
      // 生きものの遠さと合う画素だけを残す。まわり4点から、輪郭をなめらかにする
      ivec2 r=textureSize(pv,0);vec2 g=uv_*vec2(r.x,r.y/2)-.5,f=fract(g);ivec2 b=ivec2(floor(g));float m[4];for(int i=0;i<4;i++){float y=texelFetch(pv,clamp(b+ivec2(i&1,i>>1),ivec2(0,1),ivec2(r.x-1,r.y/2-3)),0).g;m[i]=y<.93&&abs(y/.9*M-s)<tol?1.:0.;} float a=mix(mix(m[0],m[1],f.x),mix(m[2],m[3],f.x),f.y);a=smoothstep(.30,.85,a)*al*k*smoothstep(1.,.86,length(cr*vec2(1.,C.w<.12?1.45:1.)));
#ifdef BARE
      {vec3 h=E+(P-E)*(-E.z)/(P.z-E.z);a*=hole(h.xy*bx.x/sz.x);float e=.010*C.z/bx.z,z=vp*E.z/(E.z-P.z)*(1.+(e-.0006)/E.z);gl_FragDepth=clamp((pz.x*z+pz.y)/(-z)*.5+.5,0.,1.);}
#endif
      if(a<.02)discard;
      vec3 c=dec(textureLod(pv,vec2(uv_.x,.5+uv_.y*.5),0.).rgb),q=E+(P-E)*(-E.z)/(P.z-E.z);gl_FragColor=vec4(lit(c,(mw*vec4(q,1.)).xyz,vec2(1.),uB),a);}`}));
    f.position.copy(flat.position);f.frustumCulled=false;f.renderOrder=2;f.visible=false;g.add(f); }
  // o：昼か夜の組。近くにある間だけ、絵と位置を持つ
  want(o,yes){ o.yes=yes;if(yes&&!o.d)queue(o,'wait',async()=>{if(!o.yes)return;const f=B+'assets/w/'+o.n,[c,d,b]=await Promise.all([pic(f+'.jpg'),pic(f+'.png'),get(f+'.bin').then(v=>v.arrayBuffer())]),T=[c,d].map(i=>{const t=new THREE.Texture(i);t.colorSpace=THREE.NoColorSpace;t.flipY=false;t.unpackAlignment=1;t.needsUpdate=true;return t;});
      T[0].generateMipmaps=true;T[0].minFilter=THREE.LinearMipmapLinearFilter;T[0].anisotropy=8;T[1].format=THREE.RedFormat;T[1].generateMipmaps=false;T[1].minFilter=T[1].magFilter=THREE.NearestFilter; for(const t of T){await next();this.r.initTexture(t);t.image.close();}
      o.d={c:T[0],d:T[1],b:new Int16Array(b)};if(this.o===o)this.use(o);});
    else if(!yes&&o.d){o.d.c.dispose();o.d.d.dispose();o.d=null;if(this.o===o)this.use(o);} }
  use(o){ this.o=o;const z=o.z,U=this.U,ok=!!(z&&o.d);this.m.visible=ok;this.flat.visible=!ok||!!this.w.bare;if(this.f)this.f.visible=ok;if(!ok)return; U.pc.value=o.d.c;U.pd.value=o.d.d;U.dz.value=z.d;U.dp.value=z.p;U.bx.value.set(z.W,z.H,z.D,z.X);U.by.value=z.Y??z.H;U.sz.value.set(this.w.W,this.w.H).multiplyScalar(z.e||1);U.mar.value=z.m||0;for(let i=0;i<8;i++)U.hs.value[i].set(...(z.h?.[i]??[0,0,0,0]));
    this.f.geometry.dispose(); const n=z.n*2,G=new THREE.InstancedBufferGeometry(),P=new THREE.PlaneGeometry(2,2);G.index=P.index;G.setAttribute('position',P.attributes.position);G.setAttribute('c',this.c=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4));G.setAttribute('e',this.e=new THREE.InstancedBufferAttribute(new Float32Array(n),1));this.c.setUsage(THREE.DynamicDrawUsage);this.e.setUsage(THREE.DynamicDrawUsage);G.instanceCount=0;this.G=G;this.L=Array.from({length:n},()=>[0,0,0,0,0]);
    this.f.geometry=G; }
  // 映像のいまの時刻に合わせて、1匹ずつの場所を置き直す。終わりの1秒は、終わりと始まりの両方を重ねる
  update(eye){ const o=this.o,U=this.U;if(!o?.d||!this.f)return; const v=o.el,z=o.z;U.pv.value=o.vt||null;U.on.value=o.vt&&v.readyState>=2?1:0;this.f.visible=U.on.value>0&&z.n>0;if(!this.f.visible)return; if(v.requestVideoFrameCallback&&!o.cb){o.cb=1;const f=(_,m)=>{o.mt=m.mediaTime;v.requestVideoFrameCallback(f);};v.requestVideoFrameCallback(f);} U.mw.value.copy(this.f.matrixWorld);
    const t=o.mt??v.currentTime,n=z.n,b=o.d.b,L=this.L,T=z.T,w=Math.max(0,Math.min(1,t-(T-2)));let m=0; const put=(tt,al)=>{const x=Math.max(0,Math.min(T*15-1.001,tt*15)),i=Math.floor(x),f=x-i,A=n+i*n*3,C=A+n*3;for(let j=0;j<n;j++){const p=L[m++],a=A+j*3,c=C+j*3;p[0]=(b[a]+(b[c]-b[a])*f)/1000;p[1]=(b[a+1]+(b[c+1]-b[a+1])*f)/1000;p[2]=(b[a+2]+(b[c+2]-b[a+2])*f)/1000;p[3]=b[j]/1000*(b[j]<200?.55:.62);p[4]=al;if(p[2]<0||p[2]>z.D)m--;}};
    put(1+t,1-w*w);if(w>0)put(t-(T-2),1-(1-w)*(1-w)); const S=L.slice(0,m).sort((a,b)=>b[2]-a[2]),c=this.c.array,e=this.e.array;S.forEach((p,i)=>{c[i*4]=p[0];c[i*4+1]=p[1];c[i*4+2]=p[2];c[i*4+3]=p[3];e[i]=p[4];});this.c.needsUpdate=this.e.needsUpdate=true;this.G.instanceCount=m; }
}
