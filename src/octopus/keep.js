// タコを水槽に置く時の、共通の部品：光の向きを肌へ渡す所と、観察モードで寄る所・腕の線
import * as THREE from 'three';
export function keep(S,tako){ const L=new THREE.Vector3(); S.k.upd.push(()=>{L.copy(S.key.position).sub(S.key.target.position).normalize();tako.U.uKey.value.copy(L);tako.U.uKeyC.value.copy(S.key.color).multiplyScalar(S.key.intensity/Math.PI);});
  // 近い方の目、いちばん手前の腕。線は腕の芯で、面に付いて支えている腕と、動かしている腕を色で分ける
  let eye=null,arm=null,was=''; const C0=tako.B.C,CN=C0.length/24,ap=(a,i,o)=>{o.set(0,0,0);let n=0;for(let j=-9;j<=9;j+=3){const k=i+j;if(k<0||k>=CN)continue;const q=(a.k*CN+k)*3,w=10-Math.abs(j);o.x+=C0[q]*w;o.y+=C0[q+1]*w;o.z+=C0[q+2]*w;n+=w;}return o.divideScalar(n);},oa=new THREE.Vector3(),ob=new THREE.Vector3(); const look={parts:[['eye','目'],['arm','腕'],['all','全身']],key:[['on','体を支えている腕'],['tail','動かしている腕'],['nose','体が通った跡']],
    at(part,o,cam){ if(part!==was){was=part;arm=null;} if(part==='eye'){let m=-9;for(const e of tako.eyes.e){const v=e.n.dot(oa.subVectors(cam.position,e.c).normalize())+(e===eye?.3:0);if(v>m){m=v;eye=e;}}o.copy(eye.c).addScaledVector(eye.n,.008);return .042;} const i=Math.round(CN*.45);if(!arm){let m=-9;for(const a of tako.arms.a){const z=ap(a,i,oa).z;if(z>m){m=z;arm=a;}}}ap(arm,i,o);return .10; },
    lines(L,C){ for(const a of tako.arms.a){const c=a.mode==='foot'&&a.tr>=1?C.on:C.tail,q=3;for(let i=q;i<CN;i+=q)L.add(ap(a,i-q,oa),ap(a,i,ob),c,.92,3.6-2.4*(i-q)/CN,3.6-2.4*i/CN);} } };
  return ()=>({look,g:tako.g,own:true,put(){},flush(){},body:{instanceMatrix:{}},iA:{},iB:{},iC:{},dispose(){tako.dispose();}}); }
