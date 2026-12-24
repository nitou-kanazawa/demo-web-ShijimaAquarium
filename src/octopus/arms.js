// 8本の腕の動き。骨が無いので、腕ごとに「面に沿って置いた形」を持ち、そこへ物理（長さ・重さ・ぶつかり・腕どうしの押し合い）で寄せていく
// 踏みかえは、根元から先へ波が伝わるように送る。先のほうは丸めて運び、着いてから、ほどく
import * as THREE from 'three'; import {lerp,clamp,smooth} from '../snake/shape.js'; import {rng} from '../snake/headScales.js'; import {ARM,NN,SN,RC,armR} from './body.js';
const V=THREE.Vector3,_n=new V(),_t=new V(),_p=new V(),_q=new THREE.Quaternion(),_m=new V(),_d=new V(),_r=new V(),_u=new V(),_g=new V(),SEG=SN.map((s,i)=>i?(s-SN[i-1])*ARM:0),RR=SN.map(armR);
export const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// 触れる面：床（岩をふくむ高さ）と、前のガラス
export class Ground{ constructor(h,{glass,W,D}){this.h=h;this.glass=glass;this.W=W;this.D=D;this.o={d:0,n:new V(),g:false};}
  ground(x,z){return this.h(x,z);}
  nrm(x,z,o,e=.007){const h=this.h;o.set(h(x-e,z)-h(x+e,z),2*e,h(x,z-e)-h(x,z+e));o.y=Math.max(o.y,2*e*.42);return o.normalize();}
  near(x,y,z,bias=0){ const o=this.o,g=this.glass-z; this.nrm(x,z,o.n);o.d=(y-this.h(x,z))*o.n.y;o.g=false; if(g<o.d-bias){o.d=g;o.n.set(0,0,-1);o.g=true;} return o; }
  put(p,l){ let o;for(let i=0;i<3;i++){o=this.near(p.x,p.y,p.z,this.b||0);p.addScaledVector(o.n,clamp(l-o.d,-.012,.016));}if(o.g)p.y=Math.max(p.y,this.h(p.x,p.z)+l);p.x=clamp(p.x,-this.W/2+.02,this.W/2-.02);p.z=Math.max(p.z,-this.D/2+.02);return o; } }
const arr=()=>new Float32Array(NN*3);
export class Arms{
  constructor(B,env,seed=1){ this.B=B;this.env=env;this.R=rng(seed*131+7);this.t=0;this.a=B.arms.map((b,k)=>({k,b,p:arr(),q:arr(),n:b.N,g:arr(),gn:arr(),f:arr(),fn:arr(),o:arr(),on:arr(),m:arr(),mn:arr(),tr:1,dur:1,stiff:1,mode:'foot',al:.3,base:new V(),dir:new V(),at:new V(),sd:k<4?1:-1,seed:this.R(),hold:0,wig:.3,cool:this.R()*1.5,tw:0,opt:{}})); this.free=0;this.first=true;this.busy=0; }
  // 腕の付け根と、まっすぐ外へ向かう向き
  root(a){ const {O,A,F,X}=this.B,c=Math.sin(a.b.th),d=Math.cos(a.b.th);a.dir.set(0,0,0).addScaledVector(X,c).addScaledVector(F,d);a.base.copy(O).addScaledVector(a.dir,RC);return a; }
  // 面に沿って、腕1本ぶんの道を引く。az=出ていく向き（面の上のベクトル） curl=先の巻き bend=全体の曲がり wave=うねり
  lay(a,dir,{curl=1,bend=0,wave=1,out=.05,tuck=0,roll=0,lead}={},P=a.f,N=a.fn){ const E=this.env,B=this.B; this.root(a); _p.copy(a.base);if(lead)_p.add(lead); E.b=.0;const o=E.put(_p,RR[0]*.62);_n.copy(o.n); _t.copy(dir).addScaledVector(_n,-dir.dot(_n));if(_t.lengthSq()<1e-6)_t.copy(a.dir);_t.normalize(); const sd=a.sd*(a.flip||1),w0=a.seed*20;
    for(let i=0;i<NN;i++){ const s=SN[i],r=RR[i]; if(i){ const k=sd*(bend*(1+2*s)+curl*(2.2*s+34*Math.pow(s,4.2))+tuck*7*smooth(.12,.35,s))+wave*(4.2*Math.sin(s*11+w0)+2.2*Math.sin(s*19+w0*2))*smooth(0,.25,s); _t.applyAxisAngle(_n,k*SEG[i]);_p.addScaledVector(_t,SEG[i]);_m.copy(_n);const o=E.put(_p,r*.60);_n.lerp(o.n,.65).normalize();_q.setFromUnitVectors(_m,_n);_t.applyQuaternion(_q).addScaledVector(_n,-_t.dot(_n)).normalize(); }
      P[i*3]=_p.x;P[i*3+1]=_p.y;P[i*3+2]=_p.z; const tw=(roll*sd)*smooth(.25,.7,s); _r.copy(_n);if(tw)_r.applyAxisAngle(_t,tw);N[i*3]=_r.x;N[i*3+1]=_r.y;N[i*3+2]=_r.z; } return a; }
  // 空中で丸めた形（踏みかえの途中・水の中）。dir=向き c=巻きの強さ
  coil(a,dir,up,{c=1,rise=.5,lead,sprd=0}={},P=a.m,N=a.mn){ this.root(a);_p.copy(a.base);if(lead)_p.add(lead);_t.copy(dir).addScaledVector(up,rise).normalize();_r.crossVectors(_t,up);if(_r.lengthSq()<1e-6)_r.copy(this.B.X);_r.normalize(); const y=(a.seed-.5)*.9; _r.applyAxisAngle(_t,y); for(let i=0;i<NN;i++){const s=SN[i];if(i){const k=-c*(3+30*Math.pow(s,1.6))*(s>.16?1:.4);_t.applyAxisAngle(_r,k*SEG[i]);_p.addScaledVector(_t,SEG[i]);} P[i*3]=_p.x;P[i*3+1]=_p.y;P[i*3+2]=_p.z;_n.crossVectors(_r,_t).normalize();if(!i&&_n.dot(up)<0)a.cs=-1;else if(!i)a.cs=1;N[i*3]=_n.x*a.cs;N[i*3+1]=_n.y*a.cs;N[i*3+2]=_n.z*a.cs;} }
  // 新しい場所へ踏みかえる
  step(a,dir,o={},dur=1.1){ a.o.set(a.p);a.on.set(a.n);a.opt=o;a.want=(a.want||new V()).copy(dir);this.lay(a,dir,o); this.env.near(a.base.x,a.base.y,a.base.z);_u.copy(this.env.o.n); this.coil(a,_g.copy(dir).normalize(),_u,{c:o.c??.55,rise:o.rise??.30,lead:o.lead}); for(let i=0;i<NN;i++){const j=i*3,h=.050*Math.sin(Math.min(1,SN[i]*1.6)*2.6),w=o.fly??.42;for(let m=0;m<3;m++)a.m[j+m]=lerp((a.o[j+m]+a.f[j+m])*.5+_u.getComponent(m)*h,a.m[j+m],w);} a.at.copy(a.base);if(o.lead)a.at.add(o.lead);a.tr=0;a.dur=dur;a.mode='foot';a.cool=.25+this.R()*.5; }
  // 床を離れた姿。fn(a,i,s,p,n) が形を決める
  float(a,fn,stiff=1){ a.mode='free';a.fn2=fn;a.stiff=stiff; }
  update(dt){ const {env:E,B}=this,h=Math.min(dt,.034);this.t+=h;const t=this.t; this.busy=0;
    for(const a of this.a){ this.root(a);const {p,q,g,gn,n,f,fn}=a; a.cool-=h; if(a.mode==='foot'){ if(a.tr<1){a.tr=Math.min(1,a.tr+h/a.dur);this.busy++;} const lead=.42,T=a.tr*(1+lead); for(let i=0;i<NN;i++){ const s=SN[i],j=i*3,u=clamp(T-lead*s),e=u*u*(3-2*u); if(e>=1||a.tr>=1){g[j]=f[j];g[j+1]=f[j+1];g[j+2]=f[j+2];gn[j]=fn[j];gn[j+1]=fn[j+1];gn[j+2]=fn[j+2];} else { const A=(1-e)*(1-e),M=2*e*(1-e),C=e*e;for(let m=0;m<3;m++){g[j+m]=A*a.o[j+m]+M*a.m[j+m]+C*f[j+m];gn[j+m]=A*a.on[j+m]+M*a.mn[j+m]+C*fn[j+m];} } }
        // 先のほうは、いつも少しだけ探っている
        const w=a.wig;if(w>0&&a.tr>=1)for(let i=0;i<NN;i++){const s=SN[i],k=smooth(.55,1,s)*w;if(k<=0)continue;const j=i*3,x=Math.sin(t*(.9+.5*a.seed)+a.seed*30-s*9),y=Math.sin(t*(.63+.3*a.seed)+a.seed*50-s*7);g[j]+=k*.030*x*k;g[j+2]+=k*.030*y*k;g[j+1]+=k*.030*Math.max(0,Math.sin(t*(.41+.3*a.seed)+a.seed*70-s*5)-.25);} }
      else for(let i=0;i<NN;i++)a.fn2(a,i,SN[i],g,gn,t);
      // 付け根は体に固定。床の足どりへは、弧を描いて下りる
      const S0=.30; _d.set(g[21]-a.base.x,g[22]-a.base.y,g[23]-a.base.z);const L=_d.length()||1e-6;_d.divideScalar(L); _t.copy(a.dir).multiplyScalar(.45).add(_d).normalize(); a.d0=(a.d0||_t.clone()).lerp(_t,this.first?1:1-Math.exp(-7*h)).normalize(); _u.copy(B.A).addScaledVector(a.d0,-B.A.dot(a.d0));if(_u.lengthSq()<.01)_u.copy(a.dir);_u.normalize();
      if(a.mode==='foot'){let m=1;while(SN[m]<S0)m++;const M=m*3;_m.set(g[M],g[M+1],g[M+2]);_g.set(g[M+3]-g[M],g[M+4]-g[M+1],g[M+5]-g[M+2]).normalize();const K=_m.distanceTo(a.base); for(let i=0;i<m;i++){const u=SN[i]/SN[m],u2=u*u,u3=u2*u,A=2*u3-3*u2+1,b=u3-2*u2+u,c=-2*u3+3*u2,d=u3-u2,j=i*3;for(let z=0;z<3;z++)g[j+z]=A*a.base.getComponent(z)+b*K*a.d0.getComponent(z)+c*_m.getComponent(z)+d*K*_g.getComponent(z);const w=smooth(.0,.8,u);for(let z=0;z<3;z++)gn[j+z]=lerp(_u.getComponent(z),gn[j+z],w);} }
      if(this.first){p.set(g);q.set(g);n.set(gn);} 
      // 物理
      const dr=Math.exp(-(a.mode==='free'?2.6:5.0)*h),gr=(a.mode==='free'?.25:.9)*h*h; const vk=Math.pow(a.mode==="foot"&&a.tr>=1?.45:a.mode==='free'?.955:.86,h*60);for(let i=2;i<NN;i++){const j=i*3,s=SN[i],k=1-Math.exp(-(a.tr<1?13:a.mode==='free'?lerp(11,4.5*(a.tip??1),Math.sqrt(s))*a.stiff:lerp(10,6,s))*h);for(let m=0;m<3;m++){const x=p[j+m],v=(x-q[j+m])*dr;q[j+m]=x;p[j+m]=x+v*vk+(g[j+m]-x)*k;}p[j+1]-=gr;} for(let m=0;m<3;m++){q[m]=p[m]=a.base.getComponent(m);q[3+m]=p[3+m]=a.base.getComponent(m)+a.d0.getComponent(m)*SEG[1];} }
    // 腕どうしの押し合い
    for(let k=0;k<8;k++)for(let l=k+1;l<8;l++){const P=this.a[k].p,Q=this.a[l].p; for(let i=6;i<NN;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],ri=RR[i];for(let j=6;j<NN;j++){const J=j*3,dx=x-Q[J],dz=z-Q[J+2];if(dx>.032||dx<-.032||dz>.032||dz<-.032)continue;const dy=y-Q[J+1],m=(ri+RR[j])*.80,d2=dx*dx+dy*dy+dz*dz;if(d2>m*m)continue;const d=Math.sqrt(d2)||1e-5,c=(m-d)/d*.28,up=(ri<RR[j]?1:-1)*(m-d)*.22;P[i*3]+=dx*c;P[i*3+1]+=dy*c+Math.max(0,up);P[i*3+2]+=dz*c;Q[J]-=dx*c;Q[J+1]-=dy*c-Math.max(0,-up);Q[J+2]-=dz*c;}}}
    for(const a of this.a){ const {p,n,gn,b}=a; const fr=a.mode==='free';for(let it=0;it<(fr?6:3);it++)for(let i=2;i<NN;i++){const j=i*3,o=j-3,dx=p[j]-p[o],dy=p[j+1]-p[o+1],dz=p[j+2]-p[o+2],d=Math.hypot(dx,dy,dz)||1e-6,L=clamp(d,SEG[i]*.86,SEG[i]*1.22),c=(L-d)/d,w=i<3?0:fr?.16:.35;p[j]+=dx*c*(1-w);p[j+1]+=dy*c*(1-w);p[j+2]+=dz*c*(1-w);p[o]-=dx*c*w;p[o+1]-=dy*c*w;p[o+2]-=dz*c*w;}
      // 宙で引っぱられた腕は、根元から順に、伸びの上限でぴんと止める（先が糸のように伸びるのを防ぐ）
      if(fr)for(let i=2;i<NN;i++){const j=i*3,o=j-3,dx=p[j]-p[o],dy=p[j+1]-p[o+1],dz=p[j+2]-p[o+2],d=Math.hypot(dx,dy,dz)||1e-6,L=SEG[i]*1.16;if(d>L){const c=L/d;p[j]=p[o]+dx*c;p[j+1]=p[o+1]+dy*c;p[j+2]=p[o+2]+dz*c;}}
      for(let i=2;i<NN;i++){const j=i*3,r=RR[i]*.60,x=p[j]=clamp(p[j],-E.W/2+.01,E.W/2-.01);let z=p[j+2];z=p[j+2]=clamp(z,-E.D/2+.01,E.glass-r);const o=E.near(x,p[j+1],z);if(!o.g&&o.d<r){const c=Math.min(r-o.d,.010);p[j]+=o.n.x*c;p[j+1]+=o.n.y*c;p[j+2]+=o.n.z*c;}}
      // 背中側の向き：ねらいへ、ゆっくり寄せる。根元は体に合わせる
      const kn=this.first?1:1-Math.exp(-7*h); for(let i=0;i<NN;i++){const j=i*3;let x=n[j]+(gn[j]-n[j])*kn,y=n[j+1]+(gn[j+1]-n[j+1])*kn,z=n[j+2]+(gn[j+2]-n[j+2])*kn;if(i<2){_u.copy(B.A).addScaledVector(a.d0,-B.A.dot(a.d0));if(_u.lengthSq()<.01)_u.copy(a.dir);_u.normalize();x=_u.x;y=_u.y;z=_u.z;}const l=Math.hypot(x,y,z);if(l>.05){n[j]=x/l;n[j+1]=y/l;n[j+2]=z/l;}}
      // 太さ：縮めば太く、伸びれば細く。力の波が、ときどき腕を通る
      for(let i=1;i<NN;i++){const j=i*3,o=j-3,d=Math.hypot(p[j]-p[o],p[j+1]-p[o+1],p[j+2]-p[o+2]),w=.055*Math.sin(SN[i]*17-t*2.1+a.seed*20)*smooth(.02,.2,SN[i])*(a.tr<1?1.6:.6);b.fat[i]+=(clamp(Math.sqrt(SEG[i]/Math.max(d,1e-5)),.86,1.14)+w-b.fat[i])*(this.first?1:.22);} b.fat[0]=1;
      // 描く位置：大きな動きにはそのまま付いていき、触れ合う所の細かな震えだけをならす
      const D=b.P;for(let i=0;i<NN;i++){const j=i*3,x=p[j]-D[j],y=p[j+1]-D[j+1],z=p[j+2]-D[j+2],d=Math.hypot(x,y,z),k=this.first||i<2?1:Math.min(1-Math.exp(-(5+d*2600)*h),(a.mode==='free'?7:lerp(2.2,3.2,SN[i]))*h/Math.max(d,1e-6));D[j]+=x*k;D[j+1]+=y*k;D[j+2]+=z*k;} }
    this.first=false; }
}
