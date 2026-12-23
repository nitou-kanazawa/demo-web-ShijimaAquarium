// 撮影台を開いて撮る。使い方は shots.mjs を見る（npm run dev を動かしたまま使う）
import puppeteer from "puppeteer-core"; import fs from "node:fs";
export const TMP = process.env.FIGTMP ?? "docs/figures/tmp"; fs.mkdirSync(TMP, { recursive: true });
export async function open(url = "http://localhost:5199/docs/figures/stage.html", size = { width: 900, height: 500 }) {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--hide-scrollbars", "--autoplay-policy=no-user-gesture-required"], defaultViewport: size });
  const page = async (u = url) => { const p = await b.newPage(); p.on("pageerror", (e) => console.log("PAGEERROR", e.message.slice(0, 500))); p.on("console", (m) => { if (["error", "warn"].includes(m.type()) && !/X4000|X3557|X4122|X3595/.test(m.text())) console.log(m.text().slice(0, 600)); }); const bad = new Promise((_, no) => p.once("pageerror", (e) => no(new Error("撮影台が動かない: " + e.message)))); bad.catch(() => {}); await p.goto(u); if (!u.startsWith("about")) await Promise.race([bad, p.waitForFunction("window.__ready", { timeout: 25000 })]); return p; };
  return { page, close: () => b.close() };
}
export const save = (name, url) => fs.writeFileSync(`${TMP}/${name}`, Buffer.from(url.split(",")[1], "base64"));
export const json = (name, v) => fs.writeFileSync(`${TMP}/${name}.json`, JSON.stringify(v));
