// シェーダーの組み立てを待つと画面が固まる。使う前にまとめて裏で組み立て、待つ間も画面を動かす。
// 同じ書き方の材質は組み立て済みの物を使い回すので、返り値（片づけ）は、本物を使い終えてから呼ぶ
import * as THREE from 'three';
export const tick=()=>new Promise(f=>setTimeout(f));
export async function compileMats(r,L){ if(!L.length)return ()=>{}; const sc=new THREE.Scene(),g=new THREE.PlaneGeometry(),o=r.getRenderTarget(),t=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false}); for(const m of L){const q=new THREE.Mesh(g,m);q.frustumCulled=false;sc.add(q);} r.setRenderTarget(t);const p=r.compileAsync(sc,new THREE.Camera());r.setRenderTarget(o); await Promise.race([p,new Promise(f=>setTimeout(f,8000))]);t.dispose();g.dispose(); return ()=>L.forEach(m=>m.dispose()); }
