// エビのふるまい。イセエビ＝岩のすきまから出て歩き、ひげで探り、おどろくと腹を折って跳ねて逃げる。アカシマシラヒゲエビ＝岩の上で体をゆらし、短く泳いで移る
import * as THREE from 'three'; import {lerp,clamp,smooth} from '../snake/shape.js'; import {Ebi,wrap,TAU} from './move.js';
const V=()=>new THREE.Vector3(),_a=V(),damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
export const SAY={den:'岩のすきまで、ひげだけを動かしています',walk:'ひげで先を探りながら、歩いています',probe:'前の脚で、砂の中の餌をさがしています',rest:'じっとして、ひげで水の動きを聞いています',alert:'何かに気づいて、ひげを向けました',guard:'うしろが岩なので、ひげを突き出して身がまえています',flee:'腹を折って、うしろへ跳ねて逃げています',sink:'脚をひらいて、底へおりています',settle:'着いた所で、体を落ち着けています',sway:'体をゆらして、ここにいると知らせています',swim:'腹の下の足で水をかいて、泳いでいます',clean:'小さなはさみで、体の掃除をしています'};
class Mind extends Ebi{
  constructor(s,L,env,R,at,yaw){ super(s,L,env,R,at,yaw);this.m='rest';this.tm=lerp(1,5,R());this.tg=V().copy(this.P);this.tuck=0;this.shy=0;this.act=h=>this.beat(h); }
  // おどろく：from=おどろかせた物の場所
  startle(from,lag=0){ if(this.fl||this.air&&this.m!=='swim'||this.shy>0)return false; this.from=(this.from||V()).copy(from);this.look=this.from;this.m='alert';this.tm=lag+lerp(.16,.34,this.R());this.cmd.v=0;this.cmd.side=0;this.cmd.yr=0;return true; }
  // 逃げる向き：うしろへまっすぐが基本。壁や岩が近ければ、尾で水を押す間に少しずつ曲げる
  exit(){ const P=this.P,E=this.env,b=this.yaw+Math.PI,aw=Math.atan2(P.x-this.from.x,P.z-this.from.z),far=this.L*(this.s.reach||4.2);let best=b,m=-9; for(let i=-4;i<=4;i++){const w=b+i*.15,sx=Math.sin(w),sz=Math.cos(w);let d=0;for(;d<far;d+=this.L*.2)if(this.shut(P.x+sx*d,P.z+sz*d,sx,sz,P.y+this.L*(this.air?0:.02)))break; const s=Math.min(1,d/far)*1.6-Math.abs(i)*.085+.35*Math.cos(w-aw);if(s>m){m=s;best=w;this.room=d;}} return wrap(best-Math.PI); }
  shut(x,z,sx,sz,y){ const E=this.env,L=this.L,w=L*.26;return Math.abs(x)>E.W/2-L*.95||Math.abs(z)>E.D/2-L*.8||this.mates?.some(b=>b!==this&&Math.hypot(b.P.x-x,b.P.z-z)<L*.8)||Math.max(E.h(x,z),E.h(x+sz*w,z-sx*w),E.h(x-sz*w,z+sx*w),E.h(x+sx*L*.64,z+sz*L*.64))>y; }
  beat(h){ const F=this.fl;if(!F)return; const s=this.s.flip;F.t+=h; const c=this.cmd;
    if(F.st==='brace'){ c.low=damp(c.low,.34,30,h);this.spT=.5; if(F.t>F.T){F.st='flex';F.t=0;this.air=true;this.grip=0;c.fly=null;this.from0=this.q.slice();this.V.y+=.10*Math.sqrt(this.L/.27);} }
    else if(F.st==='flex'){ this.tuck=damp(this.tuck,1,22,h);const u=F.t/s.T;this.qw=2.9/s.T;for(let i=0;i<7;i++)this.qt[i]=lerp(this.from0[i],this.s.curl[i]*F.pw,smooth(0,.55,u-i*.035));this.spT=1; const e=wrap(F.yaw-this.yaw);this.yr=damp(this.yr,clamp(e*5,-5.5,5.5),30,h);c.pitch=damp(c.pitch,F.i===F.n-1?.02:-s.lift/(1+F.i*.6),16,h);c.roll=damp(c.roll,clamp(this.yr*.06,-.3,.3),14,h); if(F.t>s.T+s.hold){F.st='ext';F.t=0;this.from0=this.q.slice();} }
    else if(F.st==='ext'){ this.yr=damp(this.yr,0,16,h);this.spT=.04;this.qw=2.6/s.ext*1.5;const u=smooth(0,.8,F.t/s.ext);for(let i=0;i<7;i++)this.qt[i]=lerp(this.from0[i],this.s.rest[i]*.35,u); if(F.t>s.ext){F.st='glide';F.t=0;F.G=lerp(...s.glide,this.R())*(F.i===F.n-1?2.2:1);} }
    else if(F.st==='glide'){ this.yr=damp(this.yr,0,10,h);c.roll=damp(c.roll,0,6,h); if(F.t>F.G){F.i++; if(F.i<F.n&&this.ahead()){F.st='flex';F.t=0;F.pw=lerp(.82,1,this.R())*(1-.10*F.i);this.from0=this.q.slice();F.yaw=this.exit();}else{this.fl=null;this.sink();}} }
  }
  ahead(){ const v=Math.hypot(this.V.x,this.V.z)||1,sx=this.V.x/v,sz=this.V.z/v;for(const d of [.6,1.1,1.6])if(this.shut(this.P.x+sx*d*this.L,this.P.z+sz*d*this.L,sx,sz,this.P.y+this.L*.02))return false;return true; }
  sink(){ this.m='sink';this.tm=0;this.look=null; }
  land(){ this.air=false;this.grip=0;this.hy=undefined;this.ground(.001);this.m='settle';this.tm=lerp(1.0,2.4,this.R());this.cmd.v=0;this.cmd.side=0;this.cmd.yr=0;this.cmd.pitch=0; const c=Math.cos(this.yaw),n=Math.sin(this.yaw); // 着いた時の、体の速さのまま受け止める
    for(const f of this.legs)if(!f.carry){f.st=0;f.t=0;f.dl=(4-f.k)*.022+this.R()*.03;f.Ts=this.s.swing*.85;f.li=.25;f.f.copy(f.p);} }
  flee(){ const s=this.s.flip,yw=this.exit(); if(this.room<this.L*1.5&&this.s.id==='ise'){this.m='guard';this.tm=lerp(2,4,this.R());this.shy=3;return;} // うしろがふさがっていれば、逃げずにひげで身を守る
    this.m='flee';this.fl={st:'brace',t:0,T:.10*Math.sqrt(this.L/.27)+.02,n:Math.round(lerp(s.n[0],s.n[1],this.R())),i:0,pw:1,yaw:yw};this.fl.n=Math.max(1,Math.min(this.fl.n,Math.round(this.room/this.L/1.15))); if(this.room<this.L*1.6)this.fl.pw=clamp(this.room/this.L/1.6,.5,1); }
  common(dt){ const c=this.cmd;this.shy=Math.max(0,this.shy-dt);this.tm-=dt; if(!this.fl&&!this.air){c.low=damp(c.low,this.lowT||0,5,dt);c.pitch=damp(c.pitch,this.pitT||0,4,dt);c.roll=damp(c.roll,this.rolT||0,6,dt);this.tuck=damp(this.tuck,0,8,dt);this.spT=this.s.open??.3;this.qw=7;this.pf=1.3;this.paT=.16;}
    if(this.m==='alert'){ if(this.tm<0)this.flee(); return true; } if(this.fl)return true;
    if(this.m==='sink'){ const s=this.s;this.tm+=dt*2;this.tuck=damp(this.tuck,0,4.5,dt);this.yr=damp(this.yr,0,5,dt);c.pitch=damp(c.pitch,.06,4,dt);c.roll=damp(c.roll,0,5,dt);this.qw=6;this.fit(dt,Math.min(0,this.env.h(this.P.x,this.P.z)+s.stand*this.L-this.P.y));this.spT=.45;const f=this.env.h(this.P.x,this.P.z); if(this.P.y-f<s.stand*1.12*this.L+Math.max(0,-this.V.y)*.29&&this.V.y<.05)this.land(); return true; }
    this.fit(dt); if(this.m==='guard'){this.lowT=.12;this.look=this.from;if(this.tm<0){this.look=null;this.m='rest';this.tm=lerp(1,3,this.R());}return true;} if(this.m==='settle'){ if(this.tm<0){this.shy=2.5;this.m='rest';this.tm=lerp(1,3,this.R());} return true; } return false; }
  // 尾が底にめりこまない形をさがす：腹の曲がりを、ふだんの形から少しずつゆるめ、床に触れない所で止める。体より高い岩は床と見なさない（rear がよける）
  fit(dt,y0=0,rate=9){ const s=this.s,L=this.L,E=this.env,wall=this.P.y+y0+.15*L;let best=1,bg=-9; for(let u=1;u>=-1.3;u-=.1){let y=0,z=0,A=0,g=9;for(let i=0;i<7;i++){A+=s.rest[i]*u;const l=i<6?s.seg[i].p:s.tel[0];y-=Math.sin(A)*l;z-=Math.cos(A)*l;if(i<2)continue;this.local(_a,0,y,z);const h=E.h(_a.x,_a.z);if(h<wall)g=Math.min(g,(_a.y+y0-h)/L);} if(g>bg+.004){bg=g;best=u;} if(g>.025)break;}
    this.fx=damp(this.fx??1,best,rate,dt);const br=.05*Math.sin(this.t*.7);for(let i=0;i<7;i++)this.qt[i]=s.rest[i]*(this.fx+br*(i/6)); }
  // 目標へ歩く。向きを直してから進み、近づいたら速さをゆるめる
  go(dt,v,k=1){ const c=this.cmd,dx=this.tg.x-this.P.x,dz=this.tg.z-this.P.z,d=Math.hypot(dx,dz),e=wrap(Math.atan2(dx,dz)-this.yaw),q=this.s; c.yr=clamp(e*1.8,-q.yr*k,q.yr*k);c.v=v*q.v*this.L*Math.max(0,Math.cos(clamp(e,-1.5,1.5)))**2*smooth(0,this.L*.5,d)*(1+.16*Math.sin(this.t*.9+this.P.x*9)+.10*Math.sin(this.t*2.3));return d; }
  halt(){ this.cmd.v=0;this.cmd.yr=0;this.cmd.side=0; }
  face(yaw,k=1){ const e=wrap(yaw-this.yaw);this.cmd.v=0;this.cmd.yr=Math.abs(e)<.05?0:clamp(e*1.6,-this.s.yr*k,this.s.yr*k);return Math.abs(e); }
}
// ── イセエビ ── den={x,z,yaw}：岩のすきま。昼はそこで休み、夜はよく出歩く
export class Ise extends Mind{
  constructor(s,L,env,R,o){ const d=o.den;super(s,L,env,R,o.at||[d.x,d.z],o.yaw??d.yaw);this.den=d;this.o=o;this.m=o.at?'rest':'den';this.tm=o.first??lerp(4,16,R()); }
  pick(near){ const R=this.R,P=this.P;for(let i=0;i<50;i++){const [x0,x1,z0,z1]=this.env.sand,x=lerp(x0,x1,R()),z=lerp(z0,z1,R()),d=Math.hypot(x-P.x,z-P.z);if(d<this.L*1.4||d>this.L*(near||5)||!this.line(P.x,P.z,x,z)||this.mates.some(b=>b!==this&&(Math.hypot(b.P.x-x,b.P.z-z)<this.L*1.8||Math.hypot(b.tg.x-x,b.tg.z-z)<this.L*1.5)))continue;this.tg.set(x,0,z);return true;}return false; }
  line(x0,z0,x1,z1){ const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.04);let p=this.env.h(x0,z0);for(let i=1;i<=n;i++){const y=this.env.h(lerp(x0,x1,i/n),lerp(z0,z1,i/n));if(Math.abs(y-p)>.028)return false;p=y;const u=i/n,X=lerp(x0,x1,u),Z=lerp(z0,z1,u),w=this.L*.42;if(u>.3&&Math.max(this.env.h(X+w,Z),this.env.h(X-w,Z),this.env.h(X,Z-w))>y+.05)return false;}return true; }
  think(dt,night,G){ if(this.common(dt))return; const R=this.R,P=this.P,out=G.out; this.lowT=0;this.pitT=0;this.look=null;this.calm=this.m==='den';this.pick1=0;
    // 近くへ来た魚や仲間には、ひげを向ける
    let m=this.L*2.3;for(const q of G.near){const d=q.distanceTo(P);if(d<m&&d>this.L*.3){_a.subVectors(q,P);if(_a.dot(this.Z)>-.1*d){m=d;this.look=q;}}} if(this.look&&this.R()<dt*.4)this.bored=1.6;this.bored=Math.max(0,(this.bored||0)-dt);if(this.bored>0)this.look=null;
    if(this.m==='den'){ this.halt();this.face(this.den.yaw,.4);this.lowT=.18;if(this.tm<0&&(out<(night>.5?3:2)||R()<.2)){if(this.o.gate){this.tg.set(this.o.gate[0],0,this.o.gate[1]);this.m='walk';this.leave=1;this.tm=20;}}else if(this.tm<0)this.tm=6; }
    else if(this.m==='walk'){ const d=this.go(dt,(night>.5?1.15:1)*(this.back?.9:1));const f=this.mates.find(b=>b!==this&&!b.air&&_a.subVectors(b.P,P).setY(0).length()<this.L*1.15&&_a.dot(this.Z)>0);if(f){this.cmd.v*=.12;this.stuck=(this.stuck||0)+dt;}else this.stuck=0; if(d<this.L*.22||this.tm<0||this.stuck>2.5){ if(this.back===2){this.back=0;this.m='den';this.tm=lerp(18,40,R());}else if(this.back===1){this.back=2;this.tg.set(this.den.x,0,this.den.z);this.tm=16;}else{this.leave=0;this.stuck=0;this.m=R()<.55?'probe':'rest';this.tm=this.m==='probe'?lerp(3,7,R()):lerp(1.5,5,R());} } }
    else if(this.m==='probe'){ this.halt();this.pitT=-.10;this.lowT=.12;this.pick1=1;if(this.tm<0)this.next(R,night); }
    else { this.halt();if(this.tm<0)this.next(R,night); }
    this.probe(dt); }
  next(R,night){ if(R()<(night>.5?.10:.22)&&this.o.gate&&this.line(this.P.x,this.P.z,...this.o.gate)){this.back=1;this.tg.set(this.o.gate[0],0,this.o.gate[1]);this.m='walk';this.tm=24;return;} if(this.pick()){this.m='walk';this.tm=22;}else{this.m='rest';this.tm=2;} }
  // いちばん前の脚で、砂をつつく：足を上げて、少しずれた所に置きなおす
  probe(dt){ if(!this.pick1)return;this.pk=(this.pk||0)-dt;if(this.pk<0){this.pk=lerp(.22,.6,this.R());const f=this.legs[this.R()<.5?0:1];if(f.st){this.home(f,_a,(this.R()-.6)*.14);_a.addScaledVector(this.Z,(this.R()-.4)*.16*this.L);f.st=0;f.t=0;f.f.copy(f.p);f.Ts=.24;f.li=.55;f.to=(f.to||V()).copy(_a);}} }
}
// ── アカシマシラヒゲエビ ── 岩の上の持ち場で、体を左右にゆらす。ときどき持ち場を替えて泳ぐ
export class Aka extends Mind{
  constructor(s,L,env,R,o){ const p=o.perch[o.i%o.perch.length];super(s,L,env,R,p,R()*TAU);this.o=o;this.m='sway';this.tm=lerp(2,9,R());this.sw=0; }
  spot(){ const R=this.R,L=this.o.perch; if(!this.air&&R()<.6){let b=null,m=this.L*3.2;for(const p of L){const d=Math.hypot(p[0]-this.P.x,p[1]-this.P.z);if(d>this.L*.8&&d<m&&this.flat(...p)&&!this.mates.some(q=>q!==this&&Math.hypot(q.P.x-p[0],q.P.z-p[1])<this.L*1.3)){m=d;b=p;}}if(b){this.tg.set(b[0],this.env.h(...b),b[1]);return true;}}
    for(let i=0;i<30;i++){const p=L[Math.floor(R()*L.length)];if(Math.hypot(p[0]-this.P.x,p[1]-this.P.z)<this.L*1.5||this.mates.some(b=>b!==this&&(Math.hypot(b.P.x-p[0],b.P.z-p[1])<this.L*1.25||Math.hypot(b.tg.x-p[0],b.tg.z-p[1])<this.L*1.25)))continue;this.tg.set(p[0],this.env.h(...p),p[1]);return true;}return false; }
  // 逃げたあとは、泳いで持ち場へもどる
  sink(){ this.look=null;this.shy=4;if(!this.spot())this.tg.set(this.o.perch[0][0],0,this.o.perch[0][1]);this.tg.y=this.env.h(this.tg.x,this.tg.z);this.m='swim';this.fy={t:0};this.sw=0; }
  // 行く先の岩の高さ：先の方まで見て、越えられる高さを保つ
  over(dx,dz,d){ let y=-9;for(let i=0;i<=5;i++){const u=Math.min(d,.16)*i/5;y=Math.max(y,this.env.h(this.P.x+dx*u,this.P.z+dz*u));}return y; }
  flat(x,z){ const n=Math.ceil(Math.hypot(x-this.P.x,z-this.P.z)/.008);let p=this.env.h(this.P.x,this.P.z);for(let i=1;i<=n;i++){const y=this.env.h(lerp(this.P.x,x,i/n),lerp(this.P.z,z,i/n));if(Math.abs(y-p)>.0065)return false;p=y;}return true; }
  think(dt,night,G){ if(this.common(dt))return; const R=this.R,P=this.P,c=this.cmd,L=this.L; this.pick=0;this.rolT=0;this.pitT=.05;this.look=null;
    if(this.m==='swim'){ const F=this.fy;F.t+=dt; const dx=this.tg.x-P.x,dz=this.tg.z-P.z,d=Math.hypot(dx,dz),e=wrap(Math.atan2(dx,dz)-this.yaw); this.yr=damp(this.yr,clamp(e*4,-3.4,3.4),7,dt);const fl=this.env.h(P.x,P.z),nr=smooth(.02,.07,d),hi=this.over(dx/(d+1e-6),dz/(d+1e-6),d)+L*lerp(.10,1.0,nr),ty=Math.max(this.tg.y+L*(.10+.5*nr+1.4*smooth(.05,.30,d)),hi),cl=smooth(-.9,-.1,(P.y-hi)/L),v=(.012+.14*smooth(0,.14,d))*Math.min(1,d/.006)*(.25+.75*Math.max(0,Math.cos(e)))*lerp(.06,1,cl); // 岩より高く上がってから進む
      // ひとかきごとに、少し進んで少し沈む
      c.fly=(c.fly||V()).set(d>1e-3?dx/d*v:0,clamp((ty-P.y)*2.6,-.10,.12),d>1e-3?dz/d*v:0);c.fly.y+=.012*Math.sin(this.pp); this.paT=1;this.pf=lerp(6.5,8.5,clamp(this.V.length()/.15));c.pitch=damp(c.pitch,clamp(.22-this.V.length()*.8+c.fly.y*1.6,-.1,.5),5,dt);c.roll=damp(c.roll,clamp(-this.yr*.10,-.3,.3),5,dt);this.tuck=damp(this.tuck,.55,5,dt);this.qw=9;{const k=1-smooth(.03,.09,d);if(k>0)this.fit(dt,Math.min(0,this.env.h(P.x,P.z)+this.s.stand*L-P.y));for(let i=0;i<7;i++)this.qt[i]=lerp(lerp(this.s.swimPose[i],this.s.rest[i],.12+.10*Math.sin(this.pp)),this.qt[i],k);}this.spT=.5;
      if(d<L*.22&&P.y-fl<this.s.stand*1.35*L){c.fly=null;this.land();} else if(F.t>14){F.t=0;this.spot();} return; }
    const near=this.mates.some(b=>b!==this&&Math.hypot(b.P.x-P.x,b.P.z-P.z)<L*.75); if(this.m==='rest'){this.m=R()<.7?'sway':'clean';this.tm=lerp(6,18,R());}
    if(this.m==='sway'){ this.sw=damp(this.sw,1,2,dt);const w=TAU*.62,x=Math.sin(this.t*w);c.v=0;c.yr=.25*Math.sin(this.t*.31+P.x*30);c.side=this.sw*L*.085*w*Math.cos(this.t*w);this.rolT=-.13*this.sw*x;if(this.tm<0)this.next(R); }
    else if(this.m==='clean'){ this.sw=0;this.halt();this.pick=1;this.pitT=-.06;if(this.tm<0)this.next(R); }
    else if(this.m==='walk'){ this.sw=0;c.side=0;const d=this.go(dt,1);if(d<L*.3||this.tm<0){this.m=R()<.65?'sway':'clean';this.tm=lerp(6,18,R());this.halt();} } if(near&&this.m!=='walk')this.tm-=dt*2; }
  next(R){ if(!this.spot()){this.tm=2;return;} const d=Math.hypot(this.tg.x-this.P.x,this.tg.z-this.P.z); if(d<this.L*4.5&&this.flat(this.tg.x,this.tg.z)){this.m='walk';this.tm=7;}else{this.m='swim';this.fy={t:0};this.sw=0;this.halt();this.air=true;this.grip=0;this.V.y+=.09;this.fx=1;} }
}
