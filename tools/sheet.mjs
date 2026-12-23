// 画像一覧: node tools/sheet.mjs 出力名 列数 幅 高さ 画像...
import puppeteer from 'puppeteer-core'; import fs from 'fs'; fs.mkdirSync('shots',{recursive:true}); import path from 'path';
const [,,out,cols,w,h,...f]=process.argv;
const html='<body style="margin:0;background:#555;color:#fff;font:11px sans-serif;display:grid;grid-template-columns:repeat('+cols+','+w+'px)">'+f.map(x=>`<div><img style="width:${w}px;height:${h}px;object-fit:contain;display:block" src="data:image/${x.endsWith('jpg')?'jpeg':'png'};base64,${fs.readFileSync(x).toString('base64')}">${path.basename(x).replace(/\.\w+$/,'')}</div>`).join('')+'</body>';
const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const p=await b.newPage(); await p.setViewport({width:cols*w,height:Math.ceil(f.length/cols)*(+h+14)}); await p.setContent(html); await p.screenshot({path:'shots/'+out+'.png'}); await b.close();
