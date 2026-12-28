// Gemini için istek listesi: anlatım cümleleri bütün halinde (Türkçe+İngilizce tek ses), İngilizceler ayrı.
// çıktı gliste.json: [{id,n,tur:'tr'|'en'|'dia',f,satir:[{k:harita anahtarı,t:okunacak metin,ses?}]}]
const {G}=require('./yukle');const L=require('./liste.js');const eski=JSON.parse(require('fs').readFileSync('liste.json','utf8'));
const temiz=t=>t.replace(/\[\[(.+?)\]\]/g,'“$1”').replace(/\s+/g,' ').trim();
const out=[];
for(const [n,g] of Object.entries(G)){
 const M=[],S=new Set();const m=t=>{if(!t||/___/.test(t)||S.has(t))return;S.add(t);M.push({k:'mix|'+t.trim(),t:temiz(t)})};
 m('Boşluğa ne gelir?');
 g.ders.forEach(x=>{m(x.s);m(x.soru);m(x.yazdir);m(x.ok);m(x.ipucu);(x.sec||[]).forEach(s=>Array.isArray(s)&&m(s[1]))});g.sss.forEach(s=>m(s[1]));
 const bol=(A,tur,sinir,f)=>{let b=[],u=0,i=0;const at=()=>{if(b.length)out.push({id:`${n.padStart(2,'0')}-${tur}-${i++}`,n,tur,f,satir:b});b=[];u=0};A.forEach(x=>{if(u+x.t.length>sinir||b.length>=(tur==='en'?34:99))at();b.push(x);u+=x.t.length+(tur==='en'?14:0)});at()};
 bol(M,'tr',1700,'a');
 const dia=new Set();[g.dinle,g.quiz?.dinle].forEach((q,i)=>{if(!q)return;q.satir.forEach(s=>dia.add('en|'+s[1].trim()));out.push({id:`${n.padStart(2,'0')}-dia-${i}`,n,tur:'dia',f:'b',satir:q.satir.map(s=>({k:'en|'+s[1].trim(),t:s[1].trim(),ses:s[0]}))})});
 const R=[];g.konus.rol.adim.forEach(a=>{const k='en|'+a[0].trim();if(!dia.has(k)){dia.add(k);R.push({k,t:a[0].trim()})}});
 const E=eski[n].filter(x=>x[1]==='en'&&!dia.has('en|'+x[3])).map(x=>({k:'en|'+x[3],t:x[3]}));
 out.push({id:`${n.padStart(2,'0')}-rol-0`,n,tur:'rol',f:'b',satir:R});
 bol(E,'en',1500,'b');
}
/* günlük istek hakkı az: üretilmemişleri birleştir. Satır kendi dersini (n) ve dosyasını (f) taşır */
const fs=require('fs');out.forEach(o=>o.satir.forEach(x=>{x.n=o.n;x.f=o.f}));
const var_=o=>fs.existsSync(`gem/${o.id}.wav`),hazir=out.filter(var_),kalan=out.filter(o=>!var_(o)),yeni=[];
for(const tur of['tr','en']){const g={};kalan.filter(o=>o.tur===tur).forEach(o=>{const c=Math.ceil(o.n/2);(g[c]??=[]).push(...o.satir)});for(const c in g)yeni.push({id:`cift${c}-${tur}`,n:g[c][0].n,tur,satir:g[c]})}
{const ROL=[0,'Tom','Maria','Görevli','Maria','Ms Clark','Kenji','Elif','Elif','Görevli','Grace'],g={};kalan.filter(o=>o.tur==='rol').forEach(o=>o.satir.forEach(x=>x.ses=ROL[o.n]));
 kalan.filter(o=>o.tur==='dia'||o.tur==='rol').forEach(o=>{const d=out.find(x=>x.tur==='dia'&&x.n===o.n),k=[...new Set(d.satir.map(s=>s.ses))].sort().join('+');(g[k]??=[]).push(...o.satir)});for(const k in g)yeni.push({id:'dia-'+k.replace(/[^A-Za-z+]/g,''),n:g[k][0].n,tur:'dia',satir:g[k]})}
const gor={};const son=[...hazir,...yeni].filter(o=>o.satir.length);out.length=0;out.push(...son);
fs.writeFileSync('gliste.json',JSON.stringify(out));
const t={};out.forEach(o=>{t[o.tur]??=[0,0,0];t[o.tur][0]++;t[o.tur][1]+=o.satir.length;t[o.tur][2]+=o.satir.reduce((a,b)=>a+b.t.length,0)});console.log(t,[...new Set(out.filter(o=>o.tur==='dia').map(o=>o.id+':'+[...new Set(o.satir.map(s=>s.ses))]))]);
