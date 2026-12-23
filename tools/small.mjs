// スマホ向けの縮小素材（1K）を作る： node tools/small.mjs   → public/assets/l/
import {readdirSync,statSync,mkdirSync,existsSync} from 'fs'; import {join,dirname,relative} from 'path'; import {spawn} from 'child_process';
const R='public/assets',O=R+'/l',L=[]; const walk=d=>{for(const f of readdirSync(d)){const p=join(d,f);if(statSync(p).isDirectory())walk(p);else if(/\.(jpg|png)$/i.test(f))L.push(p);}};
walk(R+'/t'); for(const d of readdirSync(R+'/m')){const p=join(R,'m',d,'textures');if(existsSync(p))walk(p);}
let n=0,a=0,b=0; const one=p=>new Promise((ok,ng)=>{const o=join(O,relative(R,p));mkdirSync(dirname(o),{recursive:true}); const c=spawn('ffmpeg',['-v','error','-y','-i',p,'-vf',"scale='min(1024,iw)':-1:flags=lanczos",...(/jpg$/i.test(p)?['-q:v','4']:['-compression_level','9']),o]); c.on('close',k=>{if(k)return ng(new Error(p));a+=statSync(p).size;b+=statSync(o).size;n++;ok();});});
await Promise.all([0,1,2,3].map(async()=>{while(L.length)await one(L.pop());})); console.log(n,'枚',(a/1e6).toFixed(1),'MB →',(b/1e6).toFixed(1),'MB');
