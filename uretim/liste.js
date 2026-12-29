// her günün ses listesi: [dosya, dil, ses, metin]
const {G}=require('./yukle');const SES={Elif:'bf_isabella',Maria:'bf_alice',Tom:'bm_george',Kenji:'bm_lewis','Ms Clark':'bf_lily',Lena:'af_sarah',Grace:'bf_lily','Görevli':'bm_daniel'};
const {ROL,SAHNELER,KULAK}=require('./yukle');const H='bf_emma';
const duz=t=>t.replace(/\*/g,'').trim();
const parca=t=>t.split(/(\[\[.+?\]\])/).filter(p=>/[A-Za-zçğıöşüÇĞİÖŞÜ0-9]/.test(p)).map(p=>p.startsWith('[[')?['en',p.slice(2,-2).trim()]:['tr',p.replace(/^[\s.,:;!?)”"=…/]+/,'').replace(/[(“"]+\s*$/,'').replace(/[“”"()]/g,'').trim()]).filter(p=>/[A-Za-zçğıöşüÇĞİÖŞÜ0-9]/.test(p[1]));
module.exports={parca,duz,G};
if(require.main===module){const out={};
for(const [n,g] of Object.entries(G)){const L=[],S=new Set();const add=(f,d,s,t)=>{t=t.trim();const k=d+'|'+t;if(!t||S.has(k))return;S.add(k);L.push([f,d,s,t])};
 const seg=(f,t)=>parca(t).forEach(([d,x])=>add(f,d,d==='en'?H:'E',x));
 for(const q of[g.dinle,g.quiz?.dinle])q?.satir.forEach(s=>add('b','en',SES[s[0]],s[1]));
 g.konus.rol.adim.forEach(a=>{add('b','en',SES[ROL[n]],a[0])});
 add('a','tr','E','Boşluğa ne gelir?');
 g.ders.forEach(x=>{x.s&&seg('a',x.s);x.soru&&(/___/.test(x.soru)||seg('a',x.soru));x.yazdir&&(seg('a',x.yazdir),add('a','en',H,x.cevap[0]));x.soylet&&add('a','en',H,x.soylet);x.ok&&seg('a',x.ok);x.ipucu&&seg('a',x.ipucu);(x.sec||[]).forEach(s=>Array.isArray(s)&&seg('a',s[1]));
  (x.y||[]).forEach(y=>{const m=y.split('|')[0];if(y.includes('|')&&!/[→+]/.test(m)&&/[a-z]/i.test(m))add('a','en',H,duz(m).replace(/ — /g,' '))})});
 g.sss.forEach(s=>seg('a',s[1]));
 g.kelime.forEach(k=>{add('b','en',H,k[0]);add('b','en',H,k[2])});
 [...(g.alis||[]),...(g.quiz?.dil||[])].forEach(a=>{if(a[0]==='s')add('b','en',H,a[2]);if('cd'.includes(a[0]))add('b','en',H,a[2][0]);if(a[0]==='b')add('b','en',H,a[1].replace('___',a[2]).replace(/\s*\(.*?\)/,'').replace(/^./,c=>c.toUpperCase()))});
 (g.tahta||[]).forEach(t=>add('b','en',H,t[1]));
 g.oku?.p.forEach(p=>add('b','en',H,p));g.quiz?.oku.p.forEach(p=>add('b','en',H,p));
 g.konus.tekrar.forEach(t=>add('b','en',H,t));g.konus.rol.adim.forEach(a=>add('b','en',H,a[2]));add('b','en',H,g.yaz.model);
 out[n]=L}
{const L=[],S=new Set(),add=(s,t,d='en')=>{if(!S.has(d+t)){S.add(d+t);L.push(['b',d,s,t])}};SAHNELER.forEach(s=>Object.values(s.d).forEach(x=>{add(SES[s.kim],x.en);(x.sec||[]).forEach(q=>add(H,q[0]))}));out[90]=L}
{const L=[],S=new Set();KULAK.forEach(k=>k[4].forEach(([a,,b])=>[a,b].forEach(t=>{if(!S.has(t)){S.add(t);L.push(['b','en',H,t],['b','en2','bm_george',t])}})));out[91]=L}
require('fs').writeFileSync('liste.json',JSON.stringify(out));let c=0;for(const k in out){c+=out[k].length}console.log(c,Object.values(out).flat().filter(x=>x[1]=='tr').length,Object.values(out).flat().map(x=>x[3].length).reduce((a,b)=>a+b));
}
