// 3. hafta, mahalle sahneleri ve kulaklıkla çalışma için Gemini istekleri -> yeni.json (gliste.json'a dokunmaz)
const fs=require('fs'),{G,ROL,SAHNELER}=require('./yukle');const eski=JSON.parse(fs.readFileSync('liste.json','utf8'));
const temiz=t=>t.replace(/\[\[(.+?)\]\]/g,'“$1”').replace(/\s+/g,' ').trim(),out=[],HF=[11,12,13,14,15],var_=new Set();
const bol=(A,id,tur,sinir,adet)=>{let b=[],u=0,i=0;const at=()=>{if(b.length)out.push({id:`${id}-${i++}`,n:b[0].n,tur,satir:b});b=[];u=0};A.forEach(x=>{if(u+x.t.length>sinir||b.length>=adet)at();b.push(x);u+=x.t.length});at()};
const TR=[];for(const n of HF){const g=G[n],S=new Set(),m=t=>{if(!t||/___/.test(t)||S.has(t))return;S.add(t);TR.push({k:'mix|'+t.trim(),t:temiz(t),n:''+n,f:'a'})};m('Boşluğa ne gelir?');g.ders.forEach(x=>{m(x.s);m(x.soru);m(x.yazdir);m(x.ok);m(x.ipucu);(x.sec||[]).forEach(s=>Array.isArray(s)&&m(s[1]))});g.sss.forEach(s=>m(s[1]))}
bol(TR,'h3-tr','tr',4600,64);
const K=[];for(const n in G)G[n].dinle?.satir.forEach(s=>K.push({k:'tr|'+s[2].trim(),t:s[2].trim(),n:''+n,f:'c'}));bol(K,'kulaklik-tr','tr',3000,72);
const D={};const dia=(kisi,x)=>{var_.add(x.n+x.k);const p=[['Lena','Ms Clark'],['Elif','Maria'],['Grace','Kenji'],['Tom','Görevli']];const g=p.find(q=>q.includes(kisi)).join('+');(D[g]??=[]).push({...x,ses:kisi})};
for(const n of HF){const g=G[n];[g.dinle,g.quiz?.dinle].forEach(q=>q?.satir.forEach(s=>dia(s[0],{k:'en|'+s[1].trim(),t:s[1].trim(),n:''+n,f:'b'})));g.konus.rol.adim.forEach(a=>{const t=a[0].trim();if(!var_.has(n+'en|'+t))dia(ROL[n],{k:'en|'+t,t,n:''+n,f:'b'})})}
SAHNELER.forEach(s=>Object.values(s.d).forEach(x=>dia(s.kim,{k:'en|'+x.en,t:x.en,n:'90',f:'b'})));
for(const k in D){const ad=k.replace(/[^A-Za-z+]/g,'');bol(D[k],'h3-dia-'+ad,'dia',2600,60)}
const E=[];for(const n of[...HF,90])eski[n].filter(x=>x[1]==='en'&&!var_.has(n+'en|'+x[3])).forEach(x=>E.push({k:'en|'+x[3],t:x[3],n:''+n,f:'b'}));
bol(E,'h3-en','en',1900,75);
fs.writeFileSync('yeni.json',JSON.stringify(out));out.forEach(o=>console.log(o.id,o.satir.length,o.satir.reduce((a,b)=>a+b.t.length,0),new Set(o.satir.map(s=>s.ses)).size));
