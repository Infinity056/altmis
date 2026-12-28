/* Dakik: Altmış'ın çalar saati. Kadranı günün altmış dakikasıdır; biten adımın dilimi kendi renginde dolar. */
'use strict';
const RENK={acilis:'#5b6b8c',ders:'#2b70ef',alis:'#7b61e8',kelime:'#ffb81f',dinle:'#0c8f83',oku:'#d6418f',konus:'#e2572f',yaz:'#0b86b8',quiz:'#1d2742'};
/* ruh: n, mutlu, uzgun, zafer; n verilirse o dersin ilerlemesi, verilmezse dolu kadran */
function dakik(ruh='n',boy=90,n=0,ek=''){const C='#1d2742',A=adimlar(n||1),ta=2*Math.PI*37;let t=0;
 const dilim=A.map(a=>{const u=a.dk/60*ta,b=t;t+=u;return`<circle class="dilim" data-k="${a.k}" cx="60" cy="62" r="37" fill="none" stroke="${!n||S.gun[n]?.adim[a.k]?RENK[a.k]:'#dfe5f0'}" stroke-width="9" stroke-dasharray="${(u-1.8).toFixed(2)} ${ta.toFixed(2)}" stroke-dashoffset="${(-b-.9).toFixed(2)}" transform="rotate(-90 60 62)"/>`}).join('');
 const kol=ruh==='zafer'?'<path d="M18 50C8 44 5 34 7 25M102 50c10-6 13-16 11-25"/>':ruh==='uzgun'?'<path d="M16 74c-6 5-8 11-7 18M104 74c6 5 8 11 7 18"/>':'<path d="M15 68c-7 2-10 8-10 14M105 68c7 2 10 8 10 14"/>';
 const goz=ruh==='mutlu'||ruh==='zafer'?`<path d="M43 60q5-7 10 0M67 60q5-7 10 0" fill="none" stroke="${C}" stroke-width="4" stroke-linecap="round"/>`:`<g class="goz"><circle cx="48" cy="58" r="5.500" fill="${C}"/><circle cx="72" cy="58" r="5.500" fill="${C}"/><circle cx="50" cy="56" r="1.900" fill="#fff"/><circle cx="74" cy="56" r="1.900" fill="#fff"/></g>`+(ruh==='uzgun'?`<path d="M41 49l10-4M79 49l-10-4" stroke="${C}" stroke-width="3" stroke-linecap="round"/>`:'');
 const agiz=ruh==='uzgun'?`<path d="M53 77q7-6 14 0" fill="none" stroke="${C}" stroke-width="3.500" stroke-linecap="round"/>`:ruh==='n'?`<ellipse class="agiz" cx="60" cy="73" rx="6" ry="2.800" fill="${C}"/>`:`<path d="M51 69h18c0 7-4 11-9 11s-9-4-9-11z" fill="${C}"/><path d="M55 77q5-4 10 0-2 3-5 3t-5-3z" fill="#ef6b6b"/>`;
 return`<svg class="dakik ${ek}" width="${boy}" height="${boy}" viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="${C}" stroke-width="5" stroke-linecap="round">${kol}<path d="M40 104l-7 11M80 104l7 11"/><path d="M60 16V8M52 7h16"/></g>
 <g fill="#ffc83d" stroke="${C}" stroke-width="4" stroke-linejoin="round"><path d="M19 37A17 17 0 0 1 44 15z"/><path d="M101 37A17 17 0 0 0 76 15z"/></g>
 <circle cx="60" cy="62" r="46" fill="#fff" stroke="${C}" stroke-width="5"/>${dilim}${goz}${agiz}</svg>`}
