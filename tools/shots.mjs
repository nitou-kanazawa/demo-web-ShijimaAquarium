// まとめ撮り（1ブラウザ・並列）: node tools/shots.mjs 幅 高さ 並列数 待機ms "名前|クエリ|JS" ...
import puppeteer from 'puppeteer-core';
import { mkdirSync } from 'fs'; mkdirSync('shots',{recursive:true}); const [,,w,h,par,wait,...jobs]=process.argv;
const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--force_high_performance_gpu','--hide-scrollbars','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
const q=[...jobs]; const work=async()=>{ let j; while((j=q.shift())){ const [name,query,js]=j.split('|'); const p=await b.newPage(); const logs=[]; try{ await p.setViewport({width:+w,height:+h});
  p.on('console',m=>{const t=m.text(); if(!/\[vite\]|X4000|404|build ms|X4122|X3557|X3595/.test(t)&&m.type()!=='debug') logs.push(m.type()+': '+t.slice(0,900));}); p.on('pageerror',e=>logs.push('PAGEERROR '+(e.stack||e.message).slice(0,900)));
  await p.goto('http://localhost:5199/'+query,{waitUntil:'domcontentloaded',timeout:30000}); try{await p.waitForFunction('window.__ready===true',{timeout:45000,polling:100});}catch{logs.push('TIMEOUT __ready');}
  if(js){const r=await p.evaluate(js); if(r!==undefined) logs.push('JS '+JSON.stringify(r));} await new Promise(r=>setTimeout(r,+wait)); await p.screenshot({path:`shots/${name}.png`});
 }catch(e){logs.push('ERR '+e.message.slice(0,300));} await p.close(); if(logs.length) console.log('['+name+'] '+[...new Set(logs)].slice(0,8).join('\n   ')); } };
await Promise.all(Array.from({length:+par},work)); await b.close();
