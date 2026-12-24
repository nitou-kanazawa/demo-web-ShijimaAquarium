import * as THREE from 'three';
import {SnakeShape,clamp,lerp,smooth} from './shape.js';
import {bakeSnake,NOISE} from './bake.js';

export const NS=640; // 背骨の標本数
const VDECL=/*glsl*/`
uniform sampler2D tSpine; uniform float uLen,uJaw; uniform vec2 uHinge; attribute float aS;
#ifdef HAS_JAW
attribute float aJ;
#endif
vec3 jawP(vec3 p){
#ifdef HAS_JAW
  float a=uJaw*aJ,c=cos(a),s=sin(a); vec2 d=p.yz-uHinge; p.yz=uHinge+vec2(c*d.x-s*d.y,s*d.x+c*d.y);
#endif
  return p;}
vec3 jawN(vec3 n){
#ifdef HAS_JAW
  float a=uJaw*aJ,c=cos(a),s=sin(a); n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z);
#endif
  return n;}
vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void spineAt(float s,out vec3 P,out vec4 Q,out vec2 S){ float x=clamp(s,0.,1.)*float(${NS-1}); int i=min(int(floor(x)),${NS-2}); float f=x-float(i);
  vec4 a=texelFetch(tSpine,ivec2(i,0),0),b=texelFetch(tSpine,ivec2(i+1,0),0),c=texelFetch(tSpine,ivec2(i,1),0),d=texelFetch(tSpine,ivec2(i+1,1),0),e=texelFetch(tSpine,ivec2(i,2),0),g=texelFetch(tSpine,ivec2(i+1,2),0);
  P=mix(a.xyz,b.xyz,f); Q=normalize(mix(c,d,f)); S=mix(e.xy,g.xy,f); }
`;
const VPOS=/*glsl*/`vec3 sP; vec4 sQ; vec2 sS; spineAt(aS,sP,sQ,sS);`;
const VTR=/*glsl*/`vec3 jp=jawP(position); vec3 transformed=sP+qrot(sQ,vec3(jp.x*sS.x,jp.y*sS.y,jp.z+aS*uLen));`;

export class Snake{
  constructor(renderer,spec,quality=1){
    this.spec=spec; const shape=this.shape=new SnakeShape(spec); this.L=shape.L; this.HL=shape.HL;
    this.group=new THREE.Group(); this.maps=bakeSnake(renderer,shape,quality);
    this.data=new Float32Array(NS*3*4); this.tSpine=new THREE.DataTexture(this.data,NS,3,THREE.RGBAFormat,THREE.FloatType); this.tSpine.minFilter=this.tSpine.magFilter=THREE.NearestFilter;
    const M=this.maps, ph=spec.phys;
    const U=this.U={tSpine:{value:this.tSpine},uLen:{value:this.L},tCB:{value:M.cB.texture},tNB:{value:M.nB.texture},tCH:{value:M.cH.texture},tNH:{value:M.nH.texture},uT:{value:this.L/this.HL},uNS:{value:1.0},uWet:{value:0},uWaterY:{value:-99},uJaw:{value:0},uHinge:{value:new THREE.Vector2(shape.lip(shape.lipEnd)*this.HL,-shape.lipEnd*this.HL)},uDebug:{value:0}};
    const mat=this.mat=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:1,metalness:0,specularIntensity:ph.spec??.5,iridescence:ph.irid??0,iridescenceIOR:1.35,iridescenceThicknessMaximum:420});
    mat.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,U);
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+VDECL+'attribute vec3 aTan; attribute vec2 aUvH; varying vec2 vUB,vUH; varying float vT_; varying vec3 vTan,vWp;')
       .replace('#include <beginnormal_vertex>',VPOS+`vec3 objectNormal=qrot(sQ,normalize(jawN(normal)/vec3(sS,1.))); vec3 oTan=qrot(sQ,normalize(jawN(aTan)*vec3(sS,1.)));
          vUB=uv; vUH=aUvH; vTan=normalize((modelViewMatrix*vec4(oTan,0.)).xyz); vT_=aS*uLen;`)
       .replace('#include <begin_vertex>',VTR+' vWp=(modelMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tCB,tNB,tCH,tNH; uniform float uNS,uWet,uWaterY,uHLm; varying vec2 vUB,vUH; varying float vT_; varying vec3 vTan,vWp;')
       .replace('#include <map_fragment>',/*glsl*/`float hm=1.-smoothstep(1.02,1.26,vT_/uHLm); vec4 nm=texture2D(tNB,vUB); vec3 cc=texture2D(tCB,vUB).rgb; if(hm>0.){ nm=mix(nm,texture2D(tNH,vUH),hm); cc=mix(cc,texture2D(tCH,vUH).rgb,hm);} 
          float cav=nm.b; float wet=max(uWet,1.-smoothstep(-.004,.03,vWp.y-uWaterY)); cc*=mix(1.,.72,wet); diffuseColor.rgb*=cc;`)
       .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(mix(nm.a+uRough,.13,wet*.75),.08,1.);')
       .replace('#include <normal_fragment_maps>',/*glsl*/`{ vec2 g=(nm.xy*2.-1.)*uNS; vec3 T=normalize(vTan-normal*dot(vTan,normal)); vec3 B=normalize(cross(normal,T))*faceDirection; normal=normalize(normal*sqrt(max(0.,1.-dot(g,g)*.98))+T*g.x*faceDirection-B*g.y*faceDirection); }`)
       .replace('#include <aomap_fragment>',/*glsl*/`{ float ao=mix(.42,1.,cav); reflectedLight.indirectDiffuse*=ao; reflectedLight.indirectSpecular*=mix(.25,1.,cav); reflectedLight.directSpecular*=mix(.35,1.,cav); reflectedLight.directDiffuse*=mix(.72,1.,cav);
          // 薄い鱗越しにわずかに光がにじむ
          reflectedLight.indirectDiffuse+=diffuseColor.rgb*pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.)*.05; }`);
      sh.uniforms.uHLm={value:this.HL}; sh.uniforms.uRough={value:ph.rough??0}; sh.fragmentShader=sh.fragmentShader.replace('uniform float uNS,','uniform float uRough,uNS,'); };
    mat.customProgramCacheKey=()=>'snake'; const hmat=this.hmat=mat.clone(); hmat.onBeforeCompile=mat.onBeforeCompile; hmat.defines={...hmat.defines,HAS_JAW:1}; hmat.side=THREE.DoubleSide; hmat.customProgramCacheKey=()=>'snakeHead';
    const dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}); dep.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U); sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+VDECL).replace('#include <begin_vertex>',VPOS+VTR);}; dep.customProgramCacheKey=()=>'snakeDepth'; const hdep=dep.clone(); hdep.onBeforeCompile=dep.onBeforeCompile; hdep.defines={...hdep.defines,HAS_JAW:1}; hdep.side=THREE.DoubleSide; hdep.customProgramCacheKey=()=>'snakeHeadDepth';
    const add=(g,mt=mat,dp=dep)=>{const m=new THREE.Mesh(g,mt);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.customDepthMaterial=dp;this.group.add(m);return m;};
    this.head=add(shape.mesh(THREE,shape.headRings(230),192,true),hmat,hdep); this.body=add(shape.mesh(THREE,shape.bodyRings(1500),96));
    this.normalMat=null;
    this.node=new THREE.Object3D(); this.node.matrixAutoUpdate=false; this.group.add(this.node);
    this.initEyes(); this.initTongue(); this.initMouth(U); if(spec.rattle) this.initRattle();
  }
  initEyes(){
    const e=this.shape.eye,HL=this.HL,sp=this.spec.eye; const U=this.eyeU={uI1:{value:new THREE.Vector3(...sp.iris)},uI2:{value:new THREE.Vector3(...sp.iris2)},uSz:{value:sp.size},uSlit:{value:sp.pupil==='slit'?1:0},uCloud:{value:0}};
    const m=this.eyeMat=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.09,clearcoat:1,clearcoatRoughness:.02,specularIntensity:.8,envMapIntensity:1.6});
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U); sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vD,vV;').replace('#include <begin_vertex>','#include <begin_vertex>\nvD=normalize(position); vV=normalize((inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position);');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vD,vV; uniform vec3 uI1,uI2; uniform float uSz,uSlit,uCloud;'+NOISE.replace('#define PI 3.14159265',''))
       .replace('#include <map_fragment>',/*glsl*/`
        vec3 d=normalize(vD); vec3 rv=refract(-normalize(vV),d,1./1.34); vec3 hit=d+rv*.22; vec2 q=hit.xy/.80; float r=length(q),a=atan(q.y,q.x);
        float dil=uSz; float pu; if(uSlit>.5){ float w=dil*.30*sqrt(max(0.,1.-pow(abs(q.y)/.80,2.))); pu=1.-ss(-.035,.035,abs(q.x)-w); if(abs(q.y)>.80)pu=0.; } else pu=1.-ss(-.03,.035,r-dil*.78);
        float fibre=vn(vec2(a*14.,r*3.))*.55+vn(vec2(a*37.+3.,r*7.))*.45; float fl=ss(.55,.8,vn(q*9.+4.));
        vec3 ir=mix(uI2,uI1,clamp(.35+.8*fibre-.45*ss(.55,1.,r)+.25*(1.-ss(dil*.7,dil*.7+.25,r)),0.,1.)); ir=mix(ir,uI2*.6,fl*.35);
        vec3 col=mix(ir,vec3(.004),pu); col*=1.-.80*ss(.86,1.12,r); col=mix(col,vec3(.42,.47,.52),uCloud*.7); diffuseColor.rgb=pow(col,vec3(2.2));`);};
    const g=new THREE.SphereGeometry(1,48,32); this.eyes=[1,-1].map(sd=>{const o=new THREE.Mesh(g,m); o.position.set(e.C[0]*sd*HL,e.C[1]*HL,e.C[2]*HL); o.scale.setScalar(e.R*HL*1.12); const N=new THREE.Vector3(e.N[0]*sd,e.N[1],e.N[2]); const x=new THREE.Vector3(0,1,0).cross(N).normalize(),y=N.clone().cross(x); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,N)); o.castShadow=false; o.userData={q:o.quaternion.clone(),sd}; this.node.add(o); return o;});
  }
  // 目玉のわずかな動き。頭が傾いても、縦長の瞳は立ったまま保たれる
  setGaze(roll,h,v){ for(const o of this.eyes){ _e.set(v,h*o.userData.sd,-roll*o.userData.sd); o.quaternion.copy(o.userData.q).multiply(_q2.setFromEuler(_e)); } }
  // 口の中：粘膜、歯、毒牙。閉じている間は描かない
  initMouth(U){
    const sp=this.spec,sh=this.shape,HL=this.HL,le=sh.lipEnd,mo=Object.assign({c:[.80,.52,.50],in:[.42,.13,.13],teeth:14},sp.mouth); const G=this.mouth=new THREE.Group(); G.visible=false; this.group.add(G);
    const m=this.mMat=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.34,specularIntensity:.55,side:THREE.DoubleSide,envMapIntensity:.7}); m.defines={...m.defines,HAS_JAW:1};
    m.onBeforeCompile=q=>{Object.assign(q.uniforms,U,{uA:{value:new THREE.Vector3(...mo.c)},uB:{value:new THREE.Vector3(...mo.in)}}); q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\n'+VDECL+'attribute vec3 aM;varying vec3 vM;').replace('#include <beginnormal_vertex>',VPOS+'vec3 objectNormal=qrot(sQ,jawN(normal));vM=aM;').replace('#include <begin_vertex>',VTR);
      q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vM;uniform vec3 uA,uB;uniform float uJaw;'+NOISE.replace('#define PI 3.14159265','')).replace('#include <map_fragment>',`float ax=abs(vM.y),dp=smoothstep(.42,.98,vM.x); vec3 cm=mix(uA,uB,dp); float ve=fb(vec2(vM.x*16.,vM.y*5.+vM.z*7.)); cm=mix(cm,cm*vec3(1.05,.74,.74),smoothstep(.42,.62,ve)*.5); cm*=.86+.28*fb(vec2(vM.x*50.,vM.y*20.)); cm=mix(cm,cm*vec3(1.08,.80,.80),smoothstep(.80,1.,ax)*.6);
        if(vM.z>.5){ vec2 gq=vec2((vM.x-.40)*7.,vM.y*7.5); float gl=length(gq*vec2(.8,1.)); cm=mix(cm,vec3(.035,.012,.012),1.-smoothstep(.30,.52,gl)); cm=mix(cm,cm*1.18,smoothstep(.5,.62,gl)*(1.-smoothstep(.72,.95,gl))); }
        cm*=mix(1.,.10,smoothstep(.70,1.,vM.x))*mix(.45,1.,smoothstep(0.,.5,uJaw)); diffuseColor.rgb=pow(cm,vec3(2.2));`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*(vM.z<.5?.17:.05)*vec3(1.,.80,.76)*smoothstep(1.,.35,vM.x);'); }; m.customProgramCacheKey=()=>'mouth';
    const me=new THREE.Mesh(sh.mouthMesh(THREE),m); me.frustumCulled=false; me.receiveShadow=true; G.add(me);
    // 歯：後ろへ反った細い円錐。頭の座標に置き、下の歯は下あごと一緒に動かす
    const cone=(len,r,bend)=>{const n=10,k=7,V=[],I=[];for(let i=0;i<=n;i++){const f=i/n,w=r*Math.pow(1-f,.8)+r*.02,z=-bend*len*f*f;for(let j=0;j<k;j++){const a=j/k*6.2832;V.push(Math.cos(a)*w,-len*f,Math.sin(a)*w+z);}}for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*k+j,b=i*k+(j+1)%k;I.push(a,b,a+k,b,b+k,a+k);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();return g;};
    const tm=new THREE.MeshPhysicalMaterial({color:0xefe6d2,roughness:.22,specularIntensity:.7}); this.up=new THREE.Group(); this.low=new THREE.Group(); this.up.visible=this.low.visible=false; this.node.add(this.up,this.low); this.low.position.set(0,U.uHinge.value.x,U.uHinge.value.y);
    const edge=t=>{const e=sh.point(t,sh.lipTh(Math.max(t,.004)));return[Math.abs(e[0]),e[1],e[2]];}; const n=mo.teeth; if(n){ const g=cone(HL*(mo.tl??.030),HL*.0052,.5); const M=new THREE.Object3D(); for(const lo of [0,1]){ const I=new THREE.InstancedMesh(g,tm,n*2+(lo?0:Math.ceil(n/2)*2)); let c=0; const put=(t,fx,s,sd)=>{const e=edge(t);M.position.set(sd*e[0]*fx*HL,(e[1]+(lo?-.004:.010)+(lo?0:.030*(1-fx)*3))*HL-(lo?U.uHinge.value.x:0),e[2]*HL-(lo?U.uHinge.value.y:0));M.rotation.set(lo?Math.PI-.25:.12,0,0);M.scale.set(lo?1:1,s,1);M.updateMatrix();I.setMatrixAt(c++,M.matrix);}; for(const sd of [1,-1])for(let i=0;i<n;i++){const f=i/(n-1);put(lerp(.05,le*.86,f),.86,lerp(1.15,.6,f),sd);if(!lo&&i%2===0)put(lerp(.14,le*.8,f),.52,.7,sd);} I.count=c; I.frustumCulled=false; (lo?this.low:this.up).add(I); } }
    // 毒牙：クサリヘビの仲間は上あごに畳まれていて、口を開くと起きる
    this.fangs=[]; if(mo.fang){ const F=mo.fang,g=cone(HL*F.len,HL*F.r,F.bend??.30),sg=new THREE.SphereGeometry(1,20,16),sm=new THREE.MeshPhysicalMaterial({color:new THREE.Color(...mo.c.map(v=>Math.pow(v*.96,2.2))),roughness:.32}); for(const sd of [1,-1]){ const e=edge(F.t),o=new THREE.Group(); o.position.set(sd*e[0]*F.x*HL,(e[1]+.052)*HL,-F.t*HL); const a=new THREE.Mesh(g,tm),b=new THREE.Mesh(sg,sm); b.scale.set(HL*F.r*2.5,HL*F.len*.34,HL*F.r*3.2); b.position.set(0,-HL*F.len*.10,-HL*F.r*.6); o.add(a,b); o.userData.fold=F.fold??0; this.up.add(o); this.fangs.push(o); } }
    this.up.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;}}); this.jawMax=mo.max??1.05; }
  // j: 0=閉 1=全開
  setJaw(j){ const on=j>.004; this.jaw=j; const a=j*this.jawMax; this.U.uJaw.value=a; this.mouth.visible=this.up.visible=this.low.visible=on; if(!on)return; this.low.rotation.x=a; for(const f of this.fangs)f.rotation.x=f.userData.fold*(1-smooth(.15,.75,j)); }
  initTongue(){
    const seg=26,rs=6,V=[],I=[]; for(let b=0;b<2;b++){const o=V.length/3; for(let i=0;i<=seg;i++)for(let j=0;j<rs;j++)V.push(0,0,0); for(let i=0;i<seg;i++)for(let j=0;j<rs;j++){const a=o+i*rs+j,c=o+i*rs+(j+1)%rs;I.push(a,c,a+rs,c,c+rs,a+rs);}}
    const g=this.tg=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(V),3)); g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(V.length),3)); g.setIndex(I);
    const c=this.spec.tongue,C=g.attributes.color; for(let b=0;b<2;b++)for(let i=0;i<=seg;i++)for(let j=0;j<rs;j++){const f=smooth(.45,.7,i/seg);C.setXYZ(b*(seg+1)*rs+i*rs+j,...[0,1,2].map(k=>Math.pow(lerp(c.c[k],c.tip[k],f),2.2)));}
    this.tongue=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32})); this.tongue.frustumCulled=false; this.tongue.visible=false; this.tongue.castShadow=true; this.node.add(this.tongue); this.tseg=seg;this.trs=rs;
    this.tz=[0,this.shape.lip(0)*this.HL-.001*this.HL,-.03*this.HL];
  }
  // e: 出ている長さ(0..1), bend: 上下の曲がり, fork: 先の開き
  setTongue(e,bend,fork=1){
    if(e<=.01){this.tongue.visible=false;return;} this.tongue.visible=true; const P=this.tg.attributes.position,HL=this.HL,Lt=this.spec.tongue.len*HL*e,seg=this.tseg,rs=this.trs;
    for(let b=0;b<2;b++){ let x=0,y=this.tz[1],z=this.tz[2]; const sd=b?1:-1; let a=0; for(let i=0;i<=seg;i++){ const f=i/seg, st=Lt/seg*(i?1:0); a=bend*Math.pow(f,1.2)*1.5; const sp=f>.55?(f-.55)/.45:0; const yw=sp*fork*.62; y+=Math.sin(a)*st*Math.cos(yw); z+=Math.cos(a)*st*Math.cos(yw); x+=sd*Math.sin(yw)*st;
      const w=HL*.013*(f<.55?1:lerp(.62,.10,sp))*(1), h=w*.55; for(let j=0;j<rs;j++){const q=j/rs*Math.PI*2; const lx=Math.cos(q)*w,ly=Math.sin(q)*h; P.setXYZ(b*(seg+1)*rs+i*rs+j,x+lx+(f<.55?0:sd*w*.45),y+ly*Math.cos(a),z-ly*Math.sin(a));} } }
    P.needsUpdate=true; this.tg.computeVertexNormals();
  }
  initRattle(){
    const n=this.spec.rattle.n,r0=this.shape.radius(this.L)*1.28,pts=[]; let z=0; this.rattle=new THREE.Group(); const m=new THREE.MeshPhysicalMaterial({color:0x8a7452,roughness:.42,specularIntensity:.5,sheen:.2});
    // 1節ごとに山が2つある、入れ子の殻
    for(let i=0;i<n;i++){ const r=r0*lerp(1,.62,i/(n-1)),h=r*1.05; pts.push([r*.80,z],[r*.98,z+h*.18],[r*1.0,z+h*.34],[r*.86,z+h*.50],[r*.90,z+h*.62],[r*.80,z+h*.80],[r*.62,z+h*.93]); z+=h*.93; }
    pts.push([r0*.35,z+r0*.12],[0,z+r0*.2]); const g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),40); g.scale(.72,1,1.08); g.rotateX(-Math.PI/2); g.computeVertexNormals();
    // 正中の溝
    const P=g.attributes.position; for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i);const k=Math.exp(-Math.pow(y/(r0*.16),2));P.setX(i,x*(1-.14*k));} g.computeVertexNormals();
    const o=new THREE.Mesh(g,m); o.castShadow=o.receiveShadow=true; o.frustumCulled=false; this.rattle.add(o); this.rattle.matrixAutoUpdate=false; this.group.add(this.rattle); this.rattleLen=z;
  }
  // 背骨を書き込む。P,U: 位置と上向き（NS*3）, SX,SY: 断面の伸縮（省略可）
  write(P,Up,SX,SY){
    const D=this.data,N=NS; let px=0,py=0,pz=0,pw=1; const m=_m,x=_x,y=_y,z=_z,q=_q;
    for(let i=0;i<N;i++){
      const a=Math.max(0,i-1)*3,b=Math.min(N-1,i+1)*3; z.set(P[a]-P[b],P[a+1]-P[b+1],P[a+2]-P[b+2]).normalize(); y.set(Up[i*3],Up[i*3+1],Up[i*3+2]); x.crossVectors(y,z); if(x.lengthSq()<1e-9)x.set(1,0,0); x.normalize(); y.crossVectors(z,x);
      m.makeBasis(x,y,z); q.setFromRotationMatrix(m); if(q.x*px+q.y*py+q.z*pz+q.w*pw<0){q.x*=-1;q.y*=-1;q.z*=-1;q.w*=-1;} px=q.x;py=q.y;pz=q.z;pw=q.w;
      const o=i*4; D[o]=P[i*3];D[o+1]=P[i*3+1];D[o+2]=P[i*3+2];D[o+3]=1; const o1=(N+i)*4; D[o1]=q.x;D[o1+1]=q.y;D[o1+2]=q.z;D[o1+3]=q.w; const o2=(2*N+i)*4; D[o2]=SX?SX[i]:1;D[o2+1]=SY?SY[i]:1;
      if(i===0){this.node.matrix.copy(m).setPosition(P[0],P[1],P[2]);this.node.matrixWorldNeedsUpdate=true;}
      if(i===N-1&&this.rattle){this.rattle.matrix.copy(m).setPosition(P[i*3],P[i*3+1],P[i*3+2]);this.rattle.matrixWorldNeedsUpdate=true;}
    }
    this.tSpine.needsUpdate=true;
  }
  headWorld(out=new THREE.Vector3(),f=.35){return out.set(0,0,-this.HL*f).applyMatrix4(this.node.matrix);}
  dispose(){this.maps.dispose();this.tSpine.dispose();this.group.traverse(o=>{o.geometry?.dispose();});this.mat.dispose();this.hmat.dispose();this.mMat.dispose();this.eyeMat.dispose();}
}
const _e=new THREE.Euler(),_q2=new THREE.Quaternion(),_m=new THREE.Matrix4(),_x=new THREE.Vector3(),_y=new THREE.Vector3(),_z=new THREE.Vector3(),_q=new THREE.Quaternion();
