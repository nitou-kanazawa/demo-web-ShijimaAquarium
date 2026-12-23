// 頭部の鱗。1枚の鱗＝同じ番号を持つ点の集まりとして、表面上のボロノイ境界で形を決める
import {clamp,lerp,smooth,dist,HEAD_T} from './shape.js';
export const K={plate:0,small:1,upLab:2,loLab:3,body:4,vent:5,chin:6};
export function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

export function headSites(shape){
  const spec=shape.spec,h=spec.head,R=rng(spec.seed||7),HL=shape.HL,D=Math.PI/180;
  const sites=[]; let id=1; const E=h.eye.t;
  const put=(p,k,i,rnd)=>sites.push({p,k,id:i,rnd});
  const topAt=(t,fx)=>{ const w=shape.base(t,Math.PI/2)[0]; let a=0,b=Math.PI/2; for(let i=0;i<24;i++){const m=(a+b)/2; if(shape.base(t,m)[0]<fx*w)a=m;else b=m;} return a; };
  const sideAtY=(t,y)=>{ let a=.05,b=Math.PI-.05; for(let i=0;i<26;i++){const m=(a+b)/2; if(shape.base(t,m)[1]>y)a=m;else b=m;} return a; };
  const plate=(pts,k=K.plate,mid=false)=>{ const i=id++,r=R(); for(const [t,th] of pts){const p=shape.point(t,th); put(p,k,i,r); if(mid&&th>1e-3&&th<Math.PI-1e-3) put([-p[0],p[1],p[2]],k,i,r);} if(!mid){const j=id++,r2=R(); for(const [t,th] of pts){const p=shape.point(t,th);put([-p[0],p[1],p[2]],k,j,r2);}} };
  const T=(t,x)=>[t,topAt(t,x)];
  const big=h.plates==='colubrid'||h.plates==='elapid';
  // 上唇・下唇の鱗
  const labials=(n,sign,d1,d2,k)=>{ const t0=.035,t1=shape.lipEnd+(sign>0?.0:-.02);
    for(let i=0;i<n;i++){ const f=(i+.5)/n,t=lerp(t0,t1,Math.pow(f,.93)),gr=.75+.5*Math.sin(Math.min(1,f*1.15)*Math.PI*.8);
      const y=shape.lip(t); plate([[t,sideAtY(t,y+sign*d1*gr)],[t,sideAtY(t,y+sign*d2*gr)]],k); } };
  labials(h.upLab,1,h.labH*.35,h.labH,K.upLab); labials(h.loLab,-1,h.labH*.32,h.labH*.85,K.loLab);
  // 吻端板・おとがい板
  plate([[0,0],[.012,0],[.02,.5],[.02,1.0]],K.upLab,true);
  plate([[.03,Math.PI],[.018,Math.PI-.5]],K.loLab,true);
  if(big){
    plate([T(.075,.30),T(.10,.42)]); plate([T(.175,.28),T(.20,.6),T(.23,.35)]);
    plate([T(E-.07,.0),T(E-.07,.14),T(E,.0),T(E,.12),T(E+.07,0),T(E+.13,0)],K.plate,true);
    plate([T(E-.06,.55),T(E+.0,.6),T(E+.06,.55)]);
    const pe=h.plates==='elapid'?.0:.05;
    plate([T(E+.15,.34),T(E+.23,.24),T(E+.31,.24),T(E+.36+pe,.2),T(E+.24,.52)]);
    if(h.plates==='elapid'){ plate([T(E+.46,.2),T(E+.52,.22),T(E+.48,.38)]); plate([[E+.30,58*D],[E+.36,60*D]]); }
    plate([[.05,60*D],[.055,76*D]]); plate([[.115,66*D],[.115,80*D]]);
    if(h.plates==='colubrid') plate([[.185,74*D],[.2,78*D]]);
    plate([[E-.105,64*D],[E-.105,82*D]]); plate([[E+.10,56*D]]); plate([[E+.11,76*D]]);
    plate([[E+.18,74*D],[E+.23,76*D]]); plate([[E+.31,66*D],[E+.36,64*D]]); plate([[E+.33,82*D],[E+.37,80*D]]); plate([[E+.23,91*D]]); plate([[E+.41,74*D]]); plate([[E+.44,58*D]]); if(h.plates==='colubrid') plate([T(E+.45,.12)]);
    plate([[.13,168*D],[.18,166*D],[.21,166*D]],K.chin); plate([[.28,168*D],[.33,167*D],[.37,167*D]],K.chin);
  } else if(h.plates==='python'||h.plates==='boa'){
    plate([T(.07,.28)]); plate([T(.13,.3),T(.15,.5)]); plate([T(.215,.26),T(.22,.5)]);
    plate([[.05,58*D]]); plate([[.10,66*D],[.12,70*D]]);
    if(h.plates==='boa'){ plate([T(E-.02,.52),T(E+.03,.5)]); plate([T(E,.18)]); plate([T(E+.08,.2)]); }
    else { plate([T(E-.03,.0),T(E+.03,0)],K.plate,true); plate([T(E-.04,.5),T(E+.04,.55)]); }
    plate([[.15,168*D],[.22,167*D]],K.chin);
  } else { // クサリヘビ類：小さな鱗だけ。鼻板と目の上の板のみ大きい
    plate([[.045,60*D],[.05,78*D]]); plate([[.095,70*D]]);
    if(h.supraocular) plate([T(E-.055,.74),T(E,.78),T(E+.055,.74)]);
    plate([[.13,167*D],[.19,165*D],[.24,165*D]],K.chin);
  }
  // 目の周りの鱗
  if(h.ocular){ const e=shape.eye,N=e.N,U=[0,1,0]; const a=norm(crs(U,N)),b=crs(N,a);
    for(let i=0;i<h.ocular;i++){ const q=(i+.5)/h.ocular*Math.PI*2,r=e.R*1.30; const p=[0,1,2].map(j=>e.P[j]+(a[j]*Math.cos(q)+b[j]*Math.sin(q))*r); const near=sites.some(s=>s.k===K.plate&&dist(s.p,p)<e.R*.5); if(near) continue; const i1=id++,i2=id++,r1=R(); put(p,K.small,i1,r1); put([-p[0],p[1],p[2]],K.small,i2,R()); } }
  // 首：体の格子と同じ位置に点を置き、体の鱗へつなぐ
  const c0=shape.col(1.0*HL),c1=shape.col((HEAD_T+.08)*HL),rows=spec.scale.rows,half=(rows-1)/2,thv=spec.scale.ventral;
  const fixed=sites.length;
  for(let j=-half;j<=half;j++) for(let c=Math.ceil(c0);c<c1;c++){ const s=shape.sOfCol(c+(Math.abs(j)%2)*.5),th=j/(rows/2)*(Math.PI-thv); put(shape.point(s/HL,th),K.body,id++,R()); }
  for(let c=Math.ceil(c0);c<c1;c++){ const s=shape.sOfCol(c+.5),i=id++,r=R(); for(let q=-4;q<=4;q++) put(shape.point(s/HL,Math.PI+q/4*thv*.88),K.vent,i,r); }
  // 残りは小さな鱗で均等に埋める（左右対称に作り、Lloyd 緩和で整える）
  const sm=h.small, cand=[]; const samples=[];
  for(let i=0;i<26000;i++){ const t=Math.pow(R(),.9)*1.04,th=R()*Math.PI; const w=shape.base(t,th),rad=Math.hypot(w[0],w[1]); if(R()>rad/.42) continue; samples.push({p:shape.point(t,th),t,th}); }
  const gap=(t,th)=>{ const g=lerp(sm.front,sm.back,smooth(.1,.95,t)); return g*(th>Math.PI*.62?lerp(1,sm.under??1.35,smooth(.62,.8,th/Math.PI)):1); };
  const fx=sites.filter(s=>s.p[0]>-.02); const pr=k=>k===K.plate?h.plateR??.062:k===K.chin?.05:k===K.body?.0:h.labH*.8;
  const acc=[];
  for(const q of samples){ const g=gap(q.t,q.th); if(q.t>1.0&&q.th<Math.PI-thv) continue; if(q.t>1.0) continue; if(big&&q.th<(q.t<E?100:94)*D&&q.t<E+(h.plates==='elapid'?.58:.42)) continue; let ok=true;
    for(const s of fx) if(dist(s.p,q.p)<Math.max(pr(s.k),g*.8)){ok=false;break;} if(!ok) continue;
    for(const a of acc) if(dist(a.p,q.p)<g*.86){ok=false;break;} if(ok) acc.push({p:q.p.slice(),g}); }
  for(let it=0;it<5;it++){ const ac=acc.map(()=>[0,0,0,0]); for(const q of samples){ let b=1e9,bi=-1; for(let i=0;i<acc.length;i++){const a=acc[i].p,dx=a[0]-q.p[0],dy=a[1]-q.p[1],dz=a[2]-q.p[2],d=dx*dx+dy*dy+dz*dz; if(d<b){b=d;bi=i;}} if(bi<0)continue; const m=Math.sqrt(b); if(fx.some(s=>s.k!==K.body&&dist(s.p,q.p)<m*.9)) continue; const A=ac[bi];A[0]+=q.p[0];A[1]+=q.p[1];A[2]+=q.p[2];A[3]++; }
    acc.forEach((a,i)=>{const A=ac[i]; if(A[3]>3) a.p=[A[0]/A[3],A[1]/A[3],A[2]/A[3]];}); }
  for(const a of acc){ if(a.p[0]<a.g*.48){ put([0,a.p[1],a.p[2]],K.small,id++,R()); } else { put(a.p,K.small,id++,R()); put([-a.p[0],a.p[1],a.p[2]],K.small,id++,R()); } }
  return sites;
}
const crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
