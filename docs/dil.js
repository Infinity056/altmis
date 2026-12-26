/* Önce Sen: cümle inceleme motoru. Kurallar sınırlı ve bilinçli olarak temkinli: emin olmadığını işaretlemez. */
(function(R){
const IRR={go:'went',eat:'ate',drink:'drank',see:'saw',come:'came',get:'got',have:'had',make:'made',do:'did',take:'took',buy:'bought',meet:'met',sleep:'slept',write:'wrote',speak:'spoke',give:'gave',find:'found',feel:'felt',think:'thought',leave:'left',run:'ran',swim:'swam',drive:'drove',lose:'lost',win:'won',tell:'told',say:'said',know:'knew',begin:'began',forget:'forgot',teach:'taught',bring:'brought',spend:'spent',sit:'sat',wear:'wore',wake:'woke',sing:'sang',break:'broke',choose:'chose',pay:'paid',send:'sent',understand:'understood'};
const REG='play watch listen study work walk talk visit clean cook call help want like love live stay start finish wash enjoy try travel arrive look wait need chat dance use open close decide miss'.split(' ');
const ed=v=>v==='chat'?'chatted':/e$/.test(v)?v+'d':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ied':v+'ed';
const PAST={...IRR};REG.forEach(v=>PAST[v]=ed(v));
const third=v=>v==='have'?'has':v==='go'||v==='do'?v+'es':/(s|sh|ch|x)$/.test(v)?v+'es':/[^aeiou]y$/.test(v)?v.slice(0,-1)+'ies':v+'s';
const BASE3={};Object.keys(PAST).forEach(v=>BASE3[third(v)]=v);
const BACK={};Object.entries(PAST).forEach(([b,p])=>BACK[p]=b);
const alt=o=>Object.keys(o).sort((a,b)=>b.length-a.length).join('|');
const SUBJ="i|we|they|you|he|she|it|my (?:friends?|mother|father|mum|mom|dad|sister|brother|family|teacher|roommate|parents)";
const ADV='(?:also|then|just|really|only|never)';
const KIND={
 beyok:{t:'Eksik am / is / are',s:'Sıfattan, yerden ya da -ing’den önce am, is, are gelir.',why:'Türkçede “vapurdayım”, “mutluyum” tek kelimedir. İngilizcede araya am / is / are, geçmişte was / were girer.'},
 kisi:{t:'he / she / it ile -s',s:'Geniş zamanda he, she, it varsa fiil -s alır; does varsa almaz.',why:'Türkçede her kişinin eki ayrıdır. İngilizcede geniş zamanda yalnızca üçüncü tekil kişi ek alır.'},
 gecmis:{t:'Geçmiş zaman',s:'Dünü anlatırken fiil de geçmişe gider.',why:'Cümlede “yesterday” olması yetmez; her fiil ayrı ayrı geçmiş hale girer.'},
 did:{t:'didn’t + yalın fiil',s:'Geçmişi “did” zaten gösterir, fiil yalın kalır.',why:'Türkçede olumsuzluk fiilin içinde: git-me-di-m. İngilizcede geçmiş işi “didn’t”e geçer.'},
 be:{t:'was / were fazlası',s:'“was” ile yalın fiil yan yana gelmez.',why:'Ya “I went” ya “I was going”. “I was go” ikisinin karışımıdır.'},
 to:{t:'Eksik ya da fazla “to”',s:'Bir yere giderken “to”, ama eve giderken yok.',why:'Türkçedeki -e/-a ekinin karşılığı çoğu zaman “to”. “home” ise zaten “eve” demek.'},
 art:{t:'Eksik a / an / the',s:'Tekil, sayılabilen isim tek başına duramaz.',why:'Türkçede “film izledim” yeter. İngilizcede “a film” ya da “the film” dersin.'},
 ozne:{t:'Eksik özne',s:'Her cümlenin bir öznesi olur.',why:'Türkçede “yorgundum” tek kelimedir, kişi fiilin sonundadır. İngilizcede “I” ayrıca yazılır.'},
 edat:{t:'Edat seçimi',s:'Edatı fiille ya da isimle birlikte öğren.',why:'Türkçedeki ekleri bire bir çevirince yanlış edat çıkıyor: otobüsle = by bus.'},
 cogul:{t:'Tekil–çoğul uyumu',s:'Çoğul isim, çoğul fiil ister.',why:'“İnsanlar vardı” ile “insan vardı” Türkçede aynı fiili alır; İngilizcede was / were ayrılır.'},
 say:{t:'Sayılamayan isim',s:'homework, information, advice: -s almaz.',why:'Türkçede “ödevler”, “bilgiler” denir; İngilizcede bu isimler çoğul yapılmaz.'},
 fiil:{t:'Fiil + isim eşi',s:'Hangi isim hangi fiille gider?',why:'Türkçede hep “yapmak”: ödev yapmak, kahve yapmak. İngilizcede do ve make ayrılır.'},
 buyuk:{t:'Büyük harf',s:'“I” her yerde büyük; cümle büyük harfle başlar.',why:'“ben” anlamındaki I cümle ortasında da büyük yazılır.'}
};
const PL='school|cinema|market|university|park|gym|library|beach|mall|supermarket|hospital|shop|restaurant|cafe|café|bank';
const WANT_THE='cinema|market|park|gym|library|beach|mall|supermarket|hospital|shop|bank';
const CN='film|movie|sandwich|book|exam|coffee shop|pizza|burger|shower|car|bus|taxi|cake|song|match|quiz|party|present|table|bed|desk|sofa|garden|balcony|kitchen|window|computer|lamp|chair|cat|dog';
const an=n=>/^[aeiou]/.test(n)?'an ':'a ';
/* kural: [tür, regex, fn(m,ctx) -> {from,to,fix,ipucu}|null] ; from/to eşleşme içindeki kırmızı kısım */
function rules(ctx){
 const L=[];
 const add=(k,re,fn)=>L.push([k,re,fn]);
 const whole=(m,fix,q)=>({a:0,b:m[0].length,fix,q});
 if(ctx.past){
  add('gecmis',new RegExp(`\\b(${SUBJ}|and|then)( ${ADV})? (${alt(PAST)}|${alt(BASE3)})\\b`,'gi'),(m,c)=>{
   if(/\b(usually|always|often|every|now|today|tomorrow|normally|sometimes)\b/i.test(c.s))return null;
   const v=m[3].toLowerCase(),b=BASE3[v]||v,i=m[0].length-m[3].length;const before=c.s.slice(0,m.index);
   if(/^(and|then)$/i.test(m[1])){if(/food\s*$/i.test(before))return null; if(!/\b(yesterday|last|i|we|they|he|she)\b/i.test(before)||/\b(did|didn'?t|to|can|could|will|would|want|like|love)\b[^,.]*$/i.test(before)||/^(look|walk|talk|call|dance|work|love|chat|help|visit|run|sleep|swim|play|travel|start|finish|need|use|stay)$/.test(b)&&!/^\s+(to|a|the|my|in|at|with|with|together|home)\b/i.test(c.s.slice(m.index+m[0].length)))return null; if(/\b(did|didn'?t|to|could|would|let|helped?)\b/i.test(before.split(/[,]/).pop()))return null;}
   if(/\b(did|didn'?t|to|could|can|would|will|let|make|made|help|helped|saw|watched|heard|do|does)\s*$/i.test(before))return null;
   return {a:i,b:m[0].length,fix:PAST[b],q:`Bu dün oldu. “${v}” fiilinin geçmiş hali ne?`}});
  add('gecmis',new RegExp(`\\b(${SUBJ}) (am|is|are|don'?t|doesn'?t|can'?t|can)\\b`,'gi'),(m,c)=>{
   if(/\b(usually|always|often|every|now|today|tomorrow|normally|sometimes|think|because)\b/i.test(c.s))return null;const w=m[2].toLowerCase().replace(/'/g,'');
   const pl=/^(we|they|you)$|friends$|parents$/i.test(m[1]);const fix={am:'was',is:'was',are:'were',dont:"didn't",doesnt:"didn't",cant:"couldn't",can:'could'}[w];
   return {a:m[0].length-m[2].length,b:m[0].length,fix:w==='are'&&!pl?'was':fix,q:`Dünü anlatıyorsun. “${m[2]}” geçmişte ne olur?`}});
 }
 const pastWords=alt(BACK)+'|goed|eated|buyed|was|were';
 add('did',new RegExp(`\\b(did not|didn'?t|did (?:you|he|she|they|we|it)) (${pastWords})\\b`,'gi'),m=>{const v=m[2].toLowerCase();const b=BACK[v]||{goed:'go',eated:'eat',buyed:'buy',was:'be',were:'be'}[v];if(b===v)return null;
   return {a:m[0].length-m[2].length,b:m[0].length,fix:b,q:`“${m[1]}” geçmişi zaten gösteriyor. Fiil hangi halde kalmalı?`}});
 add('gecmis',/\b(goed|eated|buyed|drinked|maked|taked|sleeped|meeted|comed|runned|writed|feeled|leaved)\b/gi,m=>{const mp={goed:'went',eated:'ate',buyed:'bought',drinked:'drank',maked:'made',taked:'took',sleeped:'slept',meeted:'met',comed:'came',runned:'ran',writed:'wrote',feeled:'felt',leaved:'left'};return whole(m,mp[m[0].toLowerCase()],'Bu fiil düzensiz, -ed almaz. Geçmiş hali ne?')});
 add('be',new RegExp(`\\b(was|were|am|is|are) (${alt(PAST)}|${alt(IRR).split('|').map(b=>IRR[b]).filter(x=>!/^(made|found|lost|told|said|taught|brought|spent|paid|sent|broke|left|bought|had|got|understood|won|met|felt|thought)$/.test(x)).join('|')})\\b`,'gi'),(m,c)=>{const v=m[2].toLowerCase();const b=BACK[v]||v;if(/^(open|close|run|need|love|like|work|look|play|start|finish|clean|cook|help|use|dance|walk|visit|call|chat|study)$/.test(b)&&!/\b(i|we|they|he|she)\s*$/i.test(c.s.slice(0,m.index)))return null;if(v==='clean'||v==='open'||v==='close'||v==='like')return null;
   return {a:0,b:m[0].length,fix:ctx.past?PAST[b]:b,q:`“${m[1]}” ile “${m[2]}” yan yana gelmiş. Hangisi gereksiz?`}});
 add('to',new RegExp(`\\b(go|goes|went|walked|came|come|drove|ran) (the )?(${PL})\\b`,'gi'),m=>{const p=m[3].toLowerCase();const th=m[2]||new RegExp('^('+WANT_THE+')$').test(p)?'the ':/^(restaurant|cafe|café)$/.test(p)?'a ':'';return whole(m,`${m[1]} to ${th}${m[3]}`,'Nereye gittin? Fiille yer arasında küçük bir kelime eksik.')});
 add('to',/\b(go|goes|went|came|come|walked|got|returned|arrived) (to|at) home\b/gi,m=>whole(m,m[1]+' home','“home” zaten “eve” demek. Hangi kelime fazla?'));
 add('edat',/\b(listen|listened|listening|listens) (music|a song|songs|the radio|a podcast|podcasts)\b/gi,m=>whole(m,`${m[1]} to ${m[2]}`,'Türkçede “müzik dinlemek”. “listen” ise araya bir edat ister.'));
 add('edat',/\b(with|by the) (bus|car|train|taxi|metro|ferry|plane|bike)\b(?! (?:stop|station|chases?|park|door|window|driver|lane|keys?))/gi,(m,c)=>/^with$/i.test(m[1])||/by the/i.test(m[1])?whole(m,'by '+m[2],'“Otobüsle” derken hangi edat kullanılır?'):null);
 add('edat',/\b(in|at) (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi,m=>whole(m,'on '+m[2][0].toUpperCase()+m[2].slice(1),'Gün adlarının önüne hangi edat gelir?'));
 add('edat',/\b(in|on|at) (morning|evening|afternoon)\b(?! (?:traffic|classes|lessons|light))/gi,m=>whole(m,'in the '+m[2],'“Sabahleyin” üç kelimeyle söylenir: in … morning'));
 add('edat',/\bin (home|night)\b/gi,m=>whole(m,'at '+m[1],`“${m[1]}” hangi edatla gider?`));
 add('art',new RegExp(`\\b(watch|watched|eat|ate|read|had|have|has|took|take|bought|buy|made|saw|drove|is|was|on|under|next to|near|in|see|got) (?:(nice|good|small|big|new|old|great|funny|long|difficult|beautiful|comfortable) )?(${CN})\\b(?! (?:shops?|games?|room|station|stop|table|project|lessons?|food|music|time|tickets?|equipment|factories|parks|chases|skills|screens?))`,'gi'),(m,c)=>{
   if(/^(in|had|have|has|on)$/i.test(m[1])&&/^(bed|pizza|cake)$/i.test(m[3])&&!m[2])return null;
   const pre=/^(on|under|next to|near|in)$/i.test(m[1]);const np=(m[2]?m[2]+' ':'')+m[3];
   return ({a:m[1].length+1,b:m[0].length,fix:(pre?'the ':an(np.toLowerCase()))+np,q:`Kaç tane “${m[3]}”? İsmin önünde küçük bir kelime eksik.`})});
 add('art',/\b(there is|there was|it is|it's|it was) (?:(nice|good|small|big|new|old|great|funny|long|difficult|beautiful) )?(film|movie|book|exam|table|bed|desk|sofa|garden|balcony|kitchen|window|computer|lamp|chair|cat|dog|room|house|flat|day|park|cafe|café|shop|bakery|school)\b(?! (?:shop|games?|room|station))/gi,m=>{const np=(m[2]?m[2]+' ':'')+m[3];return {a:m[1].length+1,b:m[0].length,fix:an(np.toLowerCase())+np,q:`“${m[3]}” tekil ve sayılabilir. Önüne ne gelir?`}});
 add('art',new RegExp(`\\bto (${WANT_THE})\\b`,'gi'),(m,c)=>/^[A-Z]/.test(m[1])||/^(park|shop)$/i.test(m[1])&&!/\b(go|goes|went|going|walk|walked|come|came|run|ran|drive|drove|get|got|way) $/i.test(c.s.slice(0,m.index))||/^ caf/i.test(c.s.slice(m.index+m[0].length))?null:({a:3,b:m[0].length,fix:'the '+m[1],q:`Hangi ${m[1]}? İsmin önünde küçük bir kelime eksik.`}));

 /* cümlecik başındaki özne: "I on the ferry", "she tired", "he go", "I goes", "he don't" */
 const BAS="(^|[,;] |\\b(?:and|but|because|so|when|if|that) )";
 add('beyok',new RegExp(BAS+"(i|he|she|it|we|they|you) ((?:not |very |so |really |too )?(?:on (?:the|a|my) |in (?:the|a|my) |at (?:home|school|work|the) |from |happy|sad|hungry|thirsty|tired|busy|late|ready|sick|ill|bored|excited|nervous|afraid|lost|angry|young|sorry|here|there|a student|students|(?!bring|sing|ring|cling|swing|sting|fling)[a-z]{2,}ing)\\b|(?:not |very |so |really |too )?(?:on (?:the|a|my) |in (?:the|a|my) |at the |from ))",'gi'),(m,c)=>{
   if(/^lost$/i.test(m[3])||/\b(between|for|with|than|as|saw|see|hear|heard|let|make|made)\b[^,;]*$/i.test(c.s.slice(0,m.index))||/\?\s*$/.test(c.s)&&m[1]==='')return null;
   const p=m[2].toLowerCase(),gec=ctx.past||/\b(yesterday|ago|last (?:night|week|year))\b/i.test(c.s)||/young/i.test(m[3]);const b=gec?(/^(i|he|she|it)$/.test(p)?'was':'were'):p==='i'?'am':/^(he|she|it)$/.test(p)?'is':'are';
   return {a:m[1].length,b:m[0].replace(/ +$/,'').length,fix:m[2]+' '+b+' '+m[3].trim(),q:`“${m[2]}” ile “${m[3].trim()}” arasında küçük bir kelime eksik.`}});
 const GEN=()=>!ctx.past;const gecS=s=>/\b(yesterday|ago|last (?:night|week|year|month)|did|didn't|suggest|recommend|insist)\b/i.test(s);
 add('kisi',new RegExp(BAS+`(he|she|it) (${alt(PAST)})\\b`,'gi'),(m,c)=>!GEN()||gecS(c.s)||/\?\s*$/.test(c.s)||/\b(can|could|will|would|should|must|may|might|does|to|let|make|made|help|and)\b/i.test(c.s.slice(0,m.index+m[1].length))?null:({a:m[1].length+m[2].length+1,b:m[0].length,fix:third(m[3].toLowerCase()),q:`“${m[2]}” tek kişi. Fiilin sonuna ne gelir?`}));
 add('kisi',new RegExp(BAS+`(i|we|they|you) (${alt(BASE3)})\\b`,'gi'),(m,c)=>!GEN()||/\bone of\b/i.test(c.s)?null:({a:m[1].length+m[2].length+1,b:m[0].length,fix:BASE3[m[3].toLowerCase()],q:`“${m[2]}” ile fiil ek alır mı?`}));
 add('kisi',new RegExp(BAS+"(he|she|it) (don't|do not)\\b",'gi'),m=>({a:m[1].length+m[2].length+1,b:m[0].length,fix:/'/.test(m[3])?"doesn't":'does not',q:`“${m[2]}” ile don’t mu, doesn’t mı?`}));
 add('kisi',new RegExp(`\\b(doesn't|does not|don't|do not|does (?:he|she|it)) (${alt(BASE3)})\\b`,'gi'),m=>({a:m[0].length-m[2].length,b:m[0].length,fix:BASE3[m[2].toLowerCase()],q:`“${m[1]}” eki zaten üstüne aldı. Fiil nasıl kalmalı?`}));
 add('be',/\b(i am|i'm|we are|they are|he is|she is) agree\b/gi,m=>whole(m,`${m[1].replace(/'m| am| are| is/i,'')} ${/^(he|she)/i.test(m[1])?'agrees':'agree'}`,'“agree” zaten bir fiil. Hangi kelime fazla?'));
 add('fiil',/\bvery (like|love|want|enjoy)\b/gi,m=>whole(m,'really '+m[1],'“very” sıfatın önüne gelir. Fiilin önünde ne kullanılır?'));
 add('ozne',/^(was|were|is|are|went|had|ate|came|played|watched|studied|felt|bought|met|woke|got|has|have)\b(?! you\b| your\b| there\b| it\b| he\b| she\b| they\b| we\b| i\b)/gi,(m,c)=>/\?\s*$/.test(c.s)||/^have (fun|a |some|another)/i.test(c.s)?null:({a:0,b:m[0].length,fix:(/^(is|has)$/i.test(m[0])?'It ':/^are$/i.test(m[0])?'They ':/^were$/i.test(m[0])?'We ':'I ')+m[0].toLowerCase(),q:'Kim? Ya da ne? Cümlenin başında özne yok.'}));
 add('ozne',/\b(because|but|so) (was|were|is|are|went|had|felt)\b(?! (?:you|there|it|he|she|they|we|i)\b)/gi,m=>({a:0,b:m[0].length,fix:`${m[1]} ${/^(is)$/i.test(m[2])?'it':/^(are|were)$/i.test(m[2])?'they':'I'} ${m[2]}`,q:`“${m[1]}” sonrası yeni bir cümle başlıyor. Öznesi kim?`}));
 add('cogul',/\b(people|friends|children|parents|students|we|they|you) (was|is|has)\b/gi,(m,c)=>/\b(one|some|any|each) of (my |the )?$|how many $/i.test(c.s.slice(0,m.index))?null:({a:m[0].length-m[2].length,b:m[0].length,fix:{was:'were',is:'are',has:'have'}[m[2].toLowerCase()],q:`“${m[1]}” tek kişi mi, birden fazla mı? Fiil ona uymalı.`}));
 add('cogul',/\bthere (is|was) (many|two|three|four|five|a lot of (?:people|shops|books|students|cars|trees|chairs|cafes)|some (?:people|books|shops|trees|chairs|friends))\b/gi,m=>({a:6,b:6+m[1].length,fix:/is/i.test(m[1])?'are':'were',q:'Arkasından gelen isim çoğul. Fiil ne olmalı?'}));
 add('cogul',/\b(two|three|four|five|many|six) (book|friend|room|chair|table|window|film|movie|shop|student|hour|exam|sister|brother|cat|dog|tree|lesson|question)\b(?! (?:clubs?|tables?|numbers?|shops?|owners?|marks?))/gi,m=>({a:m[0].length-m[2].length,b:m[0].length,fix:m[2]+'s',q:`“${m[1]}” dedin. İsim nasıl biter?`}));
 add('say',/\b(homeworks|informations|advices|furnitures|a homework|an information|a furniture|an advice)\b/gi,m=>whole(m,m[0].toLowerCase().replace(/^an? /,'').replace(/s$/,''),'Bu isim İngilizcede sayılmaz. Nasıl yazılır?'));
 add('fiil',/\b(make|made|making|makes) (my |the |our |some )?(homework|homeworks|sports?|shopping)\b/gi,m=>{const d={make:'do',made:'did',making:'doing',makes:'does'}[m[1].toLowerCase()];return whole(m,`${d} ${m[2]||(/shopping/i.test(m[3])?'the ':/sport/i.test(m[3])?'some ':'my ')}${m[3].replace(/homeworks/i,'homework').replace(/sports/i,'sport')}`,'“make” mi, “do” mu? Ortaya yeni bir şey çıkmıyor.')});
 add('fiil',/\b(opened|closed) the (tv|light|lights|computer|music)\b/gi,m=>whole(m,`turned ${/opened/i.test(m[1])?'on':'off'} the ${m[2]}`,'Türkçede “ışığı açmak”. İngilizcede açılıp kapanan cihazlara ne denir?'));
 add('buyuk',/(^|\s)i(?=[\s'])/g,m=>({a:m[1].length,b:m[1].length+1,fix:'I',q:'“ben” anlamındaki kelime nasıl yazılır?'}));
 add('buyuk',/^[a-hj-z]/g,m=>({a:0,b:1,fix:m[0].toUpperCase(),q:'Cümlenin ilk harfine bak.'}));
 return L}
const ORDER=['did','beyok','kisi','be','ozne','to','fiil','say','edat','art','cogul','gecmis','buyuk'];
function split(t){return (t.replace(/[’‘]/g,"'").replace(/\b([A-Z])\.(?=\s?[A-Z]\.)/g,'$1\u2024').replace(/(\u2024\s?[A-Z])\.(?=\s+[a-z])/g,'$1\u2024').match(/[^.!?\n]+[.!?]*/g)||[]).map(s=>s.replace(/\u2024/g,'.').trim()).filter(s=>/[a-z]/i.test(s))}
function inspect(sent,ctx){
 const s=sent.replace(/[’‘]/g,"'");let F=[];
 for(const [k,re,fn] of rules(ctx)){re.lastIndex=0;let m;while((m=re.exec(s))){const r=fn(m,{s});if(r&&s.slice(m.index+r.a,m.index+r.b)!==r.fix)F.push({k,a:m.index+r.a,b:m.index+r.b,fix:r.fix,q:r.q});if(!m[0].length)re.lastIndex++}}
 F.sort((x,y)=>ORDER.indexOf(x.k)-ORDER.indexOf(y.k));const out=[];
 for(const f of F)if(!out.some(o=>f.a<o.b&&o.a<f.b))out.push(f);
 return out.sort((x,y)=>x.a-y.a)}
function apply(s,F){let o=s.replace(/[’‘]/g,"'");for(const f of [...F].sort((a,b)=>b.a-a.a))o=o.slice(0,f.a)+f.fix+o.slice(f.b);return o[0].toUpperCase()+o.slice(1)}
const norm=s=>String(s||'').toLowerCase().replace(/[’‘`´]/g,"'").replace(/\bcan't\b/g,'cannot').replace(/\bwon't\b/g,'will not').replace(/n't\b/g,' not').replace(/\bi'm\b/g,'i am').replace(/'re\b/g,' are').replace(/\bit's\b/g,'it is').replace(/\bthere's\b/g,'there is').replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim();
/* kelime hizalama: hedefte hangi kelime kaçtı */
function align(target,given){const T=target.replace(/[.,!?]/g,'').split(' '),t=T.map(norm),g=norm(given).split(' ').filter(Boolean),n=t.length,m=g.length;
 const D=Array.from({length:n+1},()=>Array(m+1).fill(0));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)D[i][j]=t[i]===g[j]?1+D[i+1][j+1]:Math.max(D[i+1][j],D[i][j+1]);
 let i=0,j=0;const o=[];while(i<n){if(j<m&&t[i]===g[j]){o.push([T[i],1]);i++;j++}else if(j<m&&D[i][j+1]>D[i+1][j])j++;else{o.push([T[i],0]);i++}}return o}
const LINK=['because','so','but','then','after','before','when','while','first','finally','also','although','later'];
function stats(t){const w=(t.toLowerCase().match(/[a-z']+/g)||[]);return {words:w.length,uniq:new Set(w).size,links:LINK.filter(l=>w.includes(l)),sents:split(t).length}}
R.OS={KIND,split,inspect,apply,norm,align,stats,LINK};
})(typeof window!=='undefined'?window:globalThis);
