// タコの体の形：外套膜・頭・8本の腕・腕のあいだの膜・漏斗を、つなぎ目のない1枚の皮膚として、毎コマ組み立てる
// 腕は「節の位置と、背中側の向き」だけを受け取り、輪切りの形を沿わせる。法線は、出来た面から求める（だから、曲げても膜がたわんでも正しい陰影になる）
import * as THREE from 'three'; import {lerp,clamp,smooth} from '../snake/shape.js'; import {rng} from '../snake/headScales.js';
export const ARM=.62, R0=.0158, RT=.0008, RC=.0405, NN=40, ZE=.236, TAU=Math.PI*2; // 腕の長さ・根元と先の太さ・腕の付け根の輪の半径・節の数・体の長さ(m)
export const armR=s=>(R0-RT)*Math.pow(1-s,1.12)*(1+.10*Math.exp(-Math.pow((s-.16)/.10,2)))+RT;
// 節の間隔：根元は長く、先は短い（先ほど細かく巻くので）
export const SN=(()=>{const w=[];for(let i=0;i<NN-1;i++)w.push(lerp(1.5,.45,i/(NN-2)));const t=w.reduce((a,b)=>a+b),o=[0];for(const x of w)o.push(o[o.length-1]+x/t);o[NN-1]=1;return o;})();
export const NS=132, NW=5, NA=12, NO=8, NT=NW*2+NA, NB=NW*2+NO, RG=NT+NB+2, NV=NT*8, S0=.195, S1=.40; // S0まで膜が隣とつながり、S1で膜が終わる
const SR=[];for(let i=0;i<=NS;i++){const x=i/NS;SR.push(lerp(x,1-Math.pow(1-x,1.45),.62));} { let b=0;SR.forEach((s,i)=>{if(Math.abs(s-S0)<Math.abs(SR[b]-S0))b=i;});SR[b]=S0; }
const Z1=.024; // ここより下は、腕の付け根へなめらかにつなぐ
export const EYE={z:.0465,phi:1.22,r:.0134,d:.0372}; // 目の場所：軸の上の高さ・背中の真ん中からの角度・玉の半径・軸からの距離
export const eyeDir=(s,o=new THREE.Vector3())=>o.set(s*Math.sin(EYE.phi),Math.cos(EYE.phi),.16).normalize();
const headR=(z,k)=>{const Z=[.0,.024,.040,.052,.062,.075],A=k?[.034,.0345,.0325,.0295,.0270,.0250]:[.036,.0365,.0350,.0305,.0275,.0255];let i=0;while(i<4&&z>Z[i+1])i++;const t=clamp((z-Z[i])/(Z[i+1]-Z[i]));return lerp(A[i],A[i+1],t*t*(3-2*t));};
// まっすぐ立てた体の面。x=右 y=背 z=先へ。u は 0..1 の道のり、f=輪の角度（0が背）
function trunk(q,f){ const lip=smooth(1.05,1.75,Math.abs(f)),sf=Math.sin(f),cf=Math.cos(f); const head=(z)=>{const a=headR(z,0),b=headR(z,1);return[a*sf,b*cf,z];};
  const man=t=>{const z=lerp(.0615,ZE,t),k=Math.pow(Math.max(0,Math.sin(Math.PI*(.205+.795*Math.pow(t,1.12)))),.52),a=.0535*k,b=.0485*k*(cf<0?.94:1);return[a*sf,b*cf-.004*Math.sin(Math.PI*t),z];};
  const Q1=.34,Q2=.44; // 頭 → ふちの折り返し → 外套膜
  const P=(()=>{ if(q<Q1){const t=q/Q1;return head(lerp(Z1,.074,t));} if(q<Q2){const t=(q-Q1)/(Q2-Q1),a=head(.074),b=man(0),c=Math.sin(t*Math.PI);const e=t*t*(3-2*t);return[lerp(a[0],b[0],e)+sf*.0016*c,lerp(a[1],b[1],e)+cf*.0016*c,lerp(.074,.0615,t)-.0035*c];} const t=(q-Q2)/(1-Q2);return man(1-Math.pow(1-t,1.55)); })();
  const N=(()=>{ if(q<Q1){const t=q/Q1;return head(lerp(Z1,.056,t));} if(q<Q2){const t=(q-Q1)/(Q2-Q1),a=head(.056),b=man(.045),e=t*t*(3-2*t);return[lerp(a[0],b[0],e),lerp(a[1],b[1],e),lerp(.056,b[2],t)];} const t=(q-Q2)/(1-Q2);return man(lerp(.045,1,1-Math.pow(1-t,1.55))); })();
  return[lerp(N[0],P[0],lip),lerp(N[1],P[1],lip),lerp(N[2],P[2],lip)]; }
const NK=9, NU=118; // つなぎの段・体の段
export class Body{
  constructor({seed=3}={}){ const R=this.R=rng(seed*97+5); this.arms=Array.from({length:8},(_,k)=>({k,P:new Float32Array(NN*3),N:new Float32Array(NN*3),th:(k+.5)*Math.PI/4,fat:new Float32Array(NN).fill(1)}));
    // 体の向き：O=口の場所 A=頭のてっぺんへ F=前(背の側) X=右。M=外套膜の向き
    this.O=new THREE.Vector3(0,.05,0);this.A=new THREE.Vector3(0,1,0);this.F=new THREE.Vector3(0,0,1);this.X=new THREE.Vector3(1,0,0);this.M=new THREE.Vector3(0,1,0); this.breath=0;this.lid=[0,0];this.pap=0;this.squeeze=0;this.billow=0;this.fun={x:.35,y:-.1,open:.5};this.t=0; this.slack=new Float32Array(8);
    const nA=8*(NS+1)*RG,nB=(NK+NU+1)*NV,NF=14,NR=16,nF=(NF+1)*(NR+1),NM=7,MV=8*(NB+1),nM=(NM+1)*MV; this.oB=nA;this.oF=nA+nB;this.oM=nA+nB+nF;this.NM=NM;this.MV=MV;this.NF=NF;this.NR=NR;const n=this.n=nA+nB+nF+nM; this.pos=new Float32Array(n*3);this.nor=new Float32Array(n*3);this.st=new Float32Array(n);
    // 変わらない情報：[部分, 道のり, 口の側かどうか, 光の通しやすさ]
    const K=this.K=new Float32Array(n*4),I=[],W=[]; const id=(k,i,j)=>(k*(NS+1)+i)*RG+j;
    for(let k=0;k<8;k++)for(let i=0;i<=NS;i++)for(let j=0;j<RG;j++){const top=j<=NT,q=top?j/NT:(j-NT-1)/NB,s=SR[i],wb=top?(j<NW?1-j/NW:j>NT-NW?(j-NT+NW)/NW:0):((j-NT-1)<NW?1-(j-NT-1)/NW:(j-NT-1)>NB-NW?((j-NT-1)-NB+NW)/NW:0); K.set([1,s,top?0:1,clamp(Math.max(wb*smooth(S1,S0*.6,s)*.9,smooth(.45,1,s)*.8))],id(k,i,j)*4);}
    for(let k=0;k<8;k++)for(let i=0;i<NS;i++)for(let j=0;j<RG;j++){ const e=(j===NT||j===RG-1); if(e&&SR[i+1]<S0)continue; const a=id(k,i,j),b=id(k,i+1,j),c=id(k,i,(j+1)%RG),d=id(k,i+1,(j+1)%RG);I.push(a,b,c,c,b,d); }
    for(let k=0;k<8;k++){ const o=(k+1)%8; for(let i=0;i<=NS&&SR[i]<=S0+1e-6;i++){W.push(id(k,i,NT),id(o,i,0));W.push(id(k,i,NT+1),id(o,i,RG-1));} }
    // 体の網。0段めは腕の付け根と同じ点
    const bid=(i,c)=>nA+i*NV+((c%NV)+NV)%NV; for(let i=0;i<NK+NU;i++)for(let c=0;c<NV;c++){const a=bid(i,c),b=bid(i+1,c),d=bid(i,c+1),e=bid(i+1,c+1);I.push(a,d,b,d,e,b);} for(let c=0;c<NV;c++){const k=Math.floor(c/NT),j=c%NT;W.push(bid(0,c),id(k,0,j));}
    this.tip=nA+(NK+NU)*NV;
    const fid=(i,j)=>this.oF+i*(NR+1)+j; for(let i=0;i<NF;i++)for(let j=0;j<NR;j++)I.push(fid(i,j),fid(i,j+1),fid(i+1,j),fid(i,j+1),fid(i+1,j+1),fid(i+1,j)); for(let i=0;i<=NF;i++){W.push(fid(i,0),fid(i,NR));for(let j=0;j<=NR;j++)K.set([2,i/NF,0,.25],fid(i,j)*4);}
    { const mid=(i,c)=>this.oM+i*MV+(c%MV); for(let i=0;i<=NM;i++)for(let c=0;c<MV;c++){K.set([3,i/NM,1,.05],mid(i,c)*4);if(i<NM)I.push(mid(i,c),mid(i+1,c),mid(i,c+1),mid(i,c+1),mid(i+1,c),mid(i+1,c+1));} for(let c=0;c<MV;c++){const k=Math.floor(c/(NB+1)),j=c%(NB+1);W.push(mid(0,c),id(k,0,RG-1-j));} } this.idx=new Uint32Array(I);this.weld=new Uint32Array(W);
    // 列の角度：付け根では腕の区切りどおり、頭では目のまわりに集める
    const den=f=>1+2.4*Math.exp(-Math.pow((Math.abs(f)-EYE.phi)/.30,2)),cum=[0];const NQ=2000;for(let i=0;i<NQ;i++)cum.push(cum[i]+den(-Math.PI+TAU*(i+.5)/NQ));const inv=x=>{x=x*cum[NQ];let a=0,b=NQ;while(b-a>1){const m=(a+b)>>1;cum[m]<=x?a=m:b=m;}return -Math.PI+TAU*(a+(x-cum[a])/(cum[b]-cum[a]))/NQ;};
    this.colF=c=>{const f=c/NV;return inv((f+.5)%1);}; // 列0＝背の真ん中から、右回り
    // 段の配り：目のまわりを細かく
    const du=u=>1+2.6*Math.exp(-Math.pow((u-.137)/.10,2))+.9*Math.exp(-Math.pow((u-.40)/.05,2)),cu=[0];for(let i=0;i<NQ;i++)cu.push(cu[i]+du((i+.5)/NQ));const inu=x=>{x*=cu[NQ];let a=0,b=NQ;while(b-a>1){const m=(a+b)>>1;cu[m]<=x?a=m:b=m;}return(a+(x-cu[a])/(cu[b]-cu[a]))/NQ;};
    const m=(NU+1)*NV;this.b0=new Float32Array(m*3);this.dB=new Float32Array(m*3);this.dL=new Float32Array(m*3);this.dP=new Float32Array(m*3);this.dS=new Float32Array(m*3);
    // 突起：目の上に角のようなもの、外套膜にひし形の4つ、あとは不ぞろいに
    const pp=[];for(const s of [-1,1]){pp.push([s*.62,.052,.0044,.0105],[s*.86,.060,.0032,.0060],[s*.45,.046,.0030,.0050]);} pp.push([0,.105,.0065,.0085],[.62,.135,.0060,.0080],[-.62,.135,.0060,.0080],[0,.170,.0060,.0080]);for(let i=0;i<150;i++){const f=(R()*2-1)*2.3,z=lerp(.03,.225,R());if(pp.some(p=>Math.hypot((p[0]-f)*.045,p[1]-z)<.008))continue;pp.push([f,z,lerp(.0022,.0042,R()),lerp(.0015,.0050,R()*R())]);}
    const e=new THREE.Vector3(),p=new THREE.Vector3(),q=new THREE.Vector3();
    for(let i=0;i<=NU;i++)for(let c=0;c<NV;c++){ const u=inu(i/NU),f=this.colF(c),o=(i*NV+c)*3,b=trunk(u,f); p.set(...b); let lx=0,ly=0,lz=0;
      for(const s of [-1,1]){ eyeDir(s,e);const cx=e.x*EYE.d,cy=e.y*EYE.d,cz=EYE.z; q.set(p.x-cx,p.y-cy,p.z-cz);let h=q.dot(e);const px=q.x-e.x*h,py=q.y-e.y*h,pz=q.z-e.z*h; if(h<-.012)continue; const rho=Math.hypot(px,py*1.0,pz*1.06); if(rho>.036)continue; const pv=py*Math.cos(EYE.phi)*0+pz,rl=Math.hypot(Math.hypot(px,py)*.88,(pv-.0004)*(pv>0?1.42:1.16)); // ふくらみ → まぶたのふち → 目のくぼみ
        const mound=(.0142-.5*rho*rho/.0180)*smooth(.036,.015,rho)+h*smooth(.010,.034,rho),k=smooth(.034,.018,rho),h1=lerp(h,Math.max(h,mound),k); const ball=rho<EYE.r?Math.sqrt(EYE.r*EYE.r-rho*rho):0; const lidOut=ball+.0016*smooth(.0150,.0080,rho),RL=.0088; const H=Math.max(h1,rho<EYE.r?lidOut:-1),rim=.0012*Math.exp(-Math.pow((rl-RL-.0010)/.0011,2))-.0010*Math.exp(-Math.pow((rl-RL-.0042)/.0013,2)); const open=lerp(H+rim,ball-.0065,smooth(RL+.0002,RL-.0011,rl)),shut=Math.max(H,ball+.0011)+.00035*Math.exp(-Math.pow((pz+.0022+.06*px)/.0009,2))*-1.6; p.x+=e.x*(open-h);p.y+=e.y*(open-h);p.z+=e.z*(open-h); if(rl<RL+.003){lx=e.x*(shut-open);ly=e.y*(shut-open);lz=e.z*(shut-open);} }
      this.b0.set([p.x,p.y,p.z],o);this.dL.set([lx,ly,lz],o); const w=smooth(.052,.080,p.z)*smooth(ZE,ZE-.05,p.z)+.35*smooth(.09,.14,p.z)*smooth(ZE,ZE-.02,p.z),r=Math.hypot(p.x,p.y)||1e-6; this.dB.set([p.x*w,p.y*w*1.15,(p.z-.062)*.04*w],o); this.dS.set([p.x*w,p.y*w*.9,-(p.z-.062)*.10],o);
      let h=0;for(const [pf,pz,pr,ph] of pp){const df=Math.atan2(Math.sin(f-pf),Math.cos(f-pf))*r,dz=p.z-pz,d=Math.hypot(df,dz)/pr;if(d<2.6)h+=ph*Math.exp(-d*d*1.4)*(1+.35*Math.cos(Math.atan2(dz,df)*3+pf*20)*Math.min(1,d));} const nz=p.z>.17?(p.z-.17)*8:0,l=Math.hypot(p.x/r,p.y/r,nz);this.dP.set([p.x/r/l*h,p.y/r/l*h,nz/l*h],o);
      K.set([0,p.z/ZE,0,.10],(nA+(i+NK)*NV+c)*4); }
    for(let i=0;i<NK;i++)for(let c=0;c<NV;c++)K.set([0,.05*i/NK,0,.12],(nA+i*NV+c)*4);
    // 腕の輪ごとの、節からの補間の重み
    this.rows=SR.map(s=>{let i=0;while(i<NN-2&&s>SN[i+1])i++;const t=(s-SN[i])/(SN[i+1]-SN[i]),t2=t*t,t3=t2*t;const w=[-.5*t+t2-.5*t3,1-2.5*t2+1.5*t3,.5*t+2*t2-1.5*t3,-.5*t2+.5*t3],d=[-.5+2*t-1.5*t2,-5*t+4.5*t2,.5+4*t-4.5*t2,-t+1.5*t2],g=(SN[i+1]-SN[i])*ARM;return{i:[Math.max(0,i-1),i,i+1,Math.min(NN-1,i+2)],w,d:d.map(x=>x/g),s,r:armR(s)};});
    this.C=new Float32Array(8*(NS+1)*3);this.T=new Float32Array(8*(NS+1)*3);this.U=new Float32Array(8*(NS+1)*3);this.V=new Float32Array(8*(NS+1)*3);this.Kv=new Float32Array(8*(NS+1)*3);this.Ra=new Float32Array(8*(NS+1));
    const NJ=[];for(let j=0;j<RG;j++){ const top=j<=NT,a=top?Math.PI*(1-j/NT):-Math.PI*(j-NT-1)/NB; let b; if(top)b=j<NW?Math.PI:j>NT-NW?0:Math.PI*(1-(j-NW)/NA);else{const h=j-NT-1;b=h<NW?0:h>NB-NW?-Math.PI:-Math.PI*(h-NW)/NO;} const sec=a=>{const c=Math.cos(a),s=Math.sin(a);return s>=0?[c,s*.96]:[Math.sign(c)*Math.pow(Math.abs(c),.72),-.66*Math.pow(-s,.62)];}; const q=top?(j<NW?1-j/NW:j>NT-NW?(j-NT+NW)/NW:0):((j-NT-1)<NW?1-(j-NT-1)/NW:(j-NT-1)>NB-NW?((j-NT-1)-NB+NW)/NW:0); const right=top?j>NT/2:(j-NT-1)<NB/2; NJ.push({a:sec(a),b:sec(b),q,sg:right?1:-1,top}); } this.NJ=NJ;
    this.sp={c:new Float32Array(65*3),d:new Float32Array(65*3),x:new Float32Array(65*3),y:new Float32Array(65*3)}; this.rest=null; }
  // 8本をまっすぐ広げた姿。模様はこの姿の場所で決まるので、動いても皮膚に貼りついたままになる
  makeRest(){ const keep=[this.O.clone(),this.A.clone(),this.F.clone(),this.X.clone(),this.M.clone()]; this.O.set(0,0,0);this.A.set(0,1,0);this.F.set(0,0,1);this.X.set(1,0,0);this.M.set(0,1,0); for(const a of this.arms){const c=Math.sin(a.th),d=Math.cos(a.th);for(let i=0;i<NN;i++){const l=RC+SN[i]*ARM;a.P.set([c*l,-.004*0,d*l],i*3);a.N.set([0,1,0],i*3);}} this.build(null);this.rest=new Float32Array(this.pos);this.restN=new Float32Array(this.nor); [this.O,this.A,this.F,this.X,this.M].forEach((v,i)=>v.copy(keep[i])); }
  // 体の軸：口から頭へは A、首のあたりで M へ曲がる
  spine(){ const {c,d,x,y}=this.sp,{O,A,M,X}=this;let cx=O.x,cy=O.y,cz=O.z,px=X.x,py=X.y,pz=X.z;const h=.26/64; for(let i=0;i<=64;i++){const z=i*h,k=smooth(.022,.105,z);let dx=lerp(A.x,M.x,k),dy=lerp(A.y,M.y,k),dz=lerp(A.z,M.z,k);const l=Math.hypot(dx,dy,dz)||1e-6;dx/=l;dy/=l;dz/=l; const e=px*dx+py*dy+pz*dz;px-=dx*e;py-=dy*e;pz-=dz*e;const m=Math.hypot(px,py,pz)||1e-6;px/=m;py/=m;pz/=m; const o=i*3;c[o]=cx;c[o+1]=cy;c[o+2]=cz;d[o]=dx;d[o+1]=dy;d[o+2]=dz;x[o]=px;x[o+1]=py;x[o+2]=pz; y[o]=py*dz-pz*dy;y[o+1]=pz*dx-px*dz;y[o+2]=px*dy-py*dx; cx+=dx*h;cy+=dy*h;cz+=dz*h;} // y=背の向き
    const s=(y[0]*this.F.x+y[1]*this.F.y+y[2]*this.F.z)<0?-1:1;if(s<0)for(let i=0;i<y.length;i++)y[i]=-y[i]; }
  // まっすぐな体での場所を、いまの体での場所にする
  at(px,py,pz,o){ const {c,d,x,y}=this.sp,u=clamp(pz/.26*64,0,63.999),i=Math.floor(u),t=u-i,a=i*3,b=a+3; for(let n=0;n<3;n++)o[n]=c[a+n]+(c[b+n]-c[a+n])*t+px*(x[a+n]+(x[b+n]-x[a+n])*t)+py*(y[a+n]+(y[b+n]-y[a+n])*t); return o; }
  dir(px,py,pz,z,o){ const {d,x,y}=this.sp,i=Math.round(clamp(z/.26*64,0,64))*3;return o.set(x[i]*px+y[i]*py+d[i]*pz,x[i+1]*px+y[i+1]*py+d[i+1]*pz,x[i+2]*px+y[i+2]*py+d[i+2]*pz); }
  build(env){ const {pos,st,C,T,U,V,Kv,Ra,rows,NJ,arms}=this,t=this.t; this.spine();
    // 腕の芯と向き
    for(let k=0;k<8;k++){ const a=arms[k],P=a.P,N=a.N,F=a.fat; for(let i=0;i<=NS;i++){ const q=rows[i],o=(k*(NS+1)+i)*3; let cx=0,cy=0,cz=0,tx=0,ty=0,tz=0,ux=0,uy=0,uz=0,f=0; for(let m=0;m<4;m++){const I=q.i[m]*3,w=q.w[m],d=q.d[m];cx+=P[I]*w;cy+=P[I+1]*w;cz+=P[I+2]*w;tx+=P[I]*d;ty+=P[I+1]*d;tz+=P[I+2]*d;} { const I=q.i[1]*3,J=q.i[2]*3,w=q.w[2]+q.w[3]+0,v=clamp(w);ux=N[I]*(1-v)+N[J]*v;uy=N[I+1]*(1-v)+N[J+1]*v;uz=N[I+2]*(1-v)+N[J+2]*v;f=F[q.i[1]]*(1-v)+F[q.i[2]]*v; }
        let l=Math.hypot(tx,ty,tz)||1e-6;tx/=l;ty/=l;tz/=l;const e=ux*tx+uy*ty+uz*tz;ux-=tx*e;uy-=ty*e;uz-=tz*e;const m=Math.hypot(ux,uy,uz)||1e-6;ux/=m;uy/=m;uz/=m; C[o]=cx;C[o+1]=cy;C[o+2]=cz;T[o]=tx;T[o+1]=ty;T[o+2]=tz;U[o]=ux;U[o+1]=uy;U[o+2]=uz; V[o]=uy*tz-uz*ty;V[o+1]=uz*tx-ux*tz;V[o+2]=ux*ty-uy*tx; Ra[k*(NS+1)+i]=q.r*f; } // V=横（正の側が次の腕）
      for(let i=0;i<=NS;i++){const o=(k*(NS+1)+i)*3,A=(k*(NS+1)+Math.max(0,i-1))*3,B=(k*(NS+1)+Math.min(NS,i+1))*3,l=Math.hypot(C[B]-C[A],C[B+1]-C[A+1],C[B+2]-C[A+2])||1e-6;for(let n=0;n<3;n++)Kv[o+n]=(T[B+n]-T[A+n])/l;} }
    // 腕と膜
    const dS=smooth; for(let k=0;k<8;k++){ const nx=(k+1)%8,pv=(k+7)%8; for(let i=0;i<=NS;i++){ const s=SR[i],r=Ra[k*(NS+1)+i],o=(k*(NS+1)+i)*3,cx=C[o],cy=C[o+1],cz=C[o+2],ux=U[o],uy=U[o+1],uz=U[o+2],vx=V[o],vy=V[o+1],vz=V[o+2],kx=Kv[o],ky=Kv[o+1],kz=Kv[o+2]; const qm=s<=S0?1:s>=S1?0:1-Math.pow((s-S0)/(S1-S0),.6),wb=smooth(S1+.015,S1-.05,s); let base=((k*(NS+1)+i)*RG)*3;
        const E=[0,1].map(h=>{ if(qm<=0)return null; const kn=h?nx:pv,O=(kn*(NS+1)+i)*3,dx=C[O]-cx,dy=C[O+1]-cy,dz=C[O+2]-cz,d=Math.hypot(dx,dy,dz); let ax=ux+U[O],ay=uy+U[O+1],az=uz+U[O+2];const m=Math.hypot(ax,ay,az)||1e-6;ax/=m;ay/=m;az/=m; const full=.785*(RC+s*ARM)*.92,sl=Math.sqrt(clamp(1-d/full)),pair=h?k:pv,rp=sl*full*.13*smooth(0,.05,s)*Math.sin(s*92+pair*2.1+1.3*Math.sin(s*37+pair)+t*.35)-sl*full*.05+this.billow*full*.55*Math.sin(Math.min(1,s/S0)*2.95); return[cx+dx*.5+ax*rp,cy+dy*.5+ay*rp,cz+dz*.5+az*rp,sl]; });
        for(let j=0;j<RG;j++,base+=3){ const J=NJ[j],ra=J.a[0]*(1-wb)+J.b[0]*wb,rb=J.a[1]*(1-wb)+J.b[1]*wb; let ox=(vx*ra+ux*rb)*r,oy=(vy*ra+uy*rb)*r,oz=(vz*ra+uz*rb)*r,sv=kx*ox+ky*oy+kz*oz; if(J.q>0&&qm>0){ const e=E[J.sg>0?1:0],q=J.q,sx=cx+vx*r*J.sg,sy=cy+vy*r*J.sg,sz=cz+vz*r*J.sg; const w=q*qm; const th=J.top?lerp(r*.30,.0009,Math.sqrt(q))+r*.30*(1-q)*(1-q):-(lerp(r*.26,.0009,Math.sqrt(q))); const X=sx+(e[0]-sx)*w+ux*th-cx,Y=sy+(e[1]-sy)*w+uy*th-cy,Z=sz+(e[2]-sz)*w+uz*th-cz; ox+=(X-ox)*wb;oy+=(Y-oy)*wb;oz+=(Z-oz)*wb;sv=lerp(sv,e[3]*.5*q,wb); } pos[base]=cx+ox;pos[base+1]=cy+oy;pos[base+2]=cz+oz;st[base/3]=sv; } } }
    // 膜のつなぎ目は、隣とぴったり同じ点にする
    { const W=this.weld;const lim=8*2*(SR.filter(s=>s<=S0+1e-6).length)*2;for(let i=0;i<lim;i+=2){const a=W[i]*3,b=W[i+1]*3;for(let n=0;n<3;n++){const m=(pos[a+n]+pos[b+n])*.5;pos[a+n]=pos[b+n]=m;}} }
    // 体
    const {b0,dB,dL,dP,dS:dQ}=this,br=this.breath,sq=this.squeeze,pa=this.pap,o3=[0,0,0],oB=this.oB; for(let i=0;i<=NU;i++)for(let c=0;c<NV;c++){ const a=(i*NV+c)*3,o=(oB+(i+NK)*NV+c)*3,L=b0[a]>0?this.lid[1]:this.lid[0]; this.at(b0[a]+dB[a]*br+dL[a]*L+dP[a]*pa-dQ[a]*sq,b0[a+1]+dB[a+1]*br+dL[a+1]*L+dP[a+1]*pa-dQ[a+1]*sq,b0[a+2]+dB[a+2]*br+dL[a+2]*L+dP[a+2]*pa+dQ[a+2]*sq,o3); pos[o]=o3[0];pos[o+1]=o3[1];pos[o+2]=o3[2];st[o/3]=sq*.55-br*.25+.06; }
    // 付け根から頭へ、なめらかにつなぐ
    for(let c=0;c<NV;c++){ const k=Math.floor(c/NT),j=c%NT,r0=((k*(NS+1))*RG+j)*3,r1=((k*(NS+1)+2)*RG+j)*3,h0=(oB+NK*NV+c)*3,h1=(oB+(NK+2)*NV+c)*3; const D=Math.hypot(pos[h0]-pos[r0],pos[h0+1]-pos[r0+1],pos[h0+2]-pos[r0+2]),l0=Math.hypot(pos[r0]-pos[r1],pos[r0+1]-pos[r1+1],pos[r0+2]-pos[r1+2])||1,l1=Math.hypot(pos[h1]-pos[h0],pos[h1+1]-pos[h0+1],pos[h1+2]-pos[h0+2])||1; for(let i=0;i<NK;i++){const u=i/NK,u2=u*u,u3=u2*u,a=2*u3-3*u2+1,b=u3-2*u2+u,e=-2*u3+3*u2,f=u3-u2,o=(oB+i*NV+c)*3;for(let n=0;n<3;n++)pos[o+n]=a*pos[r0+n]+b*D*(pos[r0+n]-pos[r1+n])/l0*1.1+e*pos[h0+n]+f*D*(pos[h1+n]-pos[h0+n])/l1*1.1;st[o/3]=.12;} }
    this.mouth();this.funnel(); if(env)this.press(env); this.normals(); }
  // 口のまわり：すぼまった唇の奥に、くちばしの先がのぞく
  mouth(){ const {pos,oM,NM,MV,O,A}=this; for(let c=0;c<MV;c++){ const k=Math.floor(c/(NB+1)),j=c%(NB+1),r0=((k*(NS+1))*RG+RG-1-j)*3; for(let i=0;i<=NM;i++){ const u=i/NM,q=1-u,o=(oM+i*MV+c)*3,lip=.0035*Math.exp(-Math.pow((u-.80)/.10,2))-.012*smooth(.86,1,u)-.004*Math.sin(u*Math.PI),pk=1+.10*Math.sin(c/MV*TAU*22)*smooth(.55,.8,u); const w=lerp(1,.0,Math.pow(u,1.0))*pk; for(let n=0;n<3;n++){const m=O.getComponent(n)-A.getComponent(n)*.0085;pos[o+n]=m+(pos[r0+n]-m)*w-A.getComponent(n)*lip;} if(!i){pos[o]=pos[r0];pos[o+1]=pos[r0+1];pos[o+2]=pos[r0+2];} } } }
  // 漏斗：口の側の首もとから出る管。向きを変え、息に合わせて口が開く
  funnel(){ const {NF,NR,oF,pos}=this,f=this.fun,o=[0,0,0]; for(let i=0;i<=NF;i++){ const u=i/NF,inn=u>.72,q=inn?1-(u-.72)/.28*.55:u/.72,L=.052*q,r=(lerp(.0150,.0078,Math.pow(q,.8))*(1+.18*f.open*q*q)-(inn?.0013+.0010*(u-.72)/.28:0)); const bx=f.x*L*q*.9,by=-(.020+.034*q*(1-.25*q)+f.y*L*q),bz=.066-L*.86; for(let j=0;j<=NR;j++){const a=j/NR*TAU;this.at(bx+Math.cos(a)*r,by+Math.sin(a)*r*.9,bz+Math.sin(a)*r*.35,o);const p=(oF+i*(NR+1)+j)*3;pos[p]=o[0];pos[p+1]=o[1];pos[p+2]=o[2];} } }
  // 重さ：床やガラスに触れた所は、面に沿ってつぶれる
  press(env){ const {pos,n}=this;for(let i=0;i<n;i++){const o=i*3,g=env.ground(pos[o],pos[o+2])+.0006,e=g-pos[o+1];if(e>0)pos[o+1]+=e*smooth(.030,.010,e);if(pos[o+2]>env.glass-.0004)pos[o+2]=env.glass-.0004;} }
  normals(){ const {pos,nor,idx,weld,n}=this;nor.fill(0); for(let i=0,l=idx.length;i<l;i+=3){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,ax=pos[a],ay=pos[a+1],az=pos[a+2],ux=pos[b]-ax,uy=pos[b+1]-ay,uz=pos[b+2]-az,vx=pos[c]-ax,vy=pos[c+1]-ay,vz=pos[c+2]-az,x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;nor[a]+=x;nor[a+1]+=y;nor[a+2]+=z;nor[b]+=x;nor[b+1]+=y;nor[b+2]+=z;nor[c]+=x;nor[c+1]+=y;nor[c+2]+=z;}
    for(let i=0;i<weld.length;i+=2){const a=weld[i]*3,b=weld[i+1]*3;for(let m=0;m<3;m++){const v=nor[a+m]+nor[b+m];nor[a+m]=nor[b+m]=v;}} { let x=0,y=0,z=0;for(let c=0;c<NV;c++){const o=(this.tip+c)*3;x+=nor[o];y+=nor[o+1];z+=nor[o+2];}for(let c=0;c<NV;c++)nor.set([x,y,z],(this.tip+c)*3); }
    for(let i=0;i<n;i++){const o=i*3,l=Math.hypot(nor[o],nor[o+1],nor[o+2]);if(l>1e-20){nor[o]/=l;nor[o+1]/=l;nor[o+2]/=l;}else nor[o+1]=1;} }
}
