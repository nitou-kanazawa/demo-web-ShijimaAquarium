// 長い展示（川・海など）の一覧。どれも「全景・区間・生きもの」で見て歩く
// { id, build(renderer,{fauna})→水槽, secs:[{id,ja,x}], section:{wide,…}, order:[生きもの], info:{…}, doing(a,night), act:ボタンの言葉, sill(x)=窓の下端, wide:{cy,ty}=全景の目の高さ }
import {buildRiver} from '../river/river.js'; import {SEC,sill} from '../river/plan.js'; import {SECTION,FISHINFO} from '../river/info.js'; import {FISHES} from '../river/species.js'; import {doing} from '../river/fish.js';
import jelly from './jellyhall.js';
import ocean from './oceanhall.js';
import deep from './deephall.js';
import reef from './reefhall.js';
import amazon from './amazonhall.js';
import shore from './shorehall.js'; import water from './waterhall.js'; import polar from './polarhall.js'; import kawabe from './kawabehall.js'; import kobeya from './tinyhall.js'; import higata from './higatahall.js'; import kelp from './kelphall.js'; import kodai from './kodaihall.js'; import yoru from './yoruhall.js'; import tunnel from './tunnelhall.js'; import kujira from './whalehall.js'; import takobeya from './takohall.js'; import ebibeya from './ebihall.js';
const RL='環境省レッドリスト2020';
const river={ id:'river', build:buildRiver, sill, wide:{cy:.86,ty:.34}, secs:SEC, section:SECTION, order:FISHES, doing, act:'えさを流す',
  info:Object.fromEntries(FISHES.map(f=>{const I=FISHINFO[f];return [f,{...I,facts:[['すみか',I.range],['食べもの',I.food],['保全状況',`${I.rl[0]==='—'?'':`<b>${I.rl[0]}</b>`}${I.rl[1]}<br><span class="src">${RL}</span>`]],size:{n:'体長',len:I.len}}];})) };
export const HALLS={river,jelly,ocean,deep,reef,amazon,shore,water,polar,kawabe,kobeya,higata,kelp,kodai,yoru,tunnel,kujira,takobeya,ebibeya};
