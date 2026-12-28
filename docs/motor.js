/* Altmış: durum, ses çalar, konuşma tanıma, soru bileşeni */
'use strict';
const $=(s,k=document)=>k.querySelector(s),$$=(s,k=document)=>[...k.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const el=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
const karis=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const gunStr=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const gunEkle=(s,n)=>{const[y,m,d]=s.split('-').map(Number);return gunStr(new Date(y,m-1,d+n))};
const tarih=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'})};
/* [[İngilizce]] işaretlerini göster */
const ing=t=>esc(t).replace(/\[\[(.+?)\]\]/g,'<b lang="en">$1</b>');

/* ---- kayıt ---- */
const ANAHTAR='altmis:v1';
const BOS=()=>({v:1,gun:{},kel:{},hata:[],sure:{}});
let S=BOS();try{S=Object.assign(BOS(),JSON.parse(localStorage.getItem(ANAHTAR)||'{}'))}catch(e){}
let kayitVar=true;
const kaydet=()=>{try{localStorage.setItem(ANAHTAR,JSON.stringify(S))}catch(e){kayitVar=false}};
const G=n=>S.gun[n]||(S.gun[n]={adim:{},puan:{}});
const TOPLAM=DERSLER.length;

/* ---- günün adımları: altmış dakika ---- */
const ADIM={acilis:['Açılış','Ödev kontrolü ve tekrar',5],ders:['Ders','Hoca tahtada anlatır, siz cevap verirsiniz',10],alis:['Alıştırma','Kuralı kullanın, sonra tahtayı siz doldurun',8],kelime:['Kelime','Günün kelimeleri: duyun, tanıyın, yazın',7],dinle:['Dinleme','Bir konuşmayı adım adım çözün',9],oku:['Okuma','Metni okuyun, cevabın yerini bulun',7],konus:['Konuşma','Sesli tekrar ve karşılıklı konuşma',7],yaz:['Yazma','Yazın, düzeltmeyi görün, yeniden yazın',7],quiz:['Quiz','Dil, dinleme ve okuma: yirmi soru',25]};
const NORMAL=['acilis','ders','alis','kelime','dinle','oku','konus','yaz'],SINAV=[['acilis',5],['ders',8],['kelime',5],['quiz',25],['konus',8],['yaz',9]];
const sinavMi=n=>n%5===0;
const adimlar=n=>sinavMi(n)?SINAV.map(([k,d])=>({k,ad:ADIM[k][0],ac:ADIM[k][1],dk:d})):NORMAL.map(k=>({k,ad:ADIM[k][0],ac:ADIM[k][1],dk:ADIM[k][2]}));
const bittiMi=n=>adimlar(n).every(a=>S.gun[n]?.adim[a.k]);
const siradaki=()=>{for(let n=1;n<=TOPLAM;n++)if(!bittiMi(n))return n;return null};

/* ---- ders verisi ---- */
const VERI={};window.GUN=(n,o)=>VERI[n]=o;
const yukle={};
function dersYukle(n){return yukle[n]||(yukle[n]=VERI[n]?Promise.resolve(VERI[n]):new Promise((ok,no)=>{const s=document.createElement('script');s.src=`gun/${String(n).padStart(2,'0')}.js?v=1798471955`;s.onload=()=>ok(VERI[n]);s.onerror=()=>{delete yukle[n];s.remove();no(new Error('ders'))};document.head.append(s)}))}

/* ---- ses: her günün kaydı tek dosyada, metinden konuma harita ---- */
const SES={el:new Audio(),harita:{},url:{},simdi:null,no:0,hiz:1,bozuk:false};
SES.el.preload='auto';
SES.hazirla=function(n){const k=String(n).padStart(2,'0');return SES['p'+n]||(SES['p'+n]=fetch(`ses/${k}.json?v=1798471955`).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{SES.harita[n]=j}).catch(()=>{delete SES['p'+n]}))};
SES.dosya=function(n,f){const k=`${String(n).padStart(2,'0')}${f}`;return SES.url[k]||(SES.url[k]=fetch(`ses/${k}.mp3?v=1798471955`).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(b.type.startsWith('audio')?b:new Blob([b],{type:'audio/mpeg'}))).catch(e=>{delete SES.url[k];throw e}))};
const NEFES='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
/* ilk dokunuşta ses öğesini aç (iOS) */
addEventListener('pointerdown',()=>{if(!SES.acik){SES.acik=1;if(!SES.el.src){SES.el.src=NEFES;SES.el.play().catch(()=>{})}}},{capture:true});
SES.sus=function(){SES.no++;SES.el.pause();try{speechSynthesis.cancel()}catch(e){}SES.bitir?.();SES.bitir=null;document.body.classList.remove('caliyor')};
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
/* tek parça çal; kayıt yoksa cihaz sesi */
SES.cal=async function(n,dil,metin,{hiz}={}){
 SES.sus();const no=SES.no;const h=hiz||SES.hiz;await SES.hazirla(n);if(no!==SES.no)return false;
 const y=SES.harita[n]?.[dil+'|'+metin.trim()];
 if(!y)return SES.cihaz(dil,metin,h);
 let u;try{u=await SES.dosya(n,y[0])}catch(e){return no===SES.no?SES.cihaz(dil,metin,h):false}
 if(no!==SES.no)return false;const a=SES.el;
 if(a.src!==u){a.src=u;await new Promise(r=>{if(a.readyState>=1)return r();a.onloadedmetadata=a.onerror=r;setTimeout(r,4000)});if(no!==SES.no)return false}
 a.playbackRate=h;a.preservesPitch=true;try{a.currentTime=y[1]}catch(e){}
 document.body.classList.add('caliyor');
 try{await a.play()}catch(e){SES.bozuk=e.name==='NotAllowedError';document.body.classList.remove('caliyor');return false}
 SES.bozuk=false;
 return new Promise(r=>{const son=y[1]+y[2];let bit=false;const bitir=ok=>{if(bit)return;bit=true;clearInterval(t);if(ok)a.pause();if(no===SES.no)document.body.classList.remove('caliyor');SES.bitir=null;r(ok)};
  const t=setInterval(()=>{if(no!==SES.no)return bitir(false);if(a.currentTime>=son||a.ended)bitir(true)},30);SES.bitir=()=>bitir(false)})};
SES.cihaz=function(dil,metin,h=1){return new Promise(r=>{if(!window.speechSynthesis)return r(false);const no=SES.no,u=new SpeechSynthesisUtterance(metin);u.lang=dil==='en'?'en-GB':'tr-TR';u.rate=.9*h;const v=speechSynthesis.getVoices().find(v=>v.lang.replace('_','-')===u.lang)||speechSynthesis.getVoices().find(v=>v.lang.startsWith(dil));if(v)u.voice=v;let b=0;const son=()=>{if(!b){b=1;r(no===SES.no)}};u.onend=u.onerror=son;SES.bitir=son;speechSynthesis.speak(u);setTimeout(son,2500+metin.length*110)})};
/* Türkçe–İngilizce karışık cümleyi sırayla söyle */
const parca=t=>t.split(/(\[\[.+?\]\])/).filter(p=>/[A-Za-zçğıöşüÇĞİÖŞÜ0-9]/.test(p)).map(p=>p.startsWith('[[')?['en',p.slice(2,-2).trim()]:['tr',p.replace(/^[\s.,:;!?)”"=…/]+/,'').replace(/[(“"]+\s*$/,'').replace(/[“”"()]/g,'').trim()]).filter(p=>/[A-Za-zçğıöşüÇĞİÖŞÜ0-9]/.test(p[1]));
SES.anlat=async function(n,t,her){for(const[d,x]of parca(t)){her?.(d,x);if(!await SES.cal(n,d,x))return false}return true};

/* ---- çalışma süresi: yalnız ders açık ve siz oradayken sayar ---- */
let sonHareket=Date.now(),dersAcik=false;
['pointerdown','keydown','scroll'].forEach(o=>addEventListener(o,()=>sonHareket=Date.now(),{passive:true,capture:true}));
setInterval(()=>{if(dersAcik&&!document.hidden&&(Date.now()-sonHareket<90000||document.body.classList.contains('caliyor')||KON.dinliyor)){const b=gunStr();S.sure[b]=(S.sure[b]||0)+5;kaydet()}},5000);

/* ---- konuşma tanıma ---- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const KON={var:!!SR,dinliyor:false};
KON.dinle=function(ara){return new Promise((ok,no)=>{if(!KON.var)return no('yok');SES.sus();const r=new SR();r.lang='en-GB';r.interimResults=true;r.maxAlternatives=3;let son=[],hata=null;KON.dur=()=>r.stop();
 r.onresult=e=>{son=[];let t='';for(const x of e.results){t+=x[0].transcript+' '}const l=e.results[e.results.length-1];son=[t.trim(),...[...l].slice(1).map(a=>a.transcript.trim())];ara?.(t.trim())};
 r.onerror=e=>hata=e.error;r.onend=()=>{KON.dinliyor=false;clearTimeout(z);if(hata==='not-allowed'||hata==='service-not-allowed'||hata==='audio-capture'){KON.var=false;no('izin')}else ok(son)};
 const z=setTimeout(()=>r.stop(),12000);try{r.start();KON.dinliyor=true}catch(e){clearTimeout(z);no('yok')}})};
/* bir cümleyi söylet: k içine kurar, bitince onBit(oran|null) */
function soylet(k,n,hedef,onBit){
 const d=el(`<div class="soylet"><p class="hedef" lang="en">${esc(hedef)}</p><div class="sira"><button class="ik" data-d>${IK.ses}Dinle</button><button class="ana" data-m>${IK.mik}Söyle</button><button class="ik" data-g>Yüksek sesle söyledim</button></div><p class="durum" role="status"></p></div>`);
 k.append(d);const m=$('[data-m]',d),du=$('.durum',d),h=$('.hedef',d);let bit=false;const son=o=>{if(!bit){bit=true;onBit(o)}};
 const guncel=()=>{m.hidden=!KON.var;$('[data-g]',d).className=KON.var?'sade':'ana'};guncel();
 $('[data-d]',d).onclick=()=>SES.cal(n,'en',hedef);
 $('[data-g]',d).onclick=()=>{du.textContent='Güzel. Kaydı bir kez daha dinleyip kendi sesinizle karşılaştırın.';son(null)};
 m.onclick=async()=>{if(KON.dinliyor)return KON.dur();m.classList.add('kayit');m.innerHTML=IK.mik+'Dinliyorum';du.textContent='';
  let r;try{r=await KON.dinle(t=>du.textContent=t)}catch(e){guncel();du.textContent='Mikrofon burada kullanılamıyor. Yüksek sesle söyleyip devam edin.'}
  m.classList.remove('kayit');m.innerHTML=IK.mik+'Yeniden söyle';if(!r)return;if(!r.length||!r[0]){du.textContent='Ses gelmedi. Mikrofona biraz daha yakın söyleyin.';return}
  let en=null,o=-1;for(const x of r){const a=OS.align(hedef,NORM(x)===NORM(hedef)?hedef:x);const q=a.filter(w=>w[1]).length/a.length;if(q>o){o=q;en=a}}
  h.innerHTML=en.map(([w,ok])=>`<span class="${ok?'':'kacti'}">${esc(w)}</span>`).join(' ');
  du.textContent=o>=.95?'Her kelime anlaşıldı.':o>=.7?'Anlaşıldı. Altı çizili kelimeyi bir daha deneyin.':'Altı çizili kelimeler anlaşılmadı. Kaydı dinleyip yeniden söyleyin.';if(o>=.7)son(o)};
 return d}

/* ---- simgeler ---- */
const ik=p=>`<svg class="sim" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const IK={ses:ik('<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'),mik:ik('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/>'),el:ik('<path d="M8 13V5.500a1.500 1.500 0 0 1 3 0V11m0-6.500a1.500 1.500 0 0 1 3 0V11m0-4.500a1.500 1.500 0 0 1 3 0V14c0 4-2.500 7-6 7-3 0-4.500-1.500-6-4.500L3.500 13c-.6-1.300 1.200-2.300 2.200-1.200L8 14"/>'),carpi:ik('<path d="M6 6l12 12M18 6L6 18"/>'),tik:ik('<path d="M5 12.500l4.500 4.500L19 7"/>'),dur:ik('<path d="M8 5v14M16 5v14"/>'),oyna:ik('<path d="M8 5l11 7-11 7z"/>'),geri:ik('<path d="M14 6l-6 6 6 6"/>'),tekrar:ik('<path d="M5 12a7 7 0 1 0 2.500-5.400M5 4v4h4"/>'),
 acilis:ik('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/>'),ders:ik('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 9h6M7 12h3M9 20l3-4 3 4"/>'),alis:ik('<path d="M4 7h4V4a2 2 0 0 1 4 0v3h5v5h1a2 2 0 0 1 0 4h-1v4H4z"/>'),kelime:ik('<rect x="4" y="7" width="12" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2M7.500 17l2.500-6 2.500 6M8.300 15h3.400"/>'),dinle:ik('<path d="M4 15v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.500" height="6.500" rx="2"/><rect x="16.500" y="14" width="4.500" height="6.500" rx="2"/>'),oku:ik('<path d="M12 6.500C10 5 7 4.500 3 4.500V18c4 0 7 .5 9 2 2-1.500 5-2 9-2V4.500c-4 0-7 .5-9 2zM12 6.500V20"/>'),konus:ik('<path d="M20 4H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h3v4l5-4h8a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1zM8 9h8M8 12.500h5"/>'),yaz:ik('<path d="M4 20l1-5L16.500 3.500a2.100 2.100 0 0 1 3 0l1 1a2.100 2.100 0 0 1 0 3L9 19zM14.500 5.500l4 4"/>'),quiz:ik('<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5M12 15v3M8 21h8M10 18h4"/>'),ev:ik('<path d="M4 11l8-7 8 7v9h-5.500v-5.500h-5V20H4z"/>'),kitap:ik('<path d="M5 4h14v16H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12"/>')};

/* ---- soru bileşeni ----
 tür: b boşluk, m seçmeli, s sırala, c çevir, d düzelt, t doğru/yanlış, y duy-yaz */
const dogruMetin=a=>a[0]==='b'?a[1].replace('___',a[2]).replace(/\s*\([^)]*\)$/,''):a[0]==='m'?a[2][0]:a[0]==='t'?(a[2]?'Doğru':'Yanlış'):a[0]==='s'?a[2]:a[0]==='y'?a[1]:a[2][0];
const BASLIK={m:'Doğru olanı seçin',t:'Doğru mu, yanlış mı?',b:'Boşluğu doldurun',s:'Kelimeleri sıraya dizin',c:'İngilizcesini yazın',d:'Bu cümlede bir hata var. Doğrusunu yazın',y:'Duyduğunuzu yazın'};
/* girişi kurar; oku() cevabı verir, dogru(v) denetler */
function soruKur(k,a,n,degisti){
 const t=a[0];let v='';const ver=x=>{v=x;degisti?.(v)};
 const kok=el(`<div class="soru tur-${t}">${BASLIK[t]?`<p class="yonerge">${BASLIK[t]}</p>`:''}</div>`);kok._a=a;k.append(kok);
 const giris=(ek='')=>{const i=el(`<input type="text" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Cevabınız" ${ek}>`);i.oninput=()=>ver(i.value.trim());return i};
 if(t==='m'||t==='t'){kok.append(el(`<p class="govde">${ing(a[1])}</p>`));const L=t==='t'?['Doğru','Yanlış']:karis(a[2]);const g=el('<div class="secenekler" role="group"></div>');L.forEach(x=>{const b=el(`<button class="sec" aria-pressed="false">${ing(x)}</button>`);b.onclick=()=>{$$('.sec',g).forEach(z=>z.setAttribute('aria-pressed',z===b));ver(x)};g.append(b)});kok.append(g)}
 else if(t==='b'){const[o,s]=a[1].split('___');const p=el('<p class="govde" lang="en"></p>');p.append(o);const i=giris(`style="width:${Math.max(5,a[2].length+3)}ch"`);p.append(i,s);kok.append(p)}
 else if(t==='s'){kok.append(el(`<p class="govde">${esc(a[1])}</p>`));const W=a[2].replace(/[.?!]$/,'').split(' ').map((w,i)=>i===0&&!/^I\b|^I'/.test(w)&&!/^(Tom|Maria|Elif|Kenji)/.test(w)?w[0].toLowerCase()+w.slice(1):w);const ust=el('<div class="dizi" aria-label="Cümleniz"></div>'),alt=el('<div class="havuz"></div>');let q;do q=karis(W);while(W.length>2&&q.join()===W.join());
  const tas=()=>ver([...ust.children].map(b=>b.textContent).join(' '));q.forEach(w=>{const b=el(`<button class="tas" lang="en">${esc(w)}</button>`);b.onclick=()=>{(b.parentNode===alt?ust:alt).append(b);tas()};alt.append(b)});kok.append(ust,alt)}
 else{if(t==='y'){const b=el(`<div class="sira"><button class="ana">${IK.ses}Dinle</button><button class="ik">Yavaş dinle</button></div>`);b.children[0].onclick=()=>SES.cal(n,'en',a[1]);b.children[1].onclick=()=>SES.cal(n,'en',a[1],{hiz:.7});kok.append(b);if(a[2])kok.append(el(`<p class="sonuk">${esc(a[2])}</p>`))}
  else kok.append(el(`<p class="govde" ${t==='d'?'lang="en"':''}>${esc(a[1])}</p>`));kok.append(giris('class="genis"'))}
 return{kok,oku:()=>v,odak:()=>$('input',kok)?.focus({preventScroll:true}),kilit:ok=>{$$('button.sec,button.tas,input',kok).forEach(x=>x.disabled=true);const h=dogruMetin(a);$$('.sec',kok).forEach(b=>{if(b.textContent===h.replace(/\[\[|\]\]/g,''))b.classList.add('dogru');else if(b.getAttribute('aria-pressed')==='true')b.classList.add('yanlis')});$$('input,.dizi',kok).forEach(x=>x.classList.add(ok?'dogru':'yanlis'))}}}
function dogruMu(a,v){switch(a[0]){case'b':return ESIT(v,[a[2]]);case'm':return v===a[2][0];case't':return v===(a[2]?'Doğru':'Yanlış');case's':return ESIT(v,[a[2]]);case'y':return ESIT(v,[a[1]]);default:return ESIT(v,a[2])}}
/* yanlış yazılan cümlede farkı göster */
function farkHTML(dogru,v){return OS.align(dogru,v||'').map(([w,ok])=>ok?esc(w):`<mark>${esc(w)}</mark>`).join(' ')}
const OVGU=['Doğru!','Çok güzel!','Aynen öyle!','Harika!'];let TUS=null;addEventListener('keydown',e=>TUS?.(e));
/* çekmece yükselince içerik altında kalmasın */
const altOlc=a=>document.documentElement.style.setProperty('--alt',(a?a.offsetHeight:88)+'px')||a&&$('.sec.dogru')?.scrollIntoView({block:'nearest'});
/* soru dizisi: yanlışlar sonda bir kez daha gelir */
function soruDizisi(k,n,L,{bitti,ilerle,yeniden=true,hataYaz=true,sesli=true}={}){
 k.closest('.evre')?.classList.toggle('sorulu',!k.parentNode.querySelector('.kaset'));let sira=L.map((a,i)=>({a,i,ilk:true})),x=0,ilkDogru=0;const top=L.length;
 const ciz=()=>{SES.sus();window.ILER?.(x/sira.length);if(x>=sira.length)return bitti({dogru:ilkDogru,top});
  const{a,ilk}=sira[x];ilerle?.(x/sira.length);k.innerHTML='';altOlc();const kutu=el(`<div class="tekli"><p class="sayac">${ilk?`${x+1} / ${top}`:'Yanlış yaptığınız soru, bir daha'}</p></div>`);k.append(kutu);
  const alt=el('<div class="cevap-alt"><div class="geri" role="status"></div><button class="ana buyuk" disabled>Kontrol et</button></div>'),b=$('button',alt),geri=$('.geri',alt);
  const q=soruKur(kutu,a,n,v=>b.disabled=!v);const gv=$('.govde',kutu);if(gv){const s=el(`<div class="qs">${dakik('n',92)}<div class="balonlu"></div></div>`);gv.before(s);$('.balonlu',s).append(gv)}k.append(alt);let kontrol=false;if(matchMedia('(min-width:800px)').matches)q.odak();if(a[0]==='y')SES.cal(n,'en',a[1]);
  const git=()=>{if(kontrol){x++;return ciz()}if(b.disabled)return;kontrol=true;const v=q.oku(),ok=dogruMu(a,v);q.kilit(ok);if(ok&&ilk)ilkDogru++;
   if(!ok){if(yeniden&&ilk)sira.push({a,i:sira[x].i,ilk:false});if(hataYaz&&ilk&&a[0]!=='y'&&a[0]!=='t')hataEkle(n,a)}
   const d=dogruMetin(a),yazili='bscdy'.includes(a[0]);geri.className='geri '+(ok?'iyi':'kotu');alt.classList.add('acik',ok?'iyi':'kotu');
   geri.innerHTML=`${dakik(ok?'mutlu':'uzgun',72)}<b>${ok?OVGU[ilkDogru%OVGU.length]:'Doğrusu şöyle:'}</b>${ok?'':`<span class="cev1" ${yazili?'lang="en"':''}>${yazili&&a[0]!=='b'?farkHTML(d,v):ing(d)}</span>`}${a[3]?`<span class="neden">${ing(a[3])}</span>`:''}`;
   if(sesli&&yazili&&a[0]!=='y')SES.cal(n,'en',d);b.textContent='Devam et';b.focus({preventScroll:true});altOlc(alt)};
  TUS=e=>{if(!kutu.isConnected||e.target.matches('input,textarea')||$('.perde'))return;const s=$$('.sec',kutu)[+e.key-1];if(s&&!s.disabled)s.click();else if(e.key==='Enter'&&!e.target.closest('button,a')){e.preventDefault();git()}};b.onclick=git;kutu.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();git()}}};
 ciz()}
function hataEkle(n,a){const id=n+'|'+a[1];const v=S.hata.find(h=>h.id===id);if(v){v.k=0;v.t=gunEkle(gunStr(),1)}else S.hata.push({id,n,a,k:0,t:gunEkle(gunStr(),1)});if(S.hata.length>120)S.hata.shift();kaydet()}
