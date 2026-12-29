/* Yazı denetimi: dil.js kurallarına ek olarak A1 başlangıç hataları. Emin olunmayan yer işaretlenmez. */
(function(){
const ISIM='student|teacher|doctor|nurse|engineer|driver|cook',AILE='mother|father|sister|brother|friend|wife|husband|son|daughter|teacher';
const FIIL='go|get|have|live|work|like|want|eat|drink|start|finish|come|study|cook|watch|read|speak|know|walk|play|love|need|sleep|teach|help';
const ucuncu=v=>v==='have'?'has':/(s|sh|ch|x|o)$/.test(v)?v+'es':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ies':v+'s';
const an=w=>/^(hour|honest)/i.test(w)||/^[aeiou]/i.test(w)&&!/^(uni|use|euro|one)/i.test(w);
const buyuk=s=>s.charAt(0).toUpperCase()+s.slice(1);
const E=[
[/\b[Mm]y name(?= [A-Z])/g,m=>[m[0][0]+'y name is','beyok']],
[new RegExp(`(^|[,.] |\\b(?:and|but) )(i|he|she|you) (${ISIM.replace('|cook','')})\\b`,'gi'),m=>[`${m[1]}${m[2]} ${{i:'am',you:'are'}[m[2].toLowerCase()]||'is'} ${an(m[3])?'an':'a'} ${m[3]}`,'beyok']],
[new RegExp(`\\b(i am|i'm|he is|he's|she is|she's|you are|you're|is|isn't|am) (not )?(${ISIM})\\b(?!['’]|s\\b)`,'gi'),m=>[`${m[1]} ${m[2]||''}${an(m[3])?'an':'a'} ${m[3]}`,'art']],
[/\ba (?=[a-z])(\w+)/gi,m=>an(m[1])?[(m[0][0]==='A'?'An ':'an ')+m[1],'art']:null],
[/\ban (?=[a-z])(\w+)/gi,m=>an(m[1])?null:[(m[0][0]==='A'?'A ':'a ')+m[1],'art']],
[new RegExp(`\\b(i am|i'm|you are|we are|they are|he is|she is) (${FIIL})\\b`,'gi'),m=>{const k=m[1].replace(/'m| am| are| is/i,'');return[`${k} ${/^(he|she)$/i.test(k)?ucuncu(m[2].toLowerCase()):m[2]}`,'be']}],
[new RegExp(`(^|[,.] |\\b(?:and|but|because) )(my|his|her|your|our) (${AILE}) (${FIIL})\\b`,'gi'),(m,s)=>/\?\s*$/.test(s)||new RegExp('\\band $','i').test(m[1])&&/\bmy \w+ and/i.test(s)?null:[`${m[1]}${m[2]} ${m[3]} ${ucuncu(m[4].toLowerCase())}`,'kisi']],
[new RegExp(`\\b(my|his|her|your|our) (${AILE}) (not |very |always )?(tired|happy|at home|at work|from|married|single|busy|hungry|old|a|an)\\b`,'gi'),(m,s)=>/^(are|is)\b/i.test(s)||/\b(with|and|from|for|of|in|is|are|see|like|love|help|to) $/i.test(s.slice(0,m.index))?null:[`${m[1]} ${m[2]} is ${m[3]||''}${m[4]}`,'beyok']],
[/\bfrom (turkish|english|german|spanish|japanese)\b/gi,m=>['from '+{turkish:'Turkey',english:'England',german:'Germany',spanish:'Spain',japanese:'Japan'}[m[1].toLowerCase()],'edat']],
[/\b(turkish|english|german|spanish|japanese|turkey|monday|tuesday|wednesday|thursday|friday|saturday|sunday|london|istanbul|ankara|izmir)\b/g,m=>[buyuk(m[1]),'buyuk']],
[/\b(don't|doesn't) never\b/gi,m=>['never','did']],
[/\b(two|three|four|five|six|seven|eight|nine|ten) (key|bag|phone|child|person|language|job|sister|brother|friend|room|book|cat)\b(?! (?:apps?|numbers?))/gi,m=>[`${m[1]} ${{child:'children',person:'people'}[m[2].toLowerCase()]||m[2]+'s'}`,'cogul']]
];
const AD={did:'Tek olumsuz yeter',be:'Gereksiz am / is / are'};
window.DENET=function(metin){return OS.split(metin).map(s=>{const t=s.replace(/[’‘]/g,"'");const F=[],B=[];
 for(const[re,fn]of E){re.lastIndex=0;let m;while((m=re.exec(t))){const r=fn(m,t);if(r&&r[0]!==m[0])(r[1]==='buyuk'?B:F).push({k:r[1],a:m.index,b:m.index+m[0].length,fix:r[0],ek:1})}}
 for(const f of OS.inspect(s,{past:/\b(yesterday|last (week|night|year))\b/i.test(s)}))if(!(f.k==='art'&&/^(a|an|the) /i.test(f.fix)&&/^\s*\d/.test(s.slice(f.b))))F.push(f);F.push(...B);
 const o=[];for(const f of F)if(!o.some(x=>f.a<x.b&&x.a<f.b))o.push(f);o.sort((x,y)=>x.a-y.a);
 return{s:t,F:o.map(f=>({...f,ad:f.ek&&AD[f.k]||OS.KIND[f.k].t,neden:OS.KIND[f.k].s}))}})};
/* cevap karşılaştırma: kısaltmalar ve noktalama önemsiz, dil hatası önemli */
window.NORM=s=>OS.norm(String(s).replace(/[’‘]/g,"'").replace(/\b(he|she|it|that|what|who|where|when|name)'s\b/gi,'$1 is'));
window.ESIT=(v,L)=>{const n=NORM(v);return L.some(c=>NORM(c)===n)};
})();
