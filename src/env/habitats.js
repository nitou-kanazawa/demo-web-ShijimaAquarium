// 8つの水槽。寸法は実寸（m）。奥が -z、ガラス面が +z
import * as THREE from 'three';
import {Kit,uTime,uDark,uAir,clearCache,SHADOW} from './kit.js';
import {clamp,lerp,smooth} from '../snake/shape.js';
const TAU=Math.PI*2;
const inEllipse=(x,z,cx,cz,rx,rz)=>((x-cx)/rx)**2+((z-cz)/rz)**2<1;

export const HABITATS={
corn:{ air:1.15,motes:260,lo:[.004,.000,.004],hi:[.022,.008,-.016],
  size:[1.9,.95,1.0], hdr:'forest_slope', back:'corn', backTint:[.62,.56,.46],
  light:{pos:[-.55,1.9,.75],color:0xffdfb0,int:6.4,gobo:.6}, fill:{color:0xa9c4d8,int:.35}, env:.42, haze:[.16,.15,.11,.045], exp:3.4,
  async build(k){ const [W,H,D]=this.size;
    await k.terrain({w:W,d:D,tex:'forest_leaves_04',size:1.25,relief:.022,color:0xd8c4ae,h:(x,z)=>.035+.05*k.noise.fbm(x*2.1+3,z*2.1)+.11*smooth(.15,-.5,z)+.05*smooth(.35,.95,Math.abs(x))});
    await Promise.all([
      k.place('tree_stump_01',{x:.60,z:-.20,s:.40,ry:.6,sink:.035,walk:true}),
      k.place('dead_tree_trunk_02',{x:-.36,z:-.16,s:.33,ry:.22,sink:.055,walk:true}),
      k.place('dead_tree_trunk',{x:.15,z:-.38,s:.36,ry:-.35,rz:.10,sink:.01,walk:true}),
      k.place('rock_moss_set_01',{k:4,x:-.78,z:.16,s:.12,ry:1.2,sink:.045,walk:true}),
      k.place('rock_moss_set_01',{k:0,x:.86,z:.20,s:.085,ry:2.2,sink:.04,walk:true}),
      k.place('dry_branches_medium_01',{k:2,x:.30,z:.20,s:.42,ry:1.9,sink:.004,squash:.32,walk:true}),
      k.place('dry_branches_medium_01',{k:1,x:-.62,z:.36,s:.32,ry:-1.2}),
    ]);
    k.sup=k.support(.017);
    const clear=(x,z)=>!inEllipse(x,z,.05,.18,.62,.24);
    await Promise.all([
      k.scatter('fern_02',{ks:[0,1,2,3],n:9,s:[.28,.46],area:[-.9,.9,-.46,-.24],leaf:{trans:.5},tint:1,sink:.01}),
      k.scatter('fern_02',{ks:[2,3],n:4,s:[.22,.32],leaf:true,tint:1,ok:(x,z)=>Math.abs(x)>.66&&z>.05&&z<.4}),
      k.scatter('bark_debris_01',{n:16,s:[.10,.24],follow:1,sink:.01}),
      k.scatter('grass_medium_02',{n:46,s:[.25,.6],leaf:{trans:.4,sway:.02},tint:1,ok:(x,z)=>clear(x,z)&&k.noise(x*4,z*4)>.0}),
    ]);
    k.leaves({n:520,size:[.022,.05],colors:['#8a5a30','#a06a38','#74482a','#b98a4c','#5e4028','#99703f']});
    k.leaves({n:900,size:[.045,.085],ratio:.035,curl:.8,colors:['#8a5c34','#a97b45','#6c4a2c'],shape:'long',lift:.003}); // 松葉
  },
  motion:{display:m=>{m.sneckT=.55;m.tailT=.10;m.rattleT=smooth(.3,1.2,m.modeT)*.75;m.puffT=.25;},pDisplay:.18,speed:.055,amp:.80,wave:.36,start:{x:-.32,z:.20,a:2.95},frontLen:.17,rest:[14,30],roam:[30,60],breath:12,tongueGap:[1.4,4.5],lift0:.05,pRoam:.85} },
cobra:{ air:1.7,motes:320,lo:[-.006,.004,.005],hi:[.020,.010,-.012],
  size:[4.6,2.15,2.2], hdr:'rainforest_trail', back:'cobra', backTint:[.50,.56,.42],
  nightK:1.5,
  light:{pos:[-1.2,4.4,1.7],color:0xffe9c4,int:7.0,gobo:.62,seed:7}, fill:{color:0xa8c8b8,int:.38}, env:.40, haze:[.11,.14,.10,.055], exp:3.4, backV:.35,
  async build(k){ const [W,H,D]=this.size;
    await k.terrain({w:W,d:D,tex:'leaves_forest_ground',size:1.7,relief:.035,color:0xb9b09a,h:(x,z)=>.09+.10*k.noise.fbm(x*.9+3,z*.9)+.26*smooth(.2,-1.1,z)+.10*smooth(1.0,2.3,Math.abs(x))});
    await Promise.all([
      k.place('dead_tree_trunk_02',{x:-1.05,z:-.42,s:.72,ry:-.18,sink:.13,walk:true}),
      k.place('root_cluster_01',{x:1.45,z:-.80,s:.42,ry:.35,sink:.14,walk:true,mat:mossy}),
      k.place('rock_moss_set_02',{k:3,x:1.95,z:.25,s:.36,ry:1.0,sink:.12,walk:true}),
      k.place('rock_moss_set_02',{k:0,x:-1.95,z:.35,s:.42,ry:2.6,sink:.09,walk:true}),
      k.place('rock_moss_set_02',{k:1,x:.55,z:-.72,s:.30,ry:.4,sink:.08,walk:true}),
      k.place('dry_branches_medium_01',{k:2,x:.55,z:.72,s:.75,ry:1.7,sink:.01}),
    ]);
    vine(k,[[-3.1,1.95,-.7],[-1.5,1.35,-.55],[-.6,1.62,-.7],[.4,1.30,-.6],[1.3,1.72,-.75],[3.1,1.40,-.6]],.028,.020,'bark_willow_02');
    vine(k,[[-1.85,3.0,-.5],[-1.75,1.5,-.35],[-1.95,.9,-.45],[-1.7,.2,-.55]],.016,.012,'bark_willow_02'); vine(k,[[2.0,3.0,-.2],[1.7,1.6,-.4],[1.85,1.0,-.5],[1.75,.3,-.7]],.02,.014,'bark_willow_02');
    k.sup=k.support(.037);
    const open=(x,z)=>inEllipse(x,z,.1,.25,1.55,.62);
    await Promise.all([
      k.place('pachira_aquatica_01',{k:3,x:-1.75,z:-.78,s:1.05,sink:.03}),k.place('pachira_aquatica_01',{k:7,x:-1.75,z:-.78,s:1.05,y:.34,leaf:true}),
      k.place('pachira_aquatica_01',{k:2,x:.25,z:-.93,s:1.1,sink:.03}),k.place('pachira_aquatica_01',{k:6,x:.25,z:-.93,s:1.1,y:.48,leaf:true}),
      k.scatter('fern_02',{ks:[0,1],n:11,s:[.65,1.05],leaf:true,tint:1,area:[-2.2,2.2,-1.0,-.45]}),
      k.scatter('fern_02',{ks:[2,3],n:9,s:[.55,.8],leaf:true,tint:1,ok:(x,z)=>Math.abs(x)>1.55&&z>-.3}),
      k.scatter('calathea_orbifolia_01',{ks:[0,1,2],n:9,s:[.8,1.15],leaf:true,tint:1,ok:(x,z)=>!open(x,z)&&z<.5}),
      k.scatter('anthurium_botany_01',{ks:[0,1,3],n:7,s:[.5,.8],leaf:true,tint:1,ok:(x,z)=>!open(x,z)&&z<-.2}),
      k.scatter('weed_plant_02',{n:26,s:[.7,1.2],leaf:true,tint:1,ok:(x,z)=>!open(x,z)}),
      k.scatter('bark_debris_01',{n:14,s:[.25,.5],follow:1,sink:.015}),
    ]);
    k.leaves({n:900,size:[.05,.13],colors:['#6b4a2a','#7d5a30','#54391f','#8a6a3c','#4d3a20','#5f5a2c']});
    mist(k,this,{n:5,op:.05}); },
  motion:{strikeJaw:.62,speed:.115,amp:.62,wave:.34,start:{x:-1.22,z:.42,a:3.05},frontLen:.14,rearLen:.315,rest:[14,26],roam:[26,48],breath:7,tongueGap:[1.6,5],lift0:.05,pRoam:.8,pDisplay:.5,display:m=>{m.rearT=1;m.hoodT=smooth(1.2,2.4,m.modeT);m.puffT=.75; if(m.rear>.93&&!m.stk&&m.modeT>5.5&&m.modeT<m.modeEnd-4&&m.stkN!==m.modeEnd){m.stkN=m.modeEnd;m.strike();}}} },

ball:{ air:.75,motes:260,lo:[.002,.002,.010],hi:[.022,.006,-.018],
  size:[1.75,.86,.95], hdr:'river_alcove', back:'ball', backTint:[.70,.62,.50], backV:.2,
  light:{pos:[.65,1.8,.75],color:0xffd9a0,int:5.8,gobo:.35,seed:11}, fill:{color:0xb8cbe0,int:.38}, env:.40, haze:[.24,.19,.13,.03], exp:3.0,
  async build(k){ const [W,H,D]=this.size;
    await k.terrain({w:W,d:D,tex:'dry_ground_rocks',size:1.3,relief:.016,color:0xe0b48c,h:(x,z)=>.035+.045*k.noise.fbm(x*2.0+8,z*2.0)+.10*smooth(.1,-.5,z)+.03*smooth(.4,.9,Math.abs(x))});
    termite(k,{x:.56,z:-.24,r:.20,h:.42}); 
    await Promise.all([
      k.place('dead_tree_trunk',{x:-.42,z:-.20,s:.30,ry:.30,sink:.012,walk:true}),
      k.place('namaqualand_boulders_01',{k:1,x:-.66,z:.18,s:.34,ry:1.1,sink:.02,walk:true}),
      k.place('namaqualand_rocks_01',{k:0,x:.74,z:.24,s:.42,ry:.5,sink:.02,walk:true}),
      k.place('namaqualand_rocks_01',{k:3,x:.62,z:.31,s:.30,ry:2.5,sink:.015,walk:true}),
      k.place('dry_branches_medium_01',{k:0,x:-.10,z:-.36,s:.30,ry:1.2,walk:true}),
      k.scatter('namaqualand_stones_01',{n:26,s:[.12,.42],sink:.012}),
    ]);
    k.sup=k.support(.046); const open=(x,z)=>inEllipse(x,z,.0,.14,.60,.26);
    const dry={trans:.5,sway:.03,tint:0xffd890};
    await Promise.all([
      k.scatter('grass_medium_02',{ks:[2,3,4],n:46,s:[.45,.95],leaf:dry,tint:1,ok:(x,z)=>!open(x,z)&&(z<-.16||Math.abs(x)>.62)&&z<.3}),
      k.scatter('grass_medium_02',{ks:[0,1],n:24,s:[.35,.7],leaf:dry,tint:1,ok:(x,z)=>!open(x,z)}),
      k.scatter('shrub_02',{ks:[0,1],n:3,s:[.17,.24],leaf:{trans:.3},area:[-.8,.8,-.44,-.34],sink:.2}),
    ]);
    k.leaves({n:150,size:[.02,.045],colors:['#a87a48','#8a6038','#c09458','#6d4a2c'],curl:1.4}); k.leaves({n:320,size:[.03,.07],ratio:.04,colors:['#c8a870','#b08c54','#a08050'],shape:'long',lift:.002}); },
  motion:{recti:.022,speed:.030,amp:.42,wave:.52,coilR:.052,coilPitch:.052,coilHead:.098,coilHeadLen:.13,coilE:1.15,start:{x:-.02,z:.12,a:2.55},frontLen:.13,turn:1/(.092*1.25),rest:[30,60],roam:[24,40],breath:6,tongueGap:[3,9],lift0:.02,pRoam:.6,pitchK:.7,stiff:16} },

gtp:{ air:1.6,motes:160,lo:[-.008,.004,.008],hi:[.012,.012,-.006],
  size:[1.90,1.10,.95], hdr:'rainforest_trail', back:'gtp', backTint:[.40,.48,.40], backV:.45, free:true,
  nightK:1.5,
  light:{pos:[-.45,2.3,.85],color:0xf4ecd0,int:7.2,gobo:.6,seed:21,angle:.42}, fill:{color:0xc8d8b8,int:.42}, env:.42, haze:[.12,.17,.16,.06], exp:3.0,
  async build(k){ const [W,H,D]=this.size;
    await k.terrain({w:W,d:D,tex:'brown_mud_leaves_01',size:1.0,relief:.018,color:0xa8a898,rough:.7,h:(x,z)=>.05+.05*k.noise.fbm(x*2.4+1,z*2.4)+.10*smooth(.2,-.45,z)});
    const ax=x=>({y:.540+.045*Math.sin(x*2.3+.6)+.035*x,z:.03+.03*Math.sin(x*3.1),r:.0215-.004*x+.0015*Math.sin(x*31)}); k.branch={axis:ax,x0:-.13,x1:.34,lead:.62,coilA:.108,coilB:.135,turns:2.7};
    const pts=[];for(let x=-1.35;x<=1.351;x+=.1){const a=ax(x);pts.push([x,a.y,a.z]);} vine(k,pts,0,0,'bark_willow_02',{rf:t=>Math.max(.008,ax(-1.35+2.7*t).r),seg:220,moss:1});
    vine(k,[[-1.4,.14,-.30],[-.55,.36,-.26],[-.1,.30,-.28],[.4,.47,-.24],[1.4,.92,-.30]],.017,.010,'bark_willow_02',{moss:1}); vine(k,[[.38,.60,.05],[.55,.76,-.05],[.60,.95,-.12],[.82,1.6,-.2]],.012,.007,'bark_willow_02',{moss:1}); vine(k,[[-.52,.50,.0],[-.68,.70,-.10],[-.62,.95,-.16],[-.80,1.6,-.2]],.013,.008,'bark_willow_02',{moss:1});
    await Promise.all([
      k.place('rock_moss_set_02',{k:2,x:-.42,z:-.10,s:.18,ry:1.0,sink:.04}),k.place('root_cluster_01',{x:.36,z:-.24,s:.15,ry:.2,sink:.05,mat:mossy}),k.place('dry_branches_medium_01',{k:2,x:.15,z:.24,s:.30,ry:1.4}),
      k.place('pachira_aquatica_01',{k:7,x:-.66,z:-.36,s:.70,y:.30,leaf:true}),k.place('pachira_aquatica_01',{k:3,x:-.66,z:-.36,s:.70}),k.place('pachira_aquatica_01',{k:6,x:.72,z:-.36,s:.66,y:.36,leaf:true}),k.place('pachira_aquatica_01',{k:2,x:.72,z:-.36,s:.66}),
      k.place('fern_02',{k:2,x:-.70,z:.02,y:.49,s:.42,leaf:true}),k.place('fern_02',{k:3,x:.74,z:.0,y:.60,s:.38,ry:2,leaf:true}),
      k.scatter('fern_02',{n:9,s:[.38,.62],leaf:true,tint:1,ok:(x,z)=>z<-.05||Math.abs(x)>.62}),
      k.scatter('calathea_orbifolia_01',{n:11,s:[.40,.68],leaf:true,tint:1,ok:(x,z)=>z<.05}),
      k.scatter('anthurium_botany_01',{ks:[4,5,2],n:6,s:[.45,.7],leaf:true,tint:1}),
      k.scatter('weed_plant_02',{n:16,s:[.5,.8],leaf:true,tint:1}),
    ]);
    k.sup=k.support(.03); k.leaves({n:260,size:[.03,.07],colors:['#5c4326','#6e5230','#4a3a20','#5a5a2a']}); mist(k,this,{n:4,op:.055}); rain(k,this,{n:240}); },
  motion:{branch:true,speed:.022,frontLen:.19,rest:[50,90],roam:[90,120],breath:6,tongueGap:[4,12],lift0:.05,pRoam:.35,look:1.2,pitchK:.6,dangle:1,dangleTurn:.9,headLevel:.3,stiff:10} },

rattler:{ air:.40,motes:80,heat:1,lo:[.000,.002,.012],hi:[.022,.006,-.016],
  size:[2.15,1.0,1.15], hdr:'goegap', back:'rattler', backTint:[.92,.78,.62], backV:.2,
  light:{pos:[.95,2.1,.85],color:0xffd49a,int:7.4,gobo:0}, fill:{color:0xa8c4ee,int:.42,ground:0x6b4a2c}, env:.38, haze:[.38,.28,.18,.03], exp:2.3,
  async build(k){ const [W,H,D]=this.size;
    await k.terrain({w:W,d:D,tex:'gravelly_sand',size:1.5,relief:.012,color:0xf0cfa8,h:(x,z)=>.04+.05*k.noise.fbm(x*1.6+2,z*1.6)+.006*Math.sin((x*.5+z)*38+k.noise(x*3,z*3)*3)*smooth(.1,.4,k.noise(x*1.2+9,z*1.2)+.3)+.13*smooth(.1,-.58,z)});
    await Promise.all([
      k.place('namaqualand_boulder_05',{x:-.62,z:-.26,s:.52,ry:.4,sink:.05,walk:true}),
      k.place('namaqualand_boulder_03',{x:.78,z:-.36,s:.155,ry:2.0,sink:.04,walk:true}),
      k.place('namaqualand_boulder_02',{x:.18,z:-.46,s:.20,ry:.1,sink:.02,walk:true}),
      k.place('namaqualand_boulders_01',{k:0,x:.92,z:.12,s:.42,ry:2.1,sink:.03,walk:true}),
      k.place('namaqualand_rocks_01',{k:1,x:-.95,z:.22,s:.55,ry:1.1,sink:.02,walk:true}),k.place('namaqualand_rocks_01',{k:2,x:-.82,z:.33,s:.36,ry:2.6,sink:.015,walk:true}),
      k.place('dead_quiver_trunk',{x:.30,z:-.20,s:.30,ry:.5,rz:1.52,y:.10,walk:true}),
      k.scatter('namaqualand_stones_01',{n:70,s:[.10,.45],sink:.012,cast:true}),
    ]);
    opuntia(k,{x:-.22,z:-.36,s:.115,n:15,seed:4}); opuntia(k,{x:.98,z:-.18,s:.085,n:9,seed:9}); barrel(k,{x:.52,z:-.10,r:.075}); barrel(k,{x:-1.0,z:-.12,r:.055}); barrel(k,{x:.63,z:-.02,r:.036});
    k.sup=k.support(.033); k.avoid=(x,z)=>(inEllipse(x,z,.55,-.07,.15,.13)?4:0)+(inEllipse(x,z,-.22,-.36,.16,.13)?4:0); const open=(x,z)=>inEllipse(x,z,.1,.18,.75,.3);
    await Promise.all([
      k.scatter('grass_medium_02',{ks:[1,2],n:20,s:[.4,.75],leaf:{trans:.5,sway:.03,tint:0xffe0a0},tint:1,ok:(x,z)=>!open(x,z)}),
      k.scatter('shrub_02',{ks:[0,3],n:3,s:[.17,.23],leaf:{trans:.3},area:[-1,1,-.54,-.42],sink:.2}),
      k.scatter('wild_rooibos_bush',{ks:[3,4],n:4,s:[.5,.7],leaf:{trans:.35,sway:.02,tint:0xe8d8b0},ok:(x,z)=>!open(x,z)&&z<.1}),
    ]); k.leaves({n:90,size:[.015,.03],colors:['#a08050','#8a6a40','#c0a070'],curl:1.5}); },
  motion:{speed:.050,amp:.55,wave:.40,coilR:.060,coilPitch:.066,coilHead:.085,coilHeadLen:.10,start:{x:.12,z:.20,a:2.2},frontLen:.17,turn:1/(.066*1.7),rest:[24,46],roam:[24,44],breath:7,tongueGap:[2.5,7],lift0:.03,pRoam:.6,pDisplay:.55,strikes:true,tailLen:.085,restNeck:.30,display:m=>{const u=smooth(.2,1.4,m.modeT)*(1-smooth(m.modeEnd-2.5,m.modeEnd-.8,m.modeT));m.sneckT=.95;m.tailT=1;m.rattleT=u;m.puffT=.8; if(m.sneck>.9&&!m.stk&&m.modeT>7&&m.modeT<m.modeEnd-4&&m.stkN!==m.modeEnd){m.stkN=m.modeEnd;m.strike();}}} },

anaconda:{ air:1.5,motes:300,lo:[-.006,.004,.004],hi:[.020,.012,-.014],
  size:[6.2,2.7,3.2], hdr:'rainforest_trail', back:'anaconda', backTint:[.52,.60,.44], backV:.45, margin:.18, maxSlope:.9,
  nightK:1.5,
  light:{pos:[-1.9,5.6,2.4],color:0xffe6bc,int:7.2,gobo:.5,seed:33}, fill:{color:0xa4c4b4,int:.40}, env:.42, rim:{color:0xffe8c8,int:.08}, haze:[.11,.14,.09,.05], exp:3.2,
  async build(k,scene){ const [W,H,D]=this.size; const wy=k.wy=.66;
    await k.terrain({w:W,d:D,tex:'aerial_mud_1',size:2.6,relief:.05,color:0xb09878,rough:.85,nx:460,h:(x,z)=>{ const bank=smooth(.15,-1.25,z+.35*Math.sin(x*.9+.8)+.25*k.noise(x*.8,z*.8))+.85*smooth(1.6,2.9,x+z*.35); return .12+.09*k.noise.fbm(x*.8+4,z*.8)+.74*clamp(bank,0,1.1); }});
    await Promise.all([
      k.place('dead_tree_trunk_02',{x:-1.55,z:-.55,s:.95,ry:.28,rz:-.04,y:.44,walk:true}),
      k.place('root_cluster_01',{x:2.15,z:-1.10,s:.55,ry:-.2,sink:.16,walk:true,mat:mossy}),
      k.place('rock_moss_set_02',{k:4,x:.45,z:-1.35,s:.42,ry:.8,sink:.10,walk:true}),
      k.place('rock_moss_set_02',{k:2,x:-2.75,z:.55,s:.55,ry:2.0,sink:.04,walk:true}),
      k.place('dead_tree_trunk',{x:1.5,z:.85,s:.62,ry:-.45,rz:.22,y:.14,walk:false}),
    ]);
    k.sup=k.support(.12,{maxH:12}); k.waterLine=(x,z)=>wy-.158; 
    const land=(x,z)=>k.ground(x,z)>wy+.02;
    await Promise.all([
      ...[[-2.5,-1.30,1.35,3],[-.55,-1.42,1.2,2],[1.25,-1.40,1.4,3]].flatMap(([x,z,s,b])=>[k.place('pachira_aquatica_01',{k:b,x,z,s,sink:.05}),k.place('pachira_aquatica_01',{k:b+4,x,z,s,y:k.ground(x,z)+(b===3?.24:.25)*s-.05,leaf:true})]),
      k.scatter('fern_02',{ks:[0,1],n:14,s:[.9,1.4],leaf:true,tint:1,ok:(x,z)=>land(x,z)&&z<-.6}),
      k.scatter('calathea_orbifolia_01',{ks:[0,1,2],n:10,s:[1.0,1.5],leaf:true,tint:1,ok:(x,z)=>land(x,z)&&(z<-.7||x>2.2)}),
      k.scatter('anthurium_botany_01',{ks:[0,1,3],n:9,s:[.8,1.2],leaf:true,tint:1,ok:(x,z)=>land(x,z)&&(z<-.7||x>2.2)}),
      k.scatter('grass_medium_01',{n:90,s:[1.0,2.0],leaf:{trans:.6,sway:.03},tint:1,ok:(x,z)=>Math.abs(k.ground(x,z)-wy-.03)<.09}),
      k.scatter('weed_plant_02',{n:40,s:[1.0,1.8],leaf:true,tint:1,ok:land}),
    ]);
    k.leaves({n:420,size:[.07,.15],colors:['#5a4428','#6b5330','#463820','#4f5226'],ok:land}); water(k,this,wy); lilies(k,this,wy); mist(k,this,{n:3,op:.025}); },
  motion:{gapeUp:.42,recti:.012,selfAvoid:1.3,speed:.085,amp:.55,wave:.44,start:{x:-1.0,z:.75,a:3.1},frontLen:.10,turn:1/(.245*2.2),rest:[20,40],roam:[30,60],breath:4,tongueGap:[4,10],lift0:.12,pRoam:.8,pitchK:.45,stiff:90,headLevel:.7} },

gaboon:{ air:1.6,motes:300,lo:[-.002,.002,.004],hi:[.022,.010,-.014],
  size:[1.95,.88,1.0], hdr:'whipple_creek_regional_park_04', back:'gaboon', backTint:[.46,.50,.36], backV:.35,
  nightK:1.6,
  light:{pos:[-.6,1.9,.8],color:0xffe2b4,int:7.4,gobo:.6,seed:15}, fill:{color:0xa8c0b0,int:.36}, env:.40, haze:[.13,.15,.10,.05], exp:3.3,
  async build(k){ const [W,H,D]=this.size;
    await k.terrain({w:W,d:D,tex:'dry_decay_leaves',size:1.05,relief:.026,color:0xc0a488,h:(x,z)=>.04+.055*k.noise.fbm(x*1.8+6,z*1.8)+.11*smooth(.15,-.5,z)});
    await Promise.all([
      k.place('tree_stump_02',{x:-.62,z:-.22,s:.38,ry:1.4,sink:.05,walk:true}),
      k.place('single_root',{x:.42,z:-.32,s:.42,ry:1.35,sink:.02,walk:true,mat:mossy}),
      k.place('dead_tree_trunk',{x:.35,z:-.18,s:.26,ry:.25,sink:.012,walk:true}),
      k.place('rock_moss_set_02',{k:5,x:.84,z:.10,s:.13,ry:2.2,sink:.04,walk:true}),
      k.place('dry_branches_medium_01',{k:0,x:-.55,z:.30,s:.34,ry:1.0}),
    ]);
    k.sup=k.support(.05); const open=(x,z)=>inEllipse(x,z,.05,.14,.62,.26);
    await Promise.all([
      k.scatter('fern_02',{n:12,s:[.30,.52],leaf:true,tint:1,ok:(x,z)=>z<-.2||Math.abs(x)>.78}),
      k.scatter('calathea_orbifolia_01',{n:6,s:[.4,.65],leaf:true,tint:1,ok:(x,z)=>!open(x,z)&&z<-.1}),
      k.scatter('weed_plant_02',{n:10,s:[.5,.8],leaf:true,tint:1,ok:(x,z)=>!open(x,z)}),
      k.scatter('bark_debris_01',{n:14,s:[.12,.26],follow:1,sink:.008}),
    ]);
    k.leaves({n:1700,size:[.035,.085],colors:['#8a5a34','#9c6c40','#6d4426','#b58a58','#5a3a24','#a87848','#7a5c48'],curl:1.2}); k.leaves({n:260,size:[.06,.12],colors:['#7a4e2e','#93683e','#5c3c26'],curl:1.4,ratio:.5}); },
  motion:{gapeHead:.62,recti:.030,speed:.016,amp:.34,wave:.55,start:{x:-.22,z:.20,a:3.0,curl:.9},startAmp:.95,frontLen:.12,turn:1/(.124*1.5),rest:[40,80],roam:[18,32],breath:7,tongueGap:[7,18],lift0:.01,pRoam:.35,pitchK:.3,look:.5,pDisplay:.4,stiff:14,display:m=>{m.puffT=1;m.sneckT=.28;}} },

aodaisho:{ air:1.2,motes:320,lo:[-.004,.003,.005],hi:[.018,.010,-.010],
  size:[2.25,1.08,1.10], hdr:'shady_patch', back:'aodaisho', backTint:[.58,.62,.46], backV:.4,
  nightK:1.7,
  light:{pos:[-.75,2.2,.95],color:0xffecc8,int:7.0,gobo:.5,seed:27}, fill:{color:0xb0c8d0,int:.40}, env:.44, haze:[.18,.20,.15,.05], exp:2.9,
  async build(k){ const [W,H,D]=this.size;
    await k.terrain({w:W,d:D,tex:'forrest_ground_01',size:1.4,relief:.020,color:0xc8c4a8,h:(x,z)=>.04+.05*k.noise.fbm(x*1.7+5,z*1.7)+.08*smooth(.1,-.5,z)});
    await stoneWall(k,{x0:-1.20,x1:-.10,z:-.36,h:.40}); await cedar(k,{x:.74,z:-.40,r:.095});
    await Promise.all([
      k.place('dead_tree_trunk',{x:.26,z:-.14,s:.36,ry:.18,sink:.010,rz:.03,walk:true}),
      k.place('rock_moss_set_02',{k:0,x:-.70,z:.05,s:.17,ry:.3,sink:.03,walk:true}),k.place('rock_moss_set_02',{k:6,x:-.42,z:-.13,s:.10,ry:1.9,sink:.02,walk:true}),
      k.place('rock_moss_set_02',{k:1,x:.93,z:.16,s:.14,ry:2.7,sink:.03,walk:true}),
      k.place('dry_branches_medium_01',{k:1,x:.52,z:.30,s:.36,ry:-1.1}),
    ]);
    k.sup=k.support(.022); { const [a,b,c,d]=k.wallRange; for(let i=0;i<9;i++){const x=lerp(a+.1,b-.25,i/8);await k.place(i%3===0?'fern_02':'grass_medium_01',{k:i%3===0?3:i%6,x,z:lerp(c+.03,d-.06,k.R()),y:k.wallTop(x)-.012,s:i%3===0?.22:.42,ry:i*1.9,leaf:true});} } const open=(x,z)=>inEllipse(x,z,.05,.20,.70,.24);
    await Promise.all([
      k.scatter('fern_02',{ks:[2,3,1],n:9,s:[.30,.48],leaf:true,tint:1,ok:(x,z)=>!open(x,z)&&(z<-.12||Math.abs(x)>.85)&&!(x<-.12&&z<-.3)}),
      k.scatter('nettle_plant',{n:22,s:[.7,1.3],leaf:true,tint:1,ok:(x,z)=>!open(x,z)&&z<.1&&!(x<-.12&&z<-.3)}),
      k.scatter('weed_plant_02',{n:22,s:[.35,.65],leaf:true,tint:1,ok:(x,z)=>!open(x,z)}),
      k.scatter('celandine_01',{n:8,s:[.35,.55],leaf:true,tint:1,ok:(x,z)=>!open(x,z)&&z<.0&&!(x<-.12&&z<-.3)}),
      k.scatter('grass_medium_01',{n:110,s:[.35,.75],leaf:{trans:.6,sway:.03},tint:1,ok:(x,z)=>!open(x,z)&&k.noise(x*2.6+4,z*2.6)>-.05&&!(x<-.12&&z<-.3)}),
      k.scatter('shrub_sorrel_01',{n:60,s:[.6,1.1],leaf:true,tint:1,ok:(x,z)=>k.noise(x*3+7,z*3)>.1}),
    ]);
    k.leaves({n:360,size:[.022,.05],colors:['#8a6a38','#a08048','#6c5230','#7a7a3a','#93592c']}); },
  motion:{speed:.065,amp:.72,wave:.33,start:{x:-.35,z:.24,a:3.0},frontLen:.17,rest:[14,28],roam:[30,60],breath:10,tongueGap:[1.4,4.5],lift0:.05,pRoam:.85} },

};

export function goboTexture(density=.7,seed=3){ const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1024,1024);let s=seed*999;const R=()=>{s=(s*16807)%2147483647;return s/2147483647;};
  x.filter='blur(7px)';for(let i=0;i<260*density;i++){x.save();x.translate(R()*1024,R()*1024);x.rotate(R()*6.28);x.fillStyle=`rgba(${18+R()*22},${30+R()*24},${14+R()*12},${.55+.4*R()})`;const l=30+R()*95,w=l*(.22+.3*R());x.beginPath();x.ellipse(0,0,l,w,0,0,7);x.fill();x.restore();}
  x.filter='blur(4px)';x.strokeStyle='rgba(20,18,14,.8)';for(let i=0;i<9;i++){x.lineWidth=5+R()*16;x.beginPath();let px=R()*1024,py=R()*1024;x.moveTo(px,py);x.quadraticCurveTo(px+R()*400-200,py+R()*400-200,px+R()*900-450,py+R()*900-450);x.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t; }

// 水槽の外枠・背景画・照明
export async function buildTank(renderer,id,{texture,hdr}){
  const h=HABITATS[id],[W,H,D]=h.size; const scene=new THREE.Scene(); scene.background=new THREE.Color(0x020303);
  const k=new Kit(renderer,h.seed??5); k.H=H; k.water=null; const [env,bk]=await Promise.all([hdr(h.hdr),texture(`b/${h.back}.jpg`,true),h.build(k,scene)]); scene.add(k.g);
  const pm=new THREE.PMREMGenerator(renderer);const pe=pm.fromEquirectangular(env);scene.environment=pe.texture;scene.environmentIntensity=h.env;scene.environmentRotation=new THREE.Euler(0,h.envRot??0,0);pm.dispose();
  // 背景画：奥から左右へ丸く回り込む
  const ow=W*1.16,r=.30*Math.min(D,W*.4),zb=-D/2-.02*D,pts=[];const zf=D/2;pts.push([-ow/2,zf]);for(let i=0;i<=14;i++){const a=i/14*Math.PI/2;pts.push([-ow/2+r-Math.cos(a)*r,zb+r-Math.sin(a)*r]);}for(let i=0;i<=14;i++){const a=i/14*Math.PI/2;pts.push([ow/2-r+Math.sin(a)*r,zb+r-Math.cos(a)*r]);}pts.push([ow/2,zf]);
  const V=[],U=[],I=[];let acc=0;const ls=[0];for(let i=1;i<pts.length;i++){acc+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);ls.push(acc);}const top=H*1.42;pts.forEach((p,i)=>{for(const v of [0,1,1.8]){V.push(p[0],-.12*H+v*(top+.12*H),p[1]);U.push(ls[i]/acc,v);}});for(let i=0;i<pts.length-1;i++){for(const a of [i*3,i*3+1])I.push(a,a+1,a+3,a+3,a+1,a+4);}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(V,3));bg.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));bg.setIndex(I);
  const asp=bk.image.width/bk.image.height,wasp=acc/(top+.12*H);const ru=Math.min(1,wasp/asp),rv=Math.min(1,asp/wasp);
  const bm=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:{value:bk},tint:{value:new THREE.Color(...h.backTint)},s:{value:new THREE.Vector4(ru,rv,(1-ru)/2,(h.backV??.5)*(1-rv))},uNight:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D t;uniform vec3 tint;uniform vec4 s;uniform float uNight;varying vec2 u;void main(){vec3 c=texture2D(t,vec2(u.x,u.y>.8?1.-.2*exp(4.-u.y*5.):u.y)*s.xy+s.zw).rgb;c*=c*.35+.75; float g=smoothstep(.0,.30,u.y)*(1.-.45*smoothstep(.72,1.,u.y)); float e=smoothstep(0.,.16,u.x)*smoothstep(1.,.84,u.x); c*=tint*(.35+.65*g)*(.74+.26*e); c=mix(c,dot(c,vec3(.33))*vec3(.10,.16,.30)*.55,uNight); gl_FragColor=vec4(c,0.);}'});
  const bw=new THREE.Mesh(bg,bm);scene.add(bw);
  // 照明：天井灯＋木漏れ日の型抜き
  const L=h.light,key=new THREE.SpotLight(L.color,L.int,0,L.angle??Math.atan(W*.72/ (L.pos[1])),.55,0);key.position.set(...L.pos);key.target.position.set(L.tx??0,0,L.tz??-.05*D);key.castShadow=true;key.shadow.mapSize.set(SHADOW,SHADOW);const dl=Math.hypot(...L.pos);key.shadow.camera.near=dl*.25;key.shadow.camera.far=dl*2.2;key.shadow.bias=-.00025;key.shadow.normalBias=.0012*W;key.shadow.radius=2.2;if(L.gobo)key.map=goboTexture(L.gobo,L.seed??3);scene.add(key,key.target);
  const hemi=new THREE.HemisphereLight(h.fill.color,h.fill.ground??0x2a2018,h.fill.int);scene.add(hemi);
  const rim=new THREE.DirectionalLight(h.rim?.color??0xcfe0ff,h.rim?.int??.35);rim.position.set(W*.5,H*1.2,-D*.9);scene.add(rim);
  // 額縁：暗い展示室の壁にあいた窓
  const wall=new THREE.MeshStandardMaterial({color:0x060707,roughness:.95,metalness:0,envMapIntensity:.12});wall.onBeforeCompile=s=>{ // 光は窓のふちだけを照らし、壁は展示室の闇に沈む
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWl;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWl=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWl;').replace('#include <opaque_fragment>',`float wd=max(abs(vWl.x)-${(W/2).toFixed(4)},max(-vWl.y,vWl.y-${H.toFixed(4)}));outgoingLight=mix(vec3(.0016,.0018,.0018),outgoingLight,exp(-max(wd,0.)/${(H*.035).toFixed(4)})*.8);\n#include <opaque_fragment>`);};
  const S=new THREE.Shape();const X=W*6,Y=H*6;S.moveTo(-X,-Y);S.lineTo(X,-Y);S.lineTo(X,Y);S.lineTo(-X,Y);S.closePath();const ho=new THREE.Path();const x0=-W/2,x1=W/2,y0=0,y1=H*.985,rr=.012*H;ho.moveTo(x0+rr,y0);ho.lineTo(x1-rr,y0);ho.quadraticCurveTo(x1,y0,x1,y0+rr);ho.lineTo(x1,y1-rr);ho.quadraticCurveTo(x1,y1,x1-rr,y1);ho.lineTo(x0+rr,y1);ho.quadraticCurveTo(x0,y1,x0,y1-rr);ho.lineTo(x0,y0+rr);ho.quadraticCurveTo(x0,y0,x0+rr,y0);S.holes.push(ho);
  const fr=new THREE.Mesh(new THREE.ExtrudeGeometry(S,{depth:.05*H,bevelEnabled:true,bevelSize:.004*H,bevelThickness:.004*H,bevelSegments:2}),wall);fr.position.z=D/2+.012;scene.add(fr);
  const trim=new THREE.MeshStandardMaterial({color:0x14110d,roughness:.45,metalness:.6,envMapIntensity:.3});
  // ガラスごしに見える底床の断面
  { const n=240,V2=[],U2=[],I2=[],C2=[];for(let i=0;i<=n;i++){const x=(i/n-.5)*W,y=k.ground(x,D/2);const m=[y+.001,y-.035*H,-.10*H];m.forEach((yy,j)=>{V2.push(x,yy,D/2+.002);U2.push(x/k.size,(yy)/k.size*1.0);const c=[.62,.40,.16][j];C2.push(c,c,c);});}for(let i=0;i<n;i++)for(let j=0;j<2;j++){const a=i*3+j;I2.push(a,a+1,a+3,a+3,a+1,a+4);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V2,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U2,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C2,3));g.setIndex(I2);g.computeVertexNormals();const so=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:k.tex.map,normalMap:k.tex.normalMap,vertexColors:true,roughness:1,color:k.floor.material.color,envMapIntensity:.6}));so.receiveShadow=true;scene.add(so); }
  // ガラスの淡い映り込み
  const gm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,uniforms:{uK:{value:1}},vertexShader:'varying vec3 w;varying vec2 u;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'uniform float uK;varying vec3 w;varying vec2 u;void main(){vec3 v=normalize(w-cameraPosition);vec3 r=reflect(v,vec3(0.,0.,1.));float f=.03+.97*pow(1.-abs(v.z),5.);float l=(1.-smoothstep(0.,.02,abs(r.y-.42)))*(1.-smoothstep(.2,.55,abs(r.x)))*.5;float e=pow(1.-min(min(u.x,1.-u.x)*14.,1.),3.)*.03;gl_FragColor=vec4(vec3(.72,.86,.95)*(l*f+e*.5)*uK,0.);}'});
  const gs=new THREE.Mesh(new THREE.PlaneGeometry(W,H),gm);gs.position.set(0,H/2,D/2+.008);gs.renderOrder=50;scene.add(gs);
  motes(scene,h);
  const sp=k.sup; const mg=(h.margin??.05);
  // 胴より高い物は、よじ登らずによける（低い枝や根は乗り越える）
  const g0=h.girth??.04, tall=(x,z)=>{let m=0;for(let i=0;i<9;i++){const r=i?g0*(h.clear??2):0,a=i*Math.PI/4,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r;m=Math.max(m,sp.support(X,Z)-k.ground(X,Z));}return m;};
  const world={ support:(x,z)=>{const y=sp.support(x,z);return k.waterLine?Math.max(y,k.waterLine(x,z)):y;}, slope:sp.slope,
    cost:(x,z)=>{const ex=Math.max(0,Math.abs(x)-(W/2-mg-.06*W)),ez=Math.max(0,Math.abs(z)-(D/2-mg-.06*D));let c=(ex+ez)*60/Math.min(W,D);if(Math.abs(x)>W/2-mg||Math.abs(z)>D/2-mg)c+=8;const s=sp.slope(x,z);c+=s>(h.maxSlope??1.1)?2.5+s:s*.35;if(k.avoid)c+=k.avoid(x,z);if(!h.free)c+=5*smooth(g0*1.1,g0*2,tall(x,z));return c;},
    pickGoal:(R)=>{for(let i=0;i<30;i++){const x=(R()-.5)*W*.86,z=(R()-.5)*D*.82;if(world.cost(x,z)<1)return{x,z};}return{x:0,z:0};}, free:!!h.free };
  return {scene,k,h,world,key,hemi,rim,bm,size:h.size,glass:gm,dispose(){ k.disp.forEach(x=>x.dispose()); pe.dispose();env.dispose();bk.dispose();key.map?.dispose();key.shadow.map?.dispose(); const tx=m=>{for(const v of Object.values(m))if(v?.isTexture)v.dispose();if(m.uniforms)for(const u of Object.values(m.uniforms))if(u.value?.isTexture)u.value.dispose();m.dispose();}; scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.isInstancedMesh)o.dispose();if(o.material)[].concat(o.material).forEach(tx);}); clearCache(); }};
}


// ── 自作の部品 ──
const mossy=(m,amt=1)=>{ m=m.clone(); m.onBeforeCompile=s=>{ s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWn,vWq;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWn=normalize(mat3(modelMatrix)*normal);vWq=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWn,vWq;float hq(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float nq(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hq(i),hq(i+vec3(1,0,0)),f.x),mix(hq(i+vec3(0,1,0)),hq(i+vec3(1,1,0)),f.x),f.y),mix(mix(hq(i+vec3(0,0,1)),hq(i+vec3(1,0,1)),f.x),mix(hq(i+vec3(0,1,1)),hq(i+vec3(1,1,1)),f.x),f.y),f.z);}').replace('#include <map_fragment>','#include <map_fragment>\n{ diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33)))*vec3(1.05,.92,.75),.55); float mo=smoothstep(.45,.85,vWn.y*.55+nq(vWq*9.)*.5+nq(vWq*31.)*.22-('+(1-amt).toFixed(2)+')*.32); vec3 mg=mix(vec3(.035,.060,.012),vec3(.11,.15,.03),nq(vWq*160.)); diffuseColor.rgb=mix(diffuseColor.rgb,mg,mo*.9); }'); }; m.customProgramCacheKey=()=>'mossy'+amt; return m; };
// 枝・つる
async function vine(k,pts,r0,r1,tex,{rf,seg=160,moss=0}={}){ const {texture}=await import('./kit.js'); const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),n=18,V=[],U=[],I=[];const F=c.computeFrenetFrames(seg,false),Ln=c.getLength(); for(let i=0;i<=seg;i++){const t=i/seg,p=c.getPointAt(t),r=rf?rf(t):lerp(r0,r1,t);for(let j=0;j<=n;j++){const a=j/n*TAU;const w=r*(1+.10*k.noise(t*Ln*22+j*.0,Math.cos(a)*1.6+i*.001)+.07*Math.sin(a*3+t*Ln*9)+.05*k.noise(t*Ln*60,Math.sin(a)*3));const N=F.normals[i],B=F.binormals[i];V.push(p.x+(N.x*Math.cos(a)+B.x*Math.sin(a))*w,p.y+(N.y*Math.cos(a)+B.y*Math.sin(a))*w,p.z+(N.z*Math.cos(a)+B.z*Math.sin(a))*w);U.push(j/n*Math.max(1,Math.round(r*TAU*5)),t*Ln*2.2);}} for(let i=0;i<seg;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals(); const [d,nm,a]=await Promise.all([texture(`t/${tex}_d.jpg`,true),texture(`t/${tex}_n.jpg`),texture(`t/${tex}_a.jpg`)]); let m=new THREE.MeshStandardMaterial({map:d,normalMap:nm,roughnessMap:a,color:0xb8a890,side:THREE.DoubleSide}); if(moss)m=mossy(m); const o=new THREE.Mesh(g,m);o.userData.perch=1;o.castShadow=o.receiveShadow=true;k.g.add(o);return o; }
// シロアリ塚
async function termite(k,{x,z,r,h}){ const {pbr}=await import('./kit.js'); const V=[],U=[],I=[],n=90,m=70;const y0=k.ground(x,z)-.03; for(let i=0;i<=m;i++){const t=i/m;for(let j=0;j<=n;j++){const a=j/n*TAU;let R=r*(Math.pow(1-t,.62)*.92+.02)*(1+.22*k.noise(Math.cos(a)*1.6+3,Math.sin(a)*1.6+t*2.4)+.10*k.noise(Math.cos(a)*5,Math.sin(a)*5+t*8)+.045*k.noise(Math.cos(a)*14,Math.sin(a)*14+t*22));if(t<.12)R*=1+.35*(1-t/.12);V.push(x+Math.cos(a)*R,y0+h*(t+.05*k.noise(a*2,t*5)),z+Math.sin(a)*R*.85);U.push(j/n*2,t*1.1);}} for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j;I.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2);} const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const p=await pbr('excavated_soil_wall');const o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({...p,color:0xd89a70}));o.castShadow=o.receiveShadow=true;k.g.add(o);k.walk.push(o); }
// ウチワサボテン
function opuntia(k,{x,z,s,n,seed}){ const G=new THREE.SphereGeometry(1,40,30);{const P=G.attributes.position;for(let i=0;i<P.count;i++){let X=P.getX(i),Y=P.getY(i),Z=P.getZ(i);X*=.78*(1+.16*Y);Z*=.13*(1+.4*(1-Y*Y));P.setXYZ(i,X,Y+1,Z);}G.computeVertexNormals();}
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.62});m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;float hq(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float nq(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hq(i),hq(i+vec2(1,0)),f.x),mix(hq(i+vec2(0,1)),hq(i+vec2(1,1)),f.x),f.y);}').replace('#include <map_fragment>','vec2 u=vP.xy; float nn=nq(u*4.)*.6+nq(u*13.)*.4; vec3 cg=mix(vec3(.075,.135,.055),vec3(.15,.225,.095),nn); vec2 gu=mat2(.707,-.707,.707,.707)*u*7.; vec2 gc=fract(gu)-.5; float ar=1.-smoothstep(.07,.13,length(gc)); cg=mix(cg,vec3(.38,.28,.14),ar); float base=1.-smoothstep(.0,.35,vP.y); cg=mix(cg,vec3(.24,.19,.11),base*.7*nn); cg=mix(cg,vec3(.33,.16,.17),smoothstep(1.75,2.,vP.y)*.35); diffuseColor.rgb=cg;');};
  let sd=seed*7919;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};const pads=[];const y0=k.ground(x,z)-.012;const add=(p,q,sc,d)=>{pads.push({p,q,sc});if(d>2||pads.length>=n)return;const c=d===0?3:1+Math.floor(R()*2);for(let i=0;i<c&&pads.length<n;i++){const a=(R()-.5)*1.7+(c>1?(i-(c-1)/2)*.8:0);const tip=new THREE.Vector3(Math.sin(a)*.72*.86,1+Math.cos(a)*.93,0).multiplyScalar(sc).applyQuaternion(q).add(p);const nq=q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((R()-.5)*.7,(R()-.5)*1.7,-a*.75)));add(tip,nq,sc*(.72+R()*.2),d+1);}}; for(let b=0;b<3;b++)add(new THREE.Vector3(x+(R()-.5)*s*1.8,y0,z+(R()-.5)*s*1.2),new THREE.Quaternion().setFromEuler(new THREE.Euler((R()-.5)*.35,(R()-.5)*1.6,(R()-.5)*.7)),s*(.7+R()*.25),0);
  const I=new THREE.InstancedMesh(G,m,pads.length),M=new THREE.Matrix4();const sp=[];pads.forEach((p,i)=>{I.setMatrixAt(i,M.compose(p.p,p.q,new THREE.Vector3(p.sc,p.sc,p.sc)));for(let u=-7;u<=7;u++)for(let v=0;v<16;v++){const gx=(u+.5),gy=(v+.5);const X=(gx*.707+gy*.707)/7,Y=(-gx*.707+gy*.707)/7;const yy=Y-1,ww=.78*(1+.16*yy)*Math.sqrt(Math.max(0,1-yy*yy));if(yy<-.8||yy>.98||Math.abs(X)>ww*.96)continue;for(const sd2 of [1,-1]){const zz=.13*(1+.4*(1-yy*yy))*Math.sqrt(Math.max(0,1-yy*yy-(X/(.78*(1+.16*yy)))**2))*sd2;for(let t=0;t<3;t++){const d=new THREE.Vector3((R()-.5)*1.3,(R()-.5)*1.1,sd2).normalize();sp.push([new THREE.Vector3(X,Y,zz).multiplyScalar(p.sc).applyQuaternion(p.q).add(p.p),d.applyQuaternion(p.q),p.sc*(.13+R()*.16)]);}}}});I.castShadow=I.receiveShadow=true;I.frustumCulled=false;k.g.add(I);spines(k,sp); }
function spines(k,sp,col=0xe6d6b0){ const g=new THREE.ConeGeometry(.016,1,4,1);g.translate(0,.5,0);const I=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:col,roughness:.5}),sp.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0);sp.forEach(([p,d,l],i)=>I.setMatrixAt(i,M.compose(p,q.setFromUnitVectors(up,d),new THREE.Vector3(l*1.1,l,l*1.1))));I.castShadow=true;I.receiveShadow=true;I.frustumCulled=false;k.g.add(I); }
// 玉サボテン
function barrel(k,{x,z,r}){ const ribs=17,n=ribs*8,m=40,V=[],I=[],C=[],sp=[];const y0=k.ground(x,z)-r*.12;const f=(t,a)=>{const e=(t-.06)*Math.PI*.98,w=Math.pow(Math.max(0,Math.sin(e)),.62),rb=Math.pow(Math.abs(Math.cos(a*ribs/2)),.85);const R=r*w*(.80+.20*rb)*(1-.25*smooth(.8,1,t)),y=r*2.25*(1-Math.cos(Math.min(e,Math.PI)))/2*(1-.05*smooth(.86,1,t)*(1));return[Math.cos(a)*R,y,Math.sin(a)*R,rb];}; for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){const t=i/m*.94+.06,a=j/n*TAU,p=f(t,a);V.push(x+p[0],y0+p[1],z+p[2]);const c=.55+.45*p[3];C.push(.17*c,.24*c,.11*c);} for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j;I.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2);} const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}));o.castShadow=o.receiveShadow=true;k.g.add(o);
  for(let i=0;i<ribs;i++)for(let j=1;j<20;j++){const a=i/ribs*TAU,t=.06+.90*j/20,p=f(t,a),p2=f(t+.01,a);const N=new THREE.Vector3(Math.cos(a)*(p2[1]-p[1]),-(Math.hypot(p2[0],p2[2])-Math.hypot(p[0],p[2])),Math.sin(a)*(p2[1]-p[1])).normalize();for(let q=0;q<6;q++){const d=N.clone().add(new THREE.Vector3(k.R()-.5,k.R()-.4,k.R()-.5).multiplyScalar(1.7)).normalize();sp.push([new THREE.Vector3(x+p[0],y0+p[1],z+p[2]),d,r*(.28+k.R()*.26)]);}} spines(k,sp,0xd8a878); }
// 石垣：大小の石を組んだ野面積み。石の輪郭はボロノイ、面はそれぞれ傾きとふくらみを持つ
async function stoneWall(k,{x0,x1,z,h}){ const {pbr}=await import('./kit.js'); const p=await pbr('mossy_rock'); const R=()=>k.R(),W=x1-x0; const st=[];let y=-.02;while(y<h+.05){const rh=lerp(.055,.105,R());let x=x0-.05;while(x<x1+.05){const w=lerp(.06,.17,R());st.push({x:x+w/2+(R()-.5)*.02,y:y+rh/2+(R()-.5)*.03,r:Math.min(w,rh*1.5),ax:(R()-.5)*.95,ay:(R()-.5)*.9,d:R()*.022,ox:R()*9,oy:R()*9,c:.72+R()*.45,w:R()});x+=w;}y+=rh;}
  const nx=420,ny=170,V=[],U=[],C=[],I=[];const y0=k.ground((x0+x1)/2,z)-.03,dep=.20; const top=x=>h-.02+.02*k.noise(x*9,3)-.10*smooth(x1-.22,x1,x);
  const F=(x,y)=>{let b=1e9,b2=1e9,s=null,s2=null;const wx=x+.010*k.noise(x*24,y*24),wy=y+.010*k.noise(x*24+9,y*24);for(const q of st){const d=Math.hypot(wx-q.x,(wy-q.y)*1.25)-q.r*.32;if(d<b){b2=b;s2=s;b=d;s=q;}else if(d<b2){b2=d;s2=q;}}const e=(b2-b);const dome=Math.pow(clamp(e/.020),.45);const zf=dome*.020+.012*k.noise(x*13+s.ox,y*13+s.oy)+s.d*1.35+s.ax*(x-s.x)*.5+s.ay*(y-s.y)*.5+.006*Math.abs(k.noise(x*26+s.ox,y*26))+.0035*k.noise(x*85,y*85)+.0015*k.noise(x*210,y*210);return{z:e<.004?-.012:lerp(-.012,zf,smooth(.001,.006,e)),s,e};};
  const g=new THREE.BufferGeometry(); for(let j=0;j<=ny+10;j++)for(let i=0;i<=nx;i++){const x=x0+W*i/nx;const T=top(x);let yy,zz,s,e;if(j<=ny){yy=T*j/ny;const f=F(x,yy);const rd=smooth(T-.035,T,yy);zz=f.z-rd*.03-yy*.10;s=f.s;e=f.e;yy-=rd*rd*.0;}else{const u=(j-ny)/10;const f=F(x,T);yy=T+.012*k.noise(x*22,u*4)+.006*Math.sin(u*3.1);zz=lerp(f.z-.03-T*.10,-dep,u);s=f.s;e=1;}V.push(x,y0+yy,z+zz);U.push((x+s.ox)*1.6,(yy+zz*.7+s.oy)*1.6);const c=s.c*lerp(.42,1,smooth(.001,.009,e));C.push(c*(1+.06*s.w),c,c*(1-.07*s.w));}
  const M=nx+1;for(let j=0;j<ny+10;j++)for(let i=0;i<nx;i++){const a=j*M+i;I.push(a,a+1,a+M,a+1,a+M+1,a+M);} g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,mossy(new THREE.MeshStandardMaterial({...p,vertexColors:true,color:0xe4ddcf,side:THREE.DoubleSide}),.35));o.castShadow=o.receiveShadow=true;k.g.add(o);k.walk.push(o);
  k.wallTop=x=>y0+top(x);k.wallRange=[x0,x1,z-dep,z]; }
// スギの幹
async function cedar(k,{x,z,r}){ const {pbr}=await import('./kit.js'); const p=await pbr('japanese_cedar_bark'); const n=96,m=60,V=[],U=[],I=[],H=1.6,y0=k.ground(x,z)-.04; for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){const t=i/m,a=j/n*TAU;const fl=Math.exp(-t*H/.06)*.85+Math.exp(-t*H/.25)*.25;const R=r*(1+fl*(1+.35*Math.sin(a*5+1)+.2*Math.sin(a*8))+.03*k.noise(a*3,t*6));V.push(x+Math.cos(a)*R,y0+t*H,z+Math.sin(a)*R);U.push(j/n*2,t*H*1.6);} for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j;I.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2);} const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const o=new THREE.Mesh(g,mossy(new THREE.MeshStandardMaterial({...p,color:0xe0c8b0})));o.castShadow=o.receiveShadow=true;k.g.add(o);k.walk.push(o); }
// 光の中だけに見える、空気中のちり
function motes(scene,h){ const [W,H,D]=h.size,n=h.motes??240,P=[],S=[];let sd=h.motes*31+7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};for(let i=0;i<n;i++){P.push((R()-.5)*W*.98,R()*H,(R()-.5)*D*.94);S.push(R(),R());}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('sd',new THREE.Float32BufferAttribute(S,2));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor,uniforms:{uTime,...uAir,B:{value:new THREE.Vector3(W,H,D)}},vertexShader:`precision highp sampler2DShadow;attribute vec2 sd;uniform sampler2DShadow tS;uniform sampler2D tG;uniform mat4 uLm;uniform vec3 uCol,B;uniform float uHasG,uPxH,uOn,uTime;varying vec3 vC;
    void main(){vec3 p=position;float t=uTime,a=sd.x*6.283,b=sd.y*6.283;p.x+=(sin(t*.11+a)*.05+sin(t*.31+b*3.)*.012)*B.y*1.4;p.z+=cos(t*.13+b)*.05*B.y;p.y=mod(p.y+t*.0045*(sd.x-.35)*B.y+sin(t*.19+a*2.)*.03*B.y,B.y);
      vec4 q=uLm*vec4(p,1.);vec3 u=q.xyz/q.w;float v=texture(tS,vec3(u.xy,u.z-.001))*(1.-smoothstep(.45,1.,length(u.xy-.5)*2.));vec3 g=uHasG>.5?texture2D(tG,u.xy).rgb:vec3(1.);g=pow(g,vec3(2.));
      vec4 e=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*e;float s=B.y*mix(.0008,.0026,sd.y*sd.y)*projectionMatrix[1][1]*.5*uPxH/-e.z;float k=min(1.,s/1.7);gl_PointSize=clamp(s,1.7,26.)*1.6; float tw=.55+.45*sin(t*(.6+sd.x)+b*5.);vC=uCol*g*v*k*k*tw*.05*uOn; if(uOn<.5)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader:'varying vec3 vC;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC*smoothstep(1.,.15,r),0.);}'}); const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=40;scene.add(o); }
// ただよう霧
function mist(k,h,{n,op}){ const [W,H,D]=h.size; const g=new THREE.PlaneGeometry(W*1.1,H*.75); for(let i=0;i<n;i++){ const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime,uDark,o:{value:op},s:{value:i*7.3},c:{value:new THREE.Color(h.haze[0]*2.4,h.haze[1]*2.4,h.haze[2]*2.5)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uTime,uDark,o,s;uniform vec3 c;varying vec2 u;float hq(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float nq(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hq(i),hq(i+vec2(1,0)),f.x),mix(hq(i+vec2(0,1)),hq(i+vec2(1,1)),f.x),f.y);}void main(){vec2 p=u*vec2(3.,2.)+vec2(uTime*.018+s,s);float f=nq(p)*.55+nq(p*2.1+uTime*.02)*.3+nq(p*4.3)*.15;float a=smoothstep(.35,.8,f)*smoothstep(0.,.3,u.y)*smoothstep(1.,.45,u.y)*smoothstep(0.,.2,u.x)*smoothstep(1.,.8,u.x);gl_FragColor=vec4(c*mix(vec3(1.),vec3(.10,.15,.22),uDark),a*o*1.5);}'}); const o=new THREE.Mesh(g,m);o.position.set(0,H*.36,lerp(-D*.38,D*.30,i/(n-1)));o.renderOrder=20+i;k.g.add(o);} }
// 細かな雨
function rain(k,h,{n}){ const [W,H,D]=h.size,P=[],S=[];for(let i=0;i<n;i++){const x=(k.R()-.5)*W,z=(k.R()-.5)*D*.9,s=k.R();for(let j=0;j<2;j++){P.push(x,j,z);S.push(s);}} const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('sd',new THREE.Float32BufferAttribute(S,1));const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uTime,H:{value:H},uRain:{value:1}},vertexShader:'attribute float sd;uniform float uTime,H;varying float a;void main(){float t=fract(uTime*(1.5+sd*.6)+sd*17.);vec3 p=position;float len=.05;p.y=H*1.05-t*H*1.1-position.y*len;a=position.y>.5?0.:.9;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'uniform float uRain;varying float a;void main(){gl_FragColor=vec4(vec3(.55,.62,.62)*.13*uRain,a);}'});const o=new THREE.LineSegments(g,m);o.frustumCulled=false;o.renderOrder=30;k.g.add(o);k.rainMat=m; }
// 水：水面のゆらぎと、ガラスごしに見える水中のにごり
function water(k,h,wy){ const [W,H,D]=h.size; const rt=new THREE.WebGLRenderTarget(1024,576,{type:THREE.HalfFloatType,samples:2}),rc=new THREE.PerspectiveCamera(); const U={uTime,tRe:{value:rt.texture},uRm:{value:new THREE.Matrix4()},uRk:{value:0},uHead:{value:new THREE.Vector3(0,0,0)},uSpd:{value:0},uBody_:{value:0}}; k.waterU=U;
  const m=new THREE.MeshPhysicalMaterial({color:0x0f130a,roughness:.05,metalness:0,transparent:true,opacity:.62,envMapIntensity:.55,depthWrite:false,side:THREE.DoubleSide}); m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWq;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWq=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 vWq;uniform sampler2D tRe;uniform mat4 uRm;uniform float uRk;uniform float uTime,uSpd;uniform vec3 uHead;float hq(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float nq(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hq(i),hq(i+vec2(1,0)),f.x),mix(hq(i+vec2(0,1)),hq(i+vec2(1,1)),f.x),f.y);}
    float wh(vec2 p){float t=uTime;float h=nq(p*2.3+vec2(t*.16,t*.09))*.5+nq(p*5.1-vec2(t*.21,-t*.13))*.24+nq(p*11.+t*.3)*.07;float d=distance(p,uHead.xz);h+=sin(d*26.-t*6.5)*exp(-d*2.2)*(.07+.5*uSpd);return h;}`).replace('#include <normal_fragment_maps>',`{float e=.012;vec2 p=vWq.xz;float a=wh(p),b=wh(p+vec2(e,0.)),c=wh(p+vec2(0.,e));vec3 n=normalize(vec3(-(b-a)/e*.055,1.,-(c-a)/e*.055));normal=normalize((viewMatrix*vec4(n,0.)).xyz);if(!gl_FrontFacing)normal=-normal;}`).replace('#include <opaque_fragment>','float fr=pow(1.-saturate(abs(dot(normal,normalize(vViewPosition)))),3.);diffuseColor.a=mix(.46,.90,fr); if(uRk>.5&&gl_FrontFacing){ vec3 wn=(vec4(normal,0.)*viewMatrix).xyz; vec4 rq=uRm*vec4(vWq,1.); vec2 ru=rq.xy/rq.w+wn.xz*vec2(.20,.55); vec3 rl=min(texture2D(tRe,clamp(ru,.002,.998)).rgb,vec3(4.)); float F=.03+.80*pow(1.-saturate(abs(dot(normal,normalize(vViewPosition)))),3.2); outgoingLight=outgoingLight*.55+rl*F/diffuseColor.a; }\n#include <opaque_fragment>');};
  const g=new THREE.PlaneGeometry(W,D,1,1);g.rotateX(-Math.PI/2);const o=new THREE.Mesh(g,m);o.position.y=wy;o.receiveShadow=true;o.renderOrder=10;k.g.add(o);
  const fm=i=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime,uDark,wy:{value:wy},op:{value:i?0.115:.10}},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:'uniform float wy,op,uTime,uDark;varying vec3 w;float hq(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float nq(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hq(i),hq(i+vec2(1,0)),f.x),mix(hq(i+vec2(0,1)),hq(i+vec2(1,1)),f.x),f.y);}void main(){float d=clamp((wy-w.y)/.55,0.,1.);float s=pow(nq(vec2(w.x*2.2+w.y*1.1+uTime*.05+w.z,3.))*.6+nq(vec2(w.x*6.+w.y*2.8-uTime*.07,9.+w.z))*.4,2.);vec3 c=mix(vec3(.075,.085,.028),vec3(.016,.021,.008),d)*(1.+s*2.2*(1.-d));gl_FragColor=vec4(c*.5*mix(vec3(1.),vec3(.16,.22,.26),uDark),op*(.75+d*.6));}'});
  for(let i=0;i<8;i++){const p=new THREE.Mesh(new THREE.PlaneGeometry(W,wy+.2),fm(i));p.position.set(0,wy-(wy+.2)/2,D/2-.01-i*.30);p.renderOrder=11+(8-i)*.1;k.g.add(p);} 
  const hid=[o]; k.g.children.slice(-8).forEach(p=>hid.push(p)); const pl=new THREE.Plane(),cp=new THREE.Vector4(),qv=new THREE.Vector4(),tv=new THREE.Vector3(),dv=new THREE.Vector3(); k.disp.push(rt);
  k.pre=(r,scene,cam,on)=>{ U.uRk.value=on?1:0; if(!on)return; rc.position.copy(cam.position);rc.position.y=2*wy-cam.position.y; cam.getWorldDirection(dv);tv.copy(cam.position).add(dv);tv.y=2*wy-tv.y;rc.up.set(0,1,0);rc.lookAt(tv);rc.near=cam.near;rc.far=cam.far;rc.updateMatrixWorld();rc.projectionMatrix.copy(cam.projectionMatrix);
    U.uRm.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(rc.projectionMatrix).multiply(rc.matrixWorldInverse); pl.setFromNormalAndCoplanarPoint(new THREE.Vector3(0,1,0),new THREE.Vector3(0,wy+.004,0)).applyMatrix4(rc.matrixWorldInverse); cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant); const e=rc.projectionMatrix.elements; qv.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]); cp.multiplyScalar(2/cp.dot(qv)); e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1;e[14]=cp.w; rc.projectionMatrixInverse.copy(rc.projectionMatrix).invert();
    const vs=hid.map(x=>x.visible);hid.forEach(x=>x.visible=false); const au=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=false;r.setRenderTarget(rt);r.clear();r.render(scene,rc);r.setRenderTarget(null);r.shadowMap.autoUpdate=au;hid.forEach((x,i)=>x.visible=vs[i]); };
  // 水面とガラスの境い目
  const l=new THREE.Mesh(new THREE.PlaneGeometry(W,.014),new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float a=smoothstep(0.,.5,u.y)*smoothstep(1.,.5,u.y);gl_FragColor=vec4(vec3(.22,.25,.17),a*.6);}'}));l.position.set(0,wy,D/2-.004);l.renderOrder=13;k.g.add(l);
  k.upd.push((t,dt,app)=>{const S=app.S;S.sn.headWorld(U.uHead.value,.5);U.uSpd.value=clamp(S.m.v*2.5,0,1);S.sn.U.uWaterY.value=wy;}); }
// オオオニバス風の浮葉
function lilies(k,h,wy){ const n=11; const g=new THREE.CircleGeometry(1,72,.12,TAU-.24);g.rotateX(-Math.PI/2);{const P=g.attributes.position;for(let i=0;i<P.count;i++){const r=Math.hypot(P.getX(i),P.getZ(i));P.setY(i,r>.95?.10:0);}} const G=new THREE.RingGeometry(0.001,1,72,14,.10,TAU-.20);G.rotateX(-Math.PI/2);{const P=G.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),r=Math.hypot(x,z);P.setY(i,.09*smooth(.90,1,r)+.012*Math.sin(Math.atan2(z,x)*9)*r);}G.computeVertexNormals();}
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.42,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uTime=uTime;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;uniform float uTime;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;transformed.y+=.010*sin(uTime*.6+instanceMatrix[3].x*3.+position.x)*1.;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;float hq(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float nq(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hq(i),hq(i+vec2(1,0)),f.x),mix(hq(i+vec2(0,1)),hq(i+vec2(1,1)),f.x),f.y);}').replace('#include <map_fragment>','float r=length(vP.xz),a=atan(vP.z,vP.x);float ve=1.-smoothstep(.0,.10,abs(fract(a*3.5)-.5)*r);float n=nq(vP.xz*5.)*.6+nq(vP.xz*17.)*.4;vec3 c=mix(vec3(.065,.135,.030),vec3(.15,.23,.055),n);c=mix(c,vec3(.20,.27,.09),ve*.5);c=mix(c,vec3(.24,.10,.06),smoothstep(.93,.99,r)*.75);c=mix(c,vec3(.20,.14,.05),smoothstep(.68,.78,nq(vP.xz*4.+7.))*.7);diffuseColor.rgb=c;');};
  const I=new THREE.InstancedMesh(G,m,n),M=new THREE.Matrix4();const spots=[[-2.35,1.12,.30],[-1.75,1.28,.20],[-2.05,.72,.17],[2.15,1.22,.26],[1.72,.62,.16],[-.15,1.36,.17],[-.62,1.18,.12],[2.62,.80,.15],[-2.78,1.36,.15],[.9,1.32,.13],[-1.38,.92,.13]];spots.forEach(([x,z,s],i)=>I.setMatrixAt(i,M.compose(new THREE.Vector3(x,wy+.004,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,i*2.1,0)),new THREE.Vector3(s,s,s))));I.castShadow=I.receiveShadow=true;I.frustumCulled=false;I.renderOrder=12;k.g.add(I);k.avoid=(x,z)=>spots.some(p=>Math.hypot(x-p[0],z-p[1])<p[2]*.9+.16)?1.6:k.sup.support(x,z)>wy-.13?(x<2.3?7:2):0; }
