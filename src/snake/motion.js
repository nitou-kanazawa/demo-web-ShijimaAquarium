// 蛇の動き。頭が通った軌跡を体がそのままなぞる（実際の蛇行と同じく横滑りしない）ことを基本に、
// 地形・自分の体への乗り上げ、鎌首、首振り、呼吸、舌、尾、あくび、突く構え、身じろぎを重ねる。
import * as THREE from 'three';
import {clamp,lerp,smooth} from './shape.js';
import {NS} from './snake.js';
import {rng} from './headScales.js';
const NC=240, TAU=Math.PI*2;
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
// ばね：ゆっくり動き出し、行きすぎずに止まる
const spring=(o,k,T,w,dt)=>{const v=o[k+'V']||0,x=o[k],a=w*w*(T-x)-2*w*v;o[k+'V']=v+a*dt;o[k]=x+o[k+'V']*dt;};
class Osc{ // なめらかな不規則変動
  constructor(r,f){this.p=[r()*9,r()*9,r()*9].map(v=>v*7);this.f=f;}
  at(t){const f=this.f*TAU;return (Math.sin(t*f+this.p[0])+.6*Math.sin(t*f*1.73+this.p[1])+.35*Math.sin(t*f*2.91+this.p[2]))/1.95;}
}
export class Motion{
  constructor(snake,world,opt){
    this.sn=snake; this.w=world; const sp=snake.spec; this.L=snake.L; this.HL=snake.HL; this.o=Object.assign({speed:.07,amp:.75,wave:.42,coilR:0,frontLen:.16,turn:1/(sp.girth*2.2),lift:.02,breath:9,tongueGap:[2.5,7],rest:[25,50],roam:[25,50],heavy:0},opt);
    this.R=rng((sp.seed||1)*77+3); this.t=0; this.ds=this.L/420; this.tr=[]; this.sig=0; this.v=0; this.vT=0;
    this.P=new Float32Array(NS*3);this.U=new Float32Array(NS*3);this.SX=new Float32Array(NS);this.SY=new Float32Array(NS);
    this.c={x:new Float32Array(NC),y:new Float32Array(NC),z:new Float32Array(NC),lo:new Float32Array(NC),r:new Float32Array(NC),yy:new Float32Array(NC),ux:new Float32Array(NC),uy:new Float32Array(NC),uz:new Float32Array(NC)};
    for(let i=0;i<NC;i++) this.c.r[i]=snake.shape.radius(i/(NC-1)*this.L)*(sp.section.top+sp.section.bot)*.5;
    this.first=true;
    this.yaw=0;this.yawT=0;this.pitch=0;this.pitchT=0;this.rear=0;this.rearT=0;this.hood=0;this.hoodT=0;this.sneck=0;this.sneckT=0;this.tail=0;this.tailT=0;this.rattle=0;this.rattleT=0;this.puff=0;this.puffT=0;this.dangle=0;this.dangleT=0;
    this.oy=new Osc(this.R,.045);this.op=new Osc(this.R,.06);this.os=new Osc(this.R,.09);this.ob=new Osc(this.R,.02);
    this.jaw=0;this.yw=null;this.stk=null;this.lunge=0;this.look={yaw:0,pitch:0,t:0};this.attn={x:0,y:0,z:0,w:0,on:false};this.aim=0;this.shift=null;this.shiftNext=6;this.recP=0;this.eye={h:0,v:0,t:0,H:0,V:0};this.yawnNext=lerp(35,90,this.R());
    this.tg={on:false,t:0,next:1.5};this.breathP=0; this.mode='rest';this.modeT=0;this.modeEnd=12; this.goal=null; this.manual=null; this.events=[];
    this.hd=new THREE.Vector3(0,0,1);this.init();
  }
  // ── 軌跡 ──
  push(x,z,y,up){this.tr.push({x,z,y,up});}
  init(){
    const o=this.o,w=this.w; const n=Math.ceil(this.L*1.35/this.ds);
    if(o.path3){ this.p3=o.path3(this); this.p3.fill(this,n); this.sig=this.p3.end; return; }
    const S=o.start||{x:0,z:0,a:0}; const pts=[];
    if(o.coilR){ // とぐろ：内側が頭。中心から外へ描いてから逆順にする
      let a=S.a,s=0; const pit=o.coilPitch??this.sn.spec.girth*.98; for(let i=0;i<n;i++){ const sh=i*this.ds,cr=o.coilR+pit*a_(a-S.a),hr=o.coilHead||0; const rr=hr?lerp(hr,cr,smooth(0,o.coilHeadLen*this.L,sh)):cr; pts.push([S.x+Math.cos(a)*rr*(o.coilE??1.12),S.z+Math.sin(a)*rr]); a+=this.ds/Math.max(rr,.01); }
      pts.reverse();
    } else { let x=S.x,z=S.z,h=S.a+Math.PI; for(let i=0;i<n;i++){ pts.push([x,z]); const k=i*this.ds; const hh=h+(o.startAmp??o.amp)*Math.sin(k/(o.wave*this.L)*TAU+1)+ (S.curl||0)*k/this.L; x+=Math.cos(hh)*this.ds; z+=Math.sin(hh)*this.ds; } pts.reverse(); }
    for(const p of pts) this.push(p[0],p[1]);
    const a=pts[n-6],b=pts[n-1]; this.heading=Math.atan2(b[1]-a[1],b[0]-a[0]); this.dir=this.heading; this.sig=(this.tr.length-3)*this.ds; this.ph=0; this.curv=0;
  }
  // 1歩ぶん先の軌跡を作る
  extend(){
    const o=this.o,w=this.w,ds=this.ds; if(this.p3){this.p3.step(this);return;}
    const last=this.tr[this.tr.length-1]; const x=last.x,z=last.z;
    if(!this.goal||Math.hypot(this.goal.x-x,this.goal.z-z)<this.L*.10||(this.goalLeft-=ds)<0){ this.goal=w.pickGoal?w.pickGoal(this.R,x,z,this):{x:0,z:0}; this.goalLeft=this.L*1.8; }
    // 進みたい向きを候補から選ぶ
    if(((this.tr.length)%4)===0||this.want===undefined){ const g=Math.atan2(this.goal.z-z,this.goal.x-x); let best=1e9,ba=this.dir; const own=[],n0=this.tr.length,sk=Math.ceil(this.sn.spec.girth*4/ds),R2=this.sn.spec.girth*2.1,sa=o.selfAvoid??.5; for(let q=n0-sk;q>Math.max(0,n0-this.L/ds);q-=9)own.push(this.tr[q]); const look=Math.max(this.L*.13,this.sn.spec.girth*2.5);
      for(let i=-8;i<=8;i++){ const a=this.dir+i*.17; let c=Math.abs(wrap(a-g))*.55+Math.abs(i)*.028; for(const f of [.35,.7,1.05,1.5]){ const px=x+Math.cos(a)*look*f,pz=z+Math.sin(a)*look*f; c+=w.cost(px,pz)*(1.6-f*.7); for(const e of own){const ox=e.x-px,oz=e.z-pz;if(ox*ox+oz*oz<R2*R2){c+=sa;break;}} } if(c<best){best=c;ba=a;} } this.want=ba; }
    let dd=wrap(this.want-this.dir); this.dir+=clamp(dd*.10,-o.turn*ds*.75,o.turn*ds*.75);
    this.ph+=ds/(o.wave*this.L)*TAU*(1+.18*this.ob.at(this.tr.length*ds*2/this.L*5));
    const amp=o.amp*(1+.25*Math.sin(this.ph*.231+1.3)); const h=this.dir+amp*Math.sin(this.ph); let dh=wrap(h-this.heading); const mc=o.turn*ds; dh=clamp(dh,-mc,mc); this.curv=lerp(this.curv,dh,.35); this.heading+=this.curv;
    const nx=x+Math.cos(this.heading)*ds,nz=z+Math.sin(this.heading)*ds; this.push(nx,nz);
  }
  at(sig,out){ const f=sig/this.ds,i=clamp(Math.floor(f),0,this.tr.length-2),k=clamp(f-i),a=this.tr[i],b=this.tr[i+1]; out.x=lerp(a.x,b.x,k);out.z=lerp(a.z,b.z,k); if(a.y!==undefined){out.y=lerp(a.y,b.y,k); if(a.up){out.ux=lerp(a.up[0],b.up[0],k);out.uy=lerp(a.up[1],b.up[1],k);out.uz=lerp(a.up[2],b.up[2],k);}} return out; }
  // ── 行動の切り替え ──
  setMode(m,dur){ this.mode=m;this.modeT=0; const r=a=>lerp(a[0],a[1],this.R()); this.modeEnd=dur??(m==='rest'?r(this.o.rest):m==='roam'?r(this.o.roam):m==='peek'?lerp(4,10,this.R()):m==='display'?lerp(14,22,this.R()):10); this.onmode?.(m); }
  think(dt){
    this.modeT+=dt; const o=this.o,m=this.mode;
    if(this.modeT>this.modeEnd&&!this.manual){ let n; if(m==='rest') n=this.R()<(o.pRoam??.75)?'roam':'peek'; else if(m==='roam') n=this.R()<.55?'peek':'rest'; else if(m==='peek') n=(o.display&&this.R()<(o.pDisplay??.3))?'display':this.R()<(o.pRoam??.75)?'roam':'rest'; else n='peek'; this.setMode(n); }
    const mv=m==='roam'; if(this.p3){ if(m==='roam'&&this.modeT<.1) this.p3.stop=null; if(mv&&this.p3.stop&&this.sig>=this.p3.stop-.012){this.setMode('rest');} }
    this.vT=mv?o.speed*(1+.45*this.os.at(this.t))*smooth(0,1.6,this.modeT):0; if(mv&&this.os.at(this.t*.8+40)>.62) this.vT*=.12; if(this.p3&&this.p3.stop) this.vT*=.15+.85*smooth(0,.12,this.p3.stop-this.sig);
    if(m==='display'&&o.display) o.display(this); else { this.rearT=0;this.hoodT=0;this.sneckT=o.restNeck&&m!=='roam'?o.restNeck:0;this.tailT=0;this.rattleT=0;this.puffT=0; }
    const still=1-clamp(this.v/o.speed*1.4); // 視線：ある方を見て、しばらく止まり、また別の方を見る
    const K=this.look; if((K.t-=dt)<0){ const R=this.R; K.t=m==='peek'?lerp(1.4,4.5,R()):m==='roam'?lerp(2,5,R()):lerp(6,16,R()); const s=(R()<.5?-1:1)*Math.pow(R(),.7); K.yaw=(R()<.25?0:s)*(m==='rest'?.20:m==='peek'?.95:.30); K.pitch=(R()-.35)*(m==='peek'?.36:.10); }
    this.yawT=(K.yaw+.10*this.oy.at(this.t*2))*(.25+.75*still)*(o.look??1); this.pitchT=(o.lift0??.05)+(m==='peek'?.42+K.pitch:m==='roam'?.10+K.pitch:.02)*(o.pitchK??1);
    // 来館者に気づく：指し示された方へ、ゆっくり頭を向ける
    const A=this.attn; A.w=damp(A.w,A.on&&!this.stk&&!this.yw?1:0,A.on?1.6:.7,dt); if(A.w>.01&&this.h0!==undefined){ const P=this.P,dx=A.x-P[0],dy=A.y-P[1],dz=A.z-P[2]; this.yawT=lerp(this.yawT,clamp(wrap(Math.atan2(dz,dx)-this.h0),-1.5,1.5)*(.35+.65*still),A.w); this.pitchT=lerp(this.pitchT,clamp(Math.atan2(dy,Math.hypot(dx,dz))+.16,.02,.75)*(o.pitchK??1),A.w); }
    // あくび：顎をゆっくり開き、左右にずらして、閉じる
    if(!this.manual&&(m==='rest'||m==='peek')&&this.v<o.speed*.08&&(this.yawnNext-=dt)<0) this.yawn(); this.dangleT=(o.dangle&&m==='peek')?o.dangle:0;
  }
  yawn(){ if(this.yw||this.stk)return; if(this.mode==='roam'||this.mode==='display'){ if(this.manual)return; this.setMode('rest'); this.yawnNext=2.2; return; } this.yw={t:0,d:lerp(5.6,7.2,this.R()),a:lerp(.88,1,this.R())}; this.yawnNext=lerp(90,210,this.R()); this.onmode?.('yawn'); }
  strike(){ if(this.stk||this.yw)return; this.stk={t:0}; this.onstrike?.(); }
  jaws(dt){ let j=0; const y=this.yw,k=this.stk; this.lunge=0; this.gape=0;
    if(y){ y.t+=dt; const u=y.t/y.d; j=y.a*(smooth(.04,.36,u)*(1-smooth(.52,.70,u))+.42*smooth(.72,.80,u)*(1-smooth(.84,.96,u)))*(1+.05*Math.sin(y.t*5.2)*smooth(.3,.4,u)); this.gape=j; if(u>=1){this.yw=null;this.onmode?.(this.mode);} }
    if(k){ k.t+=dt; const c=this.o.rearLen?{a:.16,h:.10,r:1.5}:{a:.075,h:.05,r:.85}; const t=k.t; this.lunge=t<c.a?Math.pow(t/c.a,1.6):1-smooth(c.a+c.h,c.a+c.h+c.r,t); j=Math.max(j,(this.o.strikeJaw??.8)*smooth(0,c.a*.7,t)*(1-smooth(c.a+c.h,c.a+c.h+.4,t))); if(t>c.a+c.h+c.r)this.stk=null; }
    this.jaw=Math.max(j,this.jawT||0); }
  update(dt){
    dt=Math.min(dt,.05); this.t+=dt; this.think(dt); this.jaws(dt); const o=this.o,L=this.L,HL=this.HL,c=this.c;
    this.v=damp(this.v,this.vT,1.1,dt); this.sig+=this.v*dt; while(this.sig>(this.tr.length-3)*this.ds) this.extend();
    if(this.tr.length>4000&&!this.p3){const cut=this.tr.length-Math.ceil(L*1.3/this.ds);this.tr.splice(0,cut);this.sig-=cut*this.ds;}
    for(const k of ['yaw','pitch']) spring(this,k,this[k+'T'],this.mode==='rest'&&!this.attn.on?1.5:2.5,dt); spring(this,'rear',this.rearT,this.rearT?1.9:1.3,dt);this.rear=clamp(this.rear);this.hood=damp(this.hood,this.hoodT,1.5,dt);spring(this,'sneck',this.sneckT,1.5,dt);this.sneck=clamp(this.sneck);this.tail=damp(this.tail,this.tailT,1.4,dt);this.rattle=damp(this.rattle,this.rattleT,5,dt);this.puff=damp(this.puff,this.puffT,1.2,dt);this.dangle=damp(this.dangle,this.dangleT,.35,dt);
    // 1) 軌跡の上に体を並べる
    const q={},step=L/(NC-1); if(!this.p3) this.settle(dt); const sh=this.shift; for(let i=0;i<NC;i++){ this.at(this.sig-i*step,q); c.x[i]=q.x;c.z[i]=q.z; if(sh){ const s=i/(NC-1),e=(s-sh.s)/sh.w,b=Math.exp(-e*e)*sh.k*smooth(.10,.22,s); if(b>1e-4||b<-1e-4){ this.at(this.sig-(i+1.5)*step,_a); const dx=q.x-_a.x,dz=q.z-_a.z,l=Math.hypot(dx,dz)||1; q.x-=dz/l*b;q.z+=dx/l*b;c.x[i]=q.x;c.z[i]=q.z; } } c.lo[i]=q.y!==undefined?q.y:this.w.support(q.x,q.z)+c.r[i]*.93; if(q.ux!==undefined){c.ux[i]=q.ux;c.uy[i]=q.uy;c.uz[i]=q.uz;} else {c.ux[i]=0;c.uy[i]=1;c.uz[i]=0;} }
    // 2) 自分の体を越える所は持ち上げる（頭側が上）
    const gap=Math.ceil(this.sn.spec.girth*2.2/step);
    for(let i=NC-1-gap;i>=0;i--){ let lo=c.lo[i]; for(let j=i+gap;j<NC;j++){ const dx=c.x[i]-c.x[j],dz=c.z[i]-c.z[j],R=(c.r[i]+c.r[j])*.90,d2=dx*dx+dz*dz; if(d2<R*R){ const base=this.first?c.lo[j]:c.yy[j]; if(o.path3&&Math.abs(base-c.lo[i])>R*2.4) continue; const y=base+Math.sqrt(R*R-d2); if(y>lo)lo=y; } } c.lo[i]=lo; }
    // 3) 体の張りで、くぼみや段差をなめらかに渡す
    for(let i=0;i<NC;i++) c.y[i]=c.lo[i]; const it=o.stiff??44; for(let k=0;k<it;k++){ let pv=c.y[0]; for(let i=1;i<NC-1;i++){ const cu=c.y[i],av=(pv+c.y[i+1])*.5; pv=cu; c.y[i]=Math.max(c.lo[i]-c.r[i]*.06,av>cu?av:lerp(cu,av,.25)); } }
    const kk=this.first?1:1-Math.exp(-dt*7); for(let i=0;i<NC;i++) c.yy[i]=lerp(c.yy[i]||c.y[i],c.y[i],kk); if(this.first) for(let i=0;i<NC;i++)c.yy[i]=c.y[i];
    // 4) 前半身：根元から向きを積み上げて鎌首・首振りを作る
    this.front(c,step);
    if(this.tail>.005) this.tailPose(c,step);
    this.upsample(c); this.head(dt); this.shapeScale(dt); this.sn.write(this.P,this.U,this.SX,this.SY); this.sn.setJaw(this.jaw); this.eyes(dt); this.tongue(dt); this.first=false;
  }
  // 休んでいる間も、ときどき体の一部を少しずらして収まりを直す
  settle(dt){ const g=this.sn.spec.girth; if(!this.shift){ if(this.v<this.o.speed*.05&&(this.shiftNext-=dt)<0){ const R=this.R; this.shift={t:0,d:lerp(3.5,6.5,R()),s0:lerp(.25,.75,R()),dir:R()<.5?-1:1,w:lerp(.05,.10,R()),A:g*lerp(.10,.24,R())*(R()<.5?-1:1),s:0,k:0}; } return; }
    const S=this.shift; S.t+=dt; const u=S.t/S.d; S.s=S.s0+S.dir*.22*u; S.k=S.A*Math.pow(Math.sin(Math.PI*clamp(u)),2); if(u>=1){this.shift=null;this.shiftNext=lerp(5,16,this.R());} }
  front(c,step){
    const o=this.o,L=this.L; const lg=this.lunge,sk=this.sneck*(1-lg); const Lf=(lerp(o.frontLen,o.rearLen??o.frontLen,this.rear)*(1+this.dangle*.5)+(o.rearLen?0:.14*lg))*L; // 積み上げの始点は動かさない（始点が1段ずつ切り替わると、首が跳ねる）
    const a=this.fa||(this.fa=Math.min(NC-2,Math.ceil(Math.max(o.frontLen*(o.dangle?1.5:1),o.rearLen||0,o.strikes?o.frontLen+.14:0)*L/step)+1)); let x=c.x[a],y=c.yy[a],z=c.z[a];
    const yaw=this.yaw,pit=this.pitch,sw=this.rear>.02?Math.sin(this.t*.55)*.16+Math.sin(this.t*.23+1)*.12:0; let ayaw=0;
    // もとの向き（積み上げる前に控える）
    const D=this._d||(this._d=new Float32Array(NC*3)); for(let i=a;i>0;i--){ let dx=c.x[i-1]-c.x[i],dy=c.yy[i-1]-c.yy[i],dz=c.z[i-1]-c.z[i]; const l=Math.hypot(dx,dy,dz)||1; D[i*3]=dx/l;D[i*3+1]=dy/l;D[i*3+2]=dz/l; }
    const g0=clamp(Lf/step,1,a),j0=Math.min(a-1,Math.floor(g0)),j1=j0+1,h00=Math.atan2(D[j0*3+2],D[j0*3]); const ha=h00+wrap(Math.atan2(D[j1*3+2],D[j1*3])-h00)*(g0-j0); this.h0=Math.atan2(D[5],D[3]);
    const A=this.attn,def=1.57+(ha>-1.57&&ha<1.57?-.36:.36); this.aimA=this.aimA===undefined?def:this.aimA+wrap((A.w>.3?Math.atan2(A.z-z,A.x-x):def)-this.aimA)*.035;
    for(let i=a;i>0;i--){ const u=clamp(1-i*step/Lf), w=smooth(0,.85,u); let dx=D[i*3],dy=D[i*3+1],dz=D[i*3+2]; let h=Math.atan2(dz,dx),p=Math.asin(clamp(dy,-1,1));
      const r=this.rear; if(r>.01){ const hh=ha+wrap(h-ha)*(1-r*.9); const face=wrap(this.aimA-ha); h=hh+face*smooth(.02,.45,u)*r+sw*u*r; const pr=1.42*smooth(0,.30,u)*(1-smooth(.765,.885,u)*1.0)*(1-lg*(.20+.34*smooth(.2,.6,u))); p=lerp(p,pr,r); }
      if(lg>.001&&!o.rearLen){ h+=wrap(this.aimA-h)*lg*smooth(0,.34,u); p=lerp(p,.16*Math.sin(u*Math.PI)+.03,lg*smooth(0,.3,u)); }
      if(sk>.01){ // S字に縮めた首（すぐ打ち出せる構え）
        const s=sk; h+=s*2.1*Math.sin(u*TAU*.98)*smooth(0,.12,u)*(1-smooth(.92,1,u)); p=lerp(p,.42*Math.sin(clamp(u*1.15)*Math.PI)*(1-.6*smooth(.75,1,u)),s); }
      if(this.dangle>.01){ const s=this.dangle; p=lerp(p,-1.05*smooth(0,.35,u)+1.25*smooth(.62,.95,u),s); h+=s*(.7*Math.sin(u*5.5)*u+(o.dangleTurn||0)*smooth(0,.5,u)); }
      h+=yaw*w*w*(1-this.dangle*.4); p+=this.gape*(o.gapeUp??.34)*smooth(.0,.6,u)*(1-r*.6); p+=pit*(1-lg)*(smooth(.05,.6,u)*(1-smooth(.70,1,u)*.75))*(1-r)*(1-sk*.6)*(1-this.dangle);
      const cp=Math.cos(p); x+=Math.cos(h)*cp*step;y+=Math.sin(p)*step;z+=Math.sin(h)*cp*step; const k=i-1; c.x[k]=x;c.z[k]=z; if(!this.p3){const m=this.w.support(x,z)+c.r[k]*.95; if(y<m)y=m;} c.yy[k]=y;
      if(r>.01||this.dangle>.01||this.sneck>.01){ const s=Math.max(r,this.dangle,this.sneck); const ux=-Math.sin(p)*Math.cos(h),uy=cp,uz=-Math.sin(p)*Math.sin(h); c.ux[k]=lerp(c.ux[k],ux,s);c.uy[k]=lerp(c.uy[k],uy,s);c.uz[k]=lerp(c.uz[k],uz,s); } }
  }
  tailPose(c,step){ const o=this.o,T=this.tail,n=Math.ceil((o.tailLen??.09)*this.L/step),a=NC-1-n; let x=c.x[a],y=c.yy[a],z=c.z[a]; let h=Math.atan2(c.z[a]-c.z[a-1],c.x[a]-c.x[a-1]); const j=this.rattle; let px0=c.x[a],pz0=c.z[a]; const wob=j*Math.sin(this.t*431.7)*.5+j*(this.R()-.5)*.5;
    for(let i=a+1;i<NC;i++){ const u=(i-a)/n; const ox=c.x[i],oz=c.z[i],h0=Math.atan2(oz-pz0,ox-px0);px0=ox;pz0=oz; let p=T*1.35*smooth(0,.55,u); const hh=h0+wob*.32*u*u; const cp=Math.cos(p); x+=Math.cos(hh)*cp*step;y+=Math.sin(p)*step;z+=Math.sin(hh)*cp*step; const tk=smooth(.005,.25,T); const X0=c.x[i],Y0=c.yy[i],Z0=c.z[i]; c.x[i]=lerp(X0,x,tk);c.yy[i]=lerp(Y0,y,tk);c.z[i]=lerp(Z0,z,tk); c.ux[i]=lerp(c.ux[i],Math.sin(p)*Math.cos(hh),T);c.uy[i]=lerp(c.uy[i],cp,T);c.uz[i]=lerp(c.uz[i],Math.sin(p)*Math.sin(hh),T); } }
  upsample(c){ const P=this.P,U=this.U; const f=(A,i,k)=>{const a=A[Math.max(0,i-1)],b=A[i],d=A[Math.min(NC-1,i+1)],e=A[Math.min(NC-1,i+2)];return b+.5*k*(d-a+k*(2*a-5*b+4*d-e+k*(3*(b-d)+e-a)));};
    // 軽くならしてから補間
    for(const A of [c.x,c.yy,c.z]){} 
    for(let n=0;n<NS;n++){ const g=n/(NS-1)*(NC-1),i=Math.min(NC-2,Math.floor(g)),k=g-i; P[n*3]=f(c.x,i,k);P[n*3+1]=f(c.yy,i,k);P[n*3+2]=f(c.z,i,k); const j=Math.min(NC-1,i+1); U[n*3]=lerp(c.ux[i],c.ux[j],k);U[n*3+1]=lerp(c.uy[i],c.uy[j],k);U[n*3+2]=lerp(c.uz[i],c.uz[j],k); }
    for(let r=0;r<4;r++) for(let a=0;a<3;a++){ let pv=P[a]; for(let n=1;n<NS-1;n++){const v=P[n*3+a];P[n*3+a]=v*.5+(pv+P[n*3+3+a])*.25;pv=v;} } }
  head(dt){ // 頭骨は曲がらない。首の先の向きへまっすぐ置く
    const P=this.P,L=this.L,m=Math.ceil(this.HL*1.22/L*(NS-1)),b=Math.min(NS-1,m+Math.ceil(this.HL*.45/L*(NS-1))+2); const o=m*3,e=b*3; let dx=P[o]-P[e],dy=P[o+1]-P[e+1],dz=P[o+2]-P[e+2]; const l=Math.hypot(dx,dy,dz)||1; const t=_v.set(dx/l,dy/l,dz/l); 
    const mv=clamp(this.v/this.o.speed)*(this.p3?0:.42)*(1-this.attn.w); if(mv>.01){ const hz=Math.hypot(t.x,t.z); t.x=lerp(t.x,Math.cos(this.dir)*hz,mv);t.z=lerp(t.z,Math.sin(this.dir)*hz,mv); } // 体がくねっても、頭は進む方を向き続ける
    const hp=lerp((this.o.headLevel??.35)*(1-this.dangle*.5),.8,this.rear)*(1-this.gape*.8); t.y*=1-hp; const gh=this.gape*(this.o.gapeHead||0); if(gh)t.y+=gh; t.normalize(); if(this.first) this.hd.copy(t); else this.hd.lerp(t,1-Math.exp(-dt*(5+45*this.lunge))).normalize();
    const d=this.hd,st=L/(NS-1); const n0=m; for(let i=m-1;i>=0;i--){ const s=(m-i)*st; P[i*3]=P[o]+d.x*s;P[i*3+1]=P[o+1]+d.y*s;P[i*3+2]=P[o+2]+d.z*s; }
    if(gh){ const k=this.gape*this.HL*.34; for(let i=0;i<=m*3&&i<NS;i++) P[i*3+1]+=k*(1-smooth(m*.6,m*3,i)); } // 重い頭は、首ごと少し持ち上げて開く
    if(!this.p3&&!this.w.free){ // 頭が地面にめり込まない
      const y=this.w.support(P[0],P[2])+this.HL*.12; const k=y-P[1]; if(k>0) for(let i=0;i<=m*3&&i<NS;i++) P[i*3+1]+=k*(1-smooth(0,1,i/(m*3))); }
    for(let r=0;r<10;r++) for(let a=0;a<3;a++) for(let n=Math.floor(m*.86);n<m*1.7&&n<NS-1;n++) P[n*3+a]=P[n*3+a]*.5+(P[n*3-3+a]+P[n*3+3+a])*.25;
    // 首のねじれを頭の水平へ戻す
    const U=this.U; for(let i=0;i<m*1.5;i++){ const k=1-smooth(m*.8,m*1.5,i); const uy=1; U[i*3]=lerp(U[i*3],-d.x*d.y*1,k);U[i*3+1]=lerp(U[i*3+1],1-d.y*d.y+.02,k);U[i*3+2]=lerp(U[i*3+2],-d.z*d.y,k); }
  }
  shapeScale(dt){ const o=this.o,rate=o.breath/60*(1+this.puff*1.6); { const e=Math.abs(wrap(this.breathP-Math.PI/2)),pa=lerp(lerp(.16,1.75,smooth(.15,.95,e)),1,smooth(.1,.5,this.puff)); this.breathP=(this.breathP+dt*rate*TAU*pa)%(TAU*64); } const b0=Math.sin(this.breathP); const b=(b0>0?Math.pow(b0,.7):-.35*Math.pow(-b0,.8)); const HL=this.HL,L=this.L; const hs=HL*1.15,he=HL*(o.hoodEnd??5.2);
    this.breathV=b0; const rc=(o.recti||0)*clamp(this.v/o.speed); this.recP+=this.v*dt/L*TAU*7*1.25; for(let i=0;i<NS;i++){ const s=i/(NS-1),m=s*L; const lung=smooth(.07,.18,s)*(1-smooth(.42,.62,s)); let sx=1+lung*(b*.022+this.puff*(.10+.05*b)),sy=1+lung*(b*.030+this.puff*(.07+.05*b)); if(rc>.001){ const w=Math.sin(s*TAU*7-this.recP)*smooth(.10,.2,s)*(1-smooth(.75,.9,s))*rc; sx+=w;sy-=w*.8; }
      if(this.hood>.005){ const k=smooth(hs,hs+HL*1.0,m)*(1-smooth(HL*2.6,he,m))*this.hood; sx*=1+k*1.4; sy*=1-k*.42; } this.SX[i]=sx;this.SY[i]=sy; } }
  eyes(dt){ const E=this.eye; if((E.t-=dt)<0){E.t=lerp(.8,4.5,this.R());E.H=(this.R()-.5)*.16;E.V=(this.R()-.5)*.10;} E.h=damp(E.h,E.H,14,dt);E.v=damp(E.v,E.V,14,dt); this.sn.setGaze(clamp(Math.asin(clamp(this.hd.y,-1,1))*.75,-.45,.45),E.h,E.v); }
  tongue(dt){ const T=this.tg; if(this.jaw>.05){T.on=false;T.next=Math.max(T.next,.6);this.sn.setTongue(0,0);return;} if(!T.on){ T.next-=dt*(this.mode==='rest'?.45:1.2)*(1+2.2*this.attn.w); if(T.next<0){T.on=true;T.t=0;T.dur=lerp(.55,1.15,this.R());T.n=2+Math.floor(this.R()*3);T.amp=lerp(.55,1,this.R());} this.sn.setTongue(0,0); }
    else { T.t+=dt; const u=T.t/T.dur; if(u>=1){T.on=false;T.next=lerp(this.o.tongueGap[0],this.o.tongueGap[1],this.R())*(this.R()<.3?.25:1);this.sn.setTongue(0,0);return;} const e=smooth(0,.16,u)*(1-smooth(.82,1,u))*T.amp; this.sn.setTongue(e,Math.sin(u*Math.PI*2*T.n)*.62+.05,.35+.65*smooth(.05,.3,u)); } }
}
const _a={},_v=new THREE.Vector3(); const a_=v=>v/TAU; export const wrap=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a;};

// ── 樹上性：枝の上に体を二つ折りに重ねてかける休み方と、枝づたいの移動 ──
export function branchPath(br){ // br:{axis(x)->{y,z,r}, x0,x1, coilA, coilB}
  return m=>{ const r=m.sn.spec.girth*.5; const ax=x=>br.axis(x);
    const coil=(xc,turns,dir,inward)=>{ const out=[]; const A=br.coilA??.125,Z=br.coilB??.150; const N=900; for(let i=0;i<=N;i++){ const f=i/N; const ph=f*turns*TAU; const rho=lerp(1,.26,Math.pow(f,.9)); const x=xc+dir*Math.cos(ph)*A*rho*1.05,z=Math.sin(ph)*Z*rho; const a=ax(x); const az=Math.abs(z); const top=a.y+a.r+r*.95; const drop=Math.max(0,az-a.r*.55); const y=top-Math.pow(drop,1.35)*2.35*(1-.22*f)+f*r*.5; const k=clamp(drop*7,0,.95); out.push([x,y,a.z+z,[0,1-k*.55,Math.sign(z)*k]]); } return out; };
    const resample=(pts)=>{ const o=[]; let acc=0; for(let i=1;i<pts.length;i++){ const a=pts[i-1],b=pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]); let t=m.ds-acc; while(t<=l){const k=t/l;o.push([0,1,2].map(j=>lerp(a[j],b[j],k)).concat([[0,1,2].map(j=>lerp(a[3][j],b[3][j],k))]));t+=m.ds;} acc=(acc+l)%m.ds; } return o; };
    const along=(xa,xb)=>{ const out=[],N=Math.ceil(Math.abs(xb-xa)/.008); let p=0; for(let i=0;i<=N;i++){const f=i/N,x=lerp(xa,xb,f),a=ax(x); const w=Math.sin(x*26)*.62*smooth(0,.12,f)*(1-smooth(.88,1,f)); const R=a.r+r*.95; out.push([x,a.y+Math.cos(w)*R,a.z+Math.sin(w)*R,[0,Math.cos(w),Math.sin(w)]]);} return out; };
    const crown=c=>{ // 最後に頭をとぐろの上へ出して休む
      const e=c[c.length-1],b=c[c.length-14]; const dx=e[0]-b[0],dz=e[2]-b[2],l=Math.hypot(dx,dz)||1; let h=Math.atan2(dz,dx); let x=e[0],y=e[1],z=e[2]; const out=[]; const xc=e[0]; for(let i=0;i<26;i++){ const u=i/25; const tgt=Math.atan2(.9,.42*Math.sign(dx||1)); h+=wrap(tgt-h)*.14; x+=Math.cos(h)*.0052;z+=Math.sin(h)*.0052;y+=(u<.6?.0012:-.0003); out.push([x,y,z,[0,1,0]]); } return [...c,...out]; };
    const smoothPts=p=>{ for(let it=0;it<30;it++) for(let i=1;i<p.length-1;i++) for(let j=0;j<3;j++) p[i][j]=p[i][j]*.5+(p[i-1][j]+p[i+1][j])*.25; return p; };
    const X=[br.x0,br.x1]; const turns=br.turns??2.75; const T={side:0,q:[],
      fill(mm,n){ const tail=along(X[0]-br.lead,X[0]-(br.coilA??.125)*1.05); const pts=resample(smoothPts([...tail,...crown(coil(X[0],turns,-1))])); mm.L3=pts.length; for(const p of pts) mm.push(p[0],p[2],p[1],p[3]); mm.sig0=(pts.length-3)*mm.ds; if(mm.sig0<mm.L*1.02){ console.warn('枝の道が短い',mm.sig0,mm.L); } Object.defineProperty(mm,'_s',{value:1}); T.end=(pts.length-3)*mm.ds; },
      step(mm){ if(!T.q.length){ // 次の休み場所まで枝づたいに進み、そこで巻く
          const from=T.side,to=1-from,d=Math.sign(X[to]-X[from]); const l=mm.tr[mm.tr.length-1]; const lead=along(l.x+d*.05,X[to]-d*(br.coilA??.125)*1.05); const pts=resample(smoothPts([[l.x,l.y,l.z,l.up],...lead.map(p=>[p[0],p[1],p[2],p[3]]),...crown(coil(X[to],turns,-d))])); T.q=pts; T.side=to; T.stop=(mm.tr.length+pts.length-4)*mm.ds; }
        const p=T.q.shift(); mm.push(p[0],p[2],p[1],p[3]); } };
    return T; };
}
