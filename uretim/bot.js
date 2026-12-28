window.__bot=(n,yanlisOran)=>{SES.hiz=14;const g=()=>VERI[n];let son='',ay=0;window.__log=[];const t=setInterval(()=>{const gc=document.querySelector('.gecis');if(gc)return gc.click();const k=document.querySelector('.sahne');if(!k)return;
 const vis=e=>e&&!e.disabled&&!e.hidden&&e.getClientRects().length;const im=location.hash+k.innerHTML.length;if(im===son)ay++;else{ay=0;son=im}
 if(ay===120)window.__log.push('TAKILDI '+location.hash+' '+k.innerText.slice(0,200));
 const yaz=(i,v)=>{i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))};
 const btn=[...k.querySelectorAll('button.ana.buyuk')].filter(vis).pop();
 if(k.querySelector('.not strong'))window.__not=k.querySelector('.not strong').textContent;
 if(k.querySelector('.bolum')){for(const s of k.querySelectorAll('.soru'))cevap(s);return btn?.click()}
 const S=[...k.querySelectorAll('.soru')].find(s=>s._a);
 if(S&&btn&&btn.textContent==='Kontrol et')return;
 if(S&&!k.querySelector('.geri.iyi,.geri.kotu')&&!S._c){S._c=1;cevap(S,Math.random()<yanlisOran);const b=[...k.querySelectorAll('.cevap-alt button')].pop();if(b.disabled)window.__log.push('cevap girilmedi '+JSON.stringify(S._a));b.click();return}
 if(S){const b=[...k.querySelectorAll('.cevap-alt button')].pop();if(vis(b)&&b.textContent==='Devam et'){if(k.querySelector('.geri.kotu')&&!S._w)window.__log.push('DOĞRU CEVAP REDDEDİLDİ '+JSON.stringify(S._a));return b.click()}}
 if(k.querySelector('.sinif')){const D=g().ders;const x=k.querySelector('.etkilesim');const c=[...x.querySelectorAll('.sec')].filter(vis);if(c.length){const ok=c.find(b=>D.some(d=>d.sec&&d.sec[0]===b.textContent));if(ok)return ok.click()}const f=x.querySelector('form');if(f&&vis(f.querySelector('input'))){const d=D.find(d=>d.yazdir);yaz(f.querySelector('input'),d.cevap[0]);return f.requestSubmit()}
  const gg=x.querySelector('[data-g]');if(gg&&vis(gg)&&!gg._t){gg._t=1;return gg.click()}
  const bs=k.querySelector('[data-basla],.bitir');if(vis(bs))return bs.click();const dv=x.querySelector('.dv');if(vis(dv)&&ay>15)dv.click();return}
 const cf=k.querySelector('.cift');if(cf){const a=[...cf.children[0].children].find(vis);if(a){a.click();[...cf.children[1].children].find(b=>b._p===a._p).click()}return}
 if(k.querySelector('.kalanlar')){window.__log.push('KALAN ADIM');window.__bitti=1;clearInterval(t);return}
 const sy=k.querySelector('.soylet [data-g]');if(sy&&!sy._t){sy._t=1;return sy.click()}
 const kz=[...k.querySelectorAll('.kaset .ana')].find(b=>!b._t);if(kz){kz._t=1;return kz.click()}
 const o=[...k.querySelectorAll('.yan .sec')].filter(vis);if(o.length){const d=g().oku.sor;const t=k.querySelector('.yan .govde').textContent;const q=d.find(z=>z[0]===t);return o.find(b=>b.textContent===q[1][0]).click()}
 const sf=k.querySelector('.yanit form');if(sf&&!sf._t){sf._t=1;const A=g().konus.rol.adim;const s=[...k.querySelectorAll('.baloncuk.o')].pop().textContent;yaz(sf.querySelector('input'),A.find(a=>a[0]===s)[2]);return sf.requestSubmit()}
 const ta=k.querySelector('textarea');if(ta&&!ta._t){ta._t=1;yaz(ta,ta.value?g().yaz.model:'I am go to work. '+g().yaz.model);if([...k.querySelectorAll('.maddeler li')].some(l=>!l.classList.contains('var')))window.__log.push('madde işaretlenmedi')}
 if(btn&&/Bugünlük bitir/.test(btn.textContent)){window.__bitti=1;clearInterval(t);return}
 if(btn&&btn.textContent==='Kontrol et'&&k.querySelector('.cloze')&&!btn._t){btn._t=1;return btn.click()}
 if(btn)btn.click();
 },120);
 function cevap(s,yanlis){const a=s._a;s._w=yanlis;const h=(a=>a[0]==='b'?a[2]:dogruMetin(a))(a);if('mt'.includes(a[0])){const L=[...s.querySelectorAll('.sec')];(yanlis?L.find(b=>b.textContent!==h):L.find(b=>b.textContent===h))?.click()}else if(a[0]==='s'){const W=a[2].replace(/[.?!]$/,'').split(' ');if(yanlis){s.querySelector('.havuz .tas').click();return}W.forEach(w=>{[...s.querySelectorAll('.havuz .tas')].find(b=>b.textContent.toLowerCase()===w.toLowerCase())?.click()})}else{const i=s.querySelector('input');i.value=yanlis?'xx':h;i.dispatchEvent(new Event('input',{bubbles:true}))}}
}
;0
