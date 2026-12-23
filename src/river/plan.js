// 川の設計図：区間・水面の高さ・段差・流れ。長さは m。堰は奥へ行くほど下流へずれる（q = x + SK*z が堰までの物差し）
import {clamp,lerp,smooth} from '../snake/shape.js';
export const SIZE=[8.4,1.86,1.5], SK=.45, QA=-1.4, QB=1.4;
export const SEC=[
  {id:'up',  ja:'上流', q0:-9, q1:QA, wy:1.50, bed:.64, sill:.50, x:-2.97, flow:.34, wave:1.0, fog:[.026,.066,.068], den:.24, ab:[.52,.13,.13]},
  {id:'mid', ja:'中流', q0:QA, q1:QB, wy:1.24, bed:.36, sill:.24, x:-.34, flow:.46, wave:1.25, fog:[.028,.070,.058], den:.24, ab:[.46,.12,.19]},
  {id:'down',ja:'下流', q0:QB, q1:9,  wy:.98,  bed:.09, sill:0,   x:2.63, flow:.07, wave:.45, fog:[.040,.062,.032], den:.34, ab:[.32,.15,.34]} ];
export const qOf=(x,z)=>x+SK*z, secAt=(x,z)=>{const q=qOf(x,z);return q<QA?0:q<QB?1:2;}, wyAt=(x,z)=>SEC[secAt(x,z)].wy;
export const sill=x=>{const z=SIZE[2]/2,q=qOf(x,z);return lerp(lerp(SEC[0].sill,SEC[1].sill,smooth(QA-.10,QA+.16,q)),SEC[2].sill,smooth(QB-.10,QB+.16,q));};
// 岩棚：崖の途中に段をつける
const ledge=(t,x,z,n)=>t+.046*Math.sin(t*19+3.2*n(x*1.3+2,z*1.5)+1.2*n(x*4,z*4))*smooth(.06,.22,t);
// 川底の高さ（石を置く前）
export function bed(x,z,n){ const q=qOf(x,z),f=n.fbm(x*1.1+3,z*1.1+7),g=n(x*.55+9,z*.7),bk=(a,b)=>smooth(a,b,z+.22*n(x*.9+4,2.5)+.10*n(x*2.3,z*2.3));
  const sd=smooth(-3.72,-4.12,x+.12*n(z*2.2,3.)+.05*n(z*6,1.))*smooth(.70,.10,z)*.95; const A=.60+.07*f+.05*g+ledge(Math.max(1.22*bk(-.28,-.72)*(.72+.35*smooth(-2.4,-4.2,x)+.25*n(x*1.7,8.)),sd),x,z,n) +.10*smooth(-3.2,-4.4,x);
  const B=.33+.05*f+.06*g+.16*smooth(.3,1.2,q)+ ledge(1.42*bk(-.40,-.90)*(.62+.40*smooth(-.4,-1.6,x)+.35*smooth(.2,1.4,x)+.25*n(x*1.9,3.)),x,z,n);
  const C=.07+.05*f+.04*g+.10*smooth(3.2,4.2,x)+ledge(1.62*bk(-.46,-.94)*(.60+.45*smooth(2.9,4.0,x)+.35*smooth(2.4,1.4,x)+.25*n(x*1.6,6.)),x,z,n);
  const ridge=(h0,h1,w,crest)=>{ const up=smooth(-.62,-.06,w),dn=smooth(.015,.16,w); const c=crest-.030+.030*n(z*3.1+crest*9,1.5)+.012*n(z*9,4); return w<-.06||w<.015?lerp(h0,Math.max(h0,c),up):lerp(Math.max(h0,c),h1,dn); };
  const wa=q-QA,wb=q-QB; return q<(QA+QB)/2?ridge(A,B,wa,SEC[0].wy):ridge(B,C,wb,SEC[1].wy); }
// 流れの速さ [m/s]：底と岸で遅く、堰に近いほど速い
export function flow(x,y,z,out=[0,0,0]){ const i=secAt(x,z),s=SEC[i],q=qOf(x,z),d=clamp((y-s.bed)/(s.wy-s.bed)); let v=s.flow*(.35+.75*Math.sqrt(d)); v*=1-.55*smooth(-.15,-.65,z); if(i<2)v*=1+1.3*smooth(s.q1-.55,s.q1-.02,q); if(i>0)v*=1+1.2*smooth(s.q0+.9,s.q0+.15,q)*smooth(.2,.8,d); out[0]=v;out[1]=0;out[2]=0; return out; }
export const GL_WY=`uniform vec3 uRw;float wyAt(vec3 p){float q=p.x+${SK}*p.z;return q<${QA.toFixed(3)}?uRw.x:q<${QB.toFixed(3)}?uRw.y:uRw.z;}`;
