// 仕組みの図。描き直し： node docs/figures/overview.mjs
import { rmSync, writeFileSync } from "node:fs"; import { dirname, join } from "node:path"; import { fileURLToPath } from "node:url";
import { C, arrow, dot, figure, head, line, note, palette, poly } from "./kit.mjs"; import { raster } from "./raster.mjs";
palette({ mainSoft: "#E9E4D6", mainLight: "#CFC3A2", mainMid: "#8E8254", main: "#3C3A26", accent: "#B8552F", accentText: "#8A3A1C" });
const here = dirname(fileURLToPath(import.meta.url)); const wave = (x0, y0, w, a, n, f = 1) => Array.from({ length: n + 1 }, (_, i) => [x0 + (w * i) / n, y0 + Math.sin((i / n) * Math.PI * 2 * f) * a]);
const rings = [[62, 10], [84, 17], [108, 24], [134, 29], [162, 30], [190, 27], [216, 20], [238, 11]];
const scales = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const x = 306 + i * 30 + (r % 2) * 15, y = 92 + r * 17; const c = [C.accent, C.mainLight, C.main][(Math.abs(i - 2.6 + (r % 2) * .5) + Math.abs(r - 2)) < 2 ? 0 : (Math.abs(i - 2.6 + (r % 2) * .5) + Math.abs(r - 2)) < 2.9 ? 2 : 1]; scales.push(poly([[x - 15, y], [x, y - 15], [x + 15, y], [x, y + 17]], { closed: true, fill: c, stroke: "#fff" })); }
const path = wave(560, 135, 210, 30, 60, 1.6);
const svg = figure(1100, 290, "蛇ができるまで", "断面を並べて形を作り、鱗ごとに色を決め、頭の通った跡を体がなぞり、水槽の光で照らす", [
  head(40, 40, 1, "形"), ...rings.flatMap(([x, h]) => [line([x, 135 - h], [x, 135 + h], C.mainMid, 2)]), poly([...rings.map(([x, h]) => [x, 135 - h]), ...rings.slice().reverse().map(([x, h]) => [x, 135 + h])], { closed: true, fill: C.mainLight, opacity: .45, stroke: C.main }),
  note(40, 216, ["頭から尾まで、断面の形を並べて", "1 匹の体にする"], { max: 230 }), arrow([[252, 135], [284, 135]], C.ink, { width: 2.5 }),
  head(296, 40, 2, "鱗と模様"), ...scales, note(296, 216, ["鱗 1 枚ごとに色と厚みを決める。", "頭の大きな鱗は種ごとの並び"], { max: 230 }), arrow([[500, 135], [540, 135]], C.ink, { width: 2.5 }),
  head(556, 40, 3, "動き"), poly(path, { stroke: C.mainLight, width: 16 }), ...[0, 12, 24, 36, 48].map(i => dot(path[i], 6, C.main)), dot(path[60], 10, C.accent), note(556, 216, ["頭の通った跡を、体がそのまま", "なぞる。岩や自分の体には乗る"], { max: 230 }), arrow([[786, 135], [822, 135]], C.ink, { width: 2.5 }),
  head(836, 40, 4, "水槽"), poly([[846, 80], [1046, 80], [1046, 190], [846, 190]], { closed: true, fill: "#fff", stroke: C.main }), poly([[900, 80], [940, 80], [1010, 172], [880, 172]], { closed: true, fill: C.accent, opacity: .22 }), poly([[846, 172], [900, 164], [960, 172], [1046, 160], [1046, 190], [846, 190]], { closed: true, fill: C.mainMid }), poly(wave(900, 162, 90, 5, 24, 1.5), { stroke: C.main, width: 7 }), note(836, 216, ["木漏れ日、霧、水面、落ち葉。", "ガラスの手前から覗く"], { max: 230 }),
].join("")); writeFileSync(join(here, "../img/shikumi.svg"), svg); await raster(join(here, "../img"), 2, [join(here, "../img/shikumi.svg")]); rmSync(join(here, "../img/shikumi.svg"));
