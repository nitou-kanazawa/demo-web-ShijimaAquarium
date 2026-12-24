// 水槽を組む部品：素材の読み込み、地形、配置、落ち葉、植物の葉の透け、蛇が乗れる高さの計算
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {rng} from '../snake/headScales.js';
import {clamp,lerp,smooth} from '../snake/shape.js';
const BASE=import.meta.env.BASE_URL+'assets/';
// 小さな画面の端末では、1K に縮めた素材（assets/l）を読み、影の細かさも半分にする
const Q=new URLSearchParams(location.search).get('lite'); export const LITE=Q?Q==='1':matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<=820; export const SHADOW=LITE?2048:4096;
const mg=new THREE.LoadingManager(); if(LITE)mg.setURLModifier(u=>u.replace(/assets\/(t\/|m\/[^/]+\/textures\/)/,'assets/l/$1'));
const gl=new GLTFLoader(mg),tl=new THREE.TextureLoader(mg),hl=new HDRLoader();
const cM=new Map(),cT=new Map(),cH=new Map();
export const model=id=>{if(!cM.has(id))cM.set(id,gl.loadAsync(`${BASE}m/${id}/${id}.gltf`).then(g=>{g.scene.updateMatrixWorld(true);return g.scene;}));return cM.get(id);};
export const texture=(f,srgb)=>{const k=f+srgb;if(!cT.has(k))cT.set(k,tl.loadAsync(BASE+f).then(t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=LITE?4:16;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;}));return cT.get(k);};
export const hdr=id=>{if(!cH.has(id))cH.set(id,hl.loadAsync(`${BASE}h/${id}.hdr`).then(t=>{t.mapping=THREE.EquirectangularReflectionMapping;return t;}));return cH.get(id);};
export async function pbr(id,{rep=1,...o}={}){ const [d,n,a]=await Promise.all([texture(`t/${id}_d.jpg`,true),texture(`t/${id}_n.jpg`),texture(`t/${id}_a.jpg`)]); return {map:d,normalMap:n,roughnessMap:a,aoMap:a,...o}; }
export const uTime={value:0};
export const uDark={value:0}; // 0=昼 1=夜
// 照明の影と型（空気中のちりを照らすために使う）
export const uAir={tS:{value:null},tG:{value:null},uLm:{value:new THREE.Matrix4()},uCol:{value:new THREE.Color()},uHasG:{value:0},uPxH:{value:1080},uOn:{value:0}};
export const clearCache=()=>{cM.clear();cT.clear();cH.clear();};
// 蛇の体の位置（植物や落ち葉がよけるために使う）
export const uBody={value:Array.from({length:40},()=>new THREE.Vector4(99,99,99,0))};
const PUSH=`uniform vec4 uBody[40]; vec4 bodyPush(vec3 o){ float m=0.; vec2 d=vec2(0.); for(int i=0;i<40;i++){ vec4 b=uBody[i]; vec2 e=o.xz-b.xz; float l=length(e); float k=1.-smoothstep(b.w*.9,b.w*2.3,l); k*=1.-smoothstep(b.w*1.2,b.w*3.5,b.y-o.y); if(k>m){m=k;d=e/max(l,1e-4);} } return vec4(d,m,0.); }`;
export function noise2(seed){ const R=rng(seed),p=new Uint8Array(512),g=[];for(let i=0;i<256;i++){p[i]=i;g.push(R()*2-1);}for(let i=255;i>0;i--){const j=Math.floor(R()*(i+1));[p[i],p[j]]=[p[j],p[i]];}for(let i=0;i<256;i++)p[i+256]=p[i];
  const v=(x,y)=>g[p[(p[x&255]+y)&255]]; const n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,w=y-j;u=u*u*u*(u*(u*6-15)+10);w=w*w*w*(w*(w*6-15)+10);return lerp(lerp(v(i,j),v(i+1,j),u),lerp(v(i,j+1),v(i+1,j+1),u),w);}; n.fbm=(x,y,o=4)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*n(x*f+i*17.3,y*f-i*9.1);f*=2.03;a*=.5;}return s;}; return n; }

// 葉：裏からの光を通し、わずかに揺れる
export function leafy(m,{sway=.012,trans=.55,tint}={}){ m=m.clone(); m.side=THREE.DoubleSide; m.transparent=false; m.alphaTest=m.alphaTest||.42; m.alphaToCoverage=true; m.envMapIntensity=.38; m.color.multiply(new THREE.Color(1.25,1.12,.66)); if(tint)m.color.multiply(new THREE.Color(tint)); if(m.metalness!==undefined) m.metalness=0;
  m.onBeforeCompile=s=>{ s.uniforms.uTime=uTime; s.uniforms.uBody=uBody; s.uniforms.uSway={value:sway}; s.uniforms.uTrans={value:trans};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime,uSway;'+PUSH).replace('#include <begin_vertex>',`#include <begin_vertex>
      { vec3 w0=(modelMatrix*vec4(0.,0.,0.,1.)).xyz; 
        #ifdef USE_INSTANCING
        w0=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
        #endif
        float ph=w0.x*3.1+w0.z*4.7; float hh=max(position.y,0.); float a=sin(uTime*.7+ph)*.6+sin(uTime*1.63+ph*2.+position.x*6.)*.4; transformed.x+=a*uSway*hh; transformed.z+=cos(uTime*.53+ph*1.7+position.z*5.)*uSway*hh*.8;
        #ifdef USE_INSTANCING
        vec4 pp=bodyPush(w0); mat3 im=mat3(instanceMatrix); float sc2=dot(im[0],im[0]); transformed+=(transpose(im)*vec3(pp.x*pp.z*hh*sqrt(sc2)*.9,-pp.z*hh*sqrt(sc2)*.72,pp.y*pp.z*hh*sqrt(sc2)*.9))/sc2;
        #endif
      }`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uTrans;').replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );','reflectedLight.directDiffuse += (irradiance*(1.-F) + saturate(-dot(geometryNormal,directLight.direction))*directLight.color*uTrans*vec3(.9,1.,.5)) * diffuseBRDF;')); };
  m.customProgramCacheKey=()=>'leafy'; return m; }

export class Kit{
  constructor(renderer,seed=1){ this.r=renderer; this.R=rng(seed); this.g=new THREE.Group(); this.walk=[]; this.noise=noise2(seed*13+5); this.upd=[]; this.disp=[]; }
  rr(a,b){return lerp(a,b,this.R());}
  // 地形。h(x,z) に素材の凹凸を実際の形として加える
  async terrain({w,d,h,tex,size=1.6,relief=.02,nx=420,color=0xffffff,rough=1,second}){
    this.W=w;this.D=d; const p=await pbr(tex), hi=(await texture(`t/${tex}_h.jpg`)).image; const cv=document.createElement('canvas');cv.width=cv.height=512;const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(hi,0,0,512,512);const px=cx.getImageData(0,0,512,512).data;
    const sm=(u,v)=>{u=(u-Math.floor(u))*512;v=(1-(v-Math.floor(v)))*512;const i=Math.floor(u)&511,j=Math.floor(v)&511,a=u-Math.floor(u),b=v-Math.floor(v);const q=(x,y)=>px[((y&511)*512+(x&511))*4]/255;return lerp(lerp(q(i,j),q(i+1,j),a),lerp(q(i,j+1),q(i+1,j+1),a),b);};
    const nz=Math.round(nx*d/w),g=new THREE.PlaneGeometry(w,d,nx,nz);g.rotateX(-Math.PI/2);const P=g.attributes.position,U=g.attributes.uv; this.ground=(x,z)=>h(x,z)+(sm(x/size,-z/size)-.5)*relief;
    for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);P.setY(i,this.ground(x,z));U.setXY(i,x/size,-z/size);} g.computeVertexNormals();
    const m=new THREE.MeshStandardMaterial({...p,color,roughness:rough,aoMapIntensity:1,envMapIntensity:.8}); m.onBeforeCompile=s=>{ // 大きなむらを足して繰り返しを隠す
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <map_fragment>',`vec2 u2=mat2(.8,-.6,.6,.8)*vMapUv*.73+.37; float mk=smoothstep(.35,.65,texture2D(map,vMapUv*.11+.2).g*1.6); vec3 aa=texture2D(map,vMapUv).rgb,bb=texture2D(map,u2).rgb; float mv=dot(texture2D(map,vMapUv*.07).rgb,vec3(.33)); diffuseColor.rgb*=mix(aa,bb,mk*.45)*(.78+mv*.6);`); };
    this.tex=p;this.size=size;const o=this.floor=new THREE.Mesh(g,m);o.receiveShadow=true;o.castShadow=false;this.g.add(o);this.walk.push(o);return o; }
  async nodes(id){const s=await model(id);return s.children;}
  // 素材の1点を、底の中心が原点になるよう取り出す
  async pick(id,k=0,mat){ const n=(await this.nodes(id))[k].clone(true); n.position.set(0,0,0);n.rotation.set(0,0,0);n.scale.set(1,1,1); const w=new THREE.Group();w.add(n);w.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(w),c=b.getCenter(new THREE.Vector3());n.position.set(-c.x,-b.min.y,-c.z); w.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;if(mat)o.material=mat(o.material);}}); w.userData.size=b.getSize(new THREE.Vector3());return w; }
  async place(id,{k=0,x=0,z=0,y,s=1,ry=0,rx=0,rz=0,sink=0,walk=false,leaf,mat,squash}={}){ const o=await this.pick(id,k,leaf?m=>leafy(m,leaf===true?{}:leaf):mat); o.scale.setScalar(s); if(squash)o.scale.y*=squash; o.rotation.set(rx,ry,rz,'YXZ'); o.position.set(x,(y??this.ground(x,z))-sink,z); this.g.add(o); if(walk)this.walk.push(o); if(!leaf)o.traverse(m=>{m.userData.perch=1;}); return o; }
  // 多数の植物などをまとめて散らす
  async scatter(id,{ks,n=30,s=[.8,1.2],ok,leaf,area,sink=0,tilt=.12,tint,follow=0,mat,cast=true}){ const R=rng(1+Math.floor(this.R()*2147483000)),rr=(a,b)=>lerp(a,b,R()); // 素材を読み終える順は毎回ちがう。乱数を呼ばれた時点で分けておくと、いつ開いても同じ並びになる
    const ns=await this.nodes(id); ks=ks||ns.map((_,i)=>i); const spots=[];let tr=0;while(spots.length<n&&tr++<n*60){const a=area||[-this.W/2,this.W/2,-this.D/2,this.D/2];const x=rr(a[0],a[1]),z=rr(a[2],a[3]);if(ok&&!ok(x,z))continue;spots.push([x,z]);}
    const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sv=new THREE.Vector3(),col=new THREE.Color(); const per=ks.map(()=>[]);spots.forEach((p,i)=>per[Math.floor(R()*ks.length)].push(p));
    for(let i=0;i<ks.length;i++){ if(!per[i].length)continue; const w=await this.pick(id,ks[i]);w.updateMatrixWorld(true); const ms=[];w.traverse(o=>{if(o.isMesh)ms.push(o);}); const mats=per[i].map(([x,z])=>{const sc=rr(s[0],s[1]);e.set((R()-.5)*tilt*2,R()*6.283,(R()-.5)*tilt*2);q.setFromEuler(e);if(follow){const h=.02,nx=this.ground(x-h,z)-this.ground(x+h,z),nz=this.ground(x,z-h)-this.ground(x,z+h);const up=new THREE.Vector3(nx,2*h,nz).normalize();q.premultiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),up));}return M.compose(v.set(x,this.ground(x,z)-sink*sc,z),q,sv.setScalar(sc)).clone();});
      for(const o of ms){ let m=o.material; if(leaf)m=leafy(m,leaf===true?{}:leaf); else if(mat)m=mat(m); const I=new THREE.InstancedMesh(o.geometry,m,mats.length);mats.forEach((a,j)=>{I.setMatrixAt(j,M.multiplyMatrices(a,o.matrixWorld));if(tint){const t=.8+.4*R();col.setRGB(t*(1+(R()-.5)*.15),t,t*(1-(R())*.15));I.setColorAt(j,col);}});I.castShadow=cast;I.receiveShadow=true;I.frustumCulled=false;this.g.add(I);} } }
  // 落ち葉：1枚ずつ反りとねじれのある葉
  leaves({n=600,size=[.03,.06],colors,area,ok,ratio=.45,curl=1,lift=.004,y,rough=.75,shape='oval',walk=false}){
    const sets=3,M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),sv=new THREE.Vector3(),col=new THREE.Color();
    for(let k=0;k<sets;k++){ const nl=14,nw=6,V=[],U=[],I=[]; const c1=this.rr(.4,1.1)*curl,c2=this.rr(-.5,.7)*curl,tw=this.rr(-.5,.5)*curl; for(let i=0;i<=nl;i++){const t=i/nl; let w=shape==='long'?Math.pow(Math.sin(Math.PI*Math.pow(t,.75)),.8)*.5:Math.pow(Math.sin(Math.PI*Math.pow(t,.72)),.85)*.5*(1-.12*t); if(t>.9)w*=.7; for(let j=0;j<=nw;j++){const s=j/nw*2-1;const X=s*w*ratio,Z=(t-.5);const cx=c1*(X*X)*3.5+Math.abs(s)*.0,cz=c2*(t-.5)*(t-.5)*.9;const wv=Math.sin(t*19+s*2)*.012*Math.abs(s);let Y=cx+cz+wv+tw*X*(t-.5)*1.4;V.push(X,Y,Z);U.push(j/nw,t);}} for(let i=0;i<nl;i++)for(let j=0;j<nw;j++){const a=i*(nw+1)+j;I.push(a,a+nw+1,a+1,a+1,a+nw+1,a+nw+2);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
      const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:rough,side:THREE.DoubleSide,envMapIntensity:.7});m.onBeforeCompile=s=>{s.uniforms.uBody=uBody;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vLf;varying float vSeed;'+PUSH).replace('#include <begin_vertex>','#include <begin_vertex>\nvLf=uv;vSeed=fract(instanceMatrix[3].x*13.7+instanceMatrix[3].z*31.1); { vec3 o=instanceMatrix[3].xyz; vec4 pp=bodyPush(o); mat3 im=mat3(instanceMatrix); float sc2=dot(im[0],im[0]); vec3 wv=im*transformed; wv.y=mix(wv.y,-.004,pp.z); wv.xz+=pp.xy*pp.z*.012; transformed=transpose(im)*wv/sc2; }');
        s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vLf;varying float vSeed;float hq(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float nq(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hq(i),hq(i+vec2(1,0)),f.x),mix(hq(i+vec2(0,1)),hq(i+vec2(1,1)),f.x),f.y);}')
        .replace('#include <map_fragment>',`float cx=abs(vLf.x-.5)*2.; float mid=1.-smoothstep(.02,.07,cx); float ve=abs(fract(vLf.y*9.-cx*.9)-.5)*2.; float vn_=(1.-smoothstep(.0,.16,ve))*(1.-cx*.5); float bl=nq(vLf*vec2(5.,8.)+vSeed*40.),b2=nq(vLf*vec2(17.,30.)+vSeed*90.); diffuseColor.rgb*=.62+.5*bl+.22*b2; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.35,1.25,1.05),max(mid,vn_*.45)*.6); diffuseColor.rgb*=1.-.55*smoothstep(.72,.86,nq(vLf*7.+vSeed*20.)); if(!gl_FrontFacing) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33))),.3)*1.25;`);};
      const cnt=Math.round(n/sets),O=new THREE.InstancedMesh(g,m,cnt);let i=0,tr=0;const a=area||[-this.W/2,this.W/2,-this.D/2,this.D/2]; while(i<cnt&&tr++<cnt*40){const x=this.rr(a[0],a[1]),z=this.rr(a[2],a[3]);if(ok&&!ok(x,z))continue;const s=this.rr(size[0],size[1]);e.set((this.R()-.5)*.7,this.R()*6.283,(this.R()-.5)*.7+(this.R()<.3?Math.PI:0));q.setFromEuler(e);M.compose(v.set(x,(y?y(x,z):this.surf?this.surf(x,z):this.ground(x,z))+lift+this.R()*lift*2,z),q,sv.setScalar(s));O.setMatrixAt(i,M);col.set(colors[Math.floor(this.R()*colors.length)]);const f=.75+this.R()*.5;col.multiplyScalar(f);O.setColorAt(i,col);i++;}
      O.count=i;O.castShadow=O.receiveShadow=true;O.frustumCulled=false;this.g.add(O);(this.litter??=[]).push(O); } }
  // 落ち葉まで含めた上面の高さ（虫やトカゲが歩く面）
  crust({n=1024,maxH=9}={}){ const W=this.W,D=this.D,nz=Math.round(n*D/W),L=[...this.walk,...(this.litter||[])]; const rt=new THREE.WebGLRenderTarget(n,nz,{type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),cam=new THREE.OrthographicCamera(-W/2,W/2,D/2,-D/2,.01,maxH*2+2);cam.position.set(0,maxH,0);cam.rotation.x=-Math.PI/2;cam.updateMatrixWorld();
    const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'varying float vY;void main(){vec4 q=vec4(position,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvec4 w=modelMatrix*q;vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying float vY;void main(){gl_FragColor=vec4(vY,0.,0.,1.);}'}),s=new THREE.Scene();s.overrideMaterial=m;const par=L.map(o=>o.parent);this.g.updateMatrixWorld(true);for(const o of L)s.attach(o); const old=this.r.getRenderTarget(),cc=new THREE.Color();this.r.getClearColor(cc);const ca=this.r.getClearAlpha(),au=this.r.shadowMap.autoUpdate;this.r.shadowMap.autoUpdate=false;this.r.setClearColor(0,0);this.r.setRenderTarget(rt);this.r.clear();this.r.render(s,cam);const buf=new Float32Array(n*nz*4);this.r.readRenderTargetPixels(rt,0,0,n,nz,buf);this.r.setRenderTarget(old);this.r.setClearColor(cc,ca);this.r.shadowMap.autoUpdate=au;L.forEach((o,i)=>par[i].attach(o));rt.dispose();m.dispose();
    return (x,z)=>{const u=clamp((x/W+.5)*n-.5,0,n-1.001),v=clamp((z/D+.5)*nz-.5,0,nz-1.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,q=(I,J)=>buf[((nz-1-J)*n+I)*4];return lerp(lerp(q(i,j),q(i+1,j),a),lerp(q(i,j+1),q(i+1,j+1),a),b);}; }
  // 上から見た高さを写し取り、蛇が乗る面とする
  support(rad,{n=512,maxH=9}={}){ const W=this.W,D=this.D,nz=Math.round(n*D/W); const rt=new THREE.WebGLRenderTarget(n,nz,{type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}); const cam=new THREE.OrthographicCamera(-W/2,W/2,D/2,-D/2,.01,maxH*2+2);cam.position.set(0,maxH,0);cam.rotation.x=-Math.PI/2;cam.updateMatrixWorld();
    const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'varying float vY;void main(){vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying float vY;void main(){gl_FragColor=vec4(vY,0.,0.,1.);}'}); const s=new THREE.Scene();s.overrideMaterial=m;const par=this.walk.map(o=>o.parent);this.g.updateMatrixWorld(true);for(const o of this.walk)s.attach(o); const old=this.r.getRenderTarget(),cc=new THREE.Color();this.r.getClearColor(cc);const ca=this.r.getClearAlpha();this.r.setClearColor(0,0);this.r.setRenderTarget(rt);this.r.clear();this.r.render(s,cam);const buf=new Float32Array(n*nz*4);this.r.readRenderTargetPixels(rt,0,0,n,nz,buf);this.r.setRenderTarget(old);this.r.setClearColor(cc,ca);this.walk.forEach((o,i)=>par[i].attach(o));rt.dispose();m.dispose();
    let H=new Float32Array(n*nz);for(let j=0;j<nz;j++)for(let i=0;i<n;i++)H[j*n+i]=buf[((nz-1-j)*n+i)*4]; // j=0 が z=-D/2（奥）
    const cell=W/n; this.rawH=H; const samp=A=>(x,z)=>{const u=clamp((x/W+.5)*n-.5,0,n-1.001),v=clamp((z/D+.5)*nz-.5,0,nz-1.001),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j;return lerp(lerp(A[j*n+i],A[j*n+i+1],a),lerp(A[(j+1)*n+i],A[(j+1)*n+i+1],a),b);};
    // 体の太さぶんの最大値 → ならし
    const k=Math.max(1,Math.round(rad*.55/cell)); const mx=(A,dx)=>{const o=new Float32Array(A.length);for(let j=0;j<nz;j++)for(let i=0;i<n;i++){let m=-9;for(let q=-k;q<=k;q++){const a=dx?clamp(i+q,0,n-1):i,b=dx?j:clamp(j+q,0,nz-1);const v=A[b*n+a]-rad*(1-Math.sqrt(Math.max(0,1-Math.pow(q*cell/rad,2))));if(v>m)m=v;}o[j*n+i]=m;}return o;};
    const bl=(A,k)=>{for(const dx of [1,0,1,0]){const o=new Float32Array(A.length);for(let j=0;j<nz;j++)for(let i=0;i<n;i++){let s=0;for(let q=-k;q<=k;q++){const a=dx?clamp(i+q,0,n-1):i,b=dx?j:clamp(j+q,0,nz-1);s+=A[b*n+a];}o[j*n+i]=s/(2*k+1);}A=o;}return A;};
    const S=bl(mx(mx(H,1),0),Math.max(1,Math.round(rad*.3/cell))); this.surf=samp(H); const sup=samp(S); const e=rad*1.2;
    return {support:sup,slope:(x,z)=>Math.hypot(sup(x+e,z)-sup(x-e,z),sup(x,z+e)-sup(x,z-e))/(2*e)}; }
}
