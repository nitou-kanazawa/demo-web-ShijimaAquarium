// 画面なしの Chrome を動かす土台。追加のインストールは要らない（Node 22 以上と、Chrome か Edge）
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const PLACES = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];

/** 起こして、命令を送る口を返す。使い終わったら close() */
export async function chrome(args = []) {
  const exe = PLACES.find((p) => p && existsSync(p));
  if (!exe) throw new Error("Chrome が見つからない（環境変数 CHROME に、場所を入れる）");
  const profile = mkdtempSync(join(tmpdir(), "visual-docs-"));
  const browser = spawn(exe, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--hide-scrollbars", ...args, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const port = await new Promise((ok, ng) => {
    let log = "";
    browser.stderr.on("data", (d) => {
      log += d;
      const m = log.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/);
      if (m) ok(m[1]);
    });
    browser.on("exit", () => ng(new Error("Chrome が起きない: " + log.slice(-300))));
    setTimeout(() => ng(new Error("Chrome の返事が無い")), 20000).unref();
  });
  let page;
  for (let i = 0; i < 40 && !page; i++) {
    page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((p) => p.type === "page");
    if (!page) await wait(250);
  }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok) => (ws.onopen = ok));
  const waiting = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    const w = waiting.get(m.id);
    if (!w) return;
    waiting.delete(m.id);
    if (m.error) w.ng(new Error(m.error.message));
    else w.ok(m.result);
  };
  let n = 0;
  const call = (method, params = {}) => new Promise((ok, ng) => (waiting.set(++n, { ok, ng }), ws.send(JSON.stringify({ id: n, method, params }))));
  return {
    call,
    size: (width, height, scale = 1) => call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: false }),
    async close() {
      const gone = new Promise((ok) => browser.once("exit", ok));
      await Promise.race([call("Browser.close").catch(() => {}), wait(2000)]);
      await Promise.race([gone, wait(3000)]);
      browser.kill();
      try {
        rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
      } catch {}
    },
  };
}
