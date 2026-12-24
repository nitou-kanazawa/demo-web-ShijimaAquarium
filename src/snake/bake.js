// 鱗と模様をGPUで焼き付ける。体は「鱗1枚＝一定の画素数」になる座標、頭は立体座標で評価する
import * as THREE from 'three';
import {HEAD_T,headTofU} from './shape.js';
import {headSites} from './headScales.js';

export const NOISE=/*glsl*/`
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.25+vn(p*4.1+3.7)*.125+vn(p*8.3+1.3)*.0625+.03;}
float fb3(vec3 p){return vn3(p)*.5+vn3(p*2.03+7.1)*.25+vn3(p*4.1+3.7)*.125+vn3(p*8.3+1.3)*.0625+.03;}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
#define PI 3.14159265
`;
const VS=`out vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const COMMON=/*glsl*/`
precision highp float; in vec2 vUv; out vec4 oC;
uniform int uMode; uniform float uL,uHL,uR,uCols,uRows,uThv,uKeel,uTilt,uDome,uWide,uVentAt,uEdgeDark,uDivided,uGap; uniform vec3 uSkin; uniform vec2 uTexel;
uniform sampler2D tCol; // x: s/L  y: r/R  （列番号→位置）
${NOISE}
vec2 sr(float c){ return texture(tCol,vec2(clamp(c/uCols,0.,1.)*(4095./4096.)+.5/4096.,.5)).xy; }
vec3 lin(vec3 c){return pow(max(c,0.),vec3(2.2));}
`;
const BODY_FN=/*glsl*/`
struct H{float h;vec2 c;vec2 d;float e;float kind;};
// cr.x: 列, cr.y: 正中からの行。後ろの縁が次の鱗に重なる
H dorsal(vec2 cr){
  H b; b.h=-1.;b.c=cr;b.d=vec2(0);b.e=0.;b.kind=0.; float half_=(uRows-1.)*.5;
  float j0=floor(cr.y+.5);
  for(int dj=-1;dj<=1;dj++){ float j=j0+float(dj); if(abs(j)>half_+.1) continue;
    float off=mod(abs(j),2.)*.5, i0=floor(cr.x-off+.5);
    for(int di=-1;di<=1;di++){ vec2 c=vec2(i0+float(di)+off,j); vec2 d=cr-c;
      float edgeRow=ss(half_-.6,half_,abs(j)); // 腹側の1列目は大きく丸い
      float q=(d.x-.07)/mix(.64,.66,edgeRow); if(abs(q)>=1.) continue;
      float w=uWide*(1.+.18*edgeRow)*pow(1.-pow(abs(q),mix(1.55,2.2,edgeRow)),.86);
      float e=w-abs(d.y); if(e<=0.) continue;
      float n=d.y/w; float g=e*min(1.,(1.-abs(q))*2.2+.25);
      float h=.55+uTilt*d.x+uDome*(1.-n*n)*(1.-q*q*.5)+uKeel*exp(-d.y*d.y*42.)*ss(-.95,-.45,q)*(1.-ss(.75,1.,q))+.22*ss(0.,.16,g);
      h+= .012*(h21(c)-.5);
      if(h>b.h){b.h=h;b.c=c;b.d=vec2(q,n);b.e=g;b.kind=0.;}
    } }
  if(b.h<0.){b.h=.12;b.kind=9.;}
  return b; }
H bodyAt(vec2 uv){
  float C=uv.x*uCols, th=(uv.y-.5)*2.*PI, a=PI-uThv, row=th/a*uRows*.5;
  float lim=uRows*.5; H d=dorsal(vec2(C,row));
  float over=abs(row)-(lim-.42); // 腹板の側縁は背鱗の下にもぐる
  if(d.kind>8.||over>0.){
    float q=(abs(th)-a)/uThv; // 0:縁 1:正中
    float sn=sr(C).x; bool sub_=sn>uVentAt; H v; v.kind=sub_?6.:5.;
    float bend=(1.-ss(0.,.5,q))*.38; float cc=C+bend; float i=floor(cc),f=cc-i; float side=sign(th);
    float lip=ss(1.,.90,f); v.h=.10+f*.55*lip+.0; v.c=vec2(i+.5,0.); v.d=vec2(f*2.-1.,q*side); v.e=min(f,1.-f)*2.;
    if(sub_&&uDivided>.5){ float cc2=C+bend+(side>0.?.5:0.); i=floor(cc2);f=cc2-i; v.h=.10+f*.55*ss(1.,.90,f); float z=(1.-q)*uThv/(PI)*uRows; v.h*=mix(.35,1.,ss(0.,.35,z)); v.c=vec2(i+.5,side); v.d=vec2(f*2.-1.,q*side);v.e=min(v.e,z*2.); }
    if(d.kind>8.||(over>0.&&v.h>d.h)) return v;
  }
  return d; }
`;
const uniformsFor=(shape)=>{
  const sp=shape.spec,sc=sp.scale,n=4096,a=new Float32Array(n*4);
  for(let i=0;i<n;i++){const s=shape.sOfCol(i/(n-1)*shape.Ctot);a[i*4]=s/shape.L;a[i*4+1]=shape.radius(s)/shape.R;}
  const t=new THREE.DataTexture(a,n,1,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
  return {uMode:{value:0},uL:{value:shape.L},uHL:{value:shape.HL},uR:{value:shape.R},uCols:{value:shape.Ctot},uRows:{value:sc.rows},uThv:{value:sc.ventral},uKeel:{value:sc.keel},uTilt:{value:sc.tilt},uDome:{value:sc.dome},uWide:{value:sc.wide??.97},uGap:{value:sc.gap??1},uVentAt:{value:sp.ventAt},uEdgeDark:{value:sc.edge??.35},uDivided:{value:sc.divided?1:0},uSkin:{value:new THREE.Vector3(...sc.skin)},uTexel:{value:new THREE.Vector2()},tCol:{value:t}};
};
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)); quad.frustumCulled=false; const cam=new THREE.Camera(), scn=new THREE.Scene(); scn.add(quad);
function run(renderer,mat,w,h,srgb,tiles=8,float=false){
  const rt=float?new THREE.WebGLRenderTarget(w,h,{format:THREE.RGBAFormat,type:THREE.FloatType,depthBuffer:false,generateMipmaps:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}):new THREE.WebGLRenderTarget(w,h,{format:THREE.RGBAFormat,type:THREE.UnsignedByteType,colorSpace:srgb?THREE.SRGBColorSpace:THREE.NoColorSpace,depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,wrapT:THREE.RepeatWrapping,anisotropy:16});
  quad.material=mat; const old=renderer.getRenderTarget(); rt.texture.generateMipmaps=false;
  rt.scissorTest=true;
  for(let i=0;i<tiles;i++){ if(i===tiles-1&&!float) rt.texture.generateMipmaps=true; const x0=Math.floor(w*i/tiles),x1=Math.floor(w*(i+1)/tiles); rt.scissor.set(x0,0,x1-x0,h); renderer.setRenderTarget(rt); const ac=renderer.autoClear; renderer.autoClear=false; renderer.render(scn,cam); renderer.autoClear=ac; renderer.getContext().flush(); }
  renderer.setRenderTarget(old); return rt;
}
// 模様を焼く2つの材質。文は種の模様だけで決まるので、先に裏で組み立てておける（precompile.js）
const bodyMat=(pat,U={})=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,uniforms:U,depthTest:false,depthWrite:false,fragmentShader:COMMON+BODY_FN+pat+/*glsl*/`
  void main(){
    vec2 uv=vUv; H m=bodyAt(uv); vec2 S=sr(uv.x*uCols); float sn=S.x,s=sn*uL,r=S.y*uR; float a=PI-uThv,th=(uv.y-.5)*2.*PI;
    if(uMode==0){
      vec3 col; float rnd=h21(m.c+3.3);
      if(m.kind<1.||m.kind>8.){
        vec2 Sc=sr(m.c.x); float x=m.c.y/(uRows*.5);
        vec3 c0=bodyPat(Sc.x*uL,Sc.x,x,m.c.x,rnd), c1=bodyPat(s,sn,th/a,uv.x*uCols,rnd);
        col=mix(c0,c1,spatBlend);
        col*=1.+(rnd-.5)*.16; col+=(h21(m.c+9.1)-.5)*vec3(.022,.012,-.012);
        // 鱗の中の筋と、縁の暗さ
        float fi=vn(vec2(m.d.y*7.+m.c.x*3.,m.d.x*1.2+m.c.y))*.10-.05; col*=1.+fi;
        float ed=ss(.34,.0,m.e); col=mix(col,edgeTint(col),ed*uEdgeDark);
        if(m.kind>8.) col=mix(uSkin,col*.5,.35);
      } else {
        vec2 Sc=sr(m.c.x); col=ventPat(Sc.x*uL,Sc.x,m.d.y,m.c.x,rnd,m.kind);
        col=mix(col,col*.72,ss(.85,1.,m.d.x)*.7); col*=1.+(vn(vec2(uv.x*uCols*6.,th*40.))-.5)*.05;
      }
      oC=vec4(lin(col),1.);
    } else {
      vec2 e=uTexel; float hx=bodyAt(uv+vec2(e.x,0)).h-bodyAt(uv-vec2(e.x,0)).h, hy=bodyAt(uv+vec2(0,e.y)).h-bodyAt(uv-vec2(0,e.y)).h;
      float px=(sr((uv.x+e.x)*uCols).x-sr((uv.x-e.x)*uCols).x)*uL, py=2.*e.y*2.*PI*r;
      float unit=2.*a*r/uRows; // 鱗の高さの単位＝行の間隔
      vec2 g=vec2(hx/px,hy/py)*unit*.42; g=g/(1.+length(g)*.35);
      vec3 n=normalize(vec3(-g,1.)); float cav=ss(.05,.62,m.h);
      float rough=m.kind>8.?.75:mix(.52,.36,ss(0.,.4,m.e)); rough+=(h21(m.c+1.7)-.5)*.10;
      oC=vec4(n.xy*.5+.5,cav,rough);
    } }`});
const headMat=(pat,U={})=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,uniforms:U,depthTest:false,depthWrite:false,fragmentShader:COMMON+/*glsl*/`
  uniform sampler2D tPos,tSite,tLip; uniform int uN; uniform float uLipEnd,uHeadKeel,uGroove; uniform vec4 uEye,uNos,uPits[12];
  `+pat+/*glsl*/`
  float lipY(float t){return texture(tLip,vec2(t/1.2,.5)).x;}
  struct S{float bd;vec3 q;float id,k,rnd,d;float bi;}; uniform sampler2D tH;
  S cell(vec3 p){ float b=1e9; int bi=0; for(int i=0;i<uN;i++){vec3 q=texelFetch(tSite,ivec2(i,0),0).xyz-p;float d=dot(q,q);if(d<b){b=d;bi=i;}}
    vec4 A=texelFetch(tSite,ivec2(bi,0),0); vec2 K=texelFetch(tSite,ivec2(bi,1),0).xy; float bd=1e9;
    for(int i=0;i<uN;i++){vec4 q=texelFetch(tSite,ivec2(i,0),0); if(abs(q.w-A.w)<.5) continue; vec3 ab=q.xyz-A.xyz; float l=length(ab); if(l>.4) continue; bd=min(bd,dot((A.xyz+q.xyz)*.5-p,ab/l)); }
    S s; s.bd=max(bd,0.);s.q=A.xyz;s.id=A.w;s.k=K.x;s.rnd=K.y;s.d=sqrt(b);s.bi=float(bi);return s; }
  S fetchS(ivec2 i){ vec4 H=texelFetch(tH,i,0); int bi=int(H.z+.5); vec4 A=texelFetch(tSite,ivec2(bi,0),0); vec2 K=texelFetch(tSite,ivec2(bi,1),0).xy; S s; s.bd=H.y;s.q=A.xyz;s.id=A.w;s.k=K.x;s.rnd=K.y;s.d=0.;s.bi=H.z;return s; }
  float mouth(vec3 p,float t){ if(t>uLipEnd+.03) return 1.; return abs(p.y-lipY(t))+ss(uLipEnd-.03,uLipEnd+.03,t)*.03; }
  float hgt(vec2 uv,out S c,out vec3 p,out float t){ vec4 P=texture(tPos,uv*(511./512.)+.5/512.); p=P.xyz;t=P.w; c=cell(p);
    float small=step(.5,c.k)*step(c.k,1.5)+step(3.5,c.k)*step(c.k,4.5);
    float w=mix(.0065,.0105,small); float h=ss(0.,w,c.bd)*mix(.0030,.0055,small)*uGroove; h+=min(c.bd,.03)*mix(.05,.16,small);
    if(small>.5){ vec3 d=p-c.q; float lat=abs(d.x)*.9+abs(d.y)*.35; h+=uHeadKeel*.010*exp(-lat*lat*9000.)*ss(0.,.012,c.bd); h+=-d.z*.10; }
    float m=mouth(p,t); h-=.016*exp(-m*m/(.0038*.0038)); 
    vec3 ap=vec3(abs(p.x),p.yz); float n=distance(ap,uNos.xyz)/uNos.w; h-=.012*(1.-ss(.45,.85,n));
    for(int i=0;i<12;i++){float q=distance(ap,uPits[i].xyz)/uPits[i].w; h-=.012*(1.-ss(.45,1.,q));}
    return h; }
  void main(){ vec2 uv=vUv; S c; vec3 p; float t; if(uMode==2){ float h=hgt(uv,c,p,t); oC=vec4(h,c.bd,c.bi,0.); return; }
    ivec2 I=ivec2(gl_FragCoord.xy); c=fetchS(I); vec4 P=texture(tPos,uv*(511./512.)+.5/512.); p=P.xyz;t=P.w; vec3 ap=vec3(abs(p.x),p.yz);
    float m=mouth(p,t),mo=exp(-m*m/(.0045*.0045)),no=1.-ss(.5,.9,distance(ap,uNos.xyz)/uNos.w),pit=0.; for(int i=0;i<12;i++) pit=max(pit,1.-ss(.45,1.,distance(ap,uPits[i].xyz)/uPits[i].w));
    float small=step(.5,c.k)*step(c.k,1.5)+step(3.5,c.k)*step(c.k,4.5);
    if(uMode==0){
      float a=PI-uThv,th=atan(p.x,p.y),s=t*uHL,C=0.;
      vec3 q=mix(c.q,p,mix(.55,.22,small)); 
      vec3 col=headPat(p,q,c.k,c.rnd,p.y-lipY(t),distance(ap,uEye.xyz)/uEye.w);
      float nb=ss(.92,1.22,t);
      if(nb>0.){ vec3 bc; float ts=-c.q.z,ths=atan(c.q.x,c.q.y); if(abs(th)<a) bc=bodyPat(ts*uHL,ts*uHL/uL,(small>.5?ths:th)/a,floor(ts*uHL*200.),c.rnd); else bc=ventPat(ts*uHL,ts*uHL/uL,(abs(th)-a)/uThv*sign(th),c.id,c.rnd,5.); col=mix(col,bc,nb); }
      col*=1.+(c.rnd-.5)*.10; float ed=ss(mix(.0055,.009,small),.0,c.bd); col=mix(col,edgeTint(col),ed*max(uEdgeDark,.35)*uGroove);
      col*=1.+(vn3(p*220.)-.5)*.07;
      col=mix(col,vec3(.05,.03,.03),max(mo*.85,max(no*.92,pit*.75)));
      oC=vec4(lin(col),1.);
    } else {
      int M=textureSize(tH,0).x-1; ivec2 a0=ivec2(max(I.x-1,0),I.y),a1=ivec2(min(I.x+1,M),I.y),b0=ivec2(I.x,(I.y+M)%(M+1)),b1=ivec2(I.x,(I.y+1)%(M+1));
      vec2 e=uTexel; float hx=texelFetch(tH,a1,0).x-texelFetch(tH,a0,0).x,hy=texelFetch(tH,b1,0).x-texelFetch(tH,b0,0).x;
      vec2 k=vec2(511./512.); vec3 p2=texture(tPos,(uv+vec2(e.x,0))*k+.5/512.).xyz,p0=texture(tPos,(uv-vec2(e.x,0))*k+.5/512.).xyz,p3=texture(tPos,(uv+vec2(0,e.y))*k+.5/512.).xyz,p1=texture(tPos,(uv-vec2(0,e.y))*k+.5/512.).xyz;
      float px=max(distance(p2,p0),1e-5),py=max(distance(p3,p1),1e-5);
      vec2 g=vec2(hx/px,hy/py); g=g/(1.+length(g)*.5); vec3 n=normalize(vec3(-g,1.));
      float cav=(1.-.8*mo)*(1.-.85*no)*(1.-.8*pit)*mix(.45,1.,ss(0.,mix(.006,.010,small),c.bd));
      oC=vec4(n.xy*.5+.5,cav,mix(.55,mix(.34,.42,small),ss(0.,.012,c.bd))+(c.rnd-.5)*.06);
    } }`});
export const snakeMats=spec=>[bodyMat(spec.glsl),headMat(spec.glsl)];
export function bakeSnake(renderer,shape,quality=1){
  const spec=shape.spec,U=uniformsFor(shape);
  const maxT=Math.min(renderer.capabilities.maxTextureSize,16384);
  const W=Math.min(maxT,Math.round(16384*quality)),HH=(spec.scale.rows>40?2048:1024)*(quality<.6?.5:1);
  const pat=spec.glsl;
  const body=bodyMat(pat,U);
  U.uTexel.value.set(1/W,1/HH);
  body.uniforms.uMode.value=0; const cB=run(renderer,body,W,HH,true); body.uniforms.uMode.value=1; const nB=run(renderer,body,W,HH,false);

  // 頭部：表面の立体座標を作り、その上で鱗を評価
  const pn=512,pd=new Float32Array(pn*pn*4);
  for(let i=0;i<pn;i++){const t=headTofU(i/(pn-1));for(let j=0;j<pn;j++){const p=shape.point(t,(j/(pn-1)-.5)*2*Math.PI);pd.set([p[0],p[1],p[2],t],(j*pn+i)*4);}}
  const tP=new THREE.DataTexture(pd,pn,pn,THREE.RGBAFormat,THREE.FloatType);tP.minFilter=tP.magFilter=THREE.LinearFilter;tP.needsUpdate=true;
  const st=headSites(shape),N=st.length,sd=new Float32Array(N*2*4);
  st.forEach((q,i)=>{sd.set([q.p[0],q.p[1],q.p[2],q.id],i*4);sd.set([q.k,q.rnd,0,0],(N+i)*4);});
  const tS=new THREE.DataTexture(sd,N,2,THREE.RGBAFormat,THREE.FloatType);tS.needsUpdate=true;
  const lipN=128,ld=new Float32Array(lipN*4); for(let i=0;i<lipN;i++) ld[i*4]=shape.lip(i/(lipN-1)*1.2); const tL=new THREE.DataTexture(ld,lipN,1,THREE.RGBAFormat,THREE.FloatType);tL.minFilter=tL.magFilter=THREE.LinearFilter;tL.needsUpdate=true;
  const h=spec.head,eye=shape.eye;
  Object.assign(U,{tPos:{value:tP},tSite:{value:tS},uN:{value:N},tLip:{value:tL},uLipEnd:{value:shape.lipEnd},uEye:{value:new THREE.Vector4(...eye.P,eye.R)},uNos:{value:new THREE.Vector4(...(shape.nostril||[9,9,9]),h.nostril?.r??.01)},uPits:{value:(h.pits||[]).concat(Array(12).fill(null)).slice(0,12).map(q=>q?new THREE.Vector4(...shape.base(q.t,q.ang*Math.PI/180),q.r):new THREE.Vector4(9,9,9,.01))},uHeadKeel:{value:h.keel??0},uGroove:{value:h.groove??1}});
  const head=headMat(pat,U);
  const HW=quality<.6?1024:2048; U.uTexel.value.set(1/HW,1/HW);
  U.tH={value:null}; U.uMode.value=2; const hH=run(renderer,head,HW,HW,false,32,true); U.tH.value=hH.texture;
  U.uMode.value=0; const cH=run(renderer,head,HW,HW,true,4); U.uMode.value=1; const nH=run(renderer,head,HW,HW,false,4); hH.dispose();
  tP.dispose();tS.dispose();tL.dispose();U.tCol.value.dispose();body.dispose();head.dispose();
  return {cB,nB,cH,nH,sites:N,dispose(){cB.dispose();nB.dispose();cH.dispose();nH.dispose();}};
}
