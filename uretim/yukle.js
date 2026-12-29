const fs=require('fs'),vm=require('vm'),D='../docs/gun/';const G={};
const c=vm.createContext({GUN:(n,o)=>G[n]=o});
for(const f of fs.readdirSync(__dirname+'/'+D).sort())if(/^\d+\.js$/.test(f))vm.runInContext(fs.readFileSync(__dirname+'/'+D+f,'utf8'),c);
const flat=JSON.parse(JSON.stringify(G));
const trMetin=g=>{const o=[];for(const x of g.ders){for(const k of['s','soru','ok','ipucu'])if(x[k])o.push(x[k]);(x.sec||[]).forEach(s=>Array.isArray(s)&&o.push(s[1]))}g.sss.forEach(s=>o.push(s[1]));return o};
const enMetin=g=>{const o=[];g.kelime.forEach(k=>o.push(k[0],k[2]));for(const q of[g,g.quiz||{}]){q.dinle?.satir.forEach(s=>o.push(s[1]));q.oku?.p.forEach(p=>o.push(p))}g.konus.tekrar.forEach(t=>o.push(t));g.konus.rol.adim.forEach(a=>o.push(a[0],a[2]));g.ders.forEach(x=>{x.soylet&&o.push(x.soylet);(x.s||'').replace(/\[\[(.+?)\]\]/g,(m,a)=>o.push(a))});return o};
module.exports={G:flat,trMetin,enMetin};
/* ders olmayan sesler: 90 mahalle sahneleri, 91 kulak */
const w=vm.createContext({});w.window=w;for(const f of['sahne-veri.js','kulak-veri.js'])vm.runInContext(fs.readFileSync(__dirname+'/../docs/'+f,'utf8'),w);
module.exports.SAHNELER=JSON.parse(JSON.stringify(w.SAHNELER));module.exports.KULAK=JSON.parse(JSON.stringify(w.KULAK));
module.exports.ROL=[0,'Tom','Maria','Görevli','Maria','Ms Clark','Kenji','Elif','Elif','Görevli','Grace','Lena','Elif','Maria','Grace','Ms Clark'];
