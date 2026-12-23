// SVG を PNG にする。命令: node raster.mjs <出力先> <倍率> <svg か、svg の入ったフォルダ>...
// 描いた時に、文字の本当の幅を測り、図からのはみ出しと、文字どうしの重なりを知らせる（線や絵との重なりは、目で見る）
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { pathToFileURL } from "node:url";
import { chrome } from "./chrome.mjs";

const LOOK = `(() => {
  const svg = document.querySelector("svg").getBoundingClientRect();
  const all = [...document.querySelectorAll("svg text")].map((t) => { const b = t.getBoundingClientRect(), k = b.height * 0.22; return { s: t.textContent, l: b.left, r: b.right, t: b.top + k, b: b.bottom - k }; }).filter((t) => t.s.trim());
  const bad = all.filter((t) => t.l < 4 || t.r > svg.width - 4 || t.t < 0 || t.b > svg.height).map((t) => "図からはみ出す: " + t.s);
  all.forEach((a, i) => all.slice(i + 1).forEach((b) => { if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 0) bad.push("文字が重なる: " + a.s + " / " + b.s); }));
  return bad;
})()`;

/** 戻り値は、気になる所の一覧 */
export async function raster(out, scale, inputs) {
  const files = inputs.flatMap((p) => (statSync(p).isDirectory() ? readdirSync(p).filter((f) => f.endsWith(".svg")).sort().map((f) => join(p, f)) : [p]));
  mkdirSync(out, { recursive: true });
  const found = [];
  const b = await chrome();
  try {
    for (const file of files) {
      const svg = readFileSync(file, "utf8");
      const [, w, h] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
      await b.size(Math.ceil(w), Math.ceil(h), scale);
      await b.call("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
      // 中の絵（data:）まで描き終わるのを待つ
      await b.call("Runtime.evaluate", { expression: `document.body.style.margin=0;document.body.innerHTML=${JSON.stringify(svg)};Promise.all([document.fonts.ready,...[...document.querySelectorAll("image")].map((i)=>{const p=new Image();p.src=i.href.baseVal;return p.decode().catch(()=>{})})]).then(()=>new Promise((ok)=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(1)))))`, awaitPromise: true });
      const bad = (await b.call("Runtime.evaluate", { expression: LOOK, returnByValue: true })).result.value;
      found.push(...bad.map((m) => `${basename(file)}: ${m}`));
      const shot = await b.call("Page.captureScreenshot", { format: "png" });
      writeFileSync(join(out, basename(file, ".svg") + ".png"), Buffer.from(shot.data, "base64"));
    }
  } finally {
    await b.close();
  }
  for (const m of found) console.warn(m);
  console.log(`${files.length} 枚・気になる所 ${found.length}`);
  return found;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [out, scale, ...inputs] = process.argv.slice(2);
  if ((await raster(out, Number(scale), inputs)).length) process.exitCode = 1;
}
