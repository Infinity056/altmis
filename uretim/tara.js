const {G,trMetin,enMetin}=require('./yukle');const E=new Set();
for(const g of Object.values(G))enMetin(g).join(' ').toLowerCase().replace(/[’]/g,"'").match(/[a-z']+/g).forEach(w=>E.add(w));
const C={};for(const [n,g] of Object.entries(G))for(const t of trMetin(g)){const u=t.replace(/\[\[.+?\]\]/g,'§');for(const m of u.matchAll(/[A-Za-zçğıöşüÇĞİÖŞÜ]+(?:['’][A-Za-zçğıöşü]+)?/g)){const w=m[0].toLowerCase().replace('’',"'");if(E.has(w)||/n't$/.test(w))(C[w]??=[]).push(n+': '+u.slice(Math.max(0,m.index-18),m.index+w.length+14))}}
for(const [w,a] of Object.entries(C).sort())console.log(w,a.length,/^(a|an|at|on|in|to|it|o|her|de|ben|has|have|am|no|i|class|kate|then|bin)$/.test(w)?'\n   '+a.join('\n   '):'');
