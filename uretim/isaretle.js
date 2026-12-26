const fs=require('fs');const {G,trMetin,enMetin}=require('./yukle');const E=new Set(('amn\'t aren\'t isn\'t doesn\'t child children person persons older younger half past thirty hour homework everybody its it\'s be likes like english engineers germany photo dinner lunch made for or free opens leo standard your our their my drinks').split(' '));
for(const g of Object.values(G))enMetin(g).join(' ').toLowerCase().replace(/[’]/g,"'").match(/[a-z']+/g).forEach(w=>E.add(w));
const AD=new Set('tom maria kenji elif ana ankara bursa izmir demir peter eva grace selin deniz turkey'.split(' '));['o','s','e','ch','sh','x','y','d','m','r','i','ha','ben','de','bin','ali','kate','leo','sara','class','quiz','ki','ne','ya'].forEach(x=>E.delete(x));
function tek(t){return t.split(/(\[\[.+?\]\])/).map(p=>p.startsWith('[[')?p:p.replace(/(?:(?<![A-Za-zçğıöşüÇĞİÖŞÜ'’])[A-Za-z]+(?:['’][a-z]+)?(?![A-Za-zçğıöşüÇĞİÖŞÜ'’]) ?)+/g,(m,ix)=>{
 let out='',buf=[];const w=m.split(' ');const flush=()=>{if(!buf.length)return;const real=buf.some(b=>!AD.has(b.toLowerCase()));out+=(real?'[['+buf.join(' ')+']]':buf.join(' '))+' ';buf=[]};
 w.forEach((x,i)=>{if(!x)return;const l=x.toLowerCase().replace('’',"'");const once=(p.slice(0,ix)+w.slice(0,i).join(' ')).trimEnd().split(/\s+/).pop()||'';const son=w[i+1]||p.slice(ix+m.length).trim().split(/\s+/)[0]||'';
  let en=E.has(l)||AD.has(l)||x==='I';
  if(l==='her'&&!/kadın:|demek|yüzden/.test(once)&&!/^gerekir/.test(son))en=false;
  if(l==='an'&&/^[“"]?(şu|o)$/i.test(once))en=false; if(l==='on'&&/^dakika/.test(son))en=false; if(x==='i')en=false;
  if(en)buf.push(x);else{flush();out+=x+' '}});flush();return m.endsWith(' ')?out:out.trimEnd()})).join('')}
let n=0;const yaz=process.argv[2]==='yaz';
for(const [k,g] of Object.entries(G)){const f=__dirname+'/../docs/gun/'+String(k).padStart(2,'0')+'.js';let src=fs.readFileSync(f,'utf8');
 for(const t of new Set(trMetin(g))){if(/___/.test(t))continue;const y=tek(t);if(y!==t){n++;if(!yaz)console.log(k,y);const a=JSON.stringify(t).slice(1,-1);if(!src.includes(a))console.log('BULUNAMADI',t);src=src.split(a).join(JSON.stringify(y).slice(1,-1))}}
 if(yaz)fs.writeFileSync(f,src)}
console.log(n)
