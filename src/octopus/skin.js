// タコの皮膚：細かな区画と溝・しわ・色の粒を、開いた時に1度だけ絵に焼き、体に3方向から貼る（ミップマップが効くので、寄っても離れてもちらつかない）
// 色は「粒の広がり」で決める。黄・赤・黒の3層の色素胞が、それぞれ開いたり閉じたりして、下の白っぽい層を隠す。本物のタコと同じ仕組み
import * as THREE from 'three';
const TILE=/*glsl*/`precision highp float;varying vec2 vUv;
vec2 h2(vec2 p,float s){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)+s*.137);q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float h1(vec2 p,float s){return h2(p,s+3.7).x;}
float vn(vec2 u,float n,float s){u*=n;vec2 i=floor(u),f=fract(u);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(mod(i,n),s),h1(mod(i+vec2(1,0),n),s),f.x),mix(h1(mod(i+vec2(0,1),n),s),h1(mod(i+1.,n),s),f.x),f.y);}
float fb(vec2 u,float n,float s){return vn(u,n,s)*.5+vn(u,n*2.,s+1.)*.27+vn(u,n*4.,s+2.)*.15+vn(u,n*8.,s+3.)*.08;}
// x=いちばん近い点まで y=2番目との差 z=番号
vec3 vo(vec2 u,float n,float s,float j){u*=n;vec2 i=floor(u),f=fract(u);float a=9.,b=9.,d=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,n),o=mix(vec2(.5),h2(c,s),j);float r=length(g+o-f);if(r<a){b=a;a=r;d=h1(c,s+9.);}else if(r<b)b=r;}return vec3(a,b-a,d);}
`;
const HGT=TILE+/*glsl*/`void main(){vec2 u=vUv,w=u+.060*(vec2(fb(u,5.,1.),fb(u,5.,5.))-.5)+.016*(vec2(fb(u,22.,2.),fb(u,22.,6.))-.5);
 vec3 a=vo(w,13.,1.,1.),b=vo(w+.31,29.,2.,.95),c=vo(w*1.+.17,74.,3.,.95);
 float dp=smoothstep(.30,.62,fb(u,7.,41.)),pa=mix(.72,1.-exp(-a.y*3.2),.25+.75*dp),pb=1.-exp(-b.y*3.4),pc=1.-exp(-c.y*3.2); float big=fb(u,5.,11.);
 float dome=(1.-a.x*a.x*.9)*pa; float r1=1.-abs(2.*fb(w+.5,18.,7.)-1.),r2=1.-abs(2.*fb(w+.2,46.,8.)-1.);
 float h=.50*dome*(.7+.6*a.z)+.22*pb*(.6+.4*pa)*(.6+.8*b.z)+.075*pc-.10*pow(r1,7.)-.055*pow(r2,6.)+.16*big+.022*vn(u,210.,4.);
 float gr=(1.-smoothstep(.0,.34,a.y))*(.15+.85*dp); gl_FragColor=vec4(h,clamp(gr*.62+.34*(1.-smoothstep(.0,.26,b.y)),0.,1.),a.z*.6+b.z*.4,pc);}`;
const NRM=/*glsl*/`precision highp float;varying vec2 vUv;uniform sampler2D t;uniform float e;void main(){vec4 c=texture2D(t,vUv);float x=texture2D(t,vUv+vec2(e,0.)).r-texture2D(t,vUv-vec2(e,0.)).r,y=texture2D(t,vUv+vec2(0.,e)).r-texture2D(t,vUv-vec2(0.,e)).r;gl_FragColor=vec4(vec2(x,y)/(2.*e)/60.*.5+.5,c.g,c.b);}`; // 傾き（1枚ぶん進むと高さが60変わるのを1とする）
const DOT=TILE+/*glsl*/`void main(){vec2 u=vUv;vec2 w=u+.004*(vec2(fb(u,40.,1.),fb(u,40.,2.))-.5);vec3 a=vo(w,92.,21.,.80),b=vo(w+.37,70.,22.,.86),c=vo(w+.71,58.,23.,.90);float j=(vn(u,300.,5.)-.5)*.16;gl_FragColor=vec4(a.x+j+(a.z-.5)*.24,b.x+j+(b.z-.5)*.28,c.x+j+(c.z-.5)*.34,fb(u,9.,31.));}`;
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',tileMat=(fs,u={})=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false});
export const tileMats=()=>[HGT,NRM,DOT].map(f=>tileMat(f));
let cache=null;
export function tiles(r){ if(cache&&cache.r===r)return cache; const N=2048,cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),s=new THREE.Scene();q.frustumCulled=false;s.add(q); const old=r.getRenderTarget();
  const go=(n,fs,u={},type=THREE.UnsignedByteType,mip=true)=>{const t=new THREE.WebGLRenderTarget(n,n,{type,depthBuffer:false,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,minFilter:mip?THREE.LinearMipmapLinearFilter:THREE.LinearFilter,generateMipmaps:mip,anisotropy:mip?8:1});q.material=tileMat(fs,u);r.setRenderTarget(t);r.render(s,cam);q.material.dispose();return t;};
  const H=go(N,HGT,{},THREE.HalfFloatType,false),nm=go(N,NRM,{t:{value:H.texture},e:{value:1/N}}),dt=go(N,DOT); H.dispose();q.geometry.dispose();r.setRenderTarget(old); return cache={r,nm:nm.texture,dt:dt.texture,dispose(){nm.dispose();dt.dispose();cache=null;}}; }
export const NOISE=/*glsl*/`float hq(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float nq(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hq(i),hq(i+vec3(1,0,0)),f.x),mix(hq(i+vec3(0,1,0)),hq(i+vec3(1,1,0)),f.x),f.y),mix(mix(hq(i+vec3(0,0,1)),hq(i+vec3(1,0,1)),f.x),mix(hq(i+vec3(0,1,1)),hq(i+vec3(1,1,1)),f.x),f.y),f.z);}
#define ss smoothstep
`;
// 皮膚の状態。どれも、なめらかに動かしてよい
export const skinState=()=>({uTone:{value:.52},uMott:{value:.75},uRed:{value:.45},uGreen:{value:.0},uRough:{value:.6},uWave:{value:new THREE.Vector4(0,0,0,0)},uPale:{value:0},uWeb:{value:0},uKey:{value:new THREE.Vector3(.2,.9,.3)},uKeyC:{value:new THREE.Color(1,1,1)},uSee:{value:0},uInd:{value:new THREE.Vector3()},uCut:{value:Array.from({length:9},()=>new THREE.Vector4(9,9,9,0))},uCutD:{value:Array.from({length:9},()=>new THREE.Vector4(1,0,0,.001))}});
// 個体のしるし：治った傷と、まだらの出かた。seed が変われば、別の一匹になる。B=体（広げた姿の頂点から、傷の場所をえらぶ）
export function marks(U,B,R){ U.uInd.value.set(R()*40,R()*40,R()*40); const p=new THREE.Vector3(),n=new THREE.Vector3(),d=new THREE.Vector3(); U.uCut.value.forEach((c,i)=>{ const arm=i>4,o=(arm?Math.floor(R()*B.oB):B.oB+Math.floor(R()*(B.oF-B.oB)*.8))*3; p.fromArray(B.rest,o);n.fromArray(B.restN,o); if(arm&&n.y<.2)return; d.set(R()-.5,R()-.5,R()-.5).cross(n).normalize(); const l=arm?.003+R()*.005:.004+R()*R()*.016; c.set(p.x,p.y,p.z,l);U.uCutD.value[i].set(d.x,d.y,d.z,arm?.0011:.0009+R()*.0011); }); }
// 色の決まり。P=広げた姿での場所 D=色素の濃さ
export const PIGMENT=/*glsl*/`uniform sampler2D tNm,tDt;uniform float uTone,uMott,uRed,uGreen,uRough,uPale,uWeb,uSee;uniform vec4 uWave,uCut[9],uCutD[9];uniform vec3 uKey,uKeyC,uInd;
vec3 cover(vec3 k,vec3 F,float lod){vec3 r=mix(vec3(.10),vec3(.86),k);vec3 w=vec3(.05+lod*.5);return mix(ss(r+w,r-w,F)*ss(vec3(0.),vec3(.12),k),k,ss(.25,1.1,lod));}
vec3 pigment(float D,vec3 F,float lod,float red,float green,vec3 under){ vec3 k=clamp(vec3(D*1.55+.12,D*1.35-.20+red*.35,D*1.30-.52),0.,1.); vec3 m=cover(k,F,lod); vec3 c=under; c=mix(c,mix(vec3(.50,.275,.075),vec3(.23,.24,.075),green),m.x*.80); c=mix(c,mix(vec3(.34,.075,.022),vec3(.17,.095,.030),green*.8),m.y*.84); c=mix(c,vec3(.040,.017,.012),m.z*.90); return c; }
`;
export function skinMat(r,U,{id='octo'}={}){ const T=tiles(r),m=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.5,side:THREE.DoubleSide,clearcoat:.42,clearcoatRoughness:.30,envMapIntensity:1,specularIntensity:.7}); m.onBeforeCompile=q=>{ Object.assign(q.uniforms,U,{tNm:{value:T.nm},tDt:{value:T.dt}});
    q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 rest,restN;attribute vec4 part;attribute float st;varying vec3 vR,vRN;varying vec4 vPt;varying float vSt;varying vec3 vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=rest;vRN=restN;vPt=part;vSt=st;vWp=(modelMatrix*vec4(position,1.)).xyz;');
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR,vRN,vWp;varying vec4 vPt;varying float vSt;vec3 gG;float gRo,gCo,gThin;vec3 gAlb;\n'+NOISE+PIGMENT)
    .replace('#include <map_fragment>',/*glsl*/`{ vec3 P=vR,rn=normalize(vRN),bw=pow(abs(rn),vec3(4.));bw/=bw.x+bw.y+bw.z; float oral=ss(.25,.75,vPt.z),arm=step(.5,vPt.x)*step(vPt.x,1.5),fun=step(1.5,vPt.x)*step(vPt.x,2.5),mou=step(2.5,vPt.x),s=vPt.y;
      // 細かさ：体の幹は粗く、腕先は細かい
      float sc=mix(19.,30.,arm*ss(.0,.35,s)); vec3 Q=P*sc; vec2 uA=Q.zy+.13,uB=Q.xz+.41,uC=Q.xy+.77;
      vec4 a=texture2D(tNm,uA),b=texture2D(tNm,uB),c0=texture2D(tNm,uC),n1=a*bw.x+b*bw.y+c0*bw.z;
      vec2 A=(a.xy-.5)*2.*bw.x,B=(b.xy-.5)*2.*bw.y,C=(c0.xy-.5)*2.*bw.z; vec3 G=vec3(0.,A.y,A.x)+vec3(B.x,0.,B.y)+vec3(C.x,C.y,0.);
      vec4 a2=texture2D(tNm,uA*.29+.3),b2=texture2D(tNm,uB*.29+.3),c2=texture2D(tNm,uC*.29+.3),n2=a2*bw.x+b2*bw.y+c2*bw.z; A=(a2.xy-.5)*2.*bw.x;B=(b2.xy-.5)*2.*bw.y;C=(c2.xy-.5)*2.*bw.z; vec3 G2=vec3(0.,A.y,A.x)+vec3(B.x,0.,B.y)+vec3(C.x,C.y,0.);
      // 広げた姿とくらべて、いちばん伸びた向き・縮んだ向きに何倍か。強く伸びた膜は薄くなめらかになるので、一緒に伸びた細かい模様は消す
      float tz=0.; { vec3 a=dFdx(P),b=dFdy(P),A=dFdx(vWp),B=dFdy(vWp); float E=dot(a,a),F=dot(a,b),G=dot(b,b),d=max(E*G-F*F,1e-24),e=dot(A,A),f=dot(A,B),g=dot(B,B); float tr=(G*e-2.*F*f+E*g)/d,dt=max(e*g-f*f,0.)/d,h=sqrt(max(tr*tr*.25-dt,0.)),mx=sqrt(tr*.5+h),mn=sqrt(max(tr*.5-h,0.)); tz=max(ss(1.45,2.5,mx),ss(.42,.20,mn))*arm*ss(.15,.60,vPt.w); }
      n1=mix(n1,vec4(.5,.5,.12,.5),tz);n2=mix(n2,vec4(.5,.5,.12,.5),tz);
      // 縮んだ所は、しわが深くなる。伸びた所は、なめらかになる
      float str=clamp(vSt,-.6,.9),sq=clamp(1.+str*1.5,.35,2.2); float smoothOral=mix(1.,.30,oral); gG=(G*.80*(.55+.6*uRough)*sq+G2*.95*uRough*mix(1.,.45,arm))*smoothOral*mix(1.,.45,vPt.w*arm)*(1.-.92*tz);
      // 模様：大きなまだら → 区画ごとの濃さ → 溝
      // 治った傷：細かなでこぼこが消えて、色の粒の少ない、白っぽいすじが残る
      float cut=0.,rim=0.; vec3 Pj=P+.0009*(vec3(nq(P*420.),nq(P*420.+5.),nq(P*420.+11.))-.5); for(int i=0;i<9;i++){vec3 q=Pj-uCut[i].xyz;float l=uCut[i].w,t=clamp(dot(q,uCutD[i].xyz),-l,l),r=length(q-uCutD[i].xyz*t)/(uCutD[i].w*(1.15-.8*t*t/max(l*l,1e-8)));cut=max(cut,ss(1.1,.55,r));rim=max(rim,ss(2.4,1.2,r)*ss(.8,1.2,r));} gG*=1.-.8*cut;
      vec3 Pw=P+uInd+.010*(vec3(nq(P*60.),nq(P*60.+9.),nq(P*60.+17.))-.5); float m1=nq(Pw*30.+3.)*.52+nq(Pw*71.+7.)*.48,m2=mix(nq(Pw*150.)*.55+nq(P*330.)*.45,.5,tz); m1=mix(m1,.5,tz*.35); float mo=ss(.30,.70,m1+.42*(m2-.5));
      float net=ss(.40,.52,abs(nq(P*38.+20.)-.5)*2.+.25*(m2-.5)); // 網目
      float D=uTone+uMott*((mo-.5)*.62+(1.-net)*.20*0.+(n1.w-.5)*.34+(n2.w-.5)*.22)+n1.z*.14*uMott;
      // 傷の跡
      float white=ss(.70,.86,nq(Pw*52.+40.)+.30*(n1.w-.5)+.2*(m2-.5))*uMott; D-=white*.55; D+=rim*.10;
      // 流れる色の波（uWave：位相・強さ・細かさ・腕まで届くか）
      float wv=length(P.xz)*uWave.z-P.y*uWave.z*.8; D+=uWave.y*(.5+.5*sin(wv*6.283-uWave.x))*mix(1.,uWave.w,arm); D-=uPale*.9; D-=uWeb*arm*ss(.40,.05,s)*.9; D=mix(D,min(D,.0)+max(D,0.)*.30,cut);
      vec3 under=mix(vec3(.60,.52,.42),vec3(.70,.69,.62),white); under=mix(under,vec3(.40,.50,.47),.35*ss(.2,.75,n1.z)); // 溝には、青みがかった照り返し
      vec3 ora=vec3(.66,.47,.38)*(.82+.3*m2); D=mix(D,D*.62-.03,tz);D=mix(D,D*.35-.03,oral); D=mix(D,D*.55,fun*.6); under=mix(under,ora,oral);
      vec2 dA=uA*1.7,dB=uB*1.7,dC=uC*1.7; vec3 F=texture2D(tDt,dA).xyz*bw.x+texture2D(tDt,dB).xyz*bw.y+texture2D(tDt,dC).xyz*bw.z; { float mx=max(bw.x,max(bw.y,bw.z));F=mx==bw.x?texture2D(tDt,dA).xyz:mx==bw.y?texture2D(tDt,dB).xyz:texture2D(tDt,dC).xyz; } float lod=length(fwidth(Q))*1.7*75.*.5+tz*2.;
      vec3 c=pigment(max(D,0.),F,lod,uRed+.35*(m1-.5),uGreen*ss(.35,.7,nq(P*17.+60.)),under); c*=1.-.24*n1.z*(1.-oral)-.10*n2.z; if(mou>.5){c=mix(c,vec3(.56,.30,.24),ss(.35,.8,s)*.6);c=mix(c,vec3(.035,.018,.012),ss(.90,.95,s));} if(fun>.5)c*=mix(1.,.10,ss(.76,.84,s));
      gThin=vPt.w; gAlb=c; c=mix(c,vec3(.62,.47,.40),cut*.35*(1.-oral)); gRo=mix(.52,.40,oral)-.08*cut+.10*n1.z-.06*white; gCo=.55+.45*n1.w; diffuseColor.rgb=max(c,0.); }`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=gRo;')
    // 凹凸：広げた姿での傾きを、画面の上での傾きに直して、いまの面に足す
    .replace('#include <normal_fragment_maps>',/*glsl*/`{ vec3 dx=dFdx(vR),dy=dFdy(vR),sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition); float hx=dot(gG,dx),hy=dot(gG,dy); vec3 r1=cross(sy,normal),r2=cross(normal,sx); float det=dot(sx,r1)*faceDirection; vec3 g=sign(det)*(hx*r1+hy*r2); normal=normalize(abs(det)*normal-g*1.15); }`)
    .replace('#include <clearcoat_normal_fragment_maps>','clearcoatNormal=normal;')
    .replace('#include <emissivemap_fragment>',/*glsl*/`{ // 薄い所を通りぬける光と、皮膚の中でにじむ光
      vec3 L=normalize((viewMatrix*vec4(uKey,0.)).xyz),V=normalize(vViewPosition); float nl=dot(normal,L),wrap=max(0.,(nl+.45)/1.45)-max(0.,nl); vec3 sss=gAlb*vec3(1.,.42,.26)*wrap*.22; float bk=pow(max(0.,dot(V,-L)*.5+.5),2.); vec3 tr=(gAlb*.6+vec3(.30,.12,.06)*.5)*vec3(1.,.55,.36)*gThin*(max(0.,-nl)*.8+.25*bk)*.5; totalEmissiveRadiance+=(sss+tr)*uKeyC; }`); }; m.customProgramCacheKey=()=>id; return m; }
