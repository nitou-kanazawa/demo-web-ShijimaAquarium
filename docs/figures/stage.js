// 撮影台：アプリの本物のコードで作った蛇や生きものを、無地の台に置いて撮る（shoot.mjs から呼ぶ）
import * as THREE from 'three';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {Snake,NS} from '../../src/snake/snake.js';
import {Motion} from '../../src/snake/motion.js';
import {byId} from '../../src/snake/species.js';
import {rng,headSites,K as KIND} from '../../src/snake/headScales.js';
import {face} from '../../src/fauna/parts.js';
import * as frogM from '../../src/fauna/frog.js';
import {lizard} from '../../src/fauna/lizard.js';
import {butterfly,wingTex,FLY} from '../../src/fauna/wings.js';
import {school} from '../../src/fauna/fish.js';
import {ants} from '../../src/fauna/ground.js';
import {uTime} from '../../src/env/kit.js';
const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}); r.setClearColor(0,0); r.shadowMap.enabled=true; r.shadowMap.type=THREE.PCFShadowMap; r.toneMapping=THREE.NeutralToneMapping; r.toneMappingExposure=1.15; document.body.append(r.domElement);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const env=await new HDRLoader().loadAsync('/assets/h/forest_slope.hdr'); env.mapping=THREE.EquirectangularReflectionMapping;
const cam=new THREE.OrthographicCamera(); let W=800,H=400,scene,key,floor;
// 台を空にして、明かりと影の受け皿を置く。size: 主役の大きさ[m]
function stage(size,o_={}){ const {shadow=.20,ground}=o_; scene=new THREE.Scene(); scene.environment=env; scene.environmentIntensity=.6; key=new THREE.DirectionalLight(0xfff2dc,2.0); key.castShadow=true; key.shadow.mapSize.set(4096,4096); key.shadow.bias=-.0002; key.shadow.normalBias=size*.004; key.shadow.radius=5; scene.add(key,key.target); const fl=new THREE.DirectionalLight(0xdfe8ff,.7);fl.position.set(-1,.8,1);scene.add(fl); scene.userData.size=size;
  if(ground){const n=260,g=new THREE.PlaneGeometry(size*8,size*(o_.deep??.5),n*2,n/4|0);g.rotateX(-Math.PI/2);const P=g.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,ground(P.getX(i),P.getZ(i)));g.computeVertexNormals();floor=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xb7ab8c,roughness:1,envMapIntensity:.6}));} else {floor=new THREE.Mesh(new THREE.PlaneGeometry(size*20,size*20).rotateX(-Math.PI/2),new THREE.ShadowMaterial({opacity:shadow}));} floor.receiveShadow=true;scene.add(floor); return scene; }
// dir から見て、center を中心に、縦 height[m] を写す
function look(dir,center,height,w=W,h=H){ W=w;H=h;r.setPixelRatio(1);r.setSize(w,h,false);const s=scene.userData.size,c=V(...center),d=V(...dir).normalize();cam.position.copy(c).addScaledVector(d,s*12);cam.up.set(0,1,0);if(Math.abs(d.y)>.98)cam.up.set(0,0,-1);cam.lookAt(c);cam.top=height/2;cam.bottom=-height/2;cam.left=-height*w/h/2;cam.right=-cam.left;cam.near=s*.1;cam.far=s*40;cam.updateProjectionMatrix();cam.updateMatrixWorld(); key.position.copy(c).add(V(.45,1,.55).normalize().multiplyScalar(s*6));key.target.position.copy(c);key.target.updateMatrixWorld();const q=key.shadow.camera,e=height*w/h*.8;q.left=-e;q.right=e;q.top=e;q.bottom=-e;q.near=s*.5;q.far=s*14;q.updateProjectionMatrix(); }
const shot=()=>{r.render(scene,cam);return r.domElement.toDataURL('image/png');};
const proj=p=>{const q=V(...(p.toArray?p.toArray():p)).project(cam);return[(q.x*.5+.5)*W,(-q.y*.5+.5)*H];};
const flatMat=(c,o={})=>new THREE.MeshBasicMaterial({color:c,toneMapped:false,...o});
const dots=(pts,rad,c,top=true)=>{const I=new THREE.InstancedMesh(new THREE.SphereGeometry(1,16,12),flatMat(c,{depthTest:!top,transparent:top}),pts.length),m=new THREE.Matrix4();pts.forEach((p,i)=>I.setMatrixAt(i,m.compose(V(...p),new THREE.Quaternion(),V(1,1,1).multiplyScalar(Array.isArray(rad)?rad[i]:rad))));I.renderOrder=top?50:0;I.frustumCulled=false;scene.add(I);return I;};
const stick=(a,b,rad,c,top=true)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),l=d.length();const m=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,l,10),flatMat(c,{depthTest:!top,transparent:top}));m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.renderOrder=top?49:0;m.frustumCulled=false;scene.add(m);return m;};
// 蛇。mode: 'clay' 形だけ / 'relief' 鱗の凹凸まで / 'full' 色まで
const px=(...c)=>{const t=new THREE.DataTexture(new Uint8Array(c),1,1);t.needsUpdate=true;return t;}; const FN=px(128,128,255,140),GREY=px(168,154,124,255);
function snake(id,opt={},world={}){ const spec=byId(id),s=new Snake(r,spec,1); const w=Object.assign({support:()=>0,slope:()=>0,cost:()=>0},world); const m=new Motion(s,w,opt); scene.add(s.group); const U=s.U,keep={cb:U.tCB.value,ch:U.tCH.value,nb:U.tNB.value,nh:U.tNH.value}; return {s,m,spec,look(k){U.tCB.value=k==='full'?keep.cb:GREY;U.tCH.value=k==='full'?keep.ch:GREY;U.tNB.value=k==='clay'?FN:keep.nb;U.tNH.value=k==='clay'?FN:keep.nh;},run(t,f=30){for(let i=0;i<t*f;i++)m.update(1/f);}}; }
// 生きものへ渡す、台の上の世界
function world(hf=()=>0,o={}){ const g=new THREE.Group();scene.add(g);const av=(x,z,e)=>(hf(x,z)*2+hf(x+e,z)+hf(x-e,z)+hf(x,z+e)+hf(x,z-e))/6; return Object.assign({k:{},g,R:rng(o.seed??5),W:4,H:2,D:4,face,px:{value:900},surf:hf,ground:hf,top:hf,solid:(x,z,e)=>av(x,z,e),flat:av,high:(x,z,e)=>Math.max(hf(x,z),hf(x+e,z),hf(x-e,z)),avoid:()=>0,near:(p,q)=>{q?.set(0,0,0);return 9;},near2:()=>9,say(){},events:[],drop:(x,z)=>({p:V(x,hf(x,z),z),n:V(0,1,0)})},o); }
window.T={THREE,V,r,NS,stage,look,shot,proj,dots,stick,snake,world,flatMat,lizard,frogM,butterfly,wingTex,FLY,school,ants,uTime,headSites,KIND,rng,get scene(){return scene;},get floor(){return floor;},cam}; window.__ready=true;
// 背骨の i 番に沿った断面の輪（蛇）。t は頭長単位の位置
T.ring=(q,sm,c,w=1.5)=>{const s=q.s,HL=s.HL,D=s.data,i=Math.min(NS-1,Math.max(0,Math.round(sm/s.L*(NS-1)))),Q=new THREE.Quaternion(D[(NS+i)*4],D[(NS+i)*4+1],D[(NS+i)*4+2],D[(NS+i)*4+3]),P=V(D[i*4],D[i*4+1],D[i*4+2]),A=[],t=sm/HL;for(let k=0;k<=72;k++){const p=s.shape.point(t,(k/72-.5)*Math.PI*2);A.push(V(p[0]*HL*1.012,p[1]*HL*1.012,(p[2]+t)*HL).applyQuaternion(Q).add(P));}const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(A,true),72,w,6,true),flatMat(c));scene.add(o);return o;};
// 焼き付けた絵の一部を、そのまま写す（0〜1 の範囲）
T.map=(tex,u0,u1,v0,v1,w,h)=>{const sc=new THREE.Scene(),g=new THREE.PlaneGeometry(2,2),U=g.attributes.uv;[[u0,v1],[u1,v1],[u0,v0],[u1,v0]].forEach((a,i)=>U.setXY(i,...a));sc.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,toneMapped:false})));r.setSize(w,h,false);r.render(sc,new THREE.OrthographicCamera(-1,1,1,-1,-1,1));return r.domElement.toDataURL('image/png');};
