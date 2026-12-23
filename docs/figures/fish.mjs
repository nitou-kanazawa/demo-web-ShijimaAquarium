// 魚の一覧を撮る： node docs/figures/fish.mjs [種,種|all] ['{"az":.5}'] [名前]
import {open,save} from './shoot.mjs';
const [,,ids='all',opt='{}',tag='side']=process.argv; const b=await open('http://localhost:5199/docs/figures/fish.html'); const p=await b.page(); const L=ids==='all'?await p.evaluate(()=>F.ids):ids.split(',');
for(const id of L)save(`fish_${id}_${tag}.png`,await p.evaluate((i,o)=>F.shot(i,o),id,JSON.parse(opt))); await b.close(); console.log(L.length+'種');
