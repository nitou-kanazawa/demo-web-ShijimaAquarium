// 館の間取り（単位 m。x=東、z=南）。館内図も、歩ける館内も、ここから作る。
// 歩ける所は四角の集まり、水槽の窓は壁のどこに付くか（n=窓が向く側）で書く
import {walkable,toHall,arc} from './hall/tunnelgeo.js';
export const HGT=4.2,EYE=1.6;
export const RECTS=[[0,4.5,46,10],[0,19,46,24.5],[0,33.5,46,39],[0,4.5,5,39],[41,4.5,46,39],[20.2,39,25.8,43],[6.6,26.1,15.4,33.2],[9.5,33.2,12.5,33.5],[9.9,24.5,12.1,26.1]];
const S=[0,1],N=[0,-1],E=[1,0],W=[-1,0],big={w:10.4,h:3.05},sm={w:2.05,h:1.12};
// corner=館内図のコーナー、id=水槽
export const WINDOWS=[
  {id:'kodai',x:11,z:4.5,n:S,...big},{id:'ocean',x:23,z:4.5,n:S,...big},{id:'deep',x:35,z:4.5,n:S,...big},
  {id:'polar',x:11,z:10,n:N,...big},{id:'jelly',x:23,z:10,n:N,...big,bare:1},{id:'kelp',x:35,z:10,n:N,...big},
  {id:'yoru',x:11,z:19,n:S,...big},{id:'reef',x:23,z:19,n:S,...big},{id:'kobeya',x:35,z:19,n:S,...big,bare:1},
  {id:'higata',x:23,z:24.5,n:N,...big},{id:'shore',x:35,z:24.5,n:N,...big},
  {id:'river',x:23,z:33.5,n:S,...big},{id:'kawabe',x:35,z:33.5,n:S,...big},
  {id:'water',x:11,z:39,n:N,...big},{id:'amazon',x:35,z:39,n:N,...big},
  {id:'takobeya',x:2.95,z:4.5,n:S,w:4.6,h:2.16},{id:'ebibeya',x:43.05,z:4.5,n:S,w:4.6,h:1.60},
  {id:'kujira',x:0,z:21.75,n:E,w:15.4,h:3.35},
  ...[['cobra',6.6,31.9,E],['ball',6.6,29.55,E],['gtp',6.6,27.2,E],['rattler',8.25,26.1,S],['anaconda',13.75,26.1,S],['corn',15.4,27.2,W],['gaboon',15.4,29.55,W],['aodaisho',15.4,31.9,W]].map(([id,x,z,n])=>({id,x,z,n,...sm,snake:1})) ];
// 海のトンネル：館の東の外の海を、半円に回りこんで抜ける。窓は通路の側から同じ海をのぞく1枚。口は2つ（z の値）
export const TUNNEL={id:'tunnel',x:46,z:14.5,n:[-1,0],w:8.25,W:8.25,H:2.75,y:1.925,tunnel:1},MOUTH=[7.25,21.75];
const bow=n=>Array.from({length:n+1},(_,i)=>{const p=toHall(...arc((90-i*180/n)*Math.PI/180));return[p.x,p.z];});
// 順路。床の小さな灯りと、館内図の点線
export const ROUTE=[[[23,42.4],[23,36.25]],[[2.5,36.25],[35,36.25]],[[11,36.25],[11,21.75]],[[11,21.75],[43.5,21.75]],[[43.5,21.75],...bow(24),[43.5,7.25]],[[43.5,7.25],[2.5,7.25]],[[2.5,7.25],[2.5,36.25]]];
export const TOUR=['river','kawabe','amazon','water','snake','kujira','yoru','reef','higata','kobeya','shore','tunnel','ebibeya','kelp','deep','ocean','jelly','polar','kodai','takobeya'];
export const NODES=[[23,41],[23,36.25],[2.5,36.25],[43.5,36.25],[11,36.25],[11,33.3],[11,30],[11,25.2],[11,21.75],[2.5,21.75],[43.5,21.75],[2.5,7.25],[43.5,7.25],[23,21.75],[23,7.25],[35,36.25]],BOW=bow(12);
// 非常口の灯り [x,z,向き]
export const EXIT=[[23,43,0,-1],[0,36.25,1,0],[46,31.2,-1,0],[0,7.25,1,0]];
export const START={x:23,z:42.2,yaw:0};
export const inside=(x,z)=>RECTS.some(([a,b,c,d])=>x>=a-1e-6&&x<=c+1e-6&&z>=b-1e-6&&z<=d+1e-6)||walkable(x,z);
const R=.42,O=[[R,0],[-R,0],[0,R],[0,-R],[R*.7,R*.7],[-R*.7,R*.7],[R*.7,-R*.7],[-R*.7,-R*.7]];
export const BENCH=[[17,7.25],[29,7.25],[17,21.75],[29,21.75],[17,36.25],[11,29.9]]; // 長椅子（東西に1.8m、奥行0.45m）
export const free=(x,z)=>O.every(([a,b])=>inside(x+a,z+b))&&!BENCH.some(([a,b])=>Math.abs(x-a)<.9+R*.8&&Math.abs(z-b)<.22+R*.8);
export const sees=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.12);for(let i=1;i<=n;i++)if(!free(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true;};
// a から b への道。見通せればまっすぐ、だめなら曲がり角をたどる
export function path(a,b){ if(sees(a,b))return[b]; const P=[a,...NODES.flatMap(([x,z])=>[[x,z],[x,z+1.1],[x,z-1.1],[x+1.1,z],[x-1.1,z]]).filter(p=>free(...p)),...BOW,b],n=P.length,D=Array(n).fill(1e9),F=Array(n).fill(-1),K=Array(n).fill(false);D[0]=0;
  for(;;){let u=-1;for(let i=0;i<n;i++)if(!K[i]&&D[i]<1e9&&(u<0||D[i]<D[u]))u=i;if(u<0)return[b];if(u===n-1)break;K[u]=true;for(let v=1;v<n;v++){if(K[v])continue;const d=D[u]+Math.hypot(P[u][0]-P[v][0],P[u][1]-P[v][1])+.05;if(d<D[v]&&sees(P[u],P[v])){D[v]=d;F[v]=u;}}}
  const o=[];for(let i=n-1;i>0;i=F[i])o.unshift(P[i]);return o; }
// 窓の前に立つ所と向き（yaw 0 = 北を向く）
export const spotOf=w=>{if(w.tunnel)return{x:53.1,z:14.5,yaw:-Math.PI/2,pitch:.36};const d=w.snake?2.25:4.35;return{x:w.x+w.n[0]*d,z:w.z+w.n[1]*d,yaw:Math.atan2(w.n[0],w.n[1])};};
