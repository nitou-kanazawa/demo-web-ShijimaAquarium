// 入口→館内図→コーナー→場所→しかけ→生きもの→解説 を実際の操作で通す： node tools/walk-hall.mjs コーナー 生きもの [幅 高さ]（環境変数 BASE で配布版を指定）
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const src = fs.readFileSync('tools/shots.mjs', 'utf8');
const exe = src.match(/executablePath:\s*['"]([^'"]+)/)?.[1];
const args = eval(src.match(/args:\s*(\[[^\]]*\])/)?.[1] || '[]');
fs.mkdirSync('shots', {recursive: true});
const [, , c, a, w = '1600', h = '900'] = process.argv;
const E = [], W = ms => new Promise(r => setTimeout(r, ms));
const b = await puppeteer.launch({executablePath: exe, headless: 'new', args, defaultViewport: {width: +w, height: +h}});
const p = (await b.pages())[0];
p.on('pageerror', e => E.push(e.message));
p.on('console', m => { if (m.type() === 'error' || m.text().includes('音を')) E.push(m.text().slice(0, 400)); });
p.on('requestfailed', r => E.push('NG ' + r.url()));
const st = () => p.evaluate('[document.title,location.hash,__app.S?.id,__app.view.mode,document.querySelector("#plate .state").textContent,document.querySelector("#act").textContent].join(" | ")');
const S = n => p.screenshot({path: `shots/v_${c}_${n}.jpg`, type: 'jpeg', quality: 86});
try {
  await p.goto(process.env.BASE || 'http://localhost:5199/');
  await p.waitForFunction('window.__ready&&!document.querySelector("#enter").disabled', {timeout: 25000});
  await p.click('#enter'); await W(1500);
  await p.hover(`.corner[data-corner=${c}]`); await W(1000); await S('lobby');
  await p.click(`.corner[data-corner=${c}]`);
  await p.waitForFunction(`__app.S?.id==="${c}"`, {timeout: 25000}); await W(3200);
  console.log(await st()); await S('wide');
  const vs = await p.$$('#vw button');
  await vs[Math.min(2, vs.length - 1)].click(); await W(2600);
  await p.click('#act'); await W(3000); console.log(await st()); await S('sec');
  await p.click(`#rail [data-id=${a}]`); await W(3000);
  await p.click('#info'); await W(1600); console.log(await st()); await S('fish');
  await p.keyboard.press('ArrowRight'); await W(900);
  await p.keyboard.press('n'); await W(1500); console.log(await st());
  await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await W(1200);
  console.log(await p.evaluate('document.body.className+" "+document.title'));
} catch (e) { E.push('ERR ' + e.message.slice(0, 300)); }
await b.close();
console.log('エラー', E.length ? [...new Set(E)].join('\n') : 'なし');
