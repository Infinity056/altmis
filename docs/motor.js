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
const BOS=()=>({v:1,gun:{},kel:{},hata:[],sure:{},ayar:{},rekor:0});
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
const siradaki=()=>{for(let n=S.ayar.bas||1;n<=TOPLAM;n++)if(!bittiMi(n))return n;return null};

/* ---- ders verisi ---- */
const VERI={};window.GUN=(n,o)=>VERI[n]=o;
const yukle={};
function dersYukle(n){return yukle[n]||(yukle[n]=VERI[n]?Promise.resolve(VERI[n]):new Promise((ok,no)=>{const s=document.createElement('script');s.src=`gun/${String(n).padStart(2,'0')}.js?v=1798567631`;s.onload=()=>ok(VERI[n]);s.onerror=()=>{delete yukle[n];s.remove();no(new Error('ders'))};document.head.append(s)}))}

/* ---- ses: her günün kaydı tek dosyada, metinden konuma harita ---- */
const SES={el:new Audio(),harita:{},url:{},simdi:null,no:0,hiz:1,bozuk:false};
SES.el.preload='auto';
SES.hazirla=function(n){if(!n)return Promise.resolve();const k=String(n).padStart(2,'0');return SES['p'+n]||(SES['p'+n]=fetch(`ses/${k}.json?v=1798567631`).then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{SES.harita[n]=j}).catch(()=>{delete SES['p'+n]}))};
SES.dosya=function(n,f){const k=`${String(n).padStart(2,'0')}${f}`;return SES.url[k]||(SES.url[k]=fetch(`ses/${k}.mp3?v=1798567631`).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(b.type.startsWith('audio')?b:new Blob([b],{type:'audio/mpeg'}))).catch(e=>{delete SES.url[k];throw e}))};
const NEFES='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
/* ilk dokunuşta ses öğesini aç (iOS) */
addEventListener('pointerdown',()=>{if(!SES.acik){SES.acik=1;if(!SES.el.src){SES.el.src=NEFES;SES.el.play().catch(()=>{})}}},{capture:true});
SES.sus=function(){SES.no++;SES.el.pause();try{speechSynthesis.cancel()}catch(e){}SES.an=null;SES.bitir?.();SES.bitir=null;document.body.classList.remove('caliyor')};
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
/* hız: 0,5x–2x, bütün kayıtlara uygulanır ve hatırlanır */
const HIZLAR=[.5,.75,1,1.25,1.5,1.75,2],hizYaz=h=>String(h).replace('.',',')+'x';
SES.hiz=HIZLAR.includes(S.ayar.hiz)?S.ayar.hiz:1;
SES.hizla=function(h){if(!HIZLAR.includes(h))return;SES.hiz=h;S.ayar.hiz=h;kaydet();if(SES.an)SES.el.playbackRate=h*SES.an.carpan;$$('[data-hizyaz]').forEach(b=>b.textContent=hizYaz(h));dispatchEvent(new Event('hiz'))};
/* tek parça çal; kayıt yoksa cihaz sesi. bas: 0–1 arası başlangıç, her(i): i. kelime söyleniyor */
SES.cal=async function(n,dil,metin,{hiz=1,bas=0,her}={}){
 SES.sus();const no=SES.no;metin=metin.trim();await SES.hazirla(n);if(no!==SES.no)return false;
 const y=SES.harita[n]?.[dil+'|'+metin],duz=metin.replace(/\[\[|\]\]/g,'');
 if(!y)return SES.cihaz(dil[0]==='e'?'en':'tr',duz,hiz*SES.hiz);
 let u;try{u=await SES.dosya(n,y[0])}catch(e){return no===SES.no?SES.cihaz(dil[0]==='e'?'en':'tr',duz,hiz*SES.hiz):false}
 if(no!==SES.no)return false;const a=SES.el;
 if(a.src!==u){a.src=u;await new Promise(r=>{if(a.readyState>=1)return r();a.onloadedmetadata=a.onerror=r;setTimeout(r,4000)});if(no!==SES.no)return false}
 a.preservesPitch=true;try{a.currentTime=y[1]+y[2]*bas}catch(e){}a.playbackRate=Math.min(16,hiz*SES.hiz);
 SES.an={metin,bas:y[1],sure:y[2],carpan:hiz};document.body.classList.add('caliyor');
 try{const c=a.play();c?.catch(()=>{});await Promise.race([c,bekle(4000)])}catch(e){if(no!==SES.no)return false;SES.bozuk=e.name==='NotAllowedError';SES.an=null;document.body.classList.remove('caliyor');return false}
 SES.bozuk=false;if(no!==SES.no)return false;const W=y[3];let w=-1;
 return new Promise(r=>{const son=y[1]+y[2];let bit=false;const bitir=ok=>{if(bit)return;bit=true;clearInterval(t);if(ok)a.pause();if(no===SES.no){document.body.classList.remove('caliyor');SES.an=null}SES.bitir=null;r(ok)};
  let sonT=-1,sonAn=performance.now(),durt=0;/* ses donarsa önce dürt, olmazsa sıradakine geç */
  const t=setInterval(()=>{if(no!==SES.no)return bitir(false);const su=performance.now();if(a.paused||a.currentTime!==sonT){sonT=a.currentTime;sonAn=su}else if(su-sonAn>2500){if(durt++)return bitir(true);sonAn=su;a.currentTime+=.02;a.play().catch(()=>{})}if(her&&W){const z=a.currentTime-y[1]+.04;let i=-1;while(i+1<W.length&&W[i+1]<=z)i++;if(i!==w)her(w=i)}if(a.currentTime>=son||a.ended)bitir(true)},30);SES.bitir=()=>bitir(false)})};
/* aynı yerden duraklat, sürdür; birkaç saniye ileri ya da geri */
SES.duraklat=function(){if(!SES.an)return false;SES.el.pause();document.body.classList.remove('caliyor');return true};
SES.surdur=async function(){if(!SES.an)return false;const no=SES.no;try{await SES.el.play();if(no===SES.no&&SES.an)document.body.classList.add('caliyor');return true}catch(e){return false}};
SES.atla=function(sn){const x=SES.an;if(!x)return false;const t=SES.el.currentTime-x.bas+sn;if(t>=x.sure)return SES.el.currentTime=x.bas+x.sure+.01,true;if(t<-1.5)return false;SES.el.currentTime=x.bas+Math.max(0,t);return true};
SES.oran=()=>SES.an?Math.max(0,Math.min(1,(SES.el.currentTime-SES.an.bas)/SES.an.sure)):0;
SES.sure=(n,dil,t)=>SES.harita[n]?.[dil+'|'+t.trim()]?.[2]||t.length/13;
SES.cihaz=function(dil,metin,h=1){return new Promise(r=>{if(!window.speechSynthesis)return r(false);const no=SES.no,u=new SpeechSynthesisUtterance(metin);u.lang=dil==='en'?'en-GB':'tr-TR';u.rate=.9*h;const v=speechSynthesis.getVoices().find(v=>v.lang.replace('_','-')===u.lang)||speechSynthesis.getVoices().find(v=>v.lang.startsWith(dil));if(v)u.voice=v;let b=0;const son=()=>{if(!b){b=1;r(no===SES.no)}};u.onend=u.onerror=son;SES.bitir=son;speechSynthesis.speak(u);setTimeout(son,2500+metin.length*110)})};
/* Türkçe–İngilizce karışık cümleyi sırayla söyle */
const parca=t=>t.split(/(\[\[.+?\]\])/).filter(p=>/[A-Za-zçğıöşüÇĞİÖŞÜ0-9]/.test(p)).map(p=>p.startsWith('[[')?['en',p.slice(2,-2).trim()]:['tr',p.replace(/^[\s.,:;!?)”"=…/]+/,'').replace(/[(“"]+\s*$/,'').replace(/[“”"()]/g,'').trim()]).filter(p=>/[A-Za-zçğıöşüÇĞİÖŞÜ0-9]/.test(p[1]));
SES.anlat=async function(n,t,her,o={}){await SES.hazirla(n);if(SES.harita[n]?.['mix|'+t.trim()])return SES.cal(n,'mix',t,{...o,her});for(const[d,x]of parca(t))if(!await SES.cal(n,d,x))return false;return true};
/* kelime kelime altyazı: her kelime ayrı bir .kw */
const altyazi=t=>{let ic=false;return t.trim().split(/\s+/).map(w=>{const b=w.includes('[[');if(b)ic=true;const h=`<span class="kw ${ic?'en':''}" ${ic?'lang="en"':''}>${esc(w.replace(/\[\[|\]\]/g,''))}</span>`;if(w.includes(']]'))ic=false;return h}).join(' ')};
const yurut=k=>{const L=$$('.kw',k);return i=>L.forEach((x,j)=>{x.classList.toggle('su',j===i);x.classList.toggle('oldu',j<i)})};

/* ---- kısa efektler: kayıt değil, tarayıcı üretir ---- */
let AC=null;const EFEKT={iyi:[[660,0,.09],[990,.08,.16]],kotu:[[230,0,.12],[185,.1,.18]],bitti:[[523,0,.1],[659,.1,.1],[784,.2,.1],[1047,.3,.28]],tik:[[880,0,.04]]};
function efekt(ad){if(S.ayar.efekt===false)return;try{AC||=new(window.AudioContext||window.webkitAudioContext)();AC.resume?.();const t0=AC.currentTime+.01;EFEKT[ad].forEach(([f,t,s])=>{const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t0+t);g.gain.linearRampToValueAtTime(.13,t0+t+.012);g.gain.exponentialRampToValueAtTime(.001,t0+t+s);o.connect(g).connect(AC.destination);o.start(t0+t);o.stop(t0+t+s+.02)})}catch(e){}}

/* ---- hız menüsü ---- */
const hizBtn=()=>`<button class="hizbtn" data-hiz aria-haspopup="true" aria-expanded="false" aria-label="Konuşma hızı"><b data-hizyaz>${HIZLAR.includes(SES.hiz)?hizYaz(SES.hiz):'1x'}</b></button>`;
addEventListener('click',e=>{const b=e.target.closest?.('[data-hiz]'),v=$('.hizmenu');if(v&&!e.target.closest('.hizmenu')){v.remove();$$('[data-hiz]').forEach(x=>x.setAttribute('aria-expanded',false));if(b)return}if(!b)return;
 const m=el(`<div class="hizmenu" role="group" aria-label="Konuşma hızı"><h3>Konuşma hızı</h3><div class="hizlar">${HIZLAR.map(h=>`<button data-h="${h}" aria-pressed="${h===SES.hiz}">${hizYaz(h)}</button>`).join('')}</div><label><input type="checkbox" ${S.ayar.efekt===false?'':'checked'}>Doğru ve yanlış sesleri</label></div>`);$$('[data-h]',m).forEach(x=>x.onclick=()=>{SES.hizla(+x.dataset.h);$$('[data-h]',m).forEach(z=>z.setAttribute('aria-pressed',z===x))});$('input',m).onchange=x=>{S.ayar.efekt=x.target.checked;kaydet();efekt('iyi')};
 $('#ek').append(m);b.setAttribute('aria-expanded',true);const R=b.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;m.style.left=Math.max(10,Math.min(innerWidth-w-10,R.left+R.width/2-w/2))+'px';m.style.top=(R.top>h+20?R.top-h-14:R.bottom+12)+'px'});
addEventListener('keydown',e=>{if(e.key==='Escape')$('.hizmenu')?.remove()});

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
 const d=el(`<div class="soylet"><p class="hedef" lang="en">${esc(hedef)}</p><div class="sira"><button class="ik" data-d>${IK.ses}Dinle</button><button class="ana" data-m>${IK.mik}Söyle</button><button class="ik" data-g>Yüksek sesle söyledim</button>${window.MediaRecorder&&navigator.mediaDevices?.getUserMedia?'<button class="sade" data-k>Kendimi kaydet</button>':''}</div><p class="durum" role="status"></p></div>`);
 k.append(d);const m=$('[data-m]',d),du=$('.durum',d),h=$('.hedef',d);let bit=false;const son=o=>{if(!bit){bit=true;onBit(o)}};
 const guncel=()=>{m.hidden=!KON.var;$('[data-g]',d).className=KON.var?'sade':'ana'};guncel();
 $('[data-d]',d).onclick=()=>SES.cal(n,'en',hedef);
 /* kaydı yalnız bu sayfada tutar: önce hoca, sonra siz */
 const kb=$('[data-k]',d);if(kb){let rec=null,url=null;kb.onclick=async()=>{if(rec)return rec.stop();SES.sus();let ak;kb.disabled=true;try{ak=await navigator.mediaDevices.getUserMedia({audio:true});kb.disabled=false}catch(e){kb.remove();du.textContent='Mikrofon burada kullanılamıyor.';return}
  const P=[];rec=new MediaRecorder(ak);rec.ondataavailable=e=>P.push(e.data);const z=setTimeout(()=>rec?.stop(),9000);rec.onstop=async()=>{clearTimeout(z);ak.getTracks().forEach(t=>t.stop());const tip=rec.mimeType;rec=null;if(!d.isConnected)return;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob(P,{type:tip}));kb.textContent='Yeniden kaydet';du.innerHTML='';const c=el('<button class="ik">Arka arkaya dinle</button>');c.onclick=async()=>{if(await SES.cal(n,'en',hedef)){await bekle(300);new Audio(url).play().catch(()=>{})}};du.append(c);sesIzi(d,n,hedef,new Blob(P,{type:tip}));son(null);c.click()};rec.start();kb.textContent='Kaydı bitir';du.textContent='Kaydediyor. Cümleyi söyleyin.'}}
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
const IK={kulak:ik('<path d="M7 10a5.500 5.500 0 0 1 11 0c0 3-2 4-3 5.500S14 19 12 20.500s-5 .5-5-2.500M10 10.500a2.500 2.500 0 0 1 5 0c0 2-2 2-2 4"/>'),raf:ik('<path d="M4 4v16h16M8 16v-4M12 16V8M16 16v-6M20 16V5"/>'),alet:ik('<path d="M3 8h6v8H3zM9 12h3M12 8h4v8h-4zM16 12h1M17 9h4v6h-4z"/>'),karma:ik('<path d="M3 7h4l10 10h4M18 14l3 3-3 3M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3"/>'),sokak:ik('<path d="M3 20V10l5-4 5 4v10M13 20V5h8v15M2 20h20M7 20v-5h2v5M16 9h2M16 13h2"/>'),ses:ik('<path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'),mik:ik('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21"/>'),el:ik('<path d="M8 13V5.500a1.500 1.500 0 0 1 3 0V11m0-6.500a1.500 1.500 0 0 1 3 0V11m0-4.500a1.500 1.500 0 0 1 3 0V14c0 4-2.500 7-6 7-3 0-4.500-1.500-6-4.500L3.500 13c-.6-1.300 1.200-2.300 2.200-1.200L8 14"/>'),carpi:ik('<path d="M6 6l12 12M18 6L6 18"/>'),tik:ik('<path d="M5 12.500l4.500 4.500L19 7"/>'),dur:ik('<path d="M8 5v14M16 5v14"/>'),ileri:ik('<path d="M10 6l6 6-6 6"/>'),bas:ik('<path d="M18 6l-8 6 8 6zM6 6v12"/>'),son:ik('<path d="M6 6l8 6-8 6zM18 6v12"/>'),g5:ik('<path d="M5 5v5h5M5.500 10a7.500 7.500 0 1 1-1 5"/>'),i5:ik('<path d="M19 5v5h-5M18.500 10a7.500 7.500 0 1 0 1 5"/>'),simsek:ik('<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>'),kart:ik('<rect x="3" y="7" width="13" height="13" rx="2"/><path d="M8 4h11a2 2 0 0 1 2 2v11"/>'),oyna:ik('<path d="M8 5l11 7-11 7z"/>'),geri:ik('<path d="M14 6l-6 6 6 6"/>'),tekrar:ik('<path d="M5 12a7 7 0 1 0 2.500-5.400M5 4v4h4"/>'),
 acilis:ik('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.400 1.400M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/>'),ders:ik('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 9h6M7 12h3M9 20l3-4 3 4"/>'),alis:ik('<path d="M4 7h4V4a2 2 0 0 1 4 0v3h5v5h1a2 2 0 0 1 0 4h-1v4H4z"/>'),kelime:ik('<rect x="4" y="7" width="12" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2M7.500 17l2.500-6 2.500 6M8.300 15h3.400"/>'),dinle:ik('<path d="M4 15v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.500" height="6.500" rx="2"/><rect x="16.500" y="14" width="4.500" height="6.500" rx="2"/>'),oku:ik('<path d="M12 6.500C10 5 7 4.500 3 4.500V18c4 0 7 .5 9 2 2-1.500 5-2 9-2V4.500c-4 0-7 .5-9 2zM12 6.500V20"/>'),konus:ik('<path d="M20 4H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h3v4l5-4h8a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1zM8 9h8M8 12.500h5"/>'),yaz:ik('<path d="M4 20l1-5L16.500 3.500a2.100 2.100 0 0 1 3 0l1 1a2.100 2.100 0 0 1 0 3L9 19zM14.500 5.500l4 4"/>'),quiz:ik('<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5M12 15v3M8 21h8M10 18h4"/>'),ev:ik('<path d="M4 11l8-7 8 7v9h-5.500v-5.500h-5V20H4z"/>'),kitap:ik('<path d="M5 4h14v16H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12"/>')};

/* ---- soru bileşeni ----
 tür: b boşluk, m seçmeli, s sırala, c çevir, d düzelt, t doğru/yanlış, y duy-yaz */
const dogruMetin=a=>a[0]==='b'?a[1].replace('___',a[2]).replace(/\s*\([^)]*\)$/,''):a[0]==='m'||a[0]==='k'?a[2][0]:a[0]==='t'?(a[2]?'Doğru':'Yanlış'):a[0]==='s'?a[2]:a[0]==='y'?a[1]:a[2][0];
const BASLIK={m:'Doğru olanı seçin',t:'Doğru mu, yanlış mı?',b:'Boşluğu doldurun',s:'Kelimeleri sıraya dizin',c:'İngilizcesini yazın',d:'Bu cümlede bir hata var. Doğrusunu yazın',y:'Duyduğunuzu yazın',k:'Hangisini duydunuz?',o:'Bu cümleyi olumsuz yapın',q:'Bu cümleyi soruya çevirin'};
/* girişi kurar; oku() cevabı verir, dogru(v) denetler */
function soruKur(k,a,n,degisti){
 const t=a[0];let v='';const ver=x=>{v=x;degisti?.(v)};
 const kok=el(`<div class="soru tur-${t}">${BASLIK[t]?`<p class="yonerge">${BASLIK[t]}</p>`:''}</div>`);kok._a=a;k.append(kok);
 const giris=(ek='')=>{const i=el(`<input type="text" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Cevabınız" ${ek}>`);i.oninput=()=>ver(i.value.trim());return i};
 if(t==='k'){const b=el(`<div class="sira"><button class="ana" aria-label="Dinle">${IK.ses}Dinle</button></div>`);b.firstChild.onclick=()=>SES.cal(n,a.dil,a[1]);const g=el('<div class="secenekler" role="group"></div>');karis(a[2]).forEach(x=>{const c=el(`<button class="sec" lang="en" aria-pressed="false">${esc(x)}</button>`);c.onclick=()=>{$$('.sec',g).forEach(z=>z.setAttribute('aria-pressed',z===c));ver(x)};g.append(c)});kok.append(b,g)}
 else if(t==='m'||t==='t'){kok.append(el(`<p class="govde">${ing(a[1])}</p>`));const L=t==='t'?['Doğru','Yanlış']:karis(a[2]);const g=el('<div class="secenekler" role="group"></div>');L.forEach(x=>{const b=el(`<button class="sec" aria-pressed="false">${ing(x)}</button>`);b.onclick=()=>{$$('.sec',g).forEach(z=>z.setAttribute('aria-pressed',z===b));ver(x)};g.append(b)});kok.append(g)}
 else if(t==='b'){const[o,s]=a[1].split('___');const p=el('<p class="govde" lang="en"></p>');p.append(o);const i=giris(`style="width:${Math.max(5,a[2].length+3)}ch"`);p.append(i,s);kok.append(p)}
 else if(t==='s'){kok.append(el(`<p class="govde">${esc(a[1])}</p>`));const W=a[2].replace(/[.?!]$/,'').split(' ').map((w,i)=>i===0&&!/^I\b|^I'/.test(w)&&!/^(Tom|Maria|Elif|Kenji)/.test(w)?w[0].toLowerCase()+w.slice(1):w);const ust=el('<div class="dizi" aria-label="Cümleniz"></div>'),alt=el('<div class="havuz"></div>');let q;do q=karis(W);while(W.length>2&&q.join()===W.join());
  const tas=()=>ver([...ust.children].map(b=>b.textContent).join(' '));q.forEach(w=>{const b=el(`<button class="tas" lang="en">${esc(w)}</button>`);b.onclick=()=>{(b.parentNode===alt?ust:alt).append(b);tas()};alt.append(b)});kok.append(ust,alt)}
 else{if(t==='y'){const b=el(`<div class="sira"><button class="ana">${IK.ses}Dinle</button><button class="ik">Yavaş dinle</button></div>`);b.children[0].onclick=()=>SES.cal(n,'en',a[1]);b.children[1].onclick=()=>SES.cal(n,'en',a[1],{hiz:.7});kok.append(b);if(a[2])kok.append(el(`<p class="sonuk">${esc(a[2])}</p>`))}
  else kok.append(el(`<p class="govde" ${'doq'.includes(t)?'lang="en"':''}>${esc(a[1])}</p>`));const g=giris('class="genis"');kok.append(g);if('coq'.includes(t))kutuKur(kok,a,g,ver)}
 return{kok,oku:()=>v,odak:()=>$('input',kok)?.focus({preventScroll:true}),kilit:ok=>{$('.kutubtn',kok)?.remove();$$('button.sec,button.tas,input',kok).forEach(x=>x.disabled=true);const h=dogruMetin(a);$$('.sec',kok).forEach(b=>{if(b.textContent===h.replace(/\[\[|\]\]/g,''))b.classList.add('dogru');else if(b.getAttribute('aria-pressed')==='true')b.classList.add('yanlis')});$$('input,.dizi',kok).forEach(x=>x.classList.add(ok?'dogru':'yanlis'))}}}
/* çeviride yazmak yerine kelime kutularıyla kurma */
function kutuKur(kok,a,g,ver){const b=el('<button class="sade kutubtn"></button>');let K=null;const ciz=()=>{const ac=!!S.ayar.kutu;b.textContent=ac?'Klavyeyle yaz':'Kelime kutularıyla kur';g.hidden=ac;K?.remove();K=null;ver('');g.value='';if(!ac)return;
  const W=a[2][0].replace(/[.?!]$/,'').split(' '),cel=['am','is','are','not','the','a','my','do','does','he','she'].filter(x=>!W.some(w=>w.toLowerCase()===x));K=el('<div><div class="dizi" aria-label="Cümleniz"></div><div class="havuz"></div></div>');const[u,h]=K.children;karis([...W,...karis(cel).slice(0,2)]).forEach(w=>{const t=el(`<button class="tas" lang="en">${esc(w)}</button>`);t.onclick=()=>{(t.parentNode===h?u:h).append(t);efekt('tik');ver([...u.children].map(x=>x.textContent).join(' '))};h.append(t)});b.before(K)};
 b.onclick=()=>{S.ayar.kutu=!S.ayar.kutu;kaydet();ciz()};kok.append(b);if(S.ayar.kutu)ciz();else b.textContent='Kelime kutularıyla kur'}
function dogruMu(a,v){switch(a[0]){case'b':return ESIT(v,[a[2]]);case'm':case'k':return v===a[2][0];case't':return v===(a[2]?'Doğru':'Yanlış');case's':return ESIT(v,[a[2]]);case'y':return ESIT(v,[a[1]]);default:return ESIT(v,a[2])}}
/* yanlış yazılan cümlede farkı göster */
function farkHTML(dogru,v){return OS.align(dogru,v||'').map(([w,ok])=>ok?esc(w):`<mark>${esc(w)}</mark>`).join(' ')}
const OVGU=['Doğru!','Çok güzel!','Aynen öyle!','Harika!'];let TUS=null;addEventListener('keydown',e=>TUS?.(e));
/* çekmece yükselince içerik altında kalmasın */
const altOlc=a=>document.documentElement.style.setProperty('--alt',(a?a.offsetHeight:88)+'px')||a&&$('.sec.dogru')?.scrollIntoView({block:'nearest'});
/* soru dizisi: yanlışlar sonda bir kez daha gelir */
function soruDizisi(k,n,L,{bitti,ilerle,yeniden=true,hataYaz=true,sesli=true,cevap=null}={}){
 k.closest('.evre')?.classList.toggle('sorulu',!k.parentNode.querySelector('.kaset'));let sira=L.map((a,i)=>({a,i,ilk:true})),x=0,ilkDogru=0;const top=L.length;
 const ciz=()=>{SES.sus();window.ILER?.(x/sira.length);if(x>=sira.length)return bitti({dogru:ilkDogru,top});
  const{a,ilk,gecti}=sira[x],m=a.n||n;ilerle?.(x/sira.length);k.innerHTML='';altOlc();const kutu=el(`<div class="tekli"><p class="sayac">${gecti?'Geçtiğiniz soru':ilk?`${x+1} / ${top}`:'Yanlış yaptığınız soru, bir daha'}</p></div>`);k.append(kutu);
  const alt=el('<div class="cevap-alt"><div class="geri" role="status"></div><button class="sade gecsoru">Geç</button><button class="ana buyuk" disabled>Kontrol et</button></div>'),b=$('.ana',alt),geri=$('.geri',alt);
  const q=soruKur(kutu,a,m,v=>b.disabled=!v);const gv=$('.govde',kutu);if(gv){const s=el(`<div class="qs">${dakik('n',92)}<div class="balonlu"></div></div>`);gv.before(s);$('.balonlu',s).append(gv)}k.append(alt);let kontrol=false;$('.gecsoru',alt).onclick=()=>{if(kontrol)return;if(ilk&&!sira[x].gecti&&sira.length>1)sira.push({...sira[x],gecti:true});x++;ciz()};if(matchMedia('(min-width:800px)').matches)q.odak();if(a[0]==='y')SES.cal(m,'en',a[1]);if(a[0]==='k')SES.cal(m,a.dil,a[1]);
  const git=()=>{if(kontrol){x++;return ciz()}if(b.disabled)return;kontrol=true;const v=q.oku(),ok=dogruMu(a,v);q.kilit(ok);efekt(ok?'iyi':'kotu');$('.gecsoru',alt).remove();if(ok&&ilk)ilkDogru++;if(ilk)cevap?.(a,ok);
   if(!ok){if(yeniden&&ilk)sira.push({a,i:sira[x].i,ilk:false});if(hataYaz&&ilk&&a[0]!=='y'&&a[0]!=='t')hataEkle(m,a)}
   const d=dogruMetin(a),yazili='bscdyoq'.includes(a[0]);geri.className='geri '+(ok?'iyi':'kotu');alt.classList.add('acik',ok?'iyi':'kotu');
   geri.innerHTML=`${dakik(ok?'mutlu':'uzgun',72)}<b>${ok?OVGU[ilkDogru%OVGU.length]:'Doğrusu şöyle:'}</b>${ok?'':`<span class="cev1" ${yazili?'lang="en"':''}>${yazili&&a[0]!=='b'?farkHTML(d,v):ing(d)}</span>`}${a[3]?`<span class="neden">${ing(a[3])}</span>`:''}`;
   if(sesli&&yazili&&a[0]!=='y')SES.cal(m,'en',d);if(a[0]==='k'&&!ok)(async()=>{const o=a[2][1];await SES.cal(m,a.dil,o)&&(await bekle(250),kutu.isConnected)&&SES.cal(m,a.dil,a[1])})();b.textContent='Devam et';b.focus({preventScroll:true});altOlc(alt)};
  TUS=e=>{if(!kutu.isConnected||e.target.matches('input,textarea')||$('.perde'))return;const s=$$('.sec',kutu)[+e.key-1];if(s&&!s.disabled)s.click();else if(e.key==='Enter'&&!e.target.closest('button,a')){e.preventDefault();git()}};b.onclick=git;kutu.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();git()}}};
 ciz()}
function hataEkle(n,a){const id=n+'|'+a[1];const v=S.hata.find(h=>h.id===id);if(v){v.k=0;v.t=gunEkle(gunStr(),1)}else S.hata.push({id,n,a,k:0,t:gunEkle(gunStr(),1)});if(S.hata.length>120)S.hata.shift();kaydet()}
