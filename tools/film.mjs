// 動きの連番撮影： node tools/film.mjs 名前 "クエリ" コマ数 幅 高さ "開始時のJS" [カメラを進める秒]
import puppeteer from 'puppeteer-core'; import fs from 'fs';
const [,,name,q,n,w,h,js,pre='0']=process.argv; const src=fs.readFileSync('tools/shots.mjs','utf8'); const exe=src.match(/executablePath:\s*['"]([^'"]+)/)?.[1]; const args=eval(src.match(/args:\s*(\[[^\]]*\])/)?.[1]||'[]');
const b=await puppeteer.launch({executablePath:exe,headless:'new',args,defaultViewport:{width:+w,height:+h}}); const p=(await b.pages())[0]; await p.goto('http://localhost:5199/'+q); await p.waitForFunction('window.__ready',{timeout:20000}); const d=`tmp/film/${name}`; fs.rmSync(d,{recursive:true,force:true}); fs.mkdirSync(d,{recursive:true});
await p.evaluate((js,pre)=>{const A=__app;A.r.setAnimationLoop(null);window.__step=()=>{A.last=performance.now()-50;A.frame();};if(js)eval(js);for(let i=0;i<pre*20;i++)__step();},js||'',+pre);
for(let i=0;i<+n;i++){const u=await p.evaluate(()=>{__step();return document.getElementById('view').toDataURL('image/jpeg',.93);});fs.writeFileSync(`${d}/${String(i).padStart(4,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'));} await b.close();
