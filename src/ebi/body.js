// エビの体：殻は曲がらない部品が重なったもの。節ごとの部品を、1匹につき1行の表（位置と向き）で置く。ひげだけは、点の列に沿って曲がる
// 体の座標：前が +z、上が +y、長さ 1 = 目から尾の先まで。原点は、頭胸部と腹のつなぎ目
import * as THREE from 'three'; import {grid,ball,tube,tag,critter} from '../hall/critter.js'; import {lerp,clamp,smooth} from '../snake/shape.js';
import {NB,NC,NP,TW,BN} from './slots.js';
const TAU=Math.PI*2; export const pl=(a,u)=>{const n=a.length-1,x=clamp(u)*n,i=Math.min(n-1,Math.floor(x));return lerp(a[i],a[i+1],smooth(0,1,x-i)*.35+(x-i)*.65);};
const cone=(p,d,l,r,k)=>tube([p,[p[0]+d[0]*l*.55,p[1]+d[1]*l*.55,p[2]+d[2]*l*.55],[p[0]+d[0]*l,p[1]+d[1]*l+l*.10,p[2]+d[2]*l]],t=>r*(1-t*.94),{seg:6,n:4,k});
const nz=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);};
function parts(s){ const G=[],C=s.cara;
  // 頭胸部：1つの硬い筒。あたまと胸の境のみぞ、下は細い胸板
  const sec=(u,a)=>{ const c=Math.cos(a),si=Math.sin(a),end=Math.pow(Math.max(0,1-Math.pow(clamp((u-.80)/.2),2.4)),.5),lip=1-.10*smooth(.05,0,u); let w=pl(C.w,u)*lip*lerp(.35,1,end),h=(c>0?pl(C.h,u):pl(C.b,u))*lip*lerp(.30,1,end); const g=C.groove?C.groove*Math.exp(-(((u-.52-.10*Math.abs(si))/.022)**2))*smooth(-.4,.3,c):0; return[si*Math.pow(Math.abs(si),-.12)*(w-g)||0,(c>0?Math.pow(c,.86):-Math.pow(-c,.7))*h-g*(c>0?1:0)+(C.arch||0)*Math.sin(u*Math.PI),u*C.len]; };
  G.push(grid(C.nu||64,56,(u,v)=>sec(u,(v-.5)*TAU),{k:[0,0],wrap:true}));
  G.push(grid(6,24,(u,v)=>{const p=sec(0,(v-.5)*TAU);return[p[0]*(1-u*.9),p[1]*(1-u*.9),p[2]+.001];},{k:[10,0],wrap:true}));
  G.push(grid(8,28,(u,v)=>{const p=sec(1,(v-.5)*TAU),c=Math.cos(u*1.5708),m=(sec(1,0)[1]+sec(1,Math.PI)[1])/2;return[p[0]*c,m+(p[1]-m)*c,p[2]+Math.sin(u*1.5708)*C.w.at(-1)*.34];},{k:[0,0],wrap:true})); // 頭の先をふさぐ
  for(const c of s.chain)if(c.at){const a=c.at,d=nz(c.dir),r=c.r[0];G.push(tube([[a[0]*.75,a[1]-r*1.4,a[2]-r*9],[a[0]*.95,a[1]-r*.4,a[2]-r*4],[a[0],a[1],a[2]],[a[0]+d[0]*r*2.2,a[1]+d[1]*r*2.2,a[2]+d[2]*r*2.2]],t=>r*1.7*(1+.12*Math.cos(t*19))*Math.sqrt(clamp((1-t)/.12)+1e-6),{seg:9,n:16,k:[9,0]}));} // 細いひげの根元
  if(C.spines){ for(let i=0;i<C.spines;i++){ const u=.05+.84*((i*.61803)%1),a=((i*.7548776)%1*2-1)*1.75,p=sec(u,a),q=sec(u,a*1.001+.02),n=nz([p[0],p[1]*.9,0]);if(Math.abs(u-.52-.1*Math.abs(Math.sin(a)))<.045)continue; const big=u>.55?1:.62; G.push(cone(p,nz([n[0]*.55,n[1]*.55,.85]),.017*big*(1+.5*((i*.37)%1)),.0052*big,[8,0])); } }
  for(const S of [-1,1]){ const e=C.eye; if(C.horn)G.push(tube([[S*e[0]*.80,e[1]*.95,e[2]-.035],[S*e[0]*1.0,e[1]+.024,e[2]+.004],[S*e[0]*1.02,e[1]+.037,e[2]+.030],[S*e[0]*.92,e[1]+.042,e[2]+.054]],t=>.0135*(1-.90*t*t),{seg:9,n:14,k:[8,-1]}));
    G.push(tube([[S*e[0]*.45,e[1]*.72,e[2]-.012],[S*e[0]*.80,e[1]*.92,e[2]+.004],[S*e[0]*1.05,e[1]*1.0,e[2]+.010]],()=>e[3]*.62,{seg:9,n:6,k:[9,0]})); G.push(ball(S*e[0]*1.18,e[1]*1.02,e[2]+.013,e[3],[7,S],[1,1,1],18));
    // 口のまわりの、いちばん外の脚（あごの脚）
    const z=C.len; G.push(tube([[S*.018,-.040*C.m,z*.80],[S*.030,-.060*C.m,z*.92],[S*.024,-.052*C.m,z*1.05],[S*.013,-.036*C.m,z*1.02]],t=>.0085*C.m*(1-.62*t),{seg:7,n:16,k:[6,S]}));
    for(let k=0;k<5;k++){const h=s.legs[k].hip;G.push(ball(S*h[0]*.86,h[1]*.96,h[2],s.legs[k].r*1.55,[11,S],[1.35,.95,.95],10));} }
  if(C.rost)G.push(tube([[0,C.h.at(-1)*.72,C.len*.86],[0,C.h.at(-1)*.95+.004,C.len*1.02],[0,C.h.at(-1)*.95+.012,C.len*1.02+C.rost]],t=>.010*(1-t*.94),{seg:7,n:10,k:[8,0]}));
  // 腹の6つの輪：前の縁は、前の輪の中へもぐりこむ
  s.seg.forEach((q,i)=>{ const A=2.0,p=q.p,bn=BN.seg+i,R=(t,a)=>{const f=t>0?.955*Math.sqrt(Math.max(.02,1-(t/.78)**2)):lerp(.955,1.0,smooth(0,-.9,t))-.03*smooth(-1.02,-1.10,t),gr=s.ring?s.ring*Math.exp(-(((t+.46)/.05)**2)):0;return[Math.sin(a)*(q.w*f-gr),Math.cos(a)*(q.h*f-gr),t*p];};
    G.push(grid(22,34,(u,v)=>R(lerp(.62,-1.10,u),(v-.5)*2*A),{k:[1,bn],flip:true,j:(u,v)=>[lerp(.62,-1.10,u),(v-.5)*2]}));
    G.push(grid(8,12,(u,v)=>{const t=lerp(.45,-1.05,u),e=R(t,A*(v<.5?-1:1)),x=(v-.5)*2;return[Math.abs(e[0])*x,e[1]-q.h*.10*(1-x*x),t*p];},{k:[10,bn]}));
    if(i===5)G.push(grid(7,34,(u,v)=>{const e=R(-1.08,(v-.5)*2*A),c=Math.cos(u*1.5708);return[e[0]*c,e[1]*lerp(1,c,.9)-.1*q.h*(1-c),e[2]-Math.sin(u*1.5708)*p*.34];},{k:[1,bn],flip:true,j:(u,v)=>[-.78,(v-.5)*2]}));
    for(const S of [-1,1]){ const e=R(-.5,A); G.push(grid(10,8,(u,v)=>{const w=Math.pow(1-u,.75),z=lerp(-.10,-1.02,v*w+(1-w)*q.tip);return[S*(Math.abs(e[0])*(1.0+.07*Math.sin(u*2.6))),e[1]+q.h*.10-u*(q.pl+q.h*.10),z*p];},{k:[1,bn],j:(u,v)=>[-.5,1+u*.5]})); }
  });
  // 尾のうちわ：まん中の1枚と、左右2枚ずつ
  const blade=(len,wd,bn,o,sy=0)=>grid(20,16,(u,v)=>{const sh=o===0?Math.pow(Math.max(0,1-Math.pow(u,5)),.5)*lerp(.80,1.05,u):Math.pow(Math.sin(Math.PI*clamp(.10+u*.80)),.62)*lerp(.78,1.08,u),x=(v-.5)*2;return[x*wd*sh+sy*wd*.55*u,-.010*x*x+.004*Math.cos(x*9)*u*.35-.012*u*u,-u*len];},{k:[2,bn],j:(u,v)=>[u,(v-.5)*2]});
  G.push(blade(s.tel[0],s.tel[1],BN.tel,0)); [[1,.92],[1,1],[-1,.92],[-1,1]].forEach(([S,l],i)=>G.push(blade(s.fan[0]*l,s.fan[1]*(i%2?1.08:.92),BN.fan+i,1,-S)));
  // 脚：もも・すね・つま先。長さ 1 の筒で、表の側で長さを合わせる
  const link=(r0,r1,bow,kn,hook)=>grid(18,12,(U,v)=>{const u=.5-.5*Math.cos(U*Math.PI),a=v*TAU,w=lerp(r0,r1,Math.pow(u,hook?1.0:1.4))*Math.sqrt(clamp(Math.min(u,1-u)/.03)+1e-6)*(1+.22*smooth(.10,0,u)+.20*smooth(.92,1,u)*(hook?0:1));return[Math.cos(a)*w*.82,u,Math.sin(a)*w+bow*Math.sin(u*Math.PI)];},{k:[3,kn],wrap:true,flip:true});
  for(let j=0;j<10;j++){ const q=s.legs[j>>1],b=BN.leg+j*3; G.push(link(q.r,q.r*.80,0,b),link(q.r*.80,q.r*.52,0,b+1),link(q.r*.48,q.r*.07,q.r*.5,b+2,1)); if(q.pin)G.push(link(q.r*.40,q.r*.06,-q.r*.9,b+2,1)); }
  // 腹の下の、泳ぐための足
  for(let j=0;j<10;j++){ const q=s.plo; G.push(grid(9,8,(u,v)=>{const x=(v-.5)*2,w=q[1]*Math.pow(Math.sin(Math.PI*clamp(.12+u*.80)),.7);return[x*w,-u*q[0],.10*q[0]*x*x*u];},{k:[4,BN.plo+j],j:(u,v)=>[u,(v-.5)*2]})); }
  // 第2触角の太い付け根：3つの節ととげ
  const pd=s.ped; for(const S of [0,1]){ const b=BN.ped+S; [[0,.36,1.0,.95],[.33,.70,.94,.84],[.66,1.0,.82,.62]].forEach(([a,c,r0,r1])=>G.push(grid(12,14,(u,v)=>{const th=v*TAU,w=pd.r*lerp(r0,r1,u)*Math.sqrt(clamp(Math.min(u,1-u)/.10)+1e-6)*(1+.10*smooth(.75,1,u));return[Math.cos(th)*w,Math.sin(th)*w*.92,lerp(a,c,u)*pd.len];},{k:[5,b],wrap:true}))); if(pd.spines)for(let i=0;i<pd.spines;i++){const a=i*2.39996,z=.08+.82*((i*.61803)%1),r=pd.r*lerp(.95,.68,z)*.92,n=[Math.cos(a),Math.sin(a)*.92,0];G.push(cone([n[0]*r,n[1]*r,z*pd.len],nz([n[0]*.6,n[1]*.6,.8]),pd.r*.62,pd.r*.17,[8,b]));} if(pd.scale)G.push(grid(16,10,(u,v)=>{const x=(v-.5)*2,w=pd.scale*.17*Math.pow(Math.sin(Math.PI*clamp(.14+u*.84)),.6);return[(S?1:-1)*(pd.r*1.15+u*pd.r*.35)+x*w,-pd.r*.15-.10*x*x*w,u*pd.scale];},{k:[12,b],j:(u,v)=>[u,(v-.5)*2]})); }
  // ひげ：t は長さ方向（0〜1）。太さは体の座標の長さ
  s.chain.forEach((c,i)=>{ const n=c.nu||60; G.push(grid(n,6,(u,v)=>{const a=v*TAU,w=lerp(c.r[0],c.r[1],Math.pow(u,.7));return[Math.cos(a)*w,u,Math.sin(a)*w];},{k:[20,i],wrap:true,flip:true})); });
  return G; }
const EXTRA=/*glsl*/`uniform highp sampler2D tB;
vec3 bone(int b,vec3 p){int r=int(iC.z+.5);b*=3;vec4 q=vec4(p,1.);return vec3(dot(texelFetch(tB,ivec2(b,r),0),q),dot(texelFetch(tB,ivec2(b+1,r),0),q),dot(texelFetch(tB,ivec2(b+2,r),0),q));}
vec3 cpt(int c,int i){return texelFetch(tB,ivec2(${NB*3}+c*${NP}+clamp(i,0,${NP-1}),int(iC.z+.5)),0).xyz;}
vec3 whisk(int c,vec3 p){ float x=clamp(p.y,0.,1.)*${(NP-1).toFixed(1)},f;int i=min(int(x),${NP-2});f=x-float(i); vec3 a=cpt(c,i-1),b=cpt(c,i),d=cpt(c,i+1),e=cpt(c,i+2); if(i==0)a=b*2.-d; if(i==${NP-2})e=d*2.-b;
  vec3 q=.5*(2.*b+(d-a)*f+(2.*a-5.*b+4.*d-e)*f*f+(3.*b-a-3.*d+e)*f*f*f),t=normalize(.5*((d-a)+2.*(2.*a-5.*b+4.*d-e)*f+3.*(3.*b-a-3.*d+e)*f*f)+1e-9),n=normalize(cross(t,abs(t.y)>.92?vec3(1.,0.,0.):vec3(0.,1.,0.))),m=cross(n,t);
  float r=length(p.xz),far=distance(cameraPosition,instanceMatrix[3].xyz)/(projectionMatrix[1][1]*540.); // 遠くでも、細い線がちらつかない太さを残す
  return q+(n*p.x+m*p.z)/max(r,1e-6)*max(r*iB.x,far*.42); }
`;
// 群れの描き手：put で1匹ぶんの表を書き、flush でまとめて送る
export function buildEbi(r,s,n){ const data=new Float32Array(TW*4*n),tex=new THREE.DataTexture(data,TW,n,THREE.RGBAFormat,THREE.FloatType);tex.needsUpdate=true;
  const M=critter(parts(s),n,{id:'ebi'+s.id,turns:true,skin:s.skin,normal:`{ float kd=floor(vK.x+.5);if(kd<2.5||kd>4.5&&kd<5.5||kd>7.5&&kd<8.5){ vec3 q=vP;float a=nq(q*150.),b=nq(q*46.);float hh=${s.bump[0].toFixed(5)}*a+${s.bump[1].toFixed(5)}*b*b;if(kd>1.5&&kd<2.5)hh=.0007*cos(vK.w*46.+vK.z*4.*vK.w);float sc=length(dFdx(vViewPosition))/max(length(dFdx(vP)),1e-7);hh*=sc;vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition),r1=cross(Y,normal),r2=cross(normal,X);float dt=dot(X,r1);vec3 g=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);float fade=clamp(1.6-length(fwidth(q))*150.,0.,1.);normal=normalize(abs(dt)*normal-g*fade*faceDirection);nonPerturbedNormal=normal; } }`,phys:{clearcoat:s.coat??.45,clearcoatRoughness:.28,envMapIntensity:1.1},eps:.02,uniforms:{tB:{value:tex}},extra:EXTRA,move:`if(k.x>19.5)p=whisk(int(k.y+.5),p);else{ if(k.x>5.5&&k.x<6.5){float t=smoothstep(${(s.cara.len*.80).toFixed(3)},${(s.cara.len*1.05).toFixed(3)},p.z);p.y+=.012*t*sin(iA.x*2.1+k.y*1.3);p.x-=k.y*.010*t*(.5+.5*sin(iA.x*3.3+k.y));} p=bone(int(k.y>=0.&&(k.x<5.5||k.x>7.5&&k.x<8.5||k.x>9.5&&k.x<10.5||k.x>11.5&&k.x<12.5)?k.y+.5:0.),p);}`});
  const Id=new THREE.Matrix4(); M.own=1;M.tex=tex;
  M.put=(i,a,dt,floor,t)=>{ const e=a.e;if(!e)return; e.table(data,i*TW*4); M.body.setMatrixAt(i,Id.makeTranslation(e.P.x,e.P.y,e.P.z)); M.iA.setXYZW(i,t+a.seed*20,0,0,0);M.iB.setXYZW(i,e.L,0,0,0);M.iC.setXYZW(i,a.seed,a.tone,i,0); }; M.flush=()=>{tex.needsUpdate=true;};
  const d0=M.dispose;M.dispose=()=>{tex.dispose();d0();}; M.look=s.look; return M; }
