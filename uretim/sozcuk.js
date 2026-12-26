const fs=require('fs'),vm=require('vm');const {G}=require('./yukle');const w={window:{}};vm.runInNewContext(fs.readFileSync(process.env.HOME+'/p1-donem/v5/sozluk-veri.js','utf8'),w);
const S=w.window.SOZLUK;const n={};for(const g of Object.values(G)){for(const q of[g,g.quiz||{}]){(q.oku?.p||[]).concat((q.dinle?.satir||[]).map(s=>s[1])).join(' ').toLowerCase().replace(/’/g,"'").match(/[a-z']+/g)?.forEach(x=>n[x.replace(/^'|'$/g,'')]=1)}}
const e={};for(const g of Object.values(G))g.kelime.forEach(k=>e[k[0].toLowerCase()]=k[1]);
const y=Object.keys(n).filter(x=>x&&!S[x]&&!e[x]).sort();console.log(Object.keys(n).length,y.length,y.join(' '));
