// 館の名前とコーナーの一覧。名前はここを変えるだけで全画面に反映される。
// コーナーを足す時は corners に1つ加え、間取り（plan.js の WINDOWS）に窓の場所を書く。館内図も歩ける館内も、同じ間取りから出来る。
import {ORDER} from './info.js'; import {RECTS,WINDOWS,ROUTE,TOUR,TUNNEL} from './plan.js';
export const MUSEUM={ name:'しじま水族館', sub:'灯りを落とした館内で、生きものの時間を眺める。',
  corners:[
    {id:'river', ja:'日本の川', lead:'上流から下流へ、一本につながる水槽', text:'段差を流れ落ちる水に沿って、十二種の魚を見て歩けます。', img:'river', first:'river', scenes:['river'],
      tanks:['#4f9fa6','#58a88c','#7f9e55']},
    {id:'jelly', ja:'くらげの回廊', lead:'暗がりに並ぶ、六つの円い水槽', text:'傘の脈と、曳かれる触手。灯りを落とすと、縁に緑の光が残ります。', img:'jelly', first:'jelly', scenes:['jelly'],
      tanks:['#5f86d8','#4f9fb0','#5f78b8','#5a5fa0','#3f9a90','#4a5a90']},
    {id:'ocean', ja:'外洋の大水槽', lead:'一枚の窓の向こうの、群れと大きな影', text:'千匹をこえるいわしの群れと、世界でいちばん大きな魚がめぐります。', img:'ocean', first:'ocean', scenes:['ocean'],
      tanks:['#2f6fc0','#3a86d8','#2f6fc0']},
    {id:'deep', ja:'深海', lead:'光の届かない、いちばん広い海', text:'海の底に沈んだクジラの骨と、灯りをともす生きものたち。', img:'deep', first:'deep', scenes:['deep'],
      tanks:['#0a2a58','#06182e','#0d2238']},
    {id:'reef', ja:'サンゴ礁', lead:'光のとどく浅い海の、色と形', text:'枝やテーブルの形をしたサンゴのあいだを、魚とウミガメが行き交います。', img:'reef', first:'reef', scenes:['reef'],
      tanks:['#3aa6b8','#5fb7a6','#c98a8a']},
    {id:'amazon', ja:'アマゾン', lead:'雨の季節に沈んだ、紅茶色の森', text:'幹のあいだを抜ける小さな群れと、水面で息をする巨大な魚。', img:'amazon', first:'amazon', scenes:['amazon'],
      tanks:['#a08a34','#8a7a2e','#7a5a24']},
    {id:'shore', ja:'磯', lead:'潮が満ち引きする、岩と海藻の海', text:'水面の上ではカニが岩を渡り、下ではタコとミノカサゴが海藻のあいだをめぐります。', img:'shore', first:'shore', scenes:['shore'],
      tanks:['#6fa6c8','#3f9a9a','#7a8a3e']},
    {id:'water', ja:'水辺の両生類', lead:'水と陸の、両方に生きるものたち', text:'谷の流れ、森の池、雨の森。オオサンショウウオとカエルたちが、水と陸を行き来します。', img:'water', first:'water', scenes:['water'],
      label:"両生類", tanks:['#7f9a8a','#6f9a4a','#4f7a3a']},
    {id:'polar', ja:'南極の海', lead:'氷の上のペンギンと、氷の下の青い海', text:'縁に集まったペンギンが次々に飛びこみ、泡の筋を引いて、氷の壁の前を泳ぎます。', img:'polar', first:'polar', scenes:['polar'],
      tanks:['#8fc4dc','#5fb4d0','#8fc4dc']},
    {id:'kawabe', ja:'カワウソの川辺', lead:'岸と水の、両方で遊ぶ家族', text:'水へすべりこんで魚を追い、岸に上がって食べ、体をかわかして眠ります。', img:'kawabe', first:'kawabe', scenes:['kawabe'],
      label:'川辺', tanks:['#6f9a5a','#4f9f92','#8a7a4a']},
    {id:'kobeya', ja:'小さな海の部屋', lead:'額縁のような、八つの小さな窓', text:'クリオネ、タツノオトシゴ、チンアナゴ。近づくほど、小さな海が広くなります。', img:'kobeya', first:'kobeya', scenes:['kobeya'],
      label:'小部屋', tanks:['#3f6fc0','#5fa08a','#4fa6d8','#8a8a5a']},
    {id:'higata', ja:'マングローブと干潟', lead:'潮が引くと現れる、泥の野原', text:'はさみを振るカニ、ひれで歩く魚、水を撃つ魚。潮の満ち引きで、主役が入れかわります。', img:'higata', first:'higata', scenes:['higata'],
      label:'干潟', tanks:['#8a8a4a','#a08a5a','#7a7a4a']},
    {id:'tunnel', ja:'海のトンネル', lead:'透明な屋根の下を、歩いて抜ける', text:'右も左も頭の上も、海。マンタとウミガメが頭上を渡り、屋根の上ではエイが腹を見せて休んでいます。', img:'tunnel', first:'tunnel', scenes:['tunnel'],
      label:'トンネル', tanks:['#2f8fc8','#3a9fd6','#2f8fc8']},
    {id:'kujira', ja:'クジラの海', lead:'冬の海で子を育てる、ザトウクジラ', text:'館でいちばん大きな窓。体長十四メートルの母親と子どもが、目の前を通ります。遠くでは、雄が歌っています。', img:'kujira', first:'kujira', scenes:['kujira'],
      label:'クジラの海', tanks:['#2f86b8','#3a9ac8','#2f86b8']},
    {id:'takobeya', ja:'タコの岩屋', lead:'一匹だけの、静かな部屋', text:'岩のすきまに暮らすマダコ。色を変え、忍び寄り、膜を広げてカニに飛びかかります。間近で、肌の色の粒まで見えます。', img:'takobeya', first:'takobeya', scenes:['takobeya'],
      label:'タコ', tanks:['#2f7f8a','#a8704a','#3a8f98']},
    {id:'ebibeya', ja:'エビの岩棚', lead:'長いひげで、まわりを探る', text:'岩のすきまに暮らすイセエビと、白いひげをゆらす掃除屋のエビ。おどろくと、腹を折ってうしろへ跳ねます。', img:'ebibeya', first:'ebibeya', scenes:['ebibeya'],
      label:'エビ', tanks:['#2f7090','#a8503a','#3a86a0']},
    {id:'kelp', ja:'ラッコとイルカの海', lead:'海藻の森と、開けた沖', text:'水面ではラッコが石で貝を割り、沖ではイルカがいきおいをつけて跳び上がります。', img:'kelp', first:'kelp', scenes:['kelp'],
      label:'ラッコとイルカ', tanks:['#3f8f8a','#3a8fa8','#2f7fb0']},
    {id:'yoru', ja:'夜の森', lead:'人が眠ると、はじまる', text:'月あかりのブナの林。幹から幹へすべるモモンガ、枝の裏を走るヤマネ、音もなく飛ぶフクロウ。', img:'yoru', first:'yoru', scenes:['yoru'],
      label:'夜の森', tanks:['#2c3f5a','#33503f','#3a4468']},
    {id:'kodai', ja:'古代の海', lead:'三つの時代を、一枚の窓に', text:'アノマロカリス、よろいの魚、首長竜。もういない生きものを、化石をもとに動かしました。', img:'kodai', first:'kodai', scenes:['kodai'],
      label:'古代の海', tanks:['#6b7f6a','#3c6480','#3a86ae']},
    {id:'snake', ja:'静蛇館', lead:'世界の蛇、八つの水槽', text:'砂漠、雨林、草原。八種の蛇が、それぞれの環境で静かに過ごしています。', img:'snake', first:'cobra', scenes:ORDER,
      tanks:['#7f9a5a','#c9a35e','#5fa860','#d0935a','#4f8f86','#c08a52','#8a8f57','#7fa39a']} ] };
export const cornerOf=id=>MUSEUM.corners.find(c=>c.scenes.includes(id));
MUSEUM.corners.sort((a,b)=>TOUR.indexOf(a.id)-TOUR.indexOf(b.id));
// 間取りの外側の線
const K=16,q=v=>+(v*K).toFixed(1);
function outline(){ const u=a=>[...new Set(a)].sort((x,y)=>x-y),X=u(RECTS.flatMap(r=>[r[0],r[2]])),Z=u(RECTS.flatMap(r=>[r[1],r[3]])),I=(i,j)=>i>=0&&j>=0&&i<X.length-1&&j<Z.length-1&&RECTS.some(r=>{const x=(X[i]+X[i+1])/2,z=(Z[j]+Z[j+1])/2;return x>r[0]&&x<r[2]&&z>r[1]&&z<r[3];}); let d='',w='';for(let i=0;i<X.length-1;i++)for(let j=0;j<Z.length-1;j++){if(!I(i,j))continue;const [a,b,c,e]=[q(X[i]),q(X[i+1]),q(Z[j]),q(Z[j+1])];d+=`M${a} ${c}H${b}V${e}H${a}Z`;if(!I(i,j-1))w+=`M${a} ${c}H${b}`;if(!I(i,j+1)&&Z[j+1]!==43)w+=`M${a} ${e}H${b}`;if(!I(i-1,j))w+=`M${a} ${c}V${e}`;if(!I(i+1,j))w+=`M${b} ${c}V${e}`;} return{d,w}; }
// 館内図（上から見た図）。通路を挟んで水槽の部屋が並び、窓の光が通路の側へにじむ
export function planSVG(){ const P=[],D=[],{d,w}=outline(); let n=0; const glow=(x,y,r,c)=>{const i='g'+n++;D.push(`<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity=".85"/><stop offset=".45" stop-color="${c}" stop-opacity=".34"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`);return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${i})"/>`;};
  for(const c of MUSEUM.corners){ const L=WINDOWS.filter(w=>c.scenes.includes(w.id)),clip=(x,y,w,h)=>D.push(`<clipPath id="c${c.id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`); let s='',box,tx,ty;
    // 館の外へ張り出した、半円の海
    if(c.id==='tunnel'){ const x=q(46),y=q(14.5),R=q(10.4),d=`M${x} ${y-R}A${R} ${R} 0 0 1 ${x} ${y+R}Z`,k=q(7.25),a=`M${x} ${y-k}A${k} ${k} 0 0 1 ${x} ${y+k}`;D.push(`<clipPath id="ctunnel"><path d="${d}"/></clipPath>`);P.push(`<g class="room" data-corner="tunnel"><path class="hit" d="${d}"/><g class="lit"><g clip-path="url(#ctunnel)">${[[-5,-2],[0,-4],[5,-2]].map(([v,u])=>glow(x+q(9+u),y+q(v),92,c.tanks[1])).join('')}</g><rect x="${x+5}" y="${y-q(4.1)}" width="9" height="${q(8.2)}" fill="${c.tanks[0]}"/></g><path class="tube" d="${a}"/><circle class="tube dome" cx="${x+k}" cy="${y}" r="${q(2.7)}"/><text x="${x+84}" y="${y+R+30}">${c.label}</text></g>`);continue; }
    // 西の壁の大窓。海は館の外へ続く
    if(L.length===1&&L[0].n[0]){ const t=L[0],a=t.w*K/2,y=q(t.z)-a,w0=q(4.7),x=-w0;clip(x,y,w0,a*2);P.push(`<g class="room" data-corner="${c.id}"><rect class="hit" x="${x}" y="${y}" width="${w0}" height="${a*2}"/><g class="lit"><g clip-path="url(#c${c.id})">${c.tanks.map((k,i)=>glow(0,y+a*2*(i+.5)/3,78,k)).join('')}</g><rect x="-14" y="${y+3}" width="9" height="${a*2-6}" fill="${c.tanks[1]}"/></g><text x="${x/2-8}" y="${q(t.z)-6}">${c.label.slice(0,3)}</text><text x="${x/2-8}" y="${q(t.z)+18}">${c.label.slice(3)}</text></g>`);continue; }
    if(L.length>1){ const [x,y,w0,h0]=[q(5),q(24.5),q(12),q(9)];clip(x,y,w0,h0);box=`<rect class="hit" x="${x}" y="${y}" width="${w0}" height="${h0}"/>`; s=`<g clip-path="url(#c${c.id})">`+L.map((t,i)=>glow(q(t.x),q(t.z),34,c.tanks[i])).join('')+'</g>'+L.map((t,i)=>{const a=t.w*K/2-1,v=t.n[0]!==0,x=q(t.x)-t.n[0]*9,y=q(t.z)-t.n[1]*9;return v?`<rect x="${x-5}" y="${y-a}" width="10" height="${a*2}" fill="${c.tanks[i]}"/>`:`<rect x="${x-a}" y="${y-5}" width="${a*2}" height="10" fill="${c.tanks[i]}"/>`;}).join('');tx=q(11);ty=q(30.2); }
    else { const t=L[0],up=t.n[1]>0,sp=t.w>6?6:t.w/2+.05,x=q(t.x-sp),y=up?q(t.z-4.5):q(t.z),W=q(sp*2),H=q(4.5),N=c.tanks.length,g=(W-18)/N,gy=up?y+H:y; clip(x,y,W,H);box=`<rect class="hit" x="${x}" y="${y}" width="${W}" height="${H}"/>`; s=`<g clip-path="url(#c${c.id})">`+c.tanks.map((k,i)=>glow(x+9+g*(i+.5),gy,Math.max(56,g*.8),k)).join('')+'</g>'+c.tanks.map((k,i)=>t.bare?`<circle cx="${x+9+g*(i+.5)}" cy="${gy+(up?-10:10)}" r="${Math.min(6.5,g*.3)}" fill="${k}"/>`:`<rect x="${x+9+g*i}" y="${gy+(up?-14:5)}" width="${g-1.5}" height="9" fill="${k}"/>`).join('');tx=x+W/2;ty=up?y+33:y+53; }
    P.push(`<g class="room" data-corner="${c.id}">${box}<g class="lit">${s}</g><text x="${tx}" y="${ty}">${c.label||c.ja}</text></g>`); }
  return `<svg viewBox="-84 -4 992 716" role="img" aria-label="館内図。入口から、${MUSEUM.corners.map(c=>c.ja).join('、')}"><defs>${D.join('')}</defs><path class="floor" d="${d}"/>${P.join('')}<path class="wall" d="${w}"/><path class="way" d="${WAY}"/><g class="here"><circle r="13"/><circle r="4.5"/></g><text class="gate" x="${q(23)}" y="${q(43)+15}">入口</text></svg>`; }
const WAY=ROUTE.map(L=>'M'+L.map(p=>`${q(p[0])} ${q(p[1])}`).join('L')).join('');
// 歩いている時の、小さな図
export const miniSVG=()=>`<svg viewBox="-12 -4 920 700" aria-hidden="true"><path class="floor" d="${outline().d}"/><path class="sea" d="M${q(46)} ${q(4.1)}A${q(10.4)} ${q(10.4)} 0 0 1 ${q(46)} ${q(24.9)}Z"/><path class="bow" d="M${q(46)} ${q(7.25)}A${q(7.25)} ${q(7.25)} 0 0 1 ${q(46)} ${q(21.75)}"/>${WINDOWS.map(t=>{const c=cornerOf(t.id),k=c.tanks[t.snake?c.scenes.indexOf(t.id)%8:1]||c.tanks[0],a=t.w*K/2,v=t.n[0]!==0;return `<rect x="${q(t.x)-(v?6:a)}" y="${q(t.z)-(v?a:6)}" width="${v?12:a*2}" height="${v?a*2:12}" fill="${k}"/>`;}).join('')}<g class="here"><path d="M0 -30L15 14L0 5L-15 14Z"/></g></svg>`;
export const mapXY=(x,z)=>[q(x),q(z)];
