// カエルの動き（座る・歩く・跳ぶ）。1つの体を骨で動かし続けるので、動作の変わり目でも形が飛ばない。
// 足は地面に置いたら動かさず、体のほうが前へ進む。置いた足に届くように、ひじ・ひざ・かかとの角度を毎コマ求める。
// 体は1枚の皮なので、各点が「どの足の、どの骨の、どのあたり」かを先に調べておき、骨の動きに付いていかせる
import * as THREE from 'three'; import {lerp,clamp,smooth} from '../snake/shape.js';
const V=THREE.Vector3,Q=THREE.Quaternion,damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt)),TAU=Math.PI*2,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const DUTY=.70,STEP=.60; // 1歩のうち、足を地面に置いている割合・1周期で進む長さ（体長の倍）
export const NBONE=14; // 片側 前足3（上腕・前腕・手）＋後ろ足4（もも・すね・かかと〜足・指）
const tip=(o,a,l)=>[o[0]+Math.sin(a)*l,.014,o[2]+Math.cos(a)*l];
// 点の受け持ち → [足の付きぐあい, 0, 1=前足 2=後ろ足, 骨の番号+その骨の中の位置]
export function limbs(p){ const seg=(q,a,b)=>{const d=b.map((v,i)=>v-a[i]),t=clamp(((q[0]-a[0])*d[0]+(q[1]-a[1])*d[1]+(q[2]-a[2])*d[2])/(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]));return[Math.hypot(q[0]-a[0]-d[0]*t,q[1]-a[1]-d[1]*t,q[2]-a[2]-d[2]*t),t];};
  const near=(q,C)=>{let m=9,u=0;C.forEach(([a,b,r],i)=>{const [d,t]=seg(q,a,b);if(d/r<m){m=d/r;u=i+Math.min(t,.999);}});return[m,u];};
  const A=[[p.sh,p.el,.058],[p.el,p.wr,.042],[p.wr,tip(p.wr,.25,.13),.080]],B=[[p.hip,p.kn,.088],[p.kn,p.an,.054],[p.an,p.ft,.038],[p.ft,tip(p.ft,.45,.19),.110]];
  return q=>{ const v=[Math.abs(q[0]),q[1],q[2]],[da,ua]=near(v,A),[db,ub]=near(v,B),hind=db<da,m=hind?db:da,u=hind?ub:ua; const [td,tt]=seg(v,p.pel,p.tor),out=smooth(-.008,.045,td-lerp(.128,.205,tt)); const w=(1-smooth(1.35,2.0,m))*smooth(.02,hind?.50:.42,u)*(u>1?1:lerp(out,1,smooth(.45,.9,u))); return w>.002?[w,0,hind?2:1,u]:[0,0,0,0]; }; }
export const GL=`uniform highp sampler2D uBn;vec3 bn(int b,vec3 p){vec4 q=texelFetch(uBn,ivec2(b*2,gl_InstanceID),0);return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p)+texelFetch(uBn,ivec2(b*2+1,gl_InstanceID),0).xyz;}`;
export const MOVE=`{vec3 r=p;p.x+=iA.z*(p.z+.06)*(p.z+.06);if(j.x>.002){int s=(position.x>=0.?0:7)+(uv.x>1.5?3:0);float n=uv.x>1.5?3.:2.,b=clamp(floor(uv.y),0.,n),t=uv.y-b;vec3 a=bn(s+int(b),r);if(t<.24&&b>.5)a=mix(bn(s+int(b)-1,r),a,.5+.5*t/.24);else if(t>.76&&b<n-.5)a=mix(bn(s+int(b)+1,r),a,.5+.5*(1.-t)/.24);p=mix(p,a,j.x);}}`;
// 歩き用の体を作る時の姿：骨の長さは座った姿と同じまま、皮どうしがくっつかない所まで脚と腕を開く。関節の角度は、歩く時の角度に近づけておく（離すと曲がり目がつぶれる）
export function spread(p){ const len=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i])),go=(o,d,l)=>{const m=Math.hypot(...d);return o.map((v,i)=>v+d[i]/m*l);}; const kn=go(p.hip,[.80,.36,.52],len(p.hip,p.kn)),an=go(kn,[.21,.11,-.97],len(p.kn,p.an)),ft=go(an,[-.06,-.70,.70],len(p.an,p.ft)),el=go(p.sh,[.88,-.34,-.20],len(p.sh,p.el)),wr=go(el,[.34,-.36,.92],len(p.el,p.wr)); return{...p,kn,an,ft,el,wr,spread:true}; }
const HN=new V(),_a=new V(),_b=new V(),_c=new V(),_d=new V(),_e=new V(),_q=new Q(),_r=new Q(),_m=new THREE.Matrix4(),UP=new V(0,1,0),vx=(e,a)=>new V(e*a[0],a[1],a[2]);
const frame=(d,pole,o)=>{ _a.copy(d).normalize();_b.copy(pole).addScaledVector(_a,-pole.dot(_a)).normalize();_c.crossVectors(_a,_b);return o.setFromRotationMatrix(_m.makeBasis(_a,_b,_c)); };
// 2本の骨のつなぎ目の位置を、曲がる向き pole を保って求める。HN に、関節の回る軸を残す（骨のねじれは、この軸を基準にする）
// 伸びきる手前から、だんだん届かなくする（ぴんと伸びた瞬間に、ひざが跳ねるのを防ぐ）
const knee=(A,C,l1,l2,pole,o)=>{ _d.subVectors(C,A);let D=_d.length();_d.divideScalar(D||1);const M=(l1+l2)*.995,so=M*.10,lo=Math.abs(l1-l2)+.05*M;if(D>M-so)D=M-so*Math.exp(-(D-M+so)/so);if(D<lo+so)D=lo+so*Math.exp((D-lo-so)/so);C.copy(A).addScaledVector(_d,D);HN.crossVectors(_d,pole).normalize(); const x=clamp((l1*l1-l2*l2+D*D)/(2*D),-l1,l1),h=Math.sqrt(Math.max(0,l1*l1-x*x));o.copy(pole).addScaledVector(_d,-pole.dot(_d)).normalize().multiplyScalar(h).addScaledVector(_d,x).add(A);return C; };
// ひざの曲がる向き：1コマ前の向きを、脚の線が回った分だけ一緒に回して引きつぎ、休んだ時の向きへ、なめらかな速さで戻す。
// 脚の線と曲がる向きが重なる所（向きが決まらない所）では戻さないので、裏返らない
const _k=new V(),bendTo=(f,s,A,N,dt,o)=>{ const d=_b.subVectors(N,A),D=d.length();const c=.14-d.dot(f.dr);if(c>0&&f.hind){d.addScaledVector(f.dr,(c<.1?c*c/.2:c-.05)*smooth(.36,.20,D));N.copy(A).add(d);} d.normalize(); /* たたんだ脚の足首が、付け根より内側・上へ入りこまないように外へ逃がす（脚の線が急に回るのを防ぐ） */
  o.subVectors(f.J[1],f.J[0]).normalize();o.addScaledVector(d,-o.dot(d));const m=o.length(); if(!s.kd){s.kd=o.normalize().clone();s.dd=d.clone();s.kw=0;return o;}
  const k=s.kd;k.applyQuaternion(_q.setFromUnitVectors(s.dd,d));s.dd.copy(d);k.addScaledVector(d,-k.dot(d)).normalize(); let w=0;if(m>1e-4){o.divideScalar(m);w=clamp(Math.atan2(_k.crossVectors(k,o).dot(d),k.dot(o))*10,-6,6)*smooth(.08,.45,m);} s.kw+=(w-s.kw)*(1-Math.exp(-18*dt));k.applyAxisAngle(d,s.kw*dt);return o.copy(k); };
const bendSet=f=>{ f.dr=f.J[2].clone().sub(f.J[0]).normalize(); };
// 足を置ける高さ：崖や葉のふちの外で床がずっと下（上）にあっても、体の下の面から足の届く範囲までにとどめる
const ground=(a,floor,o)=>{ const n=a.nn,L=a.L,y=a.pos.y-L*(a.S?.belly??.105)-(n?((o.x-a.pos.x)*n.x+(o.z-a.pos.z)*n.z)/Math.max(.5,n.y):0); o.y=clamp(floor(o.x,o.z),y-.16*L,y+.16*L);return o; };
// ばね：行き先が急に変わっても、速さがなめらかにつながる（z=1 で行きすぎない）
const spring=(s,k,to,w,dt,z=1)=>{ const n=Math.max(1,Math.ceil(w*dt/.35)),h=dt/n,v=k+'v';let x=s[k]??to,u=s[v]??0;for(let i=0;i<n;i++){u+=((to-x)*w*w-2*z*w*u)*h;x+=u*h;}s[k]=x;s[v]=u;return x; };

// ── 跳ぶ ── 向きを変える → しゃがんでためる → 足をつけたまま一気に伸びる → 宙では重さだけで弧を描く → 前足から着いて、沈んで受け止める
const GR=6.2;
export function leap(a,dt,floor,hb){ const p=a.pos,L=a.L; let q=a.lp;
  if(!q||a.ht===0){ const S=.46*L,lz=.10,D=Math.max(.02,Math.hypot(a.tg.x-p.x,a.tg.z-p.z)),dx=(a.tg.x-p.x)/D,dz=(a.tg.z-p.z)/D,dy=wrap(Math.atan2(dx,dz)-a.yaw); let top=-9;const y0=p.y,y1=floor(a.tg.x,a.tg.z)+hb; for(let i=1;i<10;i++)top=Math.max(top,floor(lerp(p.x,a.tg.x,i/10),lerp(p.z,a.tg.z,i/10))+hb+.30*L*Math.sin(i/10*Math.PI));
    let vx=1,vy=1,T=.3,c=.7,n=.7;for(let k=0;k<8;k++){ const l=Math.hypot(vx,vy);c=vx/l;n=vy/l;const h0=y0+S*n,ap=Math.max(top,Math.max(h0,y1)+Math.max(.17*D,.40*L));vy=Math.sqrt(2*GR*(ap-h0));T=vy/GR+Math.sqrt(2*(ap-y1)/GR);vx=Math.max(.05,(D-S*c)/(T+lz/2)); }
    q=a.lp={y0:a.yaw,dy,tt:Math.abs(dy)<.12?0:clamp(Math.abs(dy)/2.7,.20,1.2)+.10,tc:.20+.10*(a.seed??.5),tp:2*S/Math.hypot(vx,vy),ta:T,tl:lz,vx,vy,dx,dz,S,c,n,p0:null,y1,st:'turn',t:0,D}; a.hd=q.tt+q.tc+q.tp+q.ta+q.tl; }
  a.ht+=dt; let t=a.ht; const ox=p.x,oy=p.y,oz=p.z; q.crouch=0;
  if(t<q.tt){ q.st='turn';a.yaw=wrap(q.y0+q.dy*smooth(0,1,t/Math.max(.01,q.tt-.10))); }
  else if((t-=q.tt)<q.tc){ q.st='crouch';a.yaw=wrap(q.y0+q.dy);q.crouch=smooth(0,.7,t/q.tc);q.t=t; }
  else { q.p0??=p.clone(); t-=q.tc; const fx=q.dx,fz=q.dz,P=q.p0; a.yaw=wrap(q.y0+q.dy);
    if(t<q.tp){ q.st='push';q.t=t;const s=q.S*(t/q.tp)**2;p.set(P.x+fx*q.c*s,P.y+q.n*s,P.z+fz*q.c*s); }
    else if((t-=q.tp)<q.ta){ q.st='air';q.t=t;const s=q.c*q.S+q.vx*t;p.set(P.x+fx*s,P.y+q.n*q.S+q.vy*t-GR*t*t/2,P.z+fz*s); }
    else { t=Math.min(t-q.ta,q.tl); if(q.st!=='land'){q.st='land';q.hit=Math.abs(q.vy-GR*q.ta);} q.t=t; const s=q.c*q.S+q.vx*q.ta+q.vx*(t-t*t/(2*q.tl));p.set(P.x+fx*s,q.y1,P.z+fz*s); } }
  a.v.set(p.x-ox,p.y-oy,p.z-oz).divideScalar(Math.max(dt,1e-3)); if(a.ht>=a.hd){a.lp=null;return true;} return false; }
// 跳んで行ける所か：途中に高い物が無く、段差も脚の力で越えられる
export const clear=(a,floor)=>{const p=a.pos,g=a.tg,y0=floor(p.x,p.z),y1=floor(g.x,g.z),m=Math.max(y0,y1);if(Math.abs(y1-y0)>a.L*4.5)return false;for(let i=1;i<10;i++)if(floor(lerp(p.x,g.x,i/10),lerp(p.z,g.z,i/10))>m+a.L*1.2)return false;return true;};
// 歩く道のり：動き出しと止まり際に、加速と減速の間をとる
export const ease=(t,hd)=>{const k=Math.min(.45,.38/hd),v=1/(1-k);return t<k?v*t*t/(2*k):t>1-k?1-v*(1-t)*(1-t)/(2*k):v*(t-k/2);};

// 宙での足の場所（体長1の体の座標。x は片側）：けった後に後ろへ流れる形 と、着地へ備える形
const AIR={ fore:[[.185,.055,-.16],[.150,-.075,.40]], hind:[[.150,.100,-1.02],[.250,.020,-.16]] };
export class Gait{
  constructor(p,n,b=spread(p)){ this.p=p;this.bind=b;this.data=new Float32Array(NBONE*2*n*4);this.tex=new THREE.DataTexture(this.data,NBONE*2,n,THREE.RGBAFormat,THREE.FloatType);this.tex.minFilter=this.tex.magFilter=THREE.NearestFilter;this.tex.generateMipmaps=false;for(let i=0;i<NBONE*n;i++)this.data[i*8+3]=1;this.tex.needsUpdate=true;
    // 休んだ姿の骨：[付け根, 先, 曲がる向き]
    this.F=[]; for(const e of [1,-1])for(const hind of [0,1]){ const P=hind?[p.hip,p.kn,p.an,p.ft]:[p.sh,p.el,p.wr],J=P.map(q=>vx(e,q)); const f={e,hind,J,b0:(e>0?0:7)+(hind?3:0),l1:J[0].distanceTo(J[1]),l2:J[1].distanceTo(J[2]),off:hind?(e>0?0:.5):(e>0?.25:.75),at:hind?J[3]:J[2],air:AIR[hind?'hind':'fore'].map(q=>vx(e,q))};
      const K=f.K=(hind?[b.hip,b.kn,b.an,b.ft]:[b.sh,b.el,b.wr]).map(q=>vx(e,q)),kx=K[2].clone().sub(K[0]).normalize(),kp=K[1].clone().sub(K[0]);kp.addScaledVector(kx,-kp.dot(kx)).normalize(); f.q0=[frame(K[1].clone().sub(K[0]),HN.crossVectors(kx,kp),new Q()).invert(),frame(K[2].clone().sub(K[1]),HN,new Q()).invert()];
      if(hind){const d=J[2].clone().sub(J[3]);f.l3=d.length();f.el=Math.asin(d.y/f.l3);f.hd=new V(d.x,0,d.z).normalize();f.ax=f.hd.clone().cross(UP).normalize();f.q3=frame(d,UP,new Q()).multiply(frame(K[2].clone().sub(K[3]),UP,new Q()).invert());} bendSet(f);this.F.push(f); } }
  // 足の場所と体のゆれを、1コマ進める
  walk(a,dt,q0,floor){ const L=a.L,g=a.gt??={c:a.seed,w:0,ft:null,rest:0},hop=a.mode==='hop',wk=hop&&a.wk,q=hop&&!wk?a.lp:null,st=q?.st,sp=wk?Math.hypot(a.v.x,a.v.z)/L:0; (g.q??=new Q()).copy(q0);g.dt=dt;
    const far=()=>g.ft.some((s,i)=>s.s>=1&&!s.b&&(this.home(a,this.F[i],_a),Math.hypot(s.w.x-_a.x,s.w.z-_a.z)>1.3*L)); if(!g.ft||!q&&far())g.ft=this.F.map(f=>{const w=this.home(a,f,new V());ground(a,floor,w);return{w,o:w.clone(),to:null,b:null,yaw:a.yaw,y0:a.yaw,s:1,ts:.3,h:0,st:.5,age:1,el:f.el??0,tp:0};});
    spring(g,'w',wk?1:0,wk?9:6,dt); const fr=sp/STEP;g.c=(g.c+fr*dt)%1; const left=wk?Math.hypot(a.tg.x-a.pos.x,a.tg.z-a.pos.z)/L:0,turn=st==='turn',air=st==='air'; let busy=0;for(const s of g.ft)if(s.s<1)busy++; g.rest-=dt*(turn?4:1);
    this.F.forEach((f,i)=>{ const s=g.ft[i],pf=(g.c+f.off)%1; s.age+=dt; let el=f.el,tp=0;
      const swing=(ts,to)=>{s.s=0;s.b=null;s.o.copy(s.w);s.y0=s.yaw;s.ts=ts;s.to=to;busy++;};
      if(q&&(st==='push'||air)){ // 前足は先に離れ、後ろ足は伸びきってから離れる
        const go=air||!f.hind&&q.t>q.tp*.25; if(go&&!s.b&&s.s>=1&&!(air&&q.t>q.ta*.6)){s.b=true;s.b0=null;s.ta=0;}
        if(s.b&&air&&q.t>q.ta-(f.hind?.035:.085)){ const c=Math.cos(q.y0+q.dy),n=Math.sin(q.y0+q.dy),x=f.at.x*L,z=(f.at.z+(f.hind?0:.03))*L,to=new V(a.tg.x+x*c+z*n,0,a.tg.z-x*n+z*c);const y1=q.y1-L*(a.S?.belly??.105);to.y=clamp(floor(to.x,to.z),y1-.16*L,y1+.16*L);swing(f.hind?.15:.085,to); } }
      if(s.b){ s.ta+=dt; const u=air?q.t/q.ta:0,k=smooth(0,1,s.ta/(f.hind?.10:.13)),r=smooth(f.hind?.42:.30,f.hind?.98:.80,u); s.k=k;s.r=r;s.yaw=a.yaw;s.h=0; if(f.hind){el=lerp(lerp(f.el,2.75,k),f.el+.35,r);tp=lerp(2.5*k,.35,r);}else tp=lerp(1.9*k,-.35,r); }
      else if(s.s>=1){ let go=false; if(wk&&fr>.10)go=pf>DUTY&&pf<DUTY+.18&&busy<2&&s.age>.12;else if((!wk&&!q||turn)&&busy<(turn?2:1)&&g.rest<0){this.home(a,f,_a);go=Math.hypot(_a.x-s.w.x,_a.z-s.w.z)>(turn?.07:.035)*L||Math.abs(wrap(a.yaw-s.yaw))>(turn?.16:.22);} if(go)swing(wk?clamp((1-DUTY)/Math.max(fr,.2),.19,.38):turn?.19:.27,null);
        const late=wk?smooth(.50,1.0,pf<DUTY?pf/DUTY:s.age>.15?1:0):0; if(f.hind){el+=.52*late*g.w; if(st==='push')el=lerp(f.el,2.0,smooth(.1,1,q.t/q.tp));}else tp=.30*late; }
      if(s.s<1){ const u0=s.s;s.s=Math.min(1,s.s+dt/s.ts); if(s.to)_a.copy(s.to);else{const lead=Math.min(left,sp*(1-s.s)*s.ts+(wk?STEP*DUTY*.5*Math.min(1,fr*1.4):0)-(!wk?0:f.hind?.15*Math.min(1,fr*1.4):.05)); /* 後ろ足は前へ出しすぎず、後ろへ長くけり切る */ this.home(a,f,_a);_a.x+=Math.sin(a.wd??a.yaw)*lead*L;_a.z+=Math.cos(a.wd??a.yaw)*lead*L;ground(a,floor,_a); /* 行き先は、なめらかに追う */ if(u0===0||!s.t)(s.t??=new V()).copy(_a);else s.t.lerp(_a,1-Math.exp(-22*dt));_a.copy(s.t);}
        const u=s.s,e=smooth(0,1,u),up=Math.sin(Math.PI*u)**2; s.w.lerpVectors(s.o,_a,e);s.yaw=s.y0+wrap(a.yaw-s.y0)*e; s.h=s.to?0:up*(f.hind?.070:.095); if(!s.to){if(f.hind){el+=.30*up;tp=.80*up;}else tp=.75*Math.sin(Math.PI*u)*(1-u);} if(u>=1){s.h=0;s.age=0;s.to=null;g.rest=.05;} }
      const w=q&&st!=='turn'?60:26; if(f.hind)spring(s,'el',el,w,dt);spring(s,'tp',tp,w,dt); });
    // 体のゆれ：浮いた後ろ足の側が前へ出て、反対の足へ重みが移る
    const k=g.w,c=(g.c-.85)*TAU; g.yaw=-.085*k*Math.cos(c);g.roll=.055*k*Math.cos(c-.5);g.pitch=.022*k*Math.sin(c*2);g.lift=.040*k+.010*k*Math.cos(c*2);g.sway=-.022*k*Math.cos(c-.5);g.surge=.016*k*Math.sin(c*2+.6);g.bend=-.17*k*Math.cos(c+.25);
    // 跳ぶ時の体：しゃがみ、頭を上げて飛び出し、弧に沿って頭が下がり、着地の勢いで沈んで、ひと息おいて戻る
    if(st==='land'&&!q.k){q.k=1;g.cyv=(g.cyv||0)-Math.min(1.9,q.hit/L*.085);g.npv=(g.npv||0)-2.2;} const sq=q?.crouch||0; spring(g,'cy',sq?-.060*sq:0,air?14:st==='push'?40:17,dt,air||sq?1:.46); spring(g,'cz',-.055*sq,st==='push'?40:16,dt);
    const v=air?Math.atan2(q.vy-GR*q.t,q.vx):0; spring(g,'np',st==='crouch'?.07*sq:st==='push'?.42:air?clamp(v*.62+.02,-.40,.55):0,st==='push'?42:air?22:15,dt,air||st==='push'?1:.62); g.lift+=g.cy;g.surge+=g.cz;g.pitch-=g.np; return g; }
  // 足先の置き場所から、骨の向きを求めて書きこむ。mat=体→世界（ゆれを足した後） inv=その逆
  pose(i,a,inv,mat){ const g=a.gt; this.F.forEach((f,n)=>{ const s=g.ft[n],J=f.J,K0=f.K,A=new V().copy(J[0]);A.x+=g.bend*(J[0].z+.06)**2; const T=new V().copy(s.w).applyMatrix4(inv);
      if(s.b){ s.b0??=T.clone(); T.copy(s.b0).lerp(_a.copy(f.air[0]).addScaledVector(UP,-f.at.y),s.k).lerp(_a.copy(f.air[1]).addScaledVector(UP,-f.at.y),s.r); if(mat)s.w.copy(T).applyMatrix4(mat); }
      T.y=clamp(T.y,-.8,.3)+f.at.y+s.h; const yaw=wrap(s.yaw-a.yaw)-g.yaw,K=new V(); _r.setFromAxisAngle(UP,yaw);
      if(f.hind){ const N=new V().copy(f.hd).multiplyScalar(Math.cos(s.el)).addScaledVector(UP,Math.sin(s.el)).applyQuaternion(_r),d0=N.clone();N.multiplyScalar(f.l3).add(T); knee(A,N,f.l1,f.l2,bendTo(f,s,A,N,g.dt||0,_e),K);
        this.put(i,f,0,K0[0],A,frame(K.clone().sub(A),HN,new Q()).multiply(f.q0[0]));this.put(i,f,1,K0[1],K,frame(N.clone().sub(K),HN,new Q()).multiply(f.q0[1]));
        T.sub(N).normalize().multiplyScalar(f.l3).add(N); const q=new Q().setFromAxisAngle(f.ax,s.el-f.el).premultiply(_r).premultiply(_q.setFromUnitVectors(d0,_a.copy(N).sub(T).normalize())).multiply(f.q3); this.put(i,f,2,K0[3],T,q); _q.setFromAxisAngle(_b.set(1,0,0),s.tp);this.put(i,f,3,K0[3],T,new Q().copy(_r).multiply(_q)); }
      else { T.y+=.09*Math.max(0,s.tp)*(s.b?0:g.w)*(s.s<1?0:1);knee(A,T,f.l1,f.l2,bendTo(f,s,A,T,g.dt||0,_e),K); this.put(i,f,0,K0[0],A,frame(K.clone().sub(A),HN,new Q()).multiply(f.q0[0]));this.put(i,f,1,K0[1],K,frame(T.clone().sub(K),HN,new Q()).multiply(f.q0[1])); _q.setFromAxisAngle(_b.set(1,0,0),s.tp);this.put(i,f,2,K0[2],T,new Q().copy(_r).multiply(_q)); } }); }
  put(i,f,b,r,P,q){ const o=(i*NBONE*2+(f.b0+b)*2)*4,D=this.data;D[o]=q.x;D[o+1]=q.y;D[o+2]=q.z;D[o+3]=q.w;_a.copy(r).applyQuaternion(q);D[o+4]=P.x-_a.x;D[o+5]=P.y-_a.y;D[o+6]=P.z-_a.z; }
  // 休んだ姿へ持っていった時の、各点の場所（模様用）
  rest(geo){ const g={bend:0,w:0,yaw:0,ft:this.F.map(f=>({w:new V(f.at.x,0,f.at.z),yaw:0,s:1,h:0,el:f.el??0,tp:0}))};this.pose(0,{gt:g,yaw:0},new THREE.Matrix4()); const D=this.data,P=geo.attributes.position,J=geo.attributes.j,U=geo.attributes.uv,o=new Float32Array(P.count*3),bn=(b,p,r)=>{const k=b*8;_q.set(D[k],D[k+1],D[k+2],D[k+3]);return r.copy(p).applyQuaternion(_q).add(_d.set(D[k+4],D[k+5],D[k+6]));},p=new V(),a=new V(),c=new V();
    for(let i=0;i<P.count;i++){p.fromBufferAttribute(P,i);const w=J.getX(i);if(w>.002&&geo.attributes.k.getX(i)<.5){const hd=U.getX(i)>1.5,s=(p.x>=0?0:7)+(hd?3:0),n=hd?3:2,u=U.getY(i),b=clamp(Math.floor(u),0,n),t=u-b;bn(s+b,p,a);if(t<.24&&b>.5)a.lerp(bn(s+b-1,p,c),.5-.5*t/.24);else if(t>.76&&b<n-.5)a.lerp(bn(s+b+1,p,c),.5-.5*(1-t)/.24);p.lerp(a,w);}p.toArray(o,i*3);} geo.setAttribute('pr',new THREE.BufferAttribute(o,3)); }
  // 休んだ時の足の場所（斜面では、傾いた体の横に置く）
  home(a,f,o){return o.set(f.at.x*a.L,0,f.at.z*a.L).applyQuaternion(a.gt.q).add(a.pos);}
  dispose(){this.tex.dispose();}
}
