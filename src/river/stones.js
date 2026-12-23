// 川の石と岩：球をノイズで崩して丸石と岩を作り、三方向から質感を貼る。水の中では濡れて藻がつき、水の上では苔が乗る
import * as THREE from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng} from '../snake/headScales.js'; import {pbr,uTime} from '../env/kit.js'; import {lerp,clamp} from '../snake/shape.js'; import {GL_WY,SEC} from './plan.js';
export const RW={value:new THREE.Vector3(...SEC.map(s=>s.wy))};
const NZ='float hq(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float nq(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hq(i),hq(i+vec3(1,0,0)),f.x),mix(hq(i+vec3(0,1,0)),hq(i+vec3(1,1,0)),f.x),f.y),mix(mix(hq(i+vec3(0,0,1)),hq(i+vec3(1,0,1)),f.x),mix(hq(i+vec3(0,1,1)),hq(i+vec3(1,1,1)),f.x),f.y),f.z);}';
export {NZ};
// rough: 0=丸石 1=角のある岩
export function stoneGeo(seed,detail,rough=0){ const R=rng(seed),o=[...Array(6)].map(()=>[R()*9,R()*9,R()*9]); let g=new THREE.IcosahedronGeometry(1,detail); g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-4); const P=g.attributes.position,v=new THREE.Vector3(); const pl=[...Array(rough>.5?11:5)].map(()=>{const d=new THREE.Vector3(R()-.5,R()-.5,R()-.5).normalize();return [d,lerp(.80,.98,R())-rough*.12];}); const sn=(x,y,z,k)=>Math.sin(x*k+o[0][0])*Math.sin(y*k*1.1+o[0][1])*Math.sin(z*k*.9+o[0][2]);
  const S=[1,lerp(.50,.78,R()),lerp(.66,.95,R())]; for(let i=0;i<P.count;i++){ v.fromBufferAttribute(P,i); let r=1; for(const [d,h] of pl){const c=v.dot(d)*r-h;if(c>0)r-=c*lerp(.55,.96,rough);} r+=.07*sn(v.x,v.y,v.z,2.3)+.05*rough*sn(v.y,v.z,v.x,5.1)+.030*rough*sn(v.z,v.x,v.y,11.3)+.014*rough*sn(v.x,v.z,v.y,23); P.setXYZ(i,v.x*r*S[0],v.y*r*S[1],v.z*r*S[2]); } g.computeVertexNormals(); return g; }
export async function rockMat({scale=1.7,moss=1,algae=1,tex='rock_boulder_dry',id='a'}={}){ const p=await pbr(tex); const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,envMapIntensity:.9}); m.onBeforeCompile=s=>{ Object.assign(s.uniforms,{tM:{value:p.map},tN:{value:p.normalMap},tR:{value:p.roughnessMap},uRw:RW,uK:{value:new THREE.Vector3(scale,moss,algae)},uTime});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vN2,vO;').replace('#include <begin_vertex>',`#include <begin_vertex>
      { mat4 mm=modelMatrix;
      #ifdef USE_INSTANCING
      mm=modelMatrix*instanceMatrix;
      #endif
      vW=(mm*vec4(position,1.)).xyz; vN2=normalize(mat3(mm)*normal); vO=mm[3].xyz; }`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vN2,vO;uniform sampler2D tM,tN,tR;uniform vec3 uK;uniform float uTime;vec3 gW,gB;float gWet;'+GL_WY+NZ)
     .replace('#include <map_fragment>',`gW=vW*uK.x+fract(vO*7.31)*5.; vec3 bw=pow(abs(normalize(vN2)),vec3(5.));bw/=bw.x+bw.y+bw.z;gB=bw; vec3 tc=texture2D(tM,gW.zy).rgb*bw.x+texture2D(tM,gW.xz).rgb*bw.y+texture2D(tM,gW.xy).rgb*bw.z; float ck=dot(tc,vec3(.33)); diffuseColor.rgb*=mix(vec3(ck),tc,.75)*1.15;
       float wy=wyAt(vW),ab=vW.y-wy+.012*nq(vW*vec3(7.,2.,7.)); gWet=1.-smoothstep(.0,.055,ab); float up=normalize(vN2).y,n1=nq(vW*9.),n2=nq(vW*34.),n3=nq(vW*140.);
       float al=smoothstep(.05,.75,up*.6+n1*.55+n2*.25-.30)*(1.-smoothstep(-.02,.01,ab))*uK.z; vec3 ac=mix(vec3(.120,.098,.030),vec3(.085,.125,.030),n1)*(.55+.75*n3); diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.,.56,gWet),ac,al*.62);
       float mo=smoothstep(.42,.78,up*.50+n1*.45+n2*.28-.05)*smoothstep(.0,.07,ab)*uK.y; diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.030,.058,.010),vec3(.115,.165,.030),n3)*(.7+.6*n2),mo*.94);`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix((texture2D(tR,gW.xz).g*gB.y+texture2D(tR,gW.zy).g*gB.x+texture2D(tR,gW.xy).g*gB.z),.42,gWet*.75);roughnessFactor=mix(roughnessFactor,.95,max(mo,al*.5));')
     .replace('#include <normal_fragment_maps>',`{ vec3 N=normalize(vN2); vec3 a=texture2D(tN,gW.zy).xyz*2.-1.,b=texture2D(tN,gW.xz).xyz*2.-1.,c=texture2D(tN,gW.xy).xyz*2.-1.; a=vec3(a.xy+N.zy,abs(a.z)*N.x);b=vec3(b.xy+N.xz,abs(b.z)*N.y);c=vec3(c.xy+N.xy,abs(c.z)*N.z); vec3 w=normalize(a.zyx*gB.x+b.xzy*gB.y+c.xyz*gB.z); normal=normalize((viewMatrix*vec4(mix(w,N,mo*.6),0.)).xyz); }`); }; m.customProgramCacheKey=()=>'rock'+id; return m; }
// 石の色：灰・緑がかり・赤茶・白っぽい
const TONE=[[.86,.86,.84],[.62,.66,.62],[.98,.88,.76],[.78,.66,.58],[1.12,1.10,1.04],[.52,.54,.56],[.70,.74,.66]];
export function tone(R,a=1){ const t=TONE[Math.floor(R()*TONE.length)],k=lerp(.72,1.1,R()); return new THREE.Color(t[0]*k,t[1]*k,t[2]*k); }
// まとめて置く。list: [x,y,z,大きさ,回転3つ(任意),つぶし]
export function stones(k,mat,list,{detail=2,rough=0,kinds=4,seed=1,cast=true}={}){ const R=rng(seed*77+3),per=Array.from({length:kinds},()=>[]); list.forEach((p,i)=>per[i%kinds].push(p)); const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),out=[]; per.forEach((L,i)=>{ if(!L.length)return; const I=new THREE.InstancedMesh(stoneGeo(seed*31+i*7,detail,rough),mat,L.length); L.forEach((p,j)=>{ e.set(...(p.r||[(R()-.5)*.9,R()*6.283,(R()-.5)*.9])); I.setMatrixAt(j,M.compose(new THREE.Vector3(p.x,p.y,p.z),q.setFromEuler(e),new THREE.Vector3(p.s,p.s*(p.f??1),p.s))); I.setColorAt(j,p.c||tone(R)); }); I.castShadow=cast;I.receiveShadow=true;I.frustumCulled=false;k.g.add(I);k.walk.push(I);out.push(I); }); return out; }
