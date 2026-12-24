// タコの岩屋の動画と写真： node docs/figures/tako-film.mjs [場面…] → docs/tako.mp4・docs/img/tako.gif・docs/img/tako-kari.jpg （npm run dev を動かしておく。ffmpeg が要る）
// 1コマずつ進めて撮るので、撮る機械の速さによらず、動きはなめらかになる
import puppeteer from 'puppeteer-core'; import fs from 'fs'; import {execFileSync as run} from 'child_process';
const src=fs.readFileSync('tools/shots.mjs','utf8'),exe=src.match(/executablePath:\s*['"]([^'"]+)/)[1],args=eval(src.match(/args:\s*(\[[^\]]*\])/)[1]),T='docs/figures/tmp/tako',FPS=30;
// 名前:[始め,長さ（秒）,寄り,横の角度,はじめにする事]
const CUT={ su:[9,5,2.2,.25,''], shinobi:[24,6,1.35,0,''], tobu:[35.2,6.4,1.15,0,''], taberu:[64.5,4.5,1.9,-.3,''], glass:[11,6,1.05,0,'K.P.set(.2,.06,.55);K.climb();'], nemuri:[24,6,2.3,.2,"K.go('sleep',90);"] };
const pick=process.argv.slice(2),list=(pick.length?pick:Object.keys(CUT)); fs.mkdirSync(T,{recursive:true});
async function cut(n){ const [t0,len,zoom,az,js]=CUT[n],b=await puppeteer.launch({executablePath:exe,headless:'new',args,defaultViewport:{width:1280,height:720}}),p=await b.newPage(); p.on('pageerror',e=>console.log('PAGEERROR',e.message.slice(0,300)));
  await p.goto('http://localhost:5199/?sp=takobeya&t=0&night=0');await p.waitForFunction('window.__ready',{timeout:50000,polling:200}); fs.mkdirSync(`${T}/${n}`,{recursive:true});
  await p.evaluate((t0,zoom,az,js)=>{const A=__app,S=A.S.tank.shoal,K=A.S.tank.tako,v=A.view;A.r.setAnimationLoop(null);(0,eval)('(A,S,K)=>{'+js+'}')(A,S,K);let t=0;while(t<t0){t+=1/30;S.update(t,1/30,A);S.events.length=0;}A.time=t;v.mode='fish';v.fish=S.by.tako[0];v.zoom=zoom;v.az=az;A.cur.init=false;},t0,zoom,az,js);
  const N=Math.round(len*FPS);for(let i=0;i<N;i+=5){const F=await p.evaluate((m,f)=>{const A=__app,o=[];for(let i=0;i<m;i++){A.last=performance.now()-1000/f;A.frame();o.push(document.getElementById('view').toDataURL('image/jpeg',.92));}return o;},Math.min(5,N-i),FPS);F.forEach((u,j)=>fs.writeFileSync(`${T}/${n}/${String(i+j).padStart(4,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64')));}
  await b.close();run('ffmpeg',['-v','error','-y','-framerate',''+FPS,'-i',`${T}/${n}/%04d.jpg`,'-c:v','libx264','-pix_fmt','yuv420p','-crf','18',`${T}/${n}.mp4`]);console.log(n,N); }
for(let i=0;i<list.length;i+=2)await Promise.all(list.slice(i,i+2).map(cut)); // 二つずつ、同時に撮る
if(!pick.length||process.env.JOIN){ const all=Object.keys(CUT),I=all.flatMap(n=>['-i',`${T}/${n}.mp4`]);
  run('ffmpeg',['-v','error','-y',...I,'-filter_complex',all.map((_,i)=>`[${i}]`).join('')+`concat=n=${all.length}:v=1[v]`,'-map','[v]','-c:v','libx264','-pix_fmt','yuv420p','-crf','24','-preset','slow','-movflags','+faststart','docs/tako.mp4']);
  const g=[['shinobi',1,2.2],['tobu',1.8,3],['glass',2,2.2],['nemuri',2,2]];run('ffmpeg',['-v','error','-y',...g.flatMap(([n,a,d])=>['-ss',''+a,'-t',''+d,'-i',`${T}/${n}.mp4`]),'-filter_complex',g.map((_,i)=>`[${i}]`).join('')+`concat=n=${g.length}:v=1,fps=10,scale=520:-1,split[p][q];[p]palettegen=96:stats_mode=diff[z];[q][z]paletteuse=dither=bayer:bayer_scale=4`,'docs/img/tako.gif']); }
