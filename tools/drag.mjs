// ドラッグの向き・反転・感度を、本物のマウス操作で確かめる： node tools/drag.mjs hall|tank|phone [絵の保存先] （npm run dev を動かしておく）
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const src = fs.readFileSync('tools/shots.mjs', 'utf8'), exe = src.match(/executablePath:\s*['"]([^'"]+)/)[1], args = eval(src.match(/args:\s*(\[[^\]]*\])/)[1]);
const what = process.argv[2] || 'hall', dir = process.argv[3], U = process.env.BASE || 'http://localhost:5199/', phone = what === 'phone';
const b = await puppeteer.launch({ executablePath: exe, headless: 'new', args, defaultViewport: phone ? { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: 1280, height: 720 } });
const p = await b.newPage(), zz = (ms) => new Promise((f) => setTimeout(f, ms)); let bad = 0;
p.on('pageerror', (e) => { bad++; console.log('PAGEERROR', e.message.slice(0, 300)); });
const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? '○' : '×', n, x); };
const shot = (n) => dir && p.screenshot({ path: `${dir}/${n}.png` });
const enter = async (hash) => { await p.goto('about:blank'); await p.goto(U + hash); await p.waitForFunction("!document.querySelector('#enter').disabled", { timeout: 40000 }); await p.click('#enter'); };
const pull = async (x, y, X = 560, Y = 330) => { await p.mouse.move(X, Y); await p.mouse.down(); await p.mouse.move(X + x / 2, Y + y / 2); await p.mouse.move(X + x, Y + y); await zz(60); const v = await see(); await p.mouse.up(); return v; };
let see;
// チェックと感度を、画面の部品で変える
const flip = (k) => p.click(`#set [data-drag="${k}"]`);
const speed = (k, v) => p.$eval(`#set [data-drag="${k}"]`, (e, v) => { e.value = v; e.dispatchEvent(new Event('input')); }, v);

if (what === 'hall') {
  // 右を向く＝yaw が減る。上を向く＝pitch が増える
  see = () => p.evaluate(() => ({ y: __app.walk.at.yaw, p: __app.walk.pitch }));
  const zero = () => p.evaluate(() => { __app.walk.go = null; __app.walk.at.yaw = 1; __app.walk.pitch = 0; });
  const open = async () => { await enter('#aruku'); await p.waitForFunction('__app.walk.on&&__app.walk.fade>.8', { timeout: 40000 }); };
  const turn = async (x, y) => { await zero(); const v = await pull(x, y); return { y: v.y - 1, p: v.p }; };
  await open();
  let v = await turn(100, 0); ok('館内：右へ引くと右を向く', v.y < -.2, v.y.toFixed(2)); const base = v.y;
  v = await turn(0, -100); ok('館内：上へ引くと上を向く', v.p > .15, v.p.toFixed(2));
  await p.click('#wset'); await zz(900); ok('館内で設定が開く', await p.$eval('#set', (e) => e.classList.contains('on') && !e.inert)); await shot('hall');
  await flip('hall.x'); v = await turn(100, 0); ok('左右を反転', v.y > .2, v.y.toFixed(2));
  await flip('hall.y'); v = await turn(0, -100); ok('上下を反転', v.p < -.15, v.p.toFixed(2));
  await speed('hall.s', 2); v = await turn(100, 0); ok('感度 2 倍', Math.abs(v.y / base + 2) < .1, (v.y / base).toFixed(2));
  const at = await p.evaluate(() => [__app.walk.at.x, __app.walk.at.z]); await p.focus('#set [data-drag="hall.s"]'); await p.keyboard.press('ArrowRight', { delay: 400 });
  const to = await p.evaluate(() => [__app.walk.at.x, __app.walk.at.z, __app.drag.hall.s]); ok('つまみの矢印キーで歩かない', Math.hypot(at[0] - to[0], at[1] - to[1]) < .01 && Math.abs(to[2] - 2.1) < .01, to[2]);
  await p.keyboard.press('Escape'); await zz(100); ok('Esc で設定だけ閉じる', await p.evaluate(() => __app.walk.on && !document.querySelector('#set').classList.contains('on')));
  await open(); const D = await p.evaluate(() => [__app.drag, [...document.querySelectorAll('#set [data-drag]')].map((e) => e.type === 'range' ? e.value : e.checked)]); ok('開き直しても残る', D[0].hall.x === -1 && D[0].hall.y === -1 && Math.abs(D[0].hall.s - 2.1) < .01 && D[0].tank.x === 1 && D[0].tank.s === 1 && D[1][0] && !D[1][1], JSON.stringify(D[1]));
  await p.keyboard.press('Escape'); await zz(300); ok('Esc で館内図へ', await p.evaluate(() => document.body.classList.contains('lobby')));
}
if (what === 'tank') {
  const go = async (id) => { await enter('#' + id); await p.waitForFunction((id) => __app.S?.id === id && __app.fade > .6, { timeout: 40000 }, id); await zz(600); };
  // 海のトンネル：カメラの向きそのものを測る
  await go('tunnel'); see = () => p.evaluate(() => { const e = __app.cam.matrixWorld.elements; return { x: -e[8], y: -e[9], z: -e[10] }; });
  await p.evaluate(() => { const V = [...document.querySelectorAll('#vw button')]; V[1]?.click(); }); await zz(2500);
  const side = (a, c) => a.x * c.z - a.z * c.x; let a = await see(); await pull(120, 0); await zz(900); let c = await see(); ok('トンネル：右へ引くと右を向く', side(a, c) > .05, side(a, c).toFixed(2));
  a = await see(); await pull(0, 90); await zz(900); c = await see(); ok('トンネル：下へ引くと下を向く', c.y < a.y - .04, (c.y - a.y).toFixed(2));
  await p.click('#more'); await zz(900); await shot('tank'); await flip('hall.x'); a = await see(); await pull(120, 0); await zz(900); c = await see(); ok('トンネル：左右を反転', side(a, c) < -.05, side(a, c).toFixed(2));
  // 川と蛇：初期の向きは今までどおり
  await go('river'); await p.evaluate(() => document.querySelectorAll('#vw button')[2].click()); await zz(1500); see = () => p.evaluate(() => __app.view.wx);
  a = await see(); c = await pull(-100, 0); const r1 = c - a; ok('川：左へ引くと右へ進む（今までどおり）', r1 > .05, r1.toFixed(2)); await p.click('#more'); await zz(700); await flip('tank.x'); await speed('tank.s', .5); a = await see(); c = await pull(100, 0); ok('川：左右を反転・感度 0.5 倍', Math.abs((c - a) / r1 - .5) < .1, ((c - a) / r1).toFixed(2));
  await go('cobra'); see = () => p.evaluate(() => ({ a: __app.view.az, e: __app.view.el })); a = await see(); c = await pull(100, 40); ok('蛇：設定（反転・0.5 倍）が効く', Math.abs(c.a - a.a - .11) < .02 && Math.abs(c.e - a.e - .036) < .01, `${(c.a - a.a).toFixed(3)} ${(c.e - a.e).toFixed(3)}`);
}
if (phone) {
  await enter('#aruku'); await p.waitForFunction('__app.walk.on&&__app.walk.fade>.8', { timeout: 40000 }); await zz(500); await shot('phone1'); await p.tap('#wset'); await zz(900); await shot('phone2');
  const R = await p.evaluate(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(), s = r('#set'), w = r('#wset'); return { 内: s.left >= 0 && s.right <= innerWidth && s.top >= 0 && s.bottom <= innerHeight, 重: s.bottom > w.top, 横: document.querySelector('#set').scrollWidth > document.querySelector('#set').clientWidth }; }); ok('スマホ：設定が画面に収まり、ボタンを隠さない', R.内 && !R.重 && !R.横, JSON.stringify(R));
  await p.tap('#wset'); await zz(300); await p.tap('#wafter'); await zz(1500); await shot('phone3');
  ok('スマホ：閉館後もボタンが重ならない', await p.evaluate(() => { const L = [...document.querySelectorAll('#walk .wt>*')].filter((e) => !e.hidden).map((e) => e.getBoundingClientRect()); return L.length === 6 && L.every((a, i) => L.every((c, j) => i === j || a.right <= c.left + 1 || c.right <= a.left + 1 || a.bottom <= c.top + 1 || c.bottom <= a.top + 1)) && L.every((a) => a.left >= 0 && a.right <= innerWidth); }));
  ok('スマホ：もう一度押すと閉じる', await p.$eval('#set', (e) => !e.classList.contains('on')));
}
await b.close(); console.log(bad ? `気になる所 ${bad}` : '全部よし'); process.exit(bad ? 1 : 0);
