// 魚の体：横から見た輪郭と幅の線から胴を作り、鱗・銀色・模様を絵に焼き付け、泳ぎは頂点シェーダーで曲げる。
// 体の座標は、体長（吻から尾びれの付け根）=1。前が +z、上が +y、左が +x。z=.5 が吻、z=-.5 が尾びれの付け根。
import {compileMats} from '../precompile.js';
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {pchip,clamp,lerp,smooth} from '../snake/shape.js';
const TAU=Math.PI*2, line=pchip;
export class FishShape{
  constructor(sp){ this.sp=sp; const o=sp.shape; this.top=line(o.top);this.bot=line(o.bot);this.wid=line(o.wid);this.mid=line(o.mid||[[0,0],[1,0]]); this.E=this.eyeAt(); }
  // s: 0吻〜1尾, t: 0背〜1腹。左側の点
  raw(s,t){ const o=this.sp.shape,a=t*Math.PI,c=Math.cos(a),q=Math.sin(a),T=this.top(s),B=this.bot(s),M=clamp(this.mid(s),B+(T-B)*.15,B+(T-B)*.85); const p=lerp(1,o.p??1.12,smooth(.18,.45,s)),pq=c>0?(o.qt??1):(o.qb??1); const cap=Math.pow(clamp(1-Math.pow(1-clamp(s/.05),2)),.5); return [this.wid(s)*Math.pow(q,p)*lerp(.0,1,cap),c>0?M+(T-M)*Math.pow(c,pq):M-(M-B)*Math.pow(-c,pq),.5-s]; }
  // 目の中心と、そこの皮の向き n、皮に沿った2つの軸 a(前) b(上)
  eyeAt(){ const e=this.sp.eye; let lo=.02,hi=.98; for(let i=0;i<30;i++){const t=(lo+hi)/2;this.raw(e.s,t)[1]>e.y?lo=t:hi=t;} const t=(lo+hi)/2,p=this.raw(e.s,t),m=[0,0,0]; for(const [i,j] of [[0,0],[.6,0],[-.6,0],[0,.5],[0,-.5]]){const q=this.nrm(e.s+i*e.r,clamp(t+j*e.r*8,.02,.98));m.forEach((_,c)=>m[c]+=q[c]);} const l=Math.hypot(...m),n=m.map(x=>x/l); let a=[-n[0]*n[2],-n[1]*n[2],1-n[2]*n[2]];const al=Math.hypot(...a);a=a.map(x=>x/al); const b=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]]; if(b[1]<0)b.forEach((x,i)=>b[i]=-x); return {t,p,n,a,b}; }
  // 目の中心から、皮の表面に沿って測った距離（目の半径=1）。反対側や遠くは 9
  eyeR(p){ const E=this.E,r=this.sp.eye.r,d=[p[0]-E.p[0],p[1]-E.p[1],p[2]-E.p[2]]; if(p[0]<0||Math.hypot(...d)>r*4)return 9; const u=d[0]*E.a[0]+d[1]*E.a[1]+d[2]*E.a[2],v=d[0]*E.b[0]+d[1]*E.b[1]+d[2]*E.b[2]; return Math.hypot(u,v)/r; }
  // 目のまわりの皮の高さ（半径=1）：ふちがわずかに盛り上がり、目玉の下へ沈む
  lid(r){ return .040*Math.exp(-Math.pow((r-1.10)/.09,2))-.42*(1-smooth(.84,1.03,r)); }
  // 目のふちの細かい網。皮の表面を目の中心から輪で刻み、胴の粗い網の上にかぶせる
  lids(nr=12,na=44){ const E=this.E,e=this.sp.eye,V=[],U=[],J=[],I=[],R=[]; for(let i=0;i<=nr;i++)R.push(lerp(.80,1.62,Math.pow(i/nr,1.15))); const at=(s,t)=>{const p=this.raw(s,t),d=p.map((x,i)=>x-E.p[i]);return[d[0]*E.a[0]+d[1]*E.a[1]+d[2]*E.a[2],d[0]*E.b[0]+d[1]*E.b[1]+d[2]*E.b[2]];};
    const G=[]; for(let j=0;j<na;j++){ const w=j/na*TAU; let s=e.s,t=E.t; const row=[]; for(let i=-4;i<=nr;i++){ const r=(i<0?.16*(i+5):R[i])*e.r,gu=Math.cos(w)*r,gv=Math.sin(w)*r; for(let k=0;k<7;k++){ const h=1e-4,f=at(s,t),fs=at(s+h,t),ft=at(s,t+h),a=(fs[0]-f[0])/h,b=(ft[0]-f[0])/h,c=(fs[1]-f[1])/h,d=(ft[1]-f[1])/h,D=a*d-b*c; if(Math.abs(D)<1e-7)break; const x=gu-f[0],y=gv-f[1]; s=clamp(s+clamp((x*d-y*b)/D,-.02,.02),.002,.6);t=clamp(t+clamp((a*y-c*x)/D,-.06,.06),.012,.98); } if(i>=0)row.push([s,t]); } G.push(row); }
    for(const sd of [1,-1]){ const o=V.length/3; for(let j=0;j<na;j++)for(let i=0;i<=nr;i++){ const [s,t]=G[j][i],p=this.raw(s,t),n=this.nrm(s,t),r=R[i],h=(this.lid(r)+.018*(1-smooth(1.25,1.60,r))-.05*smooth(1.50,1.62,r))*e.r; V.push((p[0]+n[0]*h)*sd,p[1]+n[1]*h,p[2]+n[2]*h);U.push(s,t);J.push(0,0); }
      for(let j=0;j<na;j++)for(let i=0;i<nr;i++){ const a=o+j*(nr+1)+i,b=o+((j+1)%na)*(nr+1)+i; sd>0?I.push(a,b,a+1,b,b+1,a+1):I.push(a,a+1,b,b,a+1,b+1); } }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('j',new THREE.Float32BufferAttribute(J,2));g.setIndex(I);g.computeVertexNormals(); const N=g.attributes.normal; if(N.getX(nr)*E.n[0]+N.getY(nr)*E.n[1]+N.getZ(nr)*E.n[2]<0){const x=g.index.array;for(let i=0;i<x.length;i+=3){const q=x[i+1];x[i+1]=x[i+2];x[i+2]=q;}g.computeVertexNormals();} const M=g.attributes.normal; for(let k=0;k<2;k++)for(let j=0;j<na;j++)for(let i=0;i<=nr;i++){ const w=smooth(1.14,1.34,R[i]);if(!w)continue; const o=(k*na+j)*(nr+1)+i,n=this.nrm(...G[j][i]),x=lerp(M.getX(o),n[0]*(k?-1:1),w),y=lerp(M.getY(o),n[1],w),z=lerp(M.getZ(o),n[2],w),l=Math.hypot(x,y,z);M.setXYZ(o,x/l,y/l,z/l); } return g; }
  nrm(s,t){ const e=.002,a=this.raw(clamp(s-e),t),b=this.raw(clamp(s+e),t),c=this.raw(s,clamp(t-e*2)),d=this.raw(s,clamp(t+e*2)); const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-c[0],d[1]-c[1],d[2]-c[2]]; const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1; const g=n[0]<0?-1:1; return n.map(x=>x/l*g); }
  gillS(y){ const g=this.sp.gill,h=(y-g.y)/g.h; return g.s-g.s*.22*h*h; }                       // えらぶたの後ろの縁
  lipY(s){ const m=this.sp.mouth,f=clamp(s/m.s); return lerp(m.y0,m.y1,Math.pow(f,1.2)); }      // 口の線
  // 目のくぼみ・えらぶた・唇を足した点
  point(s,t){ const p=this.raw(s,t),n=this.nrm(s,t),sp=this.sp,e=sp.eye,m=sp.mouth,g=sp.gill,er=this.eyeR(p); let d=0,ja=0,ga=0;
    d-=e.r*.50*(1-smooth(1.0,1.34,er)); // 目の下は沈め、ふちは lids の網で見せる
    { const gs=this.gillS(p[1]),x=s-gs,v=1-smooth(.75,1.1,Math.abs((p[1]-g.y)/g.h)); d+=v*(.0042*smooth(-.10,-.012,x)*(1-smooth(-.006,.010,x))-.0014*Math.exp(-Math.pow((x-.008)/.010,2))); ga=v*smooth(g.s*.35,g.s*.95,s)*(1-smooth(-.004,.004,x)); 
      const px=s-g.s*.70,pv=1-smooth(.5,1,Math.abs((p[1]-g.y+.01)/g.h)); d-=pv*.0022*Math.exp(-Math.pow((px+.10*Math.pow((p[1]-g.y)/g.h,2)*g.s)/.006,2)); }
    { const w=1-smooth(m.s*.92,m.s*1.08,s),y=p[1]-this.lipY(s),k=m.lip??.007; d+=w*(k*.75*Math.exp(-Math.pow((Math.abs(y)-k*.95)/(k*.75),2))-k*1.0*Math.exp(-Math.pow(y/(k*.38),2))); ja=(1-smooth(m.s*1.0,m.s*1.45,s))*smooth(k*.35,-k*.35,y); }
    ga*=smooth(1.5,2.6,er)*smooth(.03,.34,p[0]/Math.max(1e-4,this.wid(s))); // 腹と背のまんなかでは、左右のえらぶたが離れない
    return {p:[p[0]+n[0]*d*(p[0]<.0008?0:1),p[1]+n[1]*d,p[2]+n[2]*d],ja,ga}; }
  // 胴の網。uv=(s,t)。属性 j=(下あご,えらぶた)
  body(nS=120,nT=40){ const V=[],U=[],J=[],I=[],ss=[]; for(let i=0;i<=nS;i++){const f=i/nS;ss.push(f<.45?.32*Math.pow(f/.45,1.35):.32+.68*(f-.45)/.55);}
    for(const sd of [1,-1])for(const s of ss)for(let j=0;j<=nT;j++){const t=j/nT,q=this.point(s,t),e=this.sp.scales?.n<1?clamp((s-.86)/.14):0,cy=e?(this.top(s)+this.bot(s))/2:0; /* 鱗の無い種は、筒の端をくさび形に薄くして尾びれへ入れる */ V.push(q.p[0]*sd*(1-e*e),cy+(q.p[1]-cy)*(1-.45*e**5),q.p[2]);U.push(s,t);J.push(q.ja,q.ga);}
    const M=nT+1,B=(nS+1)*M; for(let k=0;k<2;k++)for(let i=0;i<nS;i++)for(let j=0;j<nT;j++){const a=k*B+i*M+j,b=a+M; k?I.push(a,b,a+1,b,b+1,a+1):I.push(a,a+1,b,b,a+1,b+1);}
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(V,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setAttribute('j',new THREE.Float32BufferAttribute(J,2)); g.setIndex(I); g.computeVertexNormals();
    { const N=g.attributes.normal; for(let i=0;i<=nS;i++)for(const j of [0,nT]){const a=i*M+j,b=B+a,y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(y,z)||1;N.setXYZ(a,0,y/l,z/l);N.setXYZ(b,0,y/l,z/l);}
      if(this.sp.scales?.n<1)for(let i=0;i<=nS;i++){const w=smooth(.84,.97,ss[i]);if(w>0)for(let j=0;j<=nT;j++)for(const [a,sd] of [[i*M+j,1],[B+i*M+j,-1]]){const x=lerp(N.getX(a),sd,w),y=N.getY(a)*(1-w),z=N.getZ(a)*(1-w),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);}} // 尾びれの面と同じ向きへ
      for(let i=0;i<=nS;i++)for(let j=1;j<nT;j++)if(this.eyeR(this.raw(ss[i],j/nT))<2.3){const n=this.nrm(ss[i],j/nT),a=i*M+j;N.setXYZ(a,...n);N.setXYZ(a+B,-n[0],n[1],n[2]);} } return g; }
  // 鼻の穴の場所：目と吻の間の皮の上
  nose(){ const e=this.sp.eye,s=e.s*.5,y=e.y+e.r*.1;let lo=.24,hi=.6;for(let i=0;i<24;i++){const t=(lo+hi)/2;this.raw(s,t)[1]>y?lo=t:hi=t;}return this.raw(s,(lo+hi)/2); }
}
// ── 泳ぎの曲げ（体・ひれ・影で共通） ──
// iA=(波の位相, 波の大きさ, 曲がり, ひれの遅れ) iB=(胸びれの開き, 背びれの立ち, えら, 口) iC=(個体の種, 色の濃さ, 上下の反り, 0)
export const WARP=/*glsl*/`
attribute vec4 iA,iB,iC; uniform vec3 uWave; uniform vec2 uHinge;
mat3 rotY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rotX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
void warp(inout vec3 p,inout vec3 n,float lag){ // uWave=(波の数, 頭の振れ, 尾の振れ)
  float s=.5-p.z, e=uWave.y*(1.-smoothstep(0.,.3,s))+uWave.z*pow(clamp(s,0.,1.4),2.1), w=uWave.x*6.2832, ph=iA.x-w*s-lag;
  float d=iA.y*e*sin(ph), k=iA.z, sc=s-.32; float ds=iA.y*(uWave.z*2.1*pow(clamp(s,.001,1.4),1.1)*sin(ph)-e*w*cos(ph));
  float th=k*sc*(sc>0.?1.:.55); float a=th*.5; float si=abs(a)<1e-4?1.:sin(a)/a; vec3 c=vec3(sin(a)*si*sc*sign(1.),0.,.18-cos(a)*si*sc);
  mat3 R=rotY(-(th+atan(ds))); vec3 q=vec3(p.x,p.y,0.); c.x+=d*cos(th); c.z+=d*sin(th);
  p=c+R*q; n=R*n; float v=iC.z*sc*sc*sign(sc); p.y+=v; }
`;
const NZ=/*glsl*/`float hq(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float nq(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hq(i),hq(i+vec3(1,0,0)),f.x),mix(hq(i+vec3(0,1,0)),hq(i+vec3(1,1,0)),f.x),f.y),mix(mix(hq(i+vec3(0,0,1)),hq(i+vec3(1,0,1)),f.x),mix(hq(i+vec3(0,1,1)),hq(i+vec3(1,1,1)),f.x),f.y),f.z);}float fb(vec3 p){return nq(p)*.5+nq(p*2.03+7.)*.27+nq(p*4.1+3.)*.15+nq(p*8.3)*.08;}
#define ss smoothstep
`;
// ── 焼き付け ──  col=(色, 銀) orm=(溝の陰, 粗さ, 金属) nrm=法線
const bakeMat=(sp,U={})=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,depthTest:false,uniforms:U,vertexShader:'out vec3 P;out vec2 st;out vec3 No;void main(){P=position;st=uv;No=normal;gl_Position=vec4(uv.x*2.-1.,uv.y*2.-1.,0.,1.);}',fragmentShader:`precision highp float;in vec3 P,No;in vec2 st;out vec4 oC;uniform vec4 uSc,uM;uniform vec3 uNp,uG,uE,uEp,uEa,uEb;uniform int uOut;uniform float uLL;${NZ}
    float H; // 凹凸
    // 鱗：前の鱗ほど上に重なる。返り値 (縁までの距離, 中心の列, 中心の段, 後ろへの位置)
    vec4 scaleAt(vec2 c){ vec4 b=vec4(0.,0.,0.,-1.); float bc=1e9; float r0=floor(c.y+.5); for(int j=-1;j<=1;j++){float r=r0+float(j),o=mod(r,2.)*.5; for(int i=-1;i<=1;i++){float k=floor(c.x-o)+float(i)+o; vec2 d=vec2((c.x-k-.08)/.98,(c.y-r)/.78); if(d.x<-.2)continue; float q=length(vec2(max(d.x,0.),d.y)); if(q<1.&&k<bc){bc=k;b=vec4(1.-q,k,r,d.x);} }} return b; }
    void main(){ float s=st.x,t=st.y,y=P.y; float up=1.-t*2.; // 1=背 -1=腹
      float gs=uG.x-uG.x*.22*pow((y-uG.y)/uG.z,2.), gv=1.-ss(.8,1.12,abs((y-uG.y)/uG.z)); float hd=1.-ss(-.004,.004,s-mix(uG.x*.80,gs,gv)); vec3 ed=P-uEp;float er=length(ed)>uE.z*4.?9.:length(vec2(dot(ed,uEa),dot(ed,uEb)))/uE.z;
      float ly=mix(uM.y,uM.z,pow(clamp(s/uM.x,0.,1.),1.2)),mw=1.-ss(uM.x*.95,uM.x*1.06,s),lipd=abs(y-ly);
      float n1=fb(P*9.),n2=fb(P*31.+4.),n3=nq(P*120.);
      vec2 cc=vec2(s*uSc.x+.25*sin(t*5.),(t-uLL)*uSc.y); vec4 S=scaleAt(cc); vec3 id=vec3(S.y,S.z,3.); float rs=hq(id),edge=S.x; float body=1.-hd; vec2 sc=vec2(S.y/uSc.x,S.z/uSc.y+uLL); // 鱗の中心の体上の位置
      float tail=ss(.97,1.0,s);
      vec3 c=vec3(.5);float sil=.5,ro=.34; float sU=sc.x,sT=sc.y,sup=1.-sT*2.; if(uSc.x<1.){sU=s;sT=t;sup=up;rs=.5;edge=.5;}
      float llm=(1.-ss(.25,.5,abs((t-uLL)*uSc.y)))*body;float Hx=0.;
      ${sp.skin}
      // 鱗の縁
      float amp=uSc.x<1.?0.:uSc.z*body*(1.-tail); float rim=1.-ss(.0,.16,edge); c*=1.-uSc.w*rim*amp*.8; c*=1.-.10*(rs-.5)*amp; ro+=.10*rim*amp; sil*=1.-.35*rim*amp;
      if(uSc.x>1.){ float pore=llm*(1.-ss(.05,.12,length(vec2((fract(cc.x)-.45)*.6,(t-uLL)*uSc.y*.45)))); c*=1.-.45*pore; H-=pore*.0010; }
      H=amp*(1.05/uSc.x)*.085*(1.-edge)*step(.001,edge) + amp*.0005*rim;
      H+=hd*.0011*(n2-.5)+.0006*(n3-.5)*hd+Hx;
      // 頭：えらぶたの縁・口・鼻の穴
      float gx=s-gs; float gl=gv*exp(-pow((gx-.004)/.0045,2.)); c*=1.-.55*gl; H-=.0016*gl; sil*=1.-.6*gl;
      float gl2=gv*hd*exp(-pow((s-uG.x*.70+uG.x*.10*pow((y-uG.y)/uG.z,2.))/.0035,2.)); c*=1.-.22*gl2; H-=.0011*gl2;
      float ml=mw*exp(-pow(lipd/(uM.w*.30),2.)); c=mix(c,vec3(.030,.012,.010),ml*.92); sil*=1.-ml;
      float nd=length(P-uNp); float no=1.-ss(.0030,.0052,nd); c*=1.-.80*no; H-=.0020*no; H+=.0010*exp(-pow((nd-.0068)/.0020,2.));
      float so=1.-ss(.98,1.05,er); c=mix(c,vec3(.012),so);sil*=1.-so; 
      if(uOut==0)oC=vec4(sqrt(clamp(c,0.,1.)),clamp(sil,0.,1.)); else if(uOut==1)oC=vec4(1.-.5*gl-.5*ml-.25*rim*amp,clamp(ro,.05,1.),sil,1.); else { vec2 px=vec2(dFdx(s),dFdy(t)); vec3 Tu=dFdx(P)/px.x,Tv=dFdy(P)/px.y; float hx=dFdx(H)/max(length(dFdx(P)),1e-7),hy=dFdy(H)/max(length(dFdy(P)),1e-7); vec3 n=normalize(vec3(-hx,-hy,1.)); oC=vec4(n*.5+.5,1.); } }`});
// 模様を焼くシェーダーは種ごとに違い、組み立てを待つと1つ0.15秒ほど固まる。先にまとめて裏で組み立てておく。返り値を呼ぶと片づく
export const warmFish=(r,SP,more=[])=>compileMats(r,[...new Map(SP.map(sp=>[sp.skin,sp])).values()].map(sp=>bakeMat(sp)).concat(more));
export function bakeFish(r,shape,geo,size){ const sp=shape.sp,sc=sp.scales,g=sp.gill,e=sp.eye,m=sp.mouth;
  const U={uSc:{value:new THREE.Vector4(sc.n,sc.rows,sc.amp??1,sc.dark??.4)},uG:{value:new THREE.Vector3(g.s,g.y,g.h)},uE:{value:new THREE.Vector3(e.s,e.y,e.r)},uNp:{value:new THREE.Vector3(...shape.nose())},uEp:{value:new THREE.Vector3(...shape.E.p)},uEa:{value:new THREE.Vector3(...shape.E.a)},uEb:{value:new THREE.Vector3(...shape.E.b)},uM:{value:new THREE.Vector4(m.s,m.y0,m.y1,m.lip??.007)},uOut:{value:0},uLL:{value:sc.ll??.46}};
  const mat=bakeMat(sp,U);
  const half=geo.clone(); half.setIndex(Array.from(geo.index.array).slice(0,geo.index.count/2)); const sceneB=new THREE.Scene(),ms=new THREE.Mesh(half,mat); ms.frustumCulled=false; sceneB.add(ms); const cam=new THREE.Camera(); const old=r.getRenderTarget(),au=r.shadowMap.autoUpdate; r.shadowMap.autoUpdate=false; const out=[]; const cc=new THREE.Color();r.getClearColor(cc);const ca=r.getClearAlpha(); r.setClearColor(0x808080,1);
  for(let i=0;i<3;i++){ const rt=new THREE.WebGLRenderTarget(size,size/2,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,anisotropy:8}); U.uOut.value=i; r.setRenderTarget(rt); r.clear(); r.render(sceneB,cam); out.push(rt); }
  r.setRenderTarget(old); r.setClearColor(cc,ca); r.shadowMap.autoUpdate=au; half.dispose(); mat.dispose(); return out; }
// 目玉（白目と瞳は材質で描く）とひげ・口の中を、胴の網に足す。属性 k: 0=胴 1=目 2=ひげ 3=口の中
function extras(shape){ const sp=shape.sp,L=[],E=shape.E,e=sp.eye; const add=(g,k,j=[0,0])=>{const n=g.attributes.position.count;g.setAttribute('k',new THREE.Float32BufferAttribute(new Float32Array(n).fill(k),1));if(!g.attributes.j)g.setAttribute('j',new THREE.Float32BufferAttribute(Array.from({length:n},()=>j).flat(),2));L.push(g);};
  for(const sd of [1,-1]){ const g=new THREE.SphereGeometry(e.r*1.12,sp.low?8:26,sp.low?6:18); g.rotateX(Math.PI/2); const N=new THREE.Vector3(E.n[0]*sd,E.n[1],E.n[2]),B=new THREE.Vector3(E.b[0]*sd,E.b[1],E.b[2]),q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(B,N),B,N)); const U=g.attributes.uv,P=g.attributes.position; for(let i=0;i<P.count;i++)U.setXY(i,P.getX(i)/e.r/1.1*.5+.5,P.getY(i)/e.r/1.1*.5+.5); { // 奥の半球は使わない
      const Z=[];for(let i=0;i<P.count;i++)Z.push(P.getZ(i));g.userData.z=Z; } g.scale(1,1,.80); g.applyQuaternion(q); const c=e.r*(e.in??.62);g.translate(E.p[0]*sd-N.x*c,E.p[1]-N.y*c,E.p[2]-N.z*c); add(g,1); }
  if(!sp.low)add(shape.lids(),0);
  for(const b of sp.barbels||[])for(const sd of b.one?[1]:[1,-1]){ const n=b.bulb?56:14,k=b.bulb?16:6,V=[],U=[],I=[],J=[]; let bt=b.t;if(b.lip!==undefined){const y=shape.lipY(b.s)+b.lip;let lo=.05,hi=.98;for(let i=0;i<24;i++){bt=(lo+hi)/2;shape.raw(b.s,bt)[1]>y?lo=bt:hi=bt;}} const P=shape.raw(b.s,bt),a=new THREE.Vector3(b.one?0:P[0]*sd*.96,P[1],P[2]); for(let i=0;i<=n;i++){const f=i/n; const d=new THREE.Vector3(sd*b.d[0],b.d[1]-(b.sag??.3)*f,b.d[2]).normalize(); if(i)a.addScaledVector(d,b.len/n); const r=b.r*(1-(b.taper??.8)*f)*(1+(b.bulb||0)*Math.exp(-Math.pow((f-.93)/.055,2)))*(b.bulb?Math.sqrt(clamp((1.0005-f)/.06)):1); for(let j=0;j<k;j++){const q=j/k*TAU;V.push(a.x+Math.cos(q)*r*.6,a.y+Math.sin(q)*r,a.z+Math.cos(q)*r*.8);U.push(f,b.still?-.4:b.long?1:0);J.push(b.jaw||0,0);}} for(let i=0;i<n;i++)for(let j=0;j<k;j++){const q=i*k+j,w=i*k+(j+1)%k;I.push(q,q+k,w,w,q+k,w+k);} const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('j',new THREE.Float32BufferAttribute(J,2));g.setIndex(I);g.computeVertexNormals();add(g,2); }
  return L; }
// ── ひれ ── 付け根(u) から骨すじの向きへ伸びる膜。属性 f=(種類,u,v,左右) h=付け根の位置
// 種類 0=背・しり・あぶら 1=尾 2=胸 3=腹
function finMesh(shape,F){ const G=[]; const {type}=F,nu=F.nu??26,nv=F.nv??12; for(const sd of F.pair?[1,-1]:[1]){ const V=[],A=[],H=[],U=[],I=[]; const len=line(F.len),ang=F.ang?line(F.ang):null;
    for(let i=0;i<=nu;i++){ const u=i/nu; let b,dir,al; 
      if(type===0){ const s=lerp(F.s0,F.s1,u),up=F.up; b=[0,(up?shape.top(s)-.004:shape.bot(s)+.004),.5-s]; const a=ang(u); dir=[0,(up?1:-1)*Math.sin(a),-Math.cos(a)]; }
      else if(type===1){ const y=lerp(shape.top(.985),shape.bot(.985),u)*.96; b=[0,y*.92,-.458]; const a=ang(u); dir=[0,Math.sin(a),-Math.cos(a)]; }
      else { const p=shape.raw(F.s+F.w*u*(F.ws??.3),F.t+F.w*u*(F.wt??1)); b=[p[0]*.97*sd,p[1],p[2]]; const a=ang(u); dir=[sd*(F.out??.10),F.dy*1-Math.sin(a),-Math.cos(a)]; const l=Math.hypot(...dir);dir=dir.map(x=>x/l); }
      const L=len(u)*F.k+(type===1?.034:0); for(let j=0;j<=nv;j++){ const v=j/nv,cv=(F.curl??.12)*v*v*L; V.push(b[0]+dir[0]*L*v,b[1]+dir[1]*L*v-(type===1?Math.sign(dir[1])*cv*Math.abs(dir[1]):0),b[2]+dir[2]*L*v-(type===0?cv:0)); A.push(type,u,v,type===1?L:sd); H.push(...(type>=2?(()=>{const p=shape.raw(F.s,F.t);return[p[0]*sd,p[1],p[2]];})():b)); U.push(u,v); } }
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;I.push(a,b,a+1,b,b+1,a+1);} const g=new THREE.BufferGeometry(); for(const [k,d,n] of [['position',V,3],['f',A,4],['h',H,3],['uv',U,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(d,n)); g.setIndex(I);g.computeVertexNormals(); const n=g.attributes.position.count; g.setAttribute('fx',new THREE.Float32BufferAttribute(new Float32Array(n*2).map((_,i)=>i%2?F.rays:F.id),2)); G.push(g);} return G; }
const FINV=/*glsl*/`attribute vec4 f;attribute vec3 h;attribute vec2 fx;varying vec4 vF;varying vec2 vFx;
void finMove(inout vec3 p,inout vec3 n){ vF=f;vFx=fx; if(f.x<.5){ float e=mix(.42,1.,iB.y); vec3 d=p-h; p=h+vec3(d.x,d.y*mix(1.,e,smoothstep(0.,.3,f.z)*step(1.5,fx.x)*.0+1.*step(fx.x,1.5)),d.z-(1.-e)*abs(d.y)*.55*step(fx.x,1.5)); p.x+=sin(iA.x*1.-f.y*2.6-f.z*1.4)*f.z*f.z*.016*(.35+iA.y); }
  else if(f.x<1.5){ p.x+=0.; }
  else { float o=f.x<2.5?iB.x:iB.x*.55+.12; float w=f.w; float a=o*(1.15-.25*f.y); vec3 d=p-h; float fl=sin(iA.w-f.y*1.3-f.z*.9)*.22*(1.-iC.w)*(f.x<2.5?1.:.35); d.x+=0.; mat3 R=rotY(-w*(a+fl*(.4+.6*o))); d=R*d; d.y+=-.10*fl*length(d); p=h+d; n=R*n; } }`;
export function buildFishMesh(r,sp,count,{size=1024}={}){ const shape=new FishShape(sp); const b=shape.body(sp.nS??92,sp.nT??30); const maps=bakeFish(r,shape,b,size); { const n=b.attributes.position.count;b.setAttribute('k',new THREE.Float32BufferAttribute(new Float32Array(n),1)); }
  const body=mergeGeometries([b,...extras(shape)]); const fg=mergeGeometries(sp.fins.flatMap((F,i)=>finMesh(shape,{...F,...(sp.low?{nu:7,nv:3}:{}),id:F.id??(F.type===0?(F.up?0:1):F.type===1?2:F.type===2?3:4)})));
  const iA=new THREE.InstancedBufferAttribute(new Float32Array(count*4),4),iB=new THREE.InstancedBufferAttribute(new Float32Array(count*4),4),iC=new THREE.InstancedBufferAttribute(new Float32Array(count*4),4); for(const a of [iA,iB,iC])a.setUsage(THREE.DynamicDrawUsage); for(const g of [body,fg]){g.setAttribute('iA',iA);g.setAttribute('iB',iB);g.setAttribute('iC',iC);}
  const m=sp.mouth,U={uWave:{value:new THREE.Vector3(...(sp.wave||[.95,.018,.085]))},uHinge:{value:new THREE.Vector2(shape.lipY(m.s),.5-m.s)},tC:{value:maps[0].texture},tO:{value:maps[1].texture},tN:{value:maps[2].texture},uI1:{value:new THREE.Vector3(...sp.eye.iris)},uI2:{value:new THREE.Vector3(...sp.eye.iris2)},uPu:{value:sp.eye.pupil??.46},uIr:{value:sp.irid??0},uTe:{value:sp.scales?.n<1?1:0}, /* 鱗の無い種は、尾の付け根で鱗のふちを作らない */uBarb:{value:new THREE.Vector3(...(sp.barbC||[.12,.09,.05]))},uTime:uFish.time};
  const JAW=`{ float jw=j.x*iB.w*.55; if(jw>.0001){vec3 q=transformed-vec3(0.,uHinge.x,uHinge.y); q=rotX(jw)*q; transformed=q+vec3(0.,uHinge.x,uHinge.y);} transformed.x+=sign(transformed.x)*j.y*iB.z*.016; vk=k; if(k>1.5&&k<2.5){ float w=uv.x; transformed.x+=sign(position.x)*sin(uTime*1.3+iC.x*9.+uv.x*2.6)*.05*w*w*(.4+uv.y); transformed.y+=sin(uTime*.9+iC.x*17.+uv.x*2.)*.035*w*w*(.4+uv.y); } }`;
  const mb=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:1,metalness:1,envMapIntensity:1.75,clearcoat:.22,clearcoatRoughness:.25}); mb.defines={...mb.defines,USE_UV:''}; mb.onBeforeCompile=q=>{ Object.assign(q.uniforms,U); q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\n'+WARP+'attribute vec2 j;attribute float k;uniform float uTime;varying float vk;varying vec3 vI;').replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;vec3 transformed=position;'+JAW+'warp(transformed,objectNormal,0.);vI=iC.xyz;').replace('#include <begin_vertex>','');
    q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>\nuniform sampler2D tC,tO,tN;uniform float uTime;uniform vec3 uI1,uI2,uBarb;uniform float uPu,uIr,uTe;varying float vk;varying vec3 vI;vec4 fC;vec3 fO;${NZ}`)
     .replace('#include <map_fragment>',`fC=texture2D(tC,vUv);fC.rgb*=fC.rgb;fO=texture2D(tO,vUv).rgb; if(vk<.5){ float te=.996-.040*pow(abs(vUv.y*2.-1.),2.2)+.006*sin(vUv.y*60.)+uTe; if(vUv.x>te)discard; }
 float tb=vk<.5?uTe*smoothstep(.85,.975,vUv.x):0.; if(tb>0.){ vec3 bc=texture2D(tC,vec2(.955,clamp(vUv.y,.12,.88))).rgb; fC.rgb=mix(fC.rgb,bc*bc*.88,tb); fO.g=mix(fO.g,.42,tb);fO.b*=1.-tb;fO.r=mix(fO.r,1.,tb); } // 尾びれと同じ色・同じ手ざわりへ移す
 if(vk>.5){ if(vk<1.5){ vec2 q=(vUv-.5)*2.;float r=length(q),a=atan(q.y,q.x); float fi=nq(vec3(a*7.,r*3.,2.))*.6+nq(vec3(a*19.,r*5.,5.))*.4; vec3 ir=mix(uI2,uI1,clamp(.25+fi*.7+.25*q.y,0.,1.)); ir*=1.-.45*smoothstep(.70,.95,r); float rg=1.-smoothstep(uPu+.02,uPu+.10,r); ir=mix(ir,uI1*1.25,rg*.7); fC=vec4(mix(ir,vec3(.0025),1.-smoothstep(uPu-.02,uPu+.03,length(q-vec2(0.,0.)))),.55*smoothstep(uPu,uPu+.05,r)); fO=vec3(1.,.10,fC.a); } else { fC=vec4(uBarb*(1.-.35*vUv.x),0.);fO=vec3(1.,.35,0.); } }
      fC.rgb*=mix(1.,vI.y,step(vk,.5)); diffuseColor.rgb=fC.rgb;`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=fO.g;').replace('#include <metalnessmap_fragment>','float metalnessFactor=fO.b;')
     .replace('#include <normal_fragment_maps>',`if(vk<.5){ vec3 tn=mix(texture2D(tN,vUv).xyz*2.-1.,vec3(0.,0.,1.),tb); vec3 e1=dFdx(-vViewPosition),e2=dFdy(-vViewPosition);vec2 d1=dFdx(vUv),d2=dFdy(vUv);vec3 q1=cross(e2,normal),q0=cross(normal,e1);vec3 T=q1*d1.x+q0*d2.x,B=q1*d1.y+q0*d2.y;T/=max(length(T),1e-9);B/=max(length(B),1e-9);normal=normalize(T*tn.x+B*tn.y+normal*tn.z); if(vUv.x<.007||!(dot(normal,normal)>.5))normal=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))); }`)
     .replace('#include <clearcoat_normal_fragment_maps>','clearcoatNormal=normal;').replace('#include <emissivemap_fragment>',sp.glow?`{float s=vUv.x,t=vUv.y,up=1.-t*2.;vec3 em=vec3(0.);${sp.glow}totalEmissiveRadiance+=em;}`:'')
     .replace('#include <lights_physical_fragment>',`{ // 銀色の層：見る角度で色が移る
        float vn=saturate(dot(normal,normalize(vViewPosition))); vec3 ic=.5+.5*cos(6.2832*(vec3(.0,.33,.67)+.35+vn*.9+vUv.y*.5)); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.55+.95*ic),uIr*fO.b*step(vk,.5)); }\n#include <lights_physical_fragment>`)
     .replace('#include <aomap_fragment>','{float ao=fO.r*mix(1.,.36,tb);reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao;}'); }; mb.customProgramCacheKey=()=>'fishbody'+(sp.glow?sp.id:'');
  const fin=sp.fin,mf=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.42,metalness:0,side:THREE.DoubleSide,alphaTest:.12,envMapIntensity:.6,transparent:true,depthWrite:true}); mf.forceSinglePass=true; mf.defines={...mf.defines,USE_UV:''}; mf.onBeforeCompile=q=>{ Object.assign(q.uniforms,U); q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\n'+WARP+FINV+'varying vec3 vI;').replace('#include <beginnormal_vertex>','vec3 objectNormal=normal;vec3 transformed=position;finMove(transformed,objectNormal);warp(transformed,objectNormal,f.x>.5&&f.x<1.5?f.z*.55:0.);vI=iC.xyz;').replace('#include <begin_vertex>','');
    q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec4 vF;varying vec2 vFx;varying vec3 vI;uniform sampler2D tC;${NZ}`).replace('#include <map_fragment>',`{ float u=vF.y,v=vF.z,id=vFx.x; float rn=vFx.y,ru=u*rn; float w=fwidth(ru); float br=fract(ru)-.5; float sp2=smoothstep(.35,.8,v)*.24; float a1=abs(abs(br)-sp2); float rw=mix(.20,.07,v); float ray=1.-smoothstep(rw-.02,rw+max(w,.05),a1); ray=mix(ray,.45,smoothstep(.5,1.4,w)); float seg=.85+.15*step(.25,fract(v*22.)); float edge=smoothstep(1.,.96,v)*smoothstep(0.,.012,u)*smoothstep(1.,.988,u);
        vec3 c=vec3(.3);float al=.5; { ${fin.replace(/;\s*$/,'')}; } al=min(1.,al*1.25+.05); if(id>1.5&&id<2.5){ vec3 bc=texture2D(tC,vec2(.955,clamp(u,.12,.88))).rgb;bc*=bc; float jb=1.-smoothstep(${sp.scales?.n<1?'.040,.105,v*vF.w':'.10,.34,v'}); c=mix(c,bc*.9,jb); al=mix(al,1.,1.-smoothstep(${sp.scales?.n<1?'.050,.090,v*vF.w':'.14,.26,v'})); } diffuseColor.rgb=c*mix(.66,.98,ray)*seg; diffuseColor.a=clamp(mix(al,1.,ray*.62+.38*(1.-smoothstep(.0,.16,v)))*mix(.55,1.,edge),0.,1.); ${sp.solid?'diffuseColor.rgb=c;diffuseColor.a=1.;':''} }`)
     .replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );','reflectedLight.directDiffuse += (irradiance*(1.-F)+saturate(-dot(geometryNormal,directLight.direction))*directLight.color*.55)*diffuseBRDF;')); }; mf.customProgramCacheKey=()=>'fishfin'+sp.id;
  const dep=(fv)=>{const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide}); d.onBeforeCompile=q=>{Object.assign(q.uniforms,U);q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\n'+WARP+(fv?FINV:'')).replace('#include <begin_vertex>','vec3 transformed=position,nn=vec3(0.,1.,0.);'+(fv?'finMove(transformed,nn);':'')+'warp(transformed,nn,0.);');};d.customProgramCacheKey=()=>'fishdep'+(fv?1:0);return d;};
  const mk=(g,mt,fv)=>{const I=new THREE.InstancedMesh(g,mt,count);I.frustumCulled=false;I.castShadow=I.receiveShadow=true;I.customDepthMaterial=dep(fv);I.instanceMatrix.setUsage(THREE.DynamicDrawUsage);return I;}; const B=mk(body,mb,0),Fm=mk(fg,mf,1); Fm.instanceMatrix=B.instanceMatrix; Fm.renderOrder=2; const G=new THREE.Group(); G.add(B,Fm);
  return {g:G,body:B,fins:Fm,iA,iB,iC,shape,maps,U,dispose(){maps.forEach(x=>x.dispose());body.dispose();fg.dispose();mb.dispose();mf.dispose();B.dispose();Fm.dispose();}}; }
export const uFish={time:{value:0}};
