// 魚の撮影台：本物のコードで作った魚を無地の台に置いて撮る（docs/figures/fish.mjs から使う）
import * as THREE from 'three';
import {FISH} from '../../src/river/species.js'; import {buildFishMesh} from '../../src/river/body.js'; import {hdr} from '../../src/env/kit.js';
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); r.toneMapping=THREE.NeutralToneMapping; r.toneMappingExposure=1.1; r.shadowMap.enabled=true; document.body.append(r.domElement);
const env=new THREE.PMREMGenerator(r).fromEquirectangular(await hdr('river_alcove')).texture;
const cache={};
// view: az=横から見る角度(0=左の横顔) el=見下ろし, at=体の位置, zoom, bend/amp/ph/pec/dor/gill/jaw
window.F={ids:Object.keys(FISH),shot(id,{w=900,h=420,az=0,el=.06,at=[0,0,-.06],span=1.42,ph=1,amp=.6,bend=0,pec=.55,dor=1,gill=0,jaw=0,bg=0x8a9a98}={}){ const sp=FISH[id],M=cache[id]??=buildFishMesh(r,sp,1); const s=new THREE.Scene(); s.background=new THREE.Color(bg); s.environment=env; s.environmentIntensity=.75; const k=new THREE.DirectionalLight(0xfff0d8,2.6);k.position.set(.6,2.2,.7);s.add(k); const f=new THREE.DirectionalLight(0xcfe4ff,.5);f.position.set(1,.1,.2);s.add(f); s.add(M.g);
  M.iA.setXYZW(0,ph,amp,bend,ph*2);M.iB.setXYZW(0,pec,dor,gill,jaw);M.iC.setXYZW(0,.3,1,0,0);M.iA.needsUpdate=M.iB.needsUpdate=M.iC.needsUpdate=true; M.body.setMatrixAt(0,new THREE.Matrix4());M.body.instanceMatrix.needsUpdate=true;
  const c=new THREE.PerspectiveCamera(20,w/h,.05,40),d=span/2/(Math.tan(10*Math.PI/180)*w/h),A=Math.PI/2+az; c.position.set(at[0]+Math.sin(A)*Math.cos(el)*d,at[1]+Math.sin(el)*d,at[2]+Math.cos(A)*Math.cos(el)*d);c.lookAt(...at); r.setSize(w,h); r.render(s,c); return r.domElement.toDataURL('image/png'); } };
window.__ready=true;
