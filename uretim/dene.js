const fs=require('fs'),vm=require('vm');const w={};w.window=w;const c=vm.createContext(w);for(const f of['dil.js','sozluk.js','denetim.js'])vm.runInContext(fs.readFileSync(__dirname+'/../docs/'+f,'utf8'),c);
const {G}=require('./yukle');let sorun=0;const L=(...a)=>{sorun++;console.log(...a)};
const bak=(n,t,ne)=>{for(const x of w.DENET(t))for(const f of x.F)L('YANLIŞ ALARM',n,ne,'|',x.s,'→',f.fix,f.ad)};
for(const [n,g] of Object.entries(G)){
 bak(n,g.yaz.model,'model');g.yaz.madde.forEach(([a,r])=>{if(!new RegExp(r,'i').test(g.yaz.model))L('madde tutmuyor',n,a)});
 const k=g.yaz.model.split(/\s+/).length;if(k<g.yaz.min)L('model kısa',n,k,g.yaz.min);
 g.konus.rol.adim.forEach(a=>{if(!new RegExp(a[3],'i').test(a[2]))L('rol',n,a[2])});
 g.konus.tekrar.concat(g.kelime.map(x=>x[2])).forEach(t=>bak(n,t,'cümle'));
 for(const q of[g,g.quiz||{}]){(q.dinle?.satir||[]).forEach(s=>bak(n,s[1],'dinle'));(q.oku?.p||[]).forEach(p=>bak(n,p,'oku'));
  (q.dinle?.sor||[]).forEach(s=>{if(s[0]==='m'&&new Set(s[2]).size!==3)L('sec',n,s)});(q.oku?.sor||[]).forEach(s=>{if(s[1].length!==3||!(s[2] in q.oku.p))L('kanıt',n,s)})}
 (g.alis||[]).concat(g.quiz?.dil||[],g.odev.soru).forEach(a=>{const c='cd'.includes(a[0])?a[2]:a[0]==='s'?[a[2]]:[];c.forEach(t=>bak(n,t,'cevap'));if(a[0]==='d'&&w.ESIT(a[1],a[2]))L('hata sorusu zaten doğru',n,a);if(a[0]==='b'&&!a[1].includes('___'))L('boşluk yok',n,a)});
 const E={};g.kelime.forEach(x=>E[x[0].toLowerCase()]=1);const eks=new Set();
 for(const q of[g,g.quiz||{}])(q.oku?.p||[]).concat((q.dinle?.satir||[]).map(s=>s[1])).join(' ').match(/[A-Za-zé'’]+/g)?.forEach(x=>{if(!w.sozBak(x)&&!E[x.toLowerCase()])eks.add(x)});
 const ozel=/^(Elif|Tom|Maria|Kenji|Ana|Izmir|Clark|Luis|Leo|Sara|Seville|Carlos|Tokyo|Lena|Berlin|Peter|Eva|Rosa|Dan|Biscuit|LOST|Ali|Kaya|Trabzon|Emma|Grace|Demir|Kate|[A-Z])('s|’s)?$/;const e2=[...eks].filter(x=>/[a-z]/i.test(x)&&!ozel.test(x));if(e2.length)L('sözlükte yok',n,e2.join(' '));
}
const kotu=["My name Deniz.","I student.","I am student.","She is engineer.","I am go to work.","He like tea.","My mother work in a hospital.","My father tired.","She don't like fish.","I from Turkey.","I am from Turkish.","He doesn't likes tea.","I am a engineer.","I go to home.","They is here.","I get up in monday.","i am turkish.","I have two sister.","She teacher."];
for(const k of kotu)if(!w.DENET(k).some(x=>x.F.length))L('YAKALAMADI',k);else console.log(k,'→',w.DENET(k).map(x=>x.F.map(f=>f.fix+' ['+f.ad+']').join('; ')).join());
console.log('sorun',sorun);
