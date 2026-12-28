/* Konuşmaların kişileri ve dinleme sahnesi */
'use strict';
const KISI={Elif:['#f3c9a5','#4a2c20','uzun','#e2572f'],Tom:['#f6d3b3','#c98a3c','kisa','#2b70ef'],Maria:['#d99e73','#2a1a16','topuz','#d6418f'],Kenji:['#f2cda4','#1d1d26','kakul','#0c8f83'],'Ms Clark':['#f7dcc4','#9aa3b5','kup','#7b61e8'],Lena:['#f8dcc2','#e8b84f','uzun','#0b86b8'],Grace:['#8d5a3b','#20140f','kivir','#ffb81f'],'Görevli':['#e2ac80','#3b2a22','sapka','#1d2742']};
/* ad: listedeki kişi ya da 'siz' */
function kisi(ad,boy=120){const[t,s,b,g]=KISI[ad]||['#f3c9a5','#5b6b8c','kisa','#36b85c'],C='#1d2742',K=`stroke="${C}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
 const arka={uzun:`<path d="M27 52c0-26 14-38 33-38s33 12 33 38v36H27z" fill="${s}" ${K}/>`,kup:`<path d="M26 52c0-25 14-37 34-37s34 12 34 37v18H26z" fill="${s}" ${K}/>`,topuz:`<circle cx="60" cy="13" r="11" fill="${s}" ${K}/>`,kivir:`<path d="M24 58c-6-8-3-16 3-19-1-9 6-15 13-14 3-8 13-11 20-7 7-4 17-1 20 7 7-1 14 5 13 14 6 3 9 11 3 19-4 6-9 8-14 8H38c-5 0-10-2-14-8z" fill="${s}" ${K}/>`}[b]||'';
 const on={uzun:'M33 48c2-19 13-26 27-26s25 7 27 26c-9-2-19-7-25-15-6 9-18 14-29 15z',kup:'M33 47c1-17 12-25 27-25s26 8 27 25c-8 0-14-4-17-10-9 7-24 10-37 10z',topuz:'M33 47c1-17 12-25 27-25s26 8 27 25c-6-9-16-13-27-13s-21 4-27 13z',kisa:'M32 48c-3-20 9-30 27-30 19 0 31 10 29 30-4-3-6-8-7-13-12 3-26 3-39-2-4 4-7 9-10 15z',kakul:'M32 49c-3-21 10-31 28-31s31 10 28 31l-6-9-7 7-8-8-9 8-9-8-8 8z',kivir:'M34 45c3-13 13-18 26-18s23 5 26 18c-8-6-17-8-26-8s-18 2-26 8z',sapka:'M31 40c0-16 13-23 29-23s29 7 29 23c-18-5-40-5-58 0z'}[b];
 return`<svg class="kisi" width="${boy}" height="${boy}" viewBox="0 0 120 120" aria-hidden="true">${arka}<path d="M20 122c0-24 16-35 40-35s40 11 40 35z" fill="${g}" ${K}/><path d="M50 78h20v12c0 7-20 7-20 0z" fill="${t}" ${K}/><rect x="32" y="26" width="56" height="60" rx="27" fill="${t}" ${K}/>
 <path d="${on}" fill="${b==='sapka'?g:s}" ${K}/>${b==='sapka'?`<path d="M28 41c20-7 44-7 64 0" fill="none" stroke="#ffc83d" stroke-width="5" stroke-linecap="round"/>`:''}
 <g class="goz"><circle cx="49" cy="55" r="4" fill="${C}"/><circle cx="71" cy="55" r="4" fill="${C}"/></g>${b==='kup'?`<g fill="none" stroke="${C}" stroke-width="3"><circle cx="49" cy="55" r="9"/><circle cx="71" cy="55" r="9"/><path d="M58 55h4"/></g>`:''}
 <path d="M53 70q7 6 14 0" class="gul" fill="none" stroke="${C}" stroke-width="3.500" stroke-linecap="round"/><ellipse class="agiz2" cx="60" cy="71" rx="7" ry="5" fill="${C}"/></svg>`}

/* Konuşma çalar. sinir: quizde en çok kaç kez; her(i): kaçıncı satır; metin: konuşan satırı göster */
function kaset(n,Z,{sinir,her,metin}={}){let i=0,no=0,calan=false,say=0;const ad=[...new Set(Z.map(z=>z[0]))];
 const d=el(`<div class="kaset ${metin?'metinli':''}"><div class="salon">${ad.map(a=>`<figure data-ad="${esc(a)}">${kisi(a,132)}<figcaption>${esc(a)}</figcaption></figure>`).join('')}<div class="dalga" aria-hidden="true">${'<i></i>'.repeat(9)}</div>${metin?'<p class="satiryaz" lang="en"></p>':''}</div>
 <div class="calar">${sinir?'':`<button class="kare" data-o aria-label="Önceki cümle">${IK.bas}</button>`}<button class="ana">${IK.oyna}Dinle</button>${sinir?'':`<button class="kare" data-s aria-label="Sonraki cümle">${IK.son}</button>`}<div class="cizgi">${Z.map((z,j)=>`<button style="flex:${z[1].length}" ${sinir?'disabled':''} aria-label="${j+1}. cümle"><i></i></button>`).join('')}</div>${hizBtn()}</div></div>`);
 const b=$('.ana',d),C=$$('.cizgi button',d),Y=$('.satiryaz',d);
 const goster=()=>{C.forEach((x,j)=>x.className=j<i?'gecti':j===i&&calan?'an':'');$$('figure',d).forEach(f=>f.classList.toggle('konusuyor',calan&&Z[i]?.[0]===f.dataset.ad))};
 const oynat=async()=>{const m=++no;calan=true;b.innerHTML=IK.dur+'Durdur';if(sinir)b.disabled=true;
  for(;i<Z.length;i++){goster();her?.(i);let y;if(Y){Y.innerHTML=altyazi(Z[i][1]);y=yurut(Y)}const ok=await SES.cal(n,'en',Z[i][1],{her:y});if(m!==no)return;if(!ok&&!(SES.bozuk&&0)){calan=false;goster();b.disabled=false;b.innerHTML=IK.oyna+(sinir?'Dinle':'Sürdür');if(sinir&&i===0)return;if(!sinir)return}await bekle(300/SES.hiz);if(m!==no)return}
  calan=false;i=Z.length;goster();i=0;her?.(-1);say++;b.disabled=!!sinir&&say>=sinir;b.innerHTML=IK.oyna+(sinir?(say<sinir?'Bir kez daha dinle':'Dinleme hakkı bitti'):'Yeniden dinle');d.dispatchEvent(new CustomEvent('dinlendi'))};
 b.onclick=()=>{if(calan&&!sinir){no++;SES.sus();calan=false;goster();b.innerHTML=IK.oyna+'Sürdür';return}if(sinir&&say>=sinir)return;oynat()};
 const git=j=>{i=Math.max(0,Math.min(Z.length-1,j));oynat()};
 if(!sinir){$('[data-o]',d).onclick=()=>git(calan&&SES.an&&SES.oran()>.35?i:i-1);$('[data-s]',d).onclick=()=>git(i+1);C.forEach((x,j)=>x.onclick=()=>git(j))}
 d.git=git;return d}
