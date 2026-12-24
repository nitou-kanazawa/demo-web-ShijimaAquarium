// クジラの海：冬の小笠原や沖縄を思わせる、白い砂の浅い海。長さの 1 は実際の 4 m。窓の外側にも海が続き、クジラは窓の外から現れて、また消える
import * as THREE from 'three'; import {smooth,lerp} from '../snake/shape.js'; import {base} from './base.js'; import {Swim} from './swim.js'; import {crags,cragMat} from './crag.js'; import {buildTurtle} from './turtle.js'; import {buildWhale} from './whale.js'; import {buildHashinaga} from './spinner.js'; import {whaleMove,doing} from './whalemove.js'; import {whaleFx} from './whalefx.js'; import {kame} from './tunnelmove.js'; import {section,info} from './whaleinfo.js';
export const SIZE=[10,3,13]; const SIDE=8,[W,H,D]=SIZE,WY=3.0;
export const WHALES={haha:{id:'haha',len:3.45,solid:1,belly:.1,w:{seed:77,white:.55,fat:1.03}},ko:{id:'ko',len:1.22,solid:1,belly:.1,w:{calf:1,seed:131,white:.42,fat:.90,pec:1.04,tex:2048},lod:.62},osu:{id:'osu',len:3.25,solid:1,belly:.1,w:{seed:211,white:.36,fat:.96}}};
export async function build(r,{fauna=true}={}){ const f=[.0030,.080,.205];
  const S=await base(r,{size:SIZE,side:SIDE,seed:47,exp:2.35,env:.72,air:1.5,lo:[-.005,.002,.010],hi:[.006,.006,-.002],nightK:.85,sky:[[.60,.95,1.0],[.045,.19,.32],[.20,.30,.30]],light:{pos:[-2.2,15,1.6],color:0xeefaff,int:12.5,ang:.62,pen:.7,near:10,far:19,soft:2.6,shade:.72,tz:.8},fill:{color:0x94d0ee,ground:0xa8bcae,int:.46},
    water:{wy:[WY,WY,WY],fog:[f,f,f],den:[.086,.086,.086],ab:[[.20,.028,.012],[.20,.028,.012],[.20,.028,.012]],cs:.42,sk:[.24,.70,1.0],cau:1.25,nl:.10,dk:[.16,.32],gr:[1.75,1.30,3.2]},
    ground:{tex:'sand_03',size:1.9,relief:.018,color:0xd8d2bd,nx:520,h:(x,z)=>.10+.09*Math.sin(x*.42+1)*Math.sin(z*.55)+.20*smooth(-3,-6.5,z)+.010*Math.sin(z*8.5+Math.sin(x*1.1)*2.2)*smooth(6.4,5.6,z)}, back:[[.008,.215,.440],[.002,.045,.125]], glow:[.12,.44,.66], bench:[-.9,4.4], bs:.42, motes:{n:1100,size:.0026,col:[.24,.40,.48],fall:.004,drift:.05}});
  const k=S.k,R=k.R,g=k.ground; k.surf=g;
  // 遠くに、低い岩がひとつふたつ
  const mat=await cragMat({scale:1.1,base:[.36,.36,.33],algae:[[.085,.095,.035],.5],coralline:[[.24,.12,.15],.35]}),A=[]; for(const [x,z,s] of [[4.6,-4.6,.62],[5.5,-5.3,.80],[3.9,-5.4,.40],[-4.9,-5.2,.50],[-5.7,-4.7,.72],[-3.2,2.9,.16],[-3.45,3.1,.09],[4.1,3.7,.13],[4.25,3.55,.07]])A.push({x,z,y:g(x,z)+s*.10,s,r:[(R()-.5)*.6,R()*6.28,(R()-.5)*.6],f:lerp(.45,.65,R()),c:new THREE.Color().setScalar(lerp(.6,.85,R()))}); crags(k,mat,A,{detail:26,kinds:4,seed:6,flat:.8});
  const fx=S.fx2=whaleFx(k,S.scene,WY-.004);
  if(fauna){ const M=S.move=whaleMove({wy:WY},fx),one=(step,o={})=>({n:1,way:'cruise',box:[-.2,.2,.4,.6,-.2,.2],v:.1,big:1,ex:.10,fear:.30,sz:[1,1],step,view:.60,look:.20,r0:1,nap:0,...o});
    const LIFE={haha:one(M.haha),ko:one(M.ko,{view:.80,look:.12}),osu:one(M.osu),hashi:{n:9,way:'cruise',box:[-.6,.6,.4,.9,-.4,.6],v:1.6,big:1,ex:.2,sz:[.90,1.06],step:M.hashi,view:1.15,nap:0},kame:{n:1,way:'cruise',box:[-.80,.80,.10,.50,.10,.70],v:.34,min:.2,turn:.7,big:1,fear:.3,ex:.45,f:[.28,.55],amp:.75,bank:.4,pit:.5,wallm:.5,polite:1,sz:[1,1],step:kame,view:1.3}};
    const FI={...WHALES,hashi:{id:'hashi',len:.49,solid:1,belly:.1},kame:{id:'kame',len:.29,solid:1,belly:.16}};
    S.shoal=await Swim.make(r,S.scene,{size:SIZE,floor:g,top:WY-.02,solids:[]},FI,LIFE,{seed:11,make:{haha:buildWhale,ko:buildWhale,osu:buildWhale,hashi:buildHashinaga,kame:buildTurtle}}); S.act=()=>M.sing(); const sh=S.shoal,pk=sh.pick;sh.pick=(id,skip)=>{if(id==='osu')M.sing();return pk.call(sh,id,skip);}; }
  return S; }
let last=null;
// 1頭を追う時は、窓を抜けて海の中から見る。返すのは窓からの距離（負=海の中）。母親の体の中や裏には入らない
const cz=a=>{ const B=last.shoal.by;let z=a.pos.z+({haha:4.3,osu:4.2,ko:2.4,hashi:1.9,kame:1.3})[a.id]; for(const b of [B.haha[0],B.osu[0]])if(b!==a&&b.pos.z>a.pos.z-.5&&Math.abs(b.pos.x-a.pos.x)<2.8)z=Math.max(z,b.pos.z+(a.id==='ko'?2.7:2.2)); return Math.min(z,D/2+3)-D/2; };
export default { id:'kujira', build:async(r,o)=>last=await build(r,o), sill:()=>0, wide:{cy:.95,ty:1.42,at:[13,15]}, near:cz, past:4.5, off:1.2, secs:[{id:'oyako',ja:'親子',x:0},{id:'uta',ja:'歌',x:2.3},{id:'nakama',ja:'道づれ',x:-2.3}], order:['haha','ko','osu','hashi','kame'], doing:(a)=>doing(a,last?.move?.G), act:'歌を聴く', section, info };
