// 狙った生きものが、本当に画面に見えているか。描き終わった奥行きの絵から、体に沿った9か所を、芯と少し上の2段で読んで確かめる（待たずに読むので、画面は止まらない）
import * as THREE from 'three';
const M=9,N=M*2,_a=new THREE.Vector3(),_b=new THREE.Vector3();
export class Sight{
  constructor(app){ this.app=app;this.on=new URLSearchParams(location.search).get('sight')!=='0';this.hide=0;this.of=null;this.busy=false; const U=this.U={tD:{value:null},uP:{value:Array.from({length:N},()=>new THREE.Vector2())}};
    const m=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:U,depthTest:false,depthWrite:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`precision highp float;uniform sampler2D tD;uniform vec2 uP[${N}];out vec4 o;void main(){o=vec4(texture(tD,uP[int(gl_FragCoord.x)]).r);}`});
    this.rt=new THREE.WebGLRenderTarget(N,1,{type:THREE.FloatType,depthBuffer:false});this.sc=new THREE.Scene();const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;this.sc.add(q); }
  // a の体の上の点が、手前の物に隠れている割合（0〜1）。画面の外の点は、隠れた数に入れる。体をかすめて後ろが写った点は、数えない
  async probe(a){ const app=this.app,cam=app.cam,O=app.obs,D=app.pipe.main?.depthTexture; if(this.busy||!D||!a?.pos)return null; this.busy=true; const L=a.L,near=O.on&&O.a===a,p=near?O.pt:a.pos,r=near?O.rad*.55:L*.36,mid=near?0:app.S.hall.mid?.(a)||0,s=Math.sin(a.yaw||0),c=Math.cos(a.yaw||0),W=[];
    for(let k=0;k<2;k++)for(let i=0;i<M;i++){ if(near){const t=i/(M-1)*Math.PI*2;_a.set(cam.matrixWorld.elements[0],cam.matrixWorld.elements[1],cam.matrixWorld.elements[2]).multiplyScalar(i?Math.cos(t)*r:0);_b.set(0,(i?Math.sin(t)*r*.7:0)+k*r*.3,0);W.push(_a.clone().add(_b).add(p));} else {const t=(i-(M-1)/2)/((M-1)/2)*r,q=Math.cos(a.pitch||0);W.push(new THREE.Vector3(p.x+s*t*q,p.y+mid+Math.sin(a.pitch||0)*t+k*L*.16,p.z+c*t*q));} }
    const pr=cam.projectionMatrixInverse.clone(),far=[],off=[]; W.forEach((w,i)=>{_a.copy(w).applyMatrix4(cam.matrixWorldInverse);far[i]=-_a.z;_a.applyMatrix4(cam.projectionMatrix);off[i]=Math.abs(_a.x)>1||Math.abs(_a.y)>1||far[i]<0;this.U.uP.value[i].set(_a.x*.5+.5,_a.y*.5+.5);});
    this.U.tD.value=D;const R=app.r,o=R.getRenderTarget();R.setRenderTarget(this.rt);R.render(this.sc,cam);R.setRenderTarget(o);const z=new Float32Array(N*4);
    try{await R.readRenderTargetPixelsAsync(this.rt,0,0,N,1,z);}catch{this.busy=false;return null;} this.busy=false;
    const tol=near?Math.max(O.rad*1.3,L*.12):L*(a.c?.way==='perch'||a.c?.way==='rest'?.60:.32),st=i=>{if(off[i])return 1;_a.set(0,0,z[i*4]*2-1).applyMatrix4(pr);const d=-_a.z;return d<far[i]-tol?1:d>far[i]+L*.5+.02?.35:0;}; let h=0;for(let i=0;i<M;i++)h+=Math.min(st(i),st(i+M)); return h/M; }
  // 寄っている間、少しずつ確かめる。隠れていたら、まず角度を替え、それでもだめなら同じ種の別の一匹へ
  step(dt,turn){ const app=this.app,v=app.view,a=v.fish; if(!this.on||v.mode!=='fish'||!a||!app.S?.river||app.obs.still){this.of=null;return;} if(a!==this.of){this.of=a;this.hide=0;this.wait=1.1;this.tries=0;} if((this.wait-=dt)>0||this.busy)return; this.wait=.3; const f=app.obs.on?app.obs:app; this.probe(a).then(h=>{ if(h===null||v.fish!==a)return; this.last=h; this.hide=h>.55?this.hide+.3:Math.max(0,this.hide-.6); if(this.hide<.75)return; this.hide=0; const H=app.S.tank.shoal; (H.bad??=new Map()).set(a,app.time+9); if(this.tries++<1||H.by[a.id].length<2){const s=f.fo||0,o=[-.62,-.30,0,.30,.62].filter(x=>Math.abs(x-s)>.2);const z=app.S.tank.size[2]/2+1,sc=x=>H.seen(a,a.pos.x+x,a.pos.y+.05,z)-Math.abs(x)*.05;f.fo=o.sort((p,q)=>sc(q)-sc(p))[0];f.fs=5;this.wait=1.2;} else turn(H,a); }); }
  dispose(){this.rt.dispose();}
}
