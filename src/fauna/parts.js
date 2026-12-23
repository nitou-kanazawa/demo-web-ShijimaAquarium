// 生きものの形をつくる部品。前が +z、上が +y、左が +x
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {clamp,lerp,smooth} from '../snake/shape.js';
export {clamp,lerp,smooth}; export const TAU=Math.PI*2;
export const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const merge=l=>mergeGeometries(l.map(g=>{const q=g.index?g.toNonIndexed():g;for(const k of Object.keys(q.attributes))if(!['position','normal','color'].includes(k))q.deleteAttribute(k);return q;}));
// 頂点ごとに色を付ける。c は色か (x,y,z,nx,ny,nz)=>[r,g,b]（線形）
export function paint(g,c){ const P=g.attributes.position,N=g.attributes.normal,A=new Float32Array(P.count*3),q=new THREE.Color(); for(let i=0;i<P.count;i++){const v=typeof c==='function'?c(P.getX(i),P.getY(i),P.getZ(i),N.getX(i),N.getY(i),N.getZ(i)):q.set(c).toArray();A.set(v,i*3);} g.setAttribute('color',new THREE.BufferAttribute(A,3)); return g; }
export const lin=c=>new THREE.Color(c).toArray();
export const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const geo=(V,I)=>{ let v=0;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;v+=V[a]*(V[b+1]*V[c+2]-V[b+2]*V[c+1])+V[a+1]*(V[b+2]*V[c]-V[b]*V[c+2])+V[a+2]*(V[b]*V[c+1]-V[b+1]*V[c]);} if(v<0)for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t;} const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();return g;};
// 断面を並べて胴をつくる： rings=[[z,y,半幅,半高,角ばり?]...]
export function loft(rings,n=20,m=48){ const V=[],I=[]; const at=u=>{const f=u*(rings.length-1),i=Math.min(rings.length-2,Math.floor(f)),t=f-i,p=j=>rings[clamp(j,0,rings.length-1)];return [0,1,2,3,4].map(k=>{const a=p(i-1)[k]??2,b=p(i)[k]??2,c=p(i+1)[k]??2,d=p(i+2)[k]??2;return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);});};
  for(let i=0;i<=m;i++){const [z,y,w,h,e]=at(i/m);for(let j=0;j<n;j++){const a=j/n*TAU,c=Math.cos(a),s=Math.sin(a),q=2/Math.max(1,e);V.push(Math.sign(c)*Math.pow(Math.abs(c),q)*Math.max(0,w),y+Math.sign(s)*Math.pow(Math.abs(s),q)*Math.max(0,h),z);}}
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;I.push(a,a+n,b,b,a+n,b+n);} for(const e of [0,m]){const c=V.length/3,[z,y]=at(e/m);V.push(0,y,z);for(let j=0;j<n;j++){const a=e*n+j,b=e*n+(j+1)%n;e?I.push(c,b,a):I.push(c,a,b);}}
  return geo(V,I); }
// 折れ線に沿った細い管（足・触角・ひげ）
export function tube(pts,rs,n=6){ const V=[],I=[],P=pts.map(p=>new THREE.Vector3(...p)),r=i=>Array.isArray(rs)?rs[i]:rs; let N=new THREE.Vector3(0,1,0); for(let i=0;i<P.length;i++){const t=(P[i+1]||P[i]).clone().sub(P[i-1]||P[i]).normalize(); if(Math.abs(t.dot(N))>.95)N.set(1,0,0); const b=t.clone().cross(N).normalize();N=b.clone().cross(t).normalize();for(let j=0;j<n;j++){const a=j/n*TAU;V.push(P[i].x+(N.x*Math.cos(a)+b.x*Math.sin(a))*r(i),P[i].y+(N.y*Math.cos(a)+b.y*Math.sin(a))*r(i),P[i].z+(N.z*Math.cos(a)+b.z*Math.sin(a))*r(i));}}
  for(let i=0;i<P.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;I.push(a,b,a+n,b,b+n,a+n);} for(const e of [0,P.length-1]){const c=V.length/3;V.push(P[e].x,P[e].y,P[e].z);for(let j=0;j<n;j++){const a=e*n+j,b=e*n+(j+1)%n;e?I.push(c,a,b):I.push(c,b,a);}} return geo(V,I); }
export const ball=(r,p,s=[1,1,1],n=18)=>new THREE.SphereGeometry(r,n,Math.round(n*.7)).scale(...s).translate(...p);
export const std=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,envMapIntensity:.7,...o});
export const mesh=(g,m,shadow=true)=>{const o=new THREE.Mesh(g,m);o.castShadow=shadow;o.receiveShadow=true;o.frustumCulled=false;return o;};
export const NOISE='float hq(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float nq(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hq(i),hq(i+vec3(1,0,0)),f.x),mix(hq(i+vec3(0,1,0)),hq(i+vec3(1,1,0)),f.x),f.y),mix(mix(hq(i+vec3(0,0,1)),hq(i+vec3(1,0,1)),f.x),mix(hq(i+vec3(0,1,1)),hq(i+vec3(1,1,1)),f.x),f.y),f.z);}';
// 体の座標（vP,vNo）で模様を塗る材質。body は diffuseColor.rgb を書く GLSL、rough は粗さの式、vert は形の動き、height は凹凸
let mid=0;
export function skin({body='',rough='',vert='',height='',hs=1,uniforms={},head='',vhead='',...o}){ const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5,envMapIntensity:.7,...o}),id='skin'+(mid++); m.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms); const U=Object.keys(uniforms).map(k=>`uniform ${typeof uniforms[k].value==='number'?'float':uniforms[k].value.isColor?'vec3':'vec'+uniforms[k].value.toArray().length} ${k};`).join('');
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP,vNo;'+U+vhead).replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vNo=normal;\n'+vert);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP,vNo;'+U+NOISE+head+(height?`float hgt(vec3 p){${height}}`.replace('return ',`return ${hs.toExponential(4)}*(`).replace(/;\}$/,');}'):'')).replace('#include <map_fragment>','{'+body+'}').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+rough);
    if(height)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','{float h0=hgt(vP);vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=hgt(vP+dFdx(vP))-h0,hy=hgt(vP+dFdy(vP))-h0;vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);normal=normalize(abs(dt)*normal-gr);}'); }; m.customProgramCacheKey=()=>id; return m; }
// 目：瞳の形 'h'横長 'r'丸 'v'縦
export function eye(r,{iris='#b08a3a',ring='#d8b860',pupil='r',ps=.5}={}){ const a=lin(iris),b=lin(ring),f=v=>v.map(x=>x.toFixed(4)).join(','); const k={h:'vec2(.55,1.35)',r:'vec2(1.)',v:'vec2(1.8,.8)'}[pupil]; const m=skin({roughness:.06,envMapIntensity:1.6,body:`vec3 q=vP/${r.toFixed(6)};float d=length(q.zy*${k})/${ps.toFixed(2)};float e=length(q.zy);vec3 c=mix(vec3(${f(a)}),vec3(${f(b)}),nq(q*9.)*.7);c=mix(vec3(${f(b)}),c,smoothstep(1.02,1.35,d));c*=1.-.8*smoothstep(.72,.95,e);diffuseColor.rgb=mix(vec3(.004),c,smoothstep(.94,1.02,d));`}); return mesh(new THREE.SphereGeometry(r,28,20),m,false); }
// 距離関数の形を網にする（naive surface nets）
export function isosurface(f,min,max,step){ const N=[0,1,2].map(i=>Math.ceil((max[i]-min[i])/step)+1),[X,Y,Z]=N,A=new Float32Array(X*Y*Z),id=(i,j,k)=>i+X*(j+Y*k); for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)A[id(i,j,k)]=f(min[0]+i*step,min[1]+j*step,min[2]+k*step);
  const V=[],I=[],G=new Int32Array(X*Y*Z).fill(-1),C=[];for(let c=0;c<8;c++)C.push([c&1,c>>1&1,c>>2&1]); const E=[];for(let a=0;a<8;a++)for(const b of [1,2,4])if(!(a&b))E.push([a,a|b]);
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const v=C.map(c=>A[id(i+c[0],j+c[1],k+c[2])]);let ms=0;for(let c=0;c<8;c++)if(v[c]<0)ms|=1<<c;if(ms===0||ms===255)continue;let x=0,y=0,z=0,n=0;for(const [a,b] of E)if((v[a]<0)!==(v[b]<0)){const t=v[a]/(v[a]-v[b]);x+=lerp(C[a][0],C[b][0],t);y+=lerp(C[a][1],C[b][1],t);z+=lerp(C[a][2],C[b][2],t);n++;}G[id(i,j,k)]=V.length/3;V.push(min[0]+(i+x/n)*step,min[1]+(j+y/n)*step,min[2]+(k+z/n)*step);}
  const quad=(a,b,c,d,fl)=>fl?I.push(a,c,b,a,d,c):I.push(a,b,c,a,c,d); for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const s=A[id(i,j,k)]<0; if(s!==(A[id(i+1,j,k)]<0))quad(G[id(i,j-1,k-1)],G[id(i,j,k-1)],G[id(i,j,k)],G[id(i,j-1,k)],!s); if(s!==(A[id(i,j+1,k)]<0))quad(G[id(i-1,j,k-1)],G[id(i-1,j,k)],G[id(i,j,k)],G[id(i,j,k-1)],!s); if(s!==(A[id(i,j,k+1)]<0))quad(G[id(i-1,j-1,k)],G[id(i,j-1,k)],G[id(i,j,k)],G[id(i-1,j,k)],!s);}
  const g=geo(V,I),P=g.attributes.position,Q=g.attributes.normal,e=step*.6; for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);const n=[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)],l=Math.hypot(...n)||1;Q.setXYZ(i,n[0]/l,n[1]/l,n[2]/l);}
  { const T=g.index.array,p=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),n=new THREE.Vector3();for(let i=0;i<T.length;i+=3){p.fromBufferAttribute(P,T[i]);a.fromBufferAttribute(P,T[i+1]).sub(p);b.fromBufferAttribute(P,T[i+2]).sub(p);a.cross(b);n.set(0,0,0);for(let k=0;k<3;k++)n.add(b.fromBufferAttribute(Q,T[i+k]));if(a.dot(n)<0){const t=T[i];T[i]=T[i+1];T[i+1]=t;}} } return g; }
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
export const cap=(x,y,z,a,b,r0,r1)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2],t=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz));return Math.hypot(px-bx*t,py-by*t,pz-bz*t)-lerp(r0,r1,t);};
// 二つの節を持つ足：付け根 h から足先 f へ、曲がる向き p
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
export function ik(h,f,p,l1,l2,out){ _a.copy(f).sub(h);const d=clamp(_a.length(),Math.abs(l1-l2)*1.02+1e-5,(l1+l2)*.998);_a.normalize();const c=(l1*l1+d*d-l2*l2)/(2*l1*d);_b.copy(p).addScaledVector(_a,-p.dot(_a)).normalize();return out.copy(h).addScaledVector(_a,l1*c).addScaledVector(_b,l1*Math.sqrt(Math.max(0,1-c*c))); }
export function bone(m,a,b){ m.position.copy(a);_c.copy(b).sub(a);const l=_c.length()||1e-6;m.quaternion.setFromUnitVectors(UP,_c.multiplyScalar(1/l));m.scale.y=l; }
const _m=new THREE.Matrix4(),_x=new THREE.Vector3(),_y=new THREE.Vector3(),_z=new THREE.Vector3();
export function face(q,f,u){ _z.copy(f).normalize();_x.crossVectors(u,_z).normalize();_y.crossVectors(_z,_x);return q.setFromRotationMatrix(_m.makeBasis(_x,_y,_z)); }
