// 蛇の静止形状。体は -z 方向へまっすぐ伸ばした姿勢で定義し、背骨の姿勢で後から曲げる。
// s: 吻端からの距離[m] / th: 背の正中を0とした周方向の角度 / 頭部は頭長 HL を1とする座標で作る
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};

// 単調3次補間（行きすぎの出ない滑らかな輪郭線）
export function pchip(pts){
  const n=pts.length,x=pts.map(p=>p[0]),y=pts.map(p=>p[1]),d=[],m=new Array(n).fill(0);
  for(let i=0;i<n-1;i++) d.push((y[i+1]-y[i])/(x[i+1]-x[i]));
  m[0]=d[0]; m[n-1]=d[n-2];
  for(let i=1;i<n-1;i++){ if(d[i-1]*d[i]<=0) m[i]=0; else { const h0=x[i]-x[i-1],h1=x[i+1]-x[i],w1=2*h1+h0,w2=h1+2*h0; m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i]); } }
  return v=>{
    if(v<=x[0]) return y[0]; if(v>=x[n-1]) return y[n-1];
    let i=0; while(v>x[i+1]) i++;
    const h=x[i+1]-x[i],t=(v-x[i])/h,t2=t*t,t3=t2*t;
    return (2*t3-3*t2+1)*y[i]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*y[i+1]+(t3-t2)*h*m[i+1];
  };
}

export class SnakeShape{
  constructor(spec){
    this.spec=spec; const L=this.L=spec.length, HL=this.HL=spec.headLen, h=spec.head;
    this.R=spec.girth/2;
    const rN=pchip(spec.body);                       // 体の太さ（最大を1とした比）
    this.radius=s=>this.R*rN(s/L);
    const j=1.0, k=1.75, sec=spec.section;           // 頭の後端〜首の合流
    const rb=t=>this.radius(t*HL)/HL;
    const mk=(arr,f)=>pchip([...arr.filter(p=>p[0]<=j+.12),[1.45,f*rb(1.45)*1.0],[k,f*rb(k)],[k+.25,f*rb(k+.25)]]);
    this.fw=mk(h.w,sec.w); this.ft=mk(h.top,sec.top); this.fb=mk(h.bot,sec.bot);
    this.tJoin=k;
    this.lip=pchip(h.lip); this.lipEnd=h.lipEnd;
    this.cap=h.cap??.13; this.capPow=h.capPow??2;
    this.nT=pchip([[0,h.nT0??2.3],[.35,h.nT1??2.6],[.9,h.nT2??2.3],[1.4,sec.n??2],[2,sec.n??2]]);
    this.nB=pchip([[0,2.1],[.4,2.4],[.9,2.4],[1.5,sec.nb??2.5],[2,sec.nb??2.5]]);
    this.feats=[];
    this.eye=null; this.initFeatures();
    this.initColumns();
  }
  // 特徴のない素の断面。t は頭長単位
  base(t,th,out=[0,0,0]){
    const sec=this.spec.section, HL=this.HL; let w,hT,hB,nT,nB,ridge=0;
    if(t<this.tJoin){ w=this.fw(t);hT=this.ft(t);hB=this.fb(t);nT=this.nT(t);nB=this.nB(t); ridge=(sec.ridge||0)*smooth(1.2,this.tJoin,t); }
    else { const r=this.radius(t*HL)/HL; w=r*sec.w;hT=r*sec.top;hB=r*sec.bot;nT=sec.n??2;nB=sec.nb??2.5; ridge=sec.ridge||0; }
    if(t<this.cap){ const q=1-t/this.cap, f=Math.pow(Math.max(0,1-Math.pow(q,this.capPow)),1/this.capPow); w*=f;hT*=f;hB*=f; }
    const c=Math.cos(th),s=Math.sin(th),a=Math.abs(s),b=Math.abs(c),H=c>0?hT:hB,n=c>0?nT:nB;
    let r=Math.pow(Math.pow(a/Math.max(w,1e-6),n)+Math.pow(b/Math.max(H,1e-6),n),-1/n);
    if(ridge&&c>0) r*=1+ridge*(Math.exp(-th*th*9)-.55*Math.exp(-Math.pow(Math.abs(th)-.85,2)*5));
    if(!isFinite(r)) r=0;
    out[0]=r*s; out[1]=r*c+(this.spec.head.yc?this.spec.head.yc(t):0); out[2]=-t;
    return out;
  }
  baseNormal(t,th){
    const e=.004,p=this.base(t,th),a=this.base(t+e,th),b=this.base(t,th+e*3);
    return nrm(cross(sub(b,p),sub(a,p)));
  }
  initFeatures(){
    const h=this.spec.head,F=this.feats; h.eye.sink=h.eye.sink2??.74;
    const e=h.eye, th=e.ang*Math.PI/180, P=this.base(e.t,th), N=this.baseNormal(e.t,th);
    // 目はやや前・上を向く
    const ax=nrm([N[0],N[1]+(e.up??0),N[2]+(e.fwd??.12)]);
    this.eye={P,N:ax,R:e.R,C:[P[0]-N[0]*e.R*(e.sink??.55),P[1]-N[1]*e.R*(e.sink??.55),P[2]-N[2]*e.R*(e.sink??.55)]};
    for(const f of h.feats||[]){
      if(f.line) F.push({kind:1,pts:f.line.map(([t,a])=>this.base(t,a*Math.PI/180)),amp:f.amp,r:f.r});
      else F.push({kind:0,c:this.base(f.t,f.ang*Math.PI/180),amp:f.amp,r:f.r});
    }
    this.nostril=h.nostril?this.base(h.nostril.t,h.nostril.ang*Math.PI/180):null;
  }
  // 特徴つきの表面点（頭長単位）
  point(t,th){
    const p=this.base(t,th);
    if(t>1.35) return p;
    const s=p[0]<0?-1:1, q=[Math.abs(p[0]),p[1],p[2]], h=this.spec.head;
    // 下あごは上唇の内側に収まる
    if(t<this.lipEnd+.1){
      const y=this.lip(t), k=smooth(.012,-.02,q[1]-y)*(1-smooth(this.lipEnd-.08,this.lipEnd+.08,t));
      p[0]*=1-k*(h.jawInset??.06); if(t<.2) p[2]-=k*(h.jawInset??.06)*.35*(1-t/.2);
    }
    let d=0;
    for(const f of this.feats){
      let r; if(f.kind===0) r=dist(q,f.c); else { r=1e9; for(let i=0;i<f.pts.length-1;i++) r=Math.min(r,segd(q,f.pts[i],f.pts[i+1])); }
      const x=r/f.r; if(x<2.6) d+=f.amp*Math.exp(-x*x);
    }
    const E=this.eye, r=dist(q,E.P)/E.R;
    d+= -E.R*.62*(1-smooth(.72,1.12,r)) + E.R*(h.eye.rim??.10)*Math.exp(-Math.pow((r-1.32)/.26,2));
    if(this.nostril){ const m=dist(q,this.nostril)/h.nostril.r; if(m<2.5) d+= -h.nostril.r*.9*Math.exp(-m*m*1.6)+h.nostril.r*.22*Math.exp(-Math.pow((m-1.35)/.4,2)); }
    const N=this.baseNormal(t,th); fixTip(N,t);
    p[0]+=N[0]*d;p[1]+=N[1]*d;p[2]+=N[2]*d;
    return p;
  }
  // 腹板1枚を1列と数える、鱗の列番号
  initColumns(){
    const {spec,L}=this, n=2000, v=new Float32Array(n+1); let c=0;
    const pitch=s=>Math.pow(clamp(this.radius(s)/this.R,.12,1),.62);
    for(let i=0;i<n;i++){ v[i]=c; c+=1/pitch((i+.5)/n*L); } v[n]=c;
    this.Ctot=spec.scale.columns; const k=this.Ctot/c; for(let i=0;i<=n;i++) v[i]*=k;
    this.colTable=v; this.colN=n;
  }
  col(s){ const x=clamp(s/this.L)*this.colN,i=Math.min(this.colN-1,Math.floor(x)); return lerp(this.colTable[i],this.colTable[i+1],x-i); }
  sOfCol(c){ const v=this.colTable; let a=0,b=this.colN; while(b-a>1){const m=(a+b)>>1; if(v[m]<=c)a=m;else b=m;} return (a+(c-v[a])/(v[b]-v[a]))/this.colN*this.L; }

  // 唇の線が通る角度（背の正中から）
  lipTh(t){ const y=this.lip(Math.min(t,this.lipEnd)); let a=.3,b=Math.PI-.05; for(let i=0;i<30;i++){const m=(a+b)/2; if(this.base(t,m)[1]>y)a=m;else b=m;} return (a+b)/2; }
  // 1つの筒メッシュ。sList は輪の位置。cut を渡すと唇の線で上下に切り、aJ に下あごの重みを入れる
  mesh(THREE,sList,seg,cut=false){
    if(cut) return this.headMesh(THREE,sList,seg);
    const nr=sList.length,nv=nr*(seg+1),HL=this.HL,L=this.L;
    const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),tan=new Float32Array(nv*3),uv=new Float32Array(nv*2),uv1=new Float32Array(nv*2),aS=new Float32Array(nv);
    const rows=[]; const eps=1e-3;
    for(let i=0;i<nr;i++){
      const s=sList[i],t=s/HL,head=t<1.5, C=this.col(s)/this.Ctot, uh=headU(t);
      for(let j=0;j<=seg;j++){
        const th=(j/seg-.5)*2*Math.PI, k=i*(seg+1)+j;
        const p=this.point(t,th), e=head?.003:.01;
        const a=this.point(t+e,th), b0=this.point(Math.max(0,t-e),th), c1=this.point(t,th+.012), c0=this.point(t,th-.012);
        let T=nrm(sub(a,b0)), B=sub(c1,c0), N;
        if(t<1e-4||len(B)<1e-7){ N=[0,0,1]; T=[Math.sin(th),Math.cos(th),0]; }
        else N=nrm(cross(B,T));
        pos.set([p[0]*HL,p[1]*HL,-s+(p[2]+t)*HL],k*3); nor.set(N,k*3); tan.set(T,k*3);
        uv.set([C,j/seg],k*2); uv1.set([uh,j/seg],k*2); aS[k]=s/L;
      }
    }
    const idx=new Uint32Array((nr-1)*seg*6); let q=0;
    for(let i=0;i<nr-1;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+1,c=a+seg+1,d=c+1; idx[q++]=a;idx[q++]=b;idx[q++]=c;idx[q++]=b;idx[q++]=d;idx[q++]=c;}
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));
    g.setAttribute('aTan',new THREE.BufferAttribute(tan,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('aUvH',new THREE.BufferAttribute(uv1,2));
    g.setAttribute('aS',new THREE.BufferAttribute(aS,1)); g.setIndex(new THREE.BufferAttribute(idx,1));
    return g;
  }
  headMesh(THREE,sList,seg){
    const HL=this.HL,L=this.L,h2=seg/2,jl=Math.round(h2*.56),le=this.lipEnd,nr=sList.length,cols=[]; // cols: [左右の符号つき番号, 下側か]
    for(let j=-h2;j<=-jl;j++)cols.push([j,1]); for(let j=-jl;j<=jl;j++)cols.push([j,0]); for(let j=jl;j<=h2;j++)cols.push([j,1]);
    const nc=cols.length,nv=nr*nc,pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),tan=new Float32Array(nv*3),uv=new Float32Array(nv*2),uv1=new Float32Array(nv*2),aS=new Float32Array(nv),aJ=new Float32Array(nv);
    for(let i=0;i<nr;i++){ const s=sList[i],t=s/HL,C=this.col(s)/this.Ctot,uh=headU(t); const tl=lerp(this.lipTh(Math.max(t,.004)),Math.PI*jl/h2,smooth(le+.05,le+.45,t));
      for(let c=0;c<nc;c++){ const [j,lo]=cols[c],a=Math.abs(j),k=i*nc+c; let th=a<=jl?tl*a/jl:lerp(tl,Math.PI,(a-jl)/(h2-jl)); if(j<0)th=-th;
        const p=this.point(t,th),e=.003,a1=this.point(t+e,th),b0=this.point(Math.max(0,t-e),th),c1=this.point(t,th+.012),c0=this.point(t,th-.012); let T=nrm(sub(a1,b0)),B=sub(c1,c0),N; if(t<1e-4||len(B)<1e-7){N=[0,0,1];T=[Math.sin(th),Math.cos(th),0];}else N=nrm(cross(B,T));
        pos.set([p[0]*HL,p[1]*HL,-s+(p[2]+t)*HL],k*3);nor.set(N,k*3);tan.set(T,k*3);uv.set([C,th/(2*Math.PI)+.5],k*2);uv1.set([uh,th/(2*Math.PI)+.5],k*2);aS[k]=s/L;
        aJ[k]=lo?(t<=le?1:(1-smooth(le,le+.34,t))*smooth(0,.10+(t-le)*1.6,Math.abs(th)-tl+.10*(1-smooth(le,le+.05,t)))):0; } }
    const I=[]; for(let i=0;i<nr-1;i++)for(let c=0;c<nc-1;c++){ if(cols[c][1]!==cols[c+1][1])continue; const a=i*nc+c,b=a+1,d=a+nc,e=d+1;I.push(a,b,d,b,e,d); }
    const g=new THREE.BufferGeometry(),A=(n,v,k)=>g.setAttribute(n,new THREE.BufferAttribute(v,k)); A('position',pos,3);A('normal',nor,3);A('aTan',tan,3);A('uv',uv,2);A('aUvH',uv1,2);A('aS',aS,1);A('aJ',aJ,1); g.setIndex(I); return g; }
  // 口の内側：上あごと下あごの2枚の膜。のどの奥で閉じる
  mouthMesh(THREE){
    const HL=this.HL,L=this.L,le=this.lipEnd,nt=64,nx=33,V=[],S=[],J=[],D=[],I=[]; const end=le+.16;
    for(const lo of [0,1]){ const o=V.length/3; for(let i=0;i<=nt;i++){ const f=i/nt,t=.0015+(end-.0015)*Math.pow(f,1.25),tt=Math.min(t,le),q=smooth(le,end,t); const e=this.point(tt,this.lipTh(Math.max(tt,.004))); const hw=Math.abs(e[0])*(1-q*.75),y0=e[1],z=e[2]-(t-tt);
        const room=(lo?this.fb(tt):this.ft(tt)); const dep=(lo?-1:1)*Math.min(room*(lo?.50:.42),.10)*smooth(0,.16,t)*(1-q);
        for(let j=0;j<=nx;j++){ const x=j/nx*2-1,ax=Math.abs(x); let y=y0+dep*Math.pow(1-Math.pow(ax,3.2),.8);
          if(!lo) y-=.016*Math.exp(-Math.pow((ax-.50)/.10,2))*smooth(.05,.2,t)*(1-q)*(dep/.1); // 口蓋のひだ
          if(lo){ const g=Math.exp(-Math.pow(x/.17,2)); y+=.034*g*smooth(.10,.2,t)*(1-smooth(.36,.62,t)); } // 舌の鞘と気管の口
          V.push(x*hw*HL,y*HL,z*HL+0); S.push(t*HL/L); J.push(lo?(1-smooth(le,end,t)):0); D.push(t/end,x,lo); } }
      for(let i=0;i<nt;i++)for(let j=0;j<nx;j++){const a=o+i*(nx+1)+j,b=a+1,c=a+nx+1,d=c+1; lo?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d);} }
    const g=new THREE.BufferGeometry(),A=(n,v,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(v,k)); A('position',V,3);A('aS',S,1);A('aJ',J,1);A('aM',D,3);g.setIndex(I);g.computeVertexNormals();return g; }
  headRings(n=230){ const a=[],HL=this.HL,c=this.cap; const m=46; for(let i=0;i<m;i++) a.push(c*(1-Math.cos(i/m*Math.PI/2))); for(let i=0;i<=n-m;i++) a.push(lerp(c,1.4,i/(n-m))); return a.map(t=>t*HL); }
  bodyRings(n=1500){ const a=[],s0=1.38*this.HL; for(let i=0;i<=n;i++){const q=i/n; a.push(lerp(s0,this.L,q));} return a; }
}
// 頭部テクスチャの横座標（鼻先に解像度を多めに配る）
export const HEAD_T=1.5;
export const headU=t=>Math.sqrt(clamp(t/HEAD_T))*.35+clamp(t/HEAD_T)*.65;
export function headTofU(u){ // headU の逆関数
  const a=.65,b=.35; const q=(-b+Math.sqrt(b*b+4*a*u))/(2*a); return q*q*HEAD_T; }

const fixTip=(N,t)=>{ if(t<.002){N[0]=0;N[1]=0;N[2]=1;} };
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const len=a=>Math.hypot(a[0],a[1],a[2]);
export const nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
function segd(p,a,b){const ab=sub(b,a),ap=sub(p,a),t=clamp((ap[0]*ab[0]+ap[1]*ab[1]+ap[2]*ab[2])/(ab[0]**2+ab[1]**2+ab[2]**2));return dist(p,[a[0]+ab[0]*t,a[1]+ab[1]*t,a[2]+ab[2]*t]);}
