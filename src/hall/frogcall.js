// カエルの合唱：声の拍の表を1つだけ持ち、のどの袋の動きと音の両方を、その表から作る（だから、ずれない）
// 拍 = [始まり秒, 長さ, 高さの倍率, 強さ]。sac：袋の形（1=のどの下に1つ、2=ほおの両側に2つ） hold：声の間も袋に残る空気
import {clamp,lerp,smooth} from '../snake/shape.js';
const rep=(n,every,d,f=()=>1,g=()=>1)=>Array.from({length:n},(_,i)=>[i*every,d,f(i),g(i)]);
export const CALL={
  kajika:{sac:1,hold:.45,f:3300,gap:[7,16],when:[.55,1],make:R=>rep(8+Math.floor(R()*5),.27,.16,i=>1+.010*i,i=>Math.min(1,.45+i*.16))},
  tonosama:{sac:2,hold:.30,f:1150,gap:[8,20],when:[.35,1],make:R=>rep(3+Math.floor(R()*3),.52,.36,()=>1)},
  moriao:{sac:1,hold:.55,f:1000,gap:[8,22],when:[.12,1],make:R=>[...rep(3,.13,.06),...rep(3+Math.floor(R()*3),.24,.10,()=>.86).map(q=>[q[0]+.62,...q.slice(1)])]},
  azure:{sac:1,hold:.35,f:2300,gap:[14,34],when:[.7,0],make:()=>rep(4,.62,.42,()=>1,()=>.6)},
  kiobi:{sac:1,hold:.92,f:2850,gap:[16,38],when:[1,0],make:R=>[[0,lerp(4,8,R()),1,1]]},
  akame:{sac:1,hold:.40,f:1900,gap:[7,18],when:[0,1],make:R=>rep(1+Math.floor(R()*1.6),.42,.12)} };
const DUR=P=>P.reduce((m,q)=>Math.max(m,q[0]+q[1]),0);
// 袋のふくらみ 0〜1。息を吸いこんで袋へ移し、1拍ごとに押し出しては戻す
const fill=(C,P,D,t)=>{ let v=0;for(const [s,d,,g] of P){const u=(t-s)/d;if(u>-.35&&u<1.6)v=Math.max(v,g*smooth(-.35,.35,u)*smooth(1.6,.85,u));} return Math.max(v,C.hold*smooth(-.35,.05,t)*smooth(D+.5,D+.1,t)); };
export function chorus(sh,dt,night){ const R=sh.R; for(const id in CALL){ const L=sh.by[id],C=CALL[id];if(!L)continue; const k=lerp(C.when[0],C.when[1],night);
    for(const a of L){ a.ct??=2+R()*C.gap[1]; const c=a.call; if(c){ c.t+=dt;a.sac=fill(C,c.P,c.D,c.t);if(c.t>c.D+.6||a.mode!=='sit'){a.call=null;a.sac=0;} continue; }
      a.sac=0; if(a.mode!=='sit'||(a.ct-=dt*k)>0)continue; const P=C.make(R); a.call={t:-.45,P,D:DUR(P)}; a.ct=lerp(...C.gap,R()); a.tm=Math.max(a.tm,a.call.D+1.4); sh.events.push(['kaeru',a.pos.x,{id,P,z:a.L/a.S.len},.45]);
      // となりの1匹が、間に入って鳴き返す
      const o=L.filter(b=>b!==a&&!b.call&&b.mode==='sit').sort((p,q)=>p.pos.distanceTo(a.pos)-q.pos.distanceTo(a.pos))[0]; if(o&&k>.2&&R()<.6)o.ct=Math.min(o.ct,(a.call.D+.35+R()*.5)*k); } } }
