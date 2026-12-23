// コードの設計の図。描き直し： node docs/figures/code.mjs
import { rmSync, writeFileSync } from "node:fs"; import { dirname, join } from "node:path"; import { fileURLToPath } from "node:url";
import { C, arrow, dot, figure, line, note, palette, panel, poly, text } from "./kit.mjs"; import { raster } from "./raster.mjs";
palette({ mainSoft: "#E9E4D6", mainLight: "#CFC3A2", mainMid: "#8E8254", main: "#3C3A26", accent: "#B8552F", accentText: "#8A3A1C" });
const here = dirname(fileURLToPath(import.meta.url)), img = join(here, "../img"), out = [];
const save = (name, w, h, title, alt, body) => { const p = join(img, name + ".svg"); writeFileSync(p, figure(w, h, title, alt, body.join(""))); out.push(p); };
const card = (x, y, w, h, name, file, o = {}) => panel(x, y, w, h, { r: 10, ...o }) + text(x + 14, y + h / 2 - 10, name, { bold: true, size: 14, max: w - 22, fill: o.ink }) + text(x + 14, y + h / 2 + 11, file, { size: 12.5, max: w - 22, fill: o.sub ?? C.sub });

// 1 全体：段ごとの受け持ち
{ const rows = [["見せる", "#F1EDE2", [["画面と操作", "main.js"], ["音", "sound.js"], ["名前と解説", "museum.js・info.js"]]],
    ["進める", C.mainSoft, [["時間・カメラ・切り替え", "app.js"], ["館内を歩く", "walk.js"], ["窓の奥行き", "deep.js"]]],
    ["展示", "#DCD3B9", [["蛇の水槽", "env/habitats.js"], ["日本の川", "river/river.js"], ["コーナー", "hall/…hall.js"]]],
    ["生きもの", C.mainLight, [["蛇", "snake/"], ["虫・カエル・トカゲ", "fauna/"], ["泳ぐもの、歩くもの", "hall/swim.js ほか"]]],
    ["道具", "#B9AB82", [["水槽を作る道具", "env/kit.js"], ["描いた後の光と空気", "render/pipeline.js"], ["館の間取り", "plan.js"]]]];
  const b = []; rows.forEach(([n, f, cs], i) => { const y = 30 + i * 98; b.push(panel(30, y, 810, 78, { fill: f, r: 14 }), text(50, y + 39, n, { bold: true, size: 15, max: 80 })); cs.forEach(([t, s], j) => b.push(card(142 + j * 231, y + 9, 219, 60, t, s))); });
  b.push(arrow([[868, 40], [868, 490]], C.main, { width: 3 }), text(868, 508, "頼む", { anchor: "middle", bold: true, size: 14 }), arrow([[912, 392], [912, 40]], C.accent, { width: 3, dashed: true }), text(912, 22, "知らせる", { anchor: "middle", bold: true, size: 14, fill: C.accentText }));
  save("code-map", 960, 530, "コードの全体", "上から、見せる、進める、展示、生きもの、道具の五段。頼む向きは上から下、知らせる向きは下から上", b); }

// 2 クラス：だれがだれを持つか
{ const cls = (x, y, w, name, ops, o = {}) => { const h = 38 + ops.length * 19 + 8; return panel(x, y, w, h, { r: 10, fill: o.fill }) + `<path d="M${x} ${y + 32}V${y + 10}a10 10 0 0 1 10 -10H${x + w - 10}a10 10 0 0 1 10 10V${y + 32}Z" fill="${o.head ?? C.main}"/>` + text(x + 14, y + 17, name, { bold: true, size: 14, fill: o.ht ?? "#fff", max: w - 20 }) + ops.map((l, i) => text(x + 14, y + 48 + i * 19, l, { size: 12.5, fill: C.sub, max: w - 20 })).join(""); };
  const D = { head: C.mainLight, ht: C.ink }, own = p => arrow(p, C.main, { width: 2 });
  save("code-class", 960, 580, "クラスの持ち主", "App が、描く流れの Pipeline と、いま開いている展示と、館内の Walk を持つ。展示は水槽と蛇を持ち、水槽は道具箱の Kit と生きものの担当を持つ。Walk は窓ごとに Deep を持つ", [
    cls(30, 236, 170, "App", ["frame()　1コマ進める", "start(id)　展示を替える", "camera()　目を動かす", "paint()　水槽を描く"]),
    cls(262, 40, 190, "Pipeline", ["air()　空気と水を渡す", "render()　光を足して出す"]),
    cls(262, 226, 190, "展示 S", ["id　名前", "tank　水槽", "hall　コーナーの約束", "sn・m　蛇の体と動き"], D),
    cls(262, 440, 190, "Walk", ["frame()　歩く1コマ", "open()・close()", "pick()　押した所の窓"]),
    cls(514, 40, 190, "Snake", ["write()　体の点を渡す", "setJaw()・setTongue()"]), cls(514, 146, 190, "Motion", ["update()　体の点を決める", "setMode()　ふるまい"]),
    cls(514, 262, 190, "水槽 tank", ["scene・key　場面と光", "k　道具箱", "shoal・fauna　生きもの", "dispose()　片付け"], D),
    cls(514, 450, 190, "Deep", ["want()　読み込みを頼む", "use()　昼と夜の差し替え", "update()　魚の板を置く"]),
    cls(764, 40, 166, "SnakeShape", ["point()　体の表面", "mesh()　形にする"]), cls(764, 226, 166, "Kit", ["terrain()　地面", "place()・scatter()", "crust()　上面の高さ"]),
    cls(764, 356, 166, "生きものの担当", ["update()　動かす", "pick()・seen()　選ぶ", "dispose()　片付け"], D),
    own([[200, 270], [231, 270], [231, 80], [260, 80]]), own([[200, 290], [260, 290]]), own([[200, 340], [231, 340], [231, 490], [260, 490]]), own([[452, 262], [483, 262], [483, 80], [512, 80]]), own([[483, 200], [483, 188], [512, 188]]), own([[452, 310], [512, 310]]), own([[452, 500], [512, 500]]),
    own([[704, 80], [762, 80]]), own([[704, 300], [733, 300], [733, 270], [762, 270]]), own([[704, 340], [733, 340], [733, 400], [762, 400]]),
    panel(764, 500, 14, 14, { r: 3, fill: C.main }), text(786, 507, "クラス", { size: 12.5, fill: C.sub }), panel(842, 500, 14, 14, { r: 3, fill: C.mainLight }), text(864, 507, "約束だけ", { size: 12.5, fill: C.sub }), arrow([[764, 534], [800, 534]], C.main, { width: 2 }), text(810, 534, "持つ", { size: 12.5, fill: C.sub }) ]); }

// 3 展示の約束：1つのファイルから、画面のどこが出来るか
{ const R = [["build()", "水槽の中身", "地面、水、岩、生きものを作って返す"], ["secs", "場所のボタン", "カメラが止まる所と、その名前"], ["order", "下に並ぶ名前", "押すと、その生きものに寄る"], ["info・section", "解説の文章", "すみか、食べもの、大きさの図"], ["doing()", "いまの一言", "「触手のそばを、離れずにいます」"], ["act", "働きかけるボタン", "「えさをまく」「歌を聴く」"]];
  const b = [poly([[40, 34], [330, 34], [366, 70], [366, 436], [40, 436]], { closed: true, fill: C.card }), poly([[330, 34], [330, 70], [366, 70]], { closed: true, fill: C.mainLight }), text(64, 62, "hall/reefhall.js", { bold: true, size: 15, max: 250 }), text(64, 408, "画面の側が読むのは、この約束だけ", { size: 12.5, fill: C.sub, max: 290 })];
  R.forEach(([k, t, s], i) => { const y = 108 + i * 50; b.push(panel(60, y - 18, 286, 36, { r: 8, fill: C.mainSoft }), text(76, y, k, { bold: true, size: 14, max: 250 }), arrow([[356, y], [452, y]], i ? C.mainMid : C.accent, { width: 2.5 }), panel(462, y - 21, 460, 42, { r: 10 }), text(480, y, t, { bold: true, size: 14, max: 150 }), text(640, y, s, { size: 12.5, fill: C.sub, max: 274 })); });
  b.push(text(462, 62, "画面に出来るもの", { bold: true, size: 15 })); save("code-hall", 960, 460, "展示の約束", "コーナーのファイルが渡す六つの項目と、それぞれから画面に出来るもの", b); }

// 4 生きもの：形・暮らし・状態を分ける
{ const fish = (x, y, bend, f) => { const c = t => bend * Math.sin(t * 5.2) * (.25 + t) * 15, P = (t, h) => [x + t * 146, y + c(t) + h], up = [], dn = []; for (let i = 0; i <= 28; i++) { const t = i / 28, h = 15 * Math.pow(Math.sin(Math.PI * Math.pow(t * .985 + .01, .62)), .75) + 1.6; up.push(P(t, -h)); dn.push(P(t, h)); } const fin = s => poly([P(.27, s * 13), P(.36, s * 34), P(.46, s * 30), P(.40, s * 12)], { closed: true, fill: C.mainLight }); return fin(1) + fin(-1) + poly([...up, ...dn.reverse()], { closed: true, fill: f }) + dot(P(.10, -9), 2.6, "#fff") + dot(P(.10, 9), 2.6, "#fff"); };
  const sheet = (x, y, t, L) => panel(x, y, 210, 128, { r: 10 }) + text(x + 16, y + 22, t, { bold: true, size: 14, max: 180 }) + L.map(([a, b], i) => line([x + 16, y + 40 + i * 21], [x + 194, y + 40 + i * 21], C.rule, 1) + text(x + 16, y + 51 + i * 21, a, { size: 12.5, fill: C.accentText, max: 60 }) + text(x + 82, y + 51 + i * 21, b, { size: 12.5, fill: C.sub, max: 114 })).join("");
  const G = [["pos・yaw", "場所と向き"], ["ph・amp", "尾の振り"], ["bend", "体の曲がり"], ["jaw・gill", "口とえら"]];
  save("code-ikimono", 960, 400, "生きものの分け方", "種の表から体を一度だけ作る。暮らしの表をもとに、動きの担当が毎コマ、数だけの状態を書き替える。最後に状態を体へ渡し、GPU が尾を曲げる", [
    sheet(30, 40, "種の表 FISH", [["len", "大きさ"], ["断面", "体の太さ"], ["模様", "色を塗る式"], ["ひれ", "形と場所"]]), sheet(30, 232, "暮らしの表 LIFE", [["n", "何匹"], ["way", "群れ、回遊、休む"], ["box", "いてよい範囲"], ["v・turn", "速さと曲がり方"]]),
    arrow([[250, 126], [312, 126]], C.mainMid, { width: 2.5 }), text(322, 56, "体を作る", { bold: true, size: 15 }), text(322, 78, "開く時に一度だけ（上から見た姿）", { size: 12.5, fill: C.sub }), fish(326, 126, 0, C.mainMid),
    arrow([[250, 296], [312, 296]], C.mainMid, { width: 2.5 }), panel(322, 248, 150, 96, { fill: C.main }), text(338, 278, "動きの担当", { bold: true, size: 15, fill: "#fff", max: 126 }), text(338, 300, "毎コマ、行き先と", { size: 12.5, fill: "#fff", max: 126 }), text(338, 319, "速さを考える", { size: 12.5, fill: "#fff", max: 126 }),
    arrow([[482, 296], [532, 296]], C.accent, { width: 2.5 }), panel(542, 232, 190, 128, { r: 10, stroke: C.accent }), text(558, 254, "1 匹の状態 a", { bold: true, size: 14, max: 160 }), ...G.flatMap(([a, b], i) => [text(558, 283 + i * 21, a, { size: 12.5, fill: C.accentText, max: 66 }), text(632, 283 + i * 21, b, { size: 12.5, fill: C.sub, max: 94 })]),
    arrow([[482, 126], [758, 126]], C.mainMid, { width: 2.5 }), arrow([[742, 296], [840, 296], [840, 186]], C.accent, { width: 2.5 }), text(774, 56, "GPU が曲げる", { bold: true, size: 15, max: 170 }), text(774, 78, "数を渡すだけで泳ぐ", { size: 12.5, fill: C.sub, max: 170 }), fish(776, 126, 1, C.mainMid) ]); }
await raster(img, 2, out); for (const p of out) rmSync(p);
