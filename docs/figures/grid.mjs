// 8 種を並べた絵（日本語の札つき）： node docs/figures/grid.mjs 出力.jpg 画像8枚（番号順）
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const [,,out,...f]=process.argv; const N=['キングコブラ','ボールパイソン','グリーンパイソン','ニシダイヤガラガラヘビ','オオアナコンダ','コーンスネーク','ガボンアダー','アオダイショウ'];
const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}); const p=await b.newPage(); await p.setViewport({width:1600,height:1892});
await p.setContent(`<body style="margin:0;background:#0b0c0c;color:#e8dfc8;font:20px 'Yu Mincho',serif;display:grid;grid-template-columns:800px 800px">${f.map((x,i)=>`<div style="height:473px"><img style="width:796px;height:440px;object-fit:cover;display:block;margin:0 2px" src="data:image/png;base64,${fs.readFileSync(x).toString('base64')}"><p style="margin:2px 12px;line-height:28px"><span style="opacity:.55;margin-right:10px">0${i+1}</span>${N[i]}</p></div>`).join('')}</body>`);
await p.screenshot({path:out,type:'jpeg',quality:84}); await b.close();
