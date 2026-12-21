// شاشة ميقاتي — سجل القوالب (١٥ قالبًا) وزخارفها، والتخطيط الكامل العام، ومعاينات مصغّرة
// AboEliasEduApps-AEEA
'use strict';
(function(){
// ---------- الزخارف (SVG بحجم الشاشة) ----------
const ORN={
  frame:(c,W,H)=>{ const i=Math.min(W,H)*.03, s=Math.min(W,H)*.09;
    const cor=(x,y,sx,sy)=>`<g transform="translate(${x} ${y}) scale(${sx} ${sy})" fill="none" stroke="${c}" stroke-width="2"><path d="M0 ${s} V${s*.25} Q0 0 ${s*.25} 0 H${s}"/><path d="M${s*.18} ${s*.75} V${s*.38} Q${s*.18} ${s*.18} ${s*.38} ${s*.18} H${s*.75}" stroke-opacity=".6"/><rect x="${s*.28}" y="${s*.28}" width="${s*.12}" height="${s*.12}" transform="rotate(45 ${s*.34} ${s*.34})" fill="${c}" stroke="none"/></g>`;
    return `<rect x="${i}" y="${i}" width="${W-2*i}" height="${H-2*i}" rx="${i*.8}" fill="none" stroke="${c}" stroke-opacity=".38" stroke-width="1.5"/>`+cor(i,i,1,1)+cor(W-i,i,-1,1)+cor(i,H-i,1,-1)+cor(W-i,H-i,-1,-1); },
  violet:(c,W,H)=>`<g fill="none" stroke-linecap="round" transform="scale(${W/1200} ${H/720})"><path d="M-60 210 C180 60,380 280,620 140 C860 0,1020 220,1260 95" stroke="#C084FC" stroke-width="26" opacity=".2"/><path d="M-40 310 C210 150,440 380,720 210 C960 65,1080 300,1260 180" stroke="#A855F7" stroke-width="12" opacity=".28"/><path d="M120 620 C320 470,560 680,820 510 C1020 380,1120 540,1260 470" stroke="#DDD6FE" stroke-width="6" opacity=".2"/></g>`,
  waves:(c,W,H)=>{ let p=''; for(let i=0;i<9;i++) p+=`<path d="M-40 ${420+i*28} C280 ${120+i*24},540 ${620-i*18},860 ${280+i*22} C1040 ${110+i*16},1150 ${220+i*20},1260 ${170+i*20}" stroke="#67E8F9" stroke-width="${i%3?1.05:1.8}" opacity="${(.5-i*.045).toFixed(2)}"/>`; return `<g fill="none" transform="scale(${W/1200} ${H/720})">${p}</g>`; },
  dome:(c,W,H)=>{ const k=W/1200; return `<g transform="translate(0 ${H-600*k}) scale(${k})" opacity=".14"><path d="M0 600 V490 H140 V420 C140 365,195 335,240 335 C285 335,340 365,340 420 V490 H410 V310 L428 245 L446 310 V490 H490 V425 C490 320,560 250,620 215 C680 250,750 320,750 425 V490 H805 V325 L822 260 L839 325 V490 H890 V420 C890 370,940 340,985 340 C1030 340,1080 370,1080 420 V490 H1200 V600 Z" fill="${c}"/><circle cx="620" cy="196" r="11" fill="none" stroke="${c}" stroke-width="2.2"/></g>`+ORN.frame(c,W,H).replace(/stroke-opacity=".38"/,'stroke-opacity=".2"'); },
  stars:(c,W,H)=>{ let st=''; for(let k=0;k<70;k++){ const x=((k*137.5)%100)/100*W, y=((k*61.8)%100)/100*H*.75, r=(k%5===0?2:1)*Math.max(1,W/900); st+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#fff" opacity="${(.25+(k%4)*.15).toFixed(2)}"/>`; }
    const r=Math.min(W,H)*.045, cx=W*.9, cy=H*.05; return st+`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#F5E6B8" opacity=".6"/><circle cx="${cx+r*.4}" cy="${cy-r*.25}" r="${r*.86}" fill="#0D1733"/>`; }
};
// ---------- القوالب ----------
const IMG='tpl/';
const F=(num,name,label)=>({num,name,label});
const L=[
  // قوالب ميقات العشرة (لها تخطيطها الخاص في «معلومات القالب»)
  {id:'rawdah', name:'الروضة', sub:'زمرد داكن وتذهيب', kind:'miqat', bg:'radial-gradient(at 50% 0%,#0C3B2D 0%,#052018 60%,#03150F 100%)', base:'#052018', surf:'rgba(7,43,32,.7)', brd:'rgba(212,175,90,.3)', tx:'#F5E7C1', mut:'#97B5A9', acc:'#D4AF5A', onAcc:'#14261D', orn:'frame', f:F('Outfit','Amiri','IBM Plex Sans Arabic')},
  {id:'mihrab-blue', name:'المحراب الأزرق', sub:'قوس إسلامي ملكي', kind:'miqat', bg:'radial-gradient(at 50% 10%,#0E3659 0%,#08243E 65%,#061A2E 100%)', base:'#08243E', surf:'rgba(14,54,89,.7)', brd:'rgba(88,166,232,.32)', tx:'#F4F8FC', mut:'#9CC0DF', acc:'#58A6E8', onAcc:'#061A2E', orn:'frame', f:F('Outfit','Amiri','IBM Plex Sans Arabic')},
  {id:'nabawi', name:'إشراقة النبوي', sub:'رخام أبيض وزمرد', kind:'miqat', light:true, bg:'linear-gradient(180deg,#FCFCFB 0%,#EEF2F0 100%)', base:'#F5F7F6', photo:IMG+'bg_nabawi_soft_marble.jpg', scrim:'rgba(255,255,255,.55)', surf:'rgba(255,255,255,.8)', brd:'rgba(13,92,67,.2)', tx:'#142620', mut:'#4A6158', acc:'#0D5C43', onAcc:'#FFFFFF', orn:'frame', f:F('Outfit','Amiri','IBM Plex Sans Arabic')},
  {id:'qubbah', name:'القبة', sub:'مشهد معماري', kind:'miqat', bg:'linear-gradient(180deg,#0B4D8C,#083B6E)', base:'#0B4D8C', photo:IMG+'bg_mosque_golden_hour.jpg', scrim:'linear-gradient(180deg,rgba(8,40,80,.35),rgba(8,40,80,.82))', surf:'rgba(8,59,110,.62)', brd:'rgba(229,185,92,.35)', tx:'#FFFFFF', mut:'#CBE2F8', acc:'#E5B95C', onAcc:'#0B2540', orn:'', f:F('Outfit','Amiri','IBM Plex Sans Arabic')},
  {id:'sahifah', name:'الصحيفة', sub:'ورق عاجي مخطوط', kind:'miqat', light:true, bg:'linear-gradient(180deg,#FBF7EE 0%,#F1E8D6 100%)', base:'#F8F3E8', surf:'rgba(239,230,212,.75)', brd:'rgba(180,138,69,.35)', tx:'#3C2819', mut:'#7C624A', acc:'#9A7330', onAcc:'#FFFFFF', orn:'frame', f:F('Outfit','Amiri','IBM Plex Sans Arabic')},
  {id:'kawthar', name:'الكوثر', sub:'زيتوني وذهبي', kind:'miqat', bg:'radial-gradient(at 50% 0%,#24361F 0%,#162112 65%,#0E160B 100%)', base:'#162112', surf:'rgba(31,46,26,.72)', brd:'rgba(217,179,82,.3)', tx:'#F2EEDB', mut:'#AEB89E', acc:'#D9B352', onAcc:'#162112', orn:'frame', f:F('Outfit','Amiri','IBM Plex Sans Arabic')},
  {id:'ufuq', name:'أفق الفجر', sub:'أقواس بانورامية', kind:'miqat', bg:'linear-gradient(180deg,#0A171C,#13262D)', base:'#0A171C', photo:IMG+'bg_dawn_courtyard_arch.jpg', scrim:'linear-gradient(180deg,rgba(10,23,28,.55),rgba(10,23,28,.86))', surf:'rgba(12,29,36,.72)', brd:'rgba(227,168,87,.32)', tx:'#F6F4EE', mut:'#B7C7CC', acc:'#E3A857', onAcc:'#1A1103', orn:'', f:F('Outfit','Amiri','IBM Plex Sans Arabic')},
  {id:'sajiyyah', name:'السجيّة', sub:'رخام مصقول', kind:'miqat', light:true, bg:'linear-gradient(180deg,#F5F1EA,#E9E2D6)', base:'#F1ECE4', photo:IMG+'bg_marble_travertine.jpg', scrim:'rgba(255,255,255,.45)', surf:'rgba(255,255,255,.72)', brd:'rgba(158,123,59,.28)', tx:'#1E1C1A', mut:'#6E675E', acc:'#8A6A2F', onAcc:'#FFFFFF', orn:'', f:F('Outfit','Amiri','IBM Plex Sans Arabic')},
  {id:'andalus', name:'الأندلس', sub:'خشب الأرز والنحاس', kind:'miqat', bg:'radial-gradient(at 50% 0%,#2A2019 0%,#16110E 65%,#0D0A08 100%)', base:'#16110E', surf:'rgba(33,26,21,.75)', brd:'rgba(201,147,75,.32)', tx:'#F3E9DC', mut:'#B49F8A', acc:'#C9934B', onAcc:'#16110E', orn:'frame', f:F('Outfit','Amiri','IBM Plex Sans Arabic')},
  {id:'sukun', name:'السكون', sub:'ليلي هادئ', kind:'miqat', bg:'radial-gradient(at 50% 0%,#141716 0%,#070808 70%)', base:'#070808', surf:'rgba(17,19,18,.8)', brd:'rgba(159,184,156,.2)', tx:'#E6E2D8', mut:'#7C827D', acc:'#9FB89C', onAcc:'#070808', orn:'', f:F('Outfit','IBM Plex Sans Arabic','IBM Plex Sans Arabic')},
  // القوالب الخمسة الجديدة (لها التخطيط الكامل العام)
  {id:'banafsaj', name:'البنفسجي الملكي', sub:'ليل أرجواني', kind:'gen', bg:'radial-gradient(circle at 50% 18%,#3B126E 0%,#1B0933 54%,#0A0414 100%)', base:'#110622', surf:'rgba(109,40,217,.28)', brd:'rgba(192,132,252,.36)', tx:'#FFFFFF', mut:'#DDD6FE', acc:'#C084FC', onAcc:'#140626', orn:'violet', f:F('Outfit','Cairo','IBM Plex Sans Arabic')},
  {id:'fayrouz', name:'فيروز الغروب', sub:'فيروزي وذهب مع المسجد', kind:'gen', bg:'linear-gradient(135deg,#0D9488 0%,#0F766E 48%,#134E4A 100%)', base:'#0F5E59', photo:IMG+'bg_dawn_courtyard_arch.jpg', scrim:'linear-gradient(115deg,rgba(13,148,136,.82) 0%,rgba(15,118,110,.62) 48%,rgba(19,42,46,.86) 100%)', surf:'rgba(6,78,74,.62)', brd:'rgba(253,224,71,.34)', tx:'#FFFFFF', mut:'#CCFBF1', acc:'#FDE047', onAcc:'#062C29', orn:'frame', f:F('Outfit','IBM Plex Sans Arabic','IBM Plex Sans Arabic')},
  {id:'layl', name:'سماء السحر', sub:'كحلي النجوم وأرجواني', kind:'gen', bg:'linear-gradient(180deg,#0A132C 0%,#15254C 55%,#1F1B4D 100%)', base:'#0D1733', surf:'rgba(15,23,42,.68)', brd:'rgba(167,139,250,.38)', tx:'#F8FAFC', mut:'#CBD5E1', acc:'#A78BFA', onAcc:'#0F172A', orn:'stars', f:F('Outfit','Cairo','IBM Plex Sans Arabic')},
  {id:'mawj', name:'الموج البترولي', sub:'موجات هندسية ناعمة', kind:'gen', bg:'radial-gradient(circle at 75% 22%,#0D4254 0%,#072635 55%,#04151E 100%)', base:'#061F2C', surf:'rgba(255,255,255,.09)', brd:'rgba(103,232,249,.28)', tx:'#F0F9FF', mut:'#BAE6FD', acc:'#67E8F9', onAcc:'#041C26', orn:'waves', f:F('Outfit','IBM Plex Sans Arabic','IBM Plex Sans Arabic')},
  {id:'naana', name:'النعناع النهاري', sub:'نعناعي فاتح وزمرد', kind:'gen', light:true, bg:'linear-gradient(180deg,#ECF7F2 0%,#D9EDE6 55%,#E7F3EE 100%)', base:'#E4F2EC', surf:'rgba(255,255,255,.72)', brd:'rgba(6,78,59,.18)', tx:'#0E2E24', mut:'#3F665A', acc:'#0A5E44', onAcc:'#FFFFFF', orn:'dome', f:F('Outfit','Cairo','IBM Plex Sans Arabic')}
];
const T={}; L.forEach(t=>T[t.id]=t);
// مظهر «خلفياتي» ككائن قالب حسب الخلفية الحالية
function classicTheme(info){
  const light=document.body.classList.contains('light');
  const cs=getComputedStyle(document.documentElement);
  return {id:'c', name:'قوالبي وخلفياتي', kind:'classic', light, bg:'', surf:light?'rgba(255,255,255,.55)':'rgba(0,0,0,.30)', brd:light?'rgba(0,0,0,.18)':'color-mix(in srgb,var(--acc) 40%,transparent)', tx:cs.getPropertyValue('--tx')||'#fff', mut:cs.getPropertyValue('--mut')||'#ddd', acc:cs.getPropertyValue('--acc')||'#FAC775', onAcc:light?'#fff':'#2a1c03', orn:'', f:F('','','')};
}
const ornSVG=(t,W,H)=>t.orn&&ORN[t.orn]?ORN[t.orn](t.acc,W,H):'';

// ---------- التخطيط الكامل العام ----------
function genCSS(){ return `
.gW{position:absolute;inset:0;overflow:hidden;direction:rtl;color:var(--gTx)}
.gC{position:absolute;left:0;top:0;transform-origin:0 0;color:var(--gTx);display:flex;flex-direction:column;gap:18px;padding:30px}
.gCard{background:var(--gSurf);border:1px solid var(--gBrd);border-radius:18px}
.gHead{display:flex;align-items:center;justify-content:space-between;padding:14px 26px}
.gWd{font-family:var(--gN);font-weight:700;font-size:44px;line-height:1.1}
.gD1{font-family:var(--gL);font-weight:600;font-size:22px;color:var(--gAcc)}
.gD2{font-family:var(--gL);font-size:16px;color:var(--gMut)}
.gHome{font-family:var(--gL);font-weight:700;font-size:22px;color:var(--gAcc);text-align:left}
.gCity{font-family:var(--gL);font-size:16px;color:var(--gMut);text-align:left;direction:rtl}
.gSep{width:1px;height:44px;background:var(--gBrd);margin:0 18px}
.gGrid{flex:1;min-height:0;display:grid;gap:18px}
.gList{display:flex;flex-direction:column;gap:12px;min-height:0}
.gRow{flex:1;display:flex;align-items:center;justify-content:space-between;padding:6px 30px;min-height:0;border-radius:16px;background:var(--gSurf);border:1px solid var(--gBrd)}
.gRow .gn{font-family:var(--gN);font-weight:700;font-size:40px}
.gRow .gt{font-family:var(--gT);font-weight:700;font-size:46px;direction:ltr;unicode-bidi:isolate}
.gRow .gq{font-family:var(--gL);font-size:16px;color:var(--gMut);direction:ltr;unicode-bidi:isolate;margin:0 12px}
.gRow .gr{display:flex;align-items:baseline}
.gRow.past{opacity:.55}
.gRow.next{border:2px solid var(--gAcc);background:color-mix(in srgb,var(--gAcc) 16%,var(--gSurf))}
.gRow.next .gn,.gRow.next .gt{color:var(--gAcc)}
.gBadge{font-family:var(--gL);font-weight:700;font-size:15px;background:var(--gAcc);color:var(--gOn);border-radius:8px;padding:3px 12px;margin-inline-start:14px}
.gSide{display:flex;flex-direction:column;gap:16px;min-height:0}
.gClock{display:flex;align-items:flex-end;justify-content:center;gap:10px;padding:18px;direction:ltr}
.gHM{font-family:var(--gT);font-weight:700;font-size:96px;line-height:1;unicode-bidi:isolate}
.gSec{font-family:var(--gT);font-weight:600;font-size:30px;color:var(--gAcc);line-height:1.2}
.gAp{font-family:var(--gL);font-size:20px;color:var(--gMut)}
.gRem{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:18px 26px;min-height:0}
.gRemL{font-family:var(--gL);font-size:20px;color:var(--gMut)}
.gRemV{font-family:var(--gT);font-weight:700;font-size:78px;line-height:1;direction:ltr;unicode-bidi:isolate}
.gRemV small{font-size:.4em;color:var(--gAcc);margin-inline-start:6px}
.gWho{font-family:var(--gN);font-weight:700;font-size:30px;color:var(--gAcc)}
.gBar{width:100%;height:10px;border-radius:99px;background:rgba(0,0,0,.25);overflow:hidden;margin-top:6px}
.gBar i{display:block;height:100%;background:var(--gAcc);border-radius:99px}
.gSun{display:flex;justify-content:space-around;align-items:center;padding:14px}
.gSun .gk{font-family:var(--gN);font-size:20px;color:var(--gMut);text-align:center}
.gSun .gv{font-family:var(--gT);font-weight:700;font-size:30px;text-align:center;direction:ltr}
.gAnn{font-family:var(--gL);font-weight:700;font-size:22px;text-align:center;color:var(--gAcc);padding:10px}
`; }
const gst=document.createElement('style'); gst.textContent=genCSS(); document.head.appendChild(gst);
function varsOf(t){ const f=t.f||{}; return `--gTx:${t.tx};--gMut:${t.mut};--gAcc:${t.acc};--gOn:${t.onAcc};--gSurf:${t.surf};--gBrd:${t.brd};--gN:'${f.name||'Amiri'}','Amiri',serif;--gT:'${f.num||'Outfit'}','IBM Plex Sans Arabic','Cairo',sans-serif;--gL:'${f.label||'IBM Plex Sans Arabic'}','Cairo',sans-serif`; }
// d: بيانات جاهزة من tpl.js
function genHTML(t, land, d){
  const W=land?1280:800, H=land?800:1280;
  const rows=d.prayers.map(p=>`<div class="gRow ${p.cls}"><div style="display:flex;align-items:center"><span class="gn">${p.name}</span>${p.badge?`<span class="gBadge">${p.badge}</span>`:''}</div><div class="gr"><span class="gq">${p.iq}</span><span class="gt">${p.time}</span></div></div>`).join('');
  const clock=`<div class="gCard gClock"><span class="gHM" data-g="hm">${d.hm}</span><div style="display:flex;flex-direction:column;padding-bottom:8px"><span class="gSec" data-g="sec">${d.sec}</span><span class="gAp">${d.ap}</span></div></div>`;
  const rem=`<div class="gCard gRem"><span class="gRemL" data-g="rl">${d.remL}</span><span class="gRemV" data-g="rv">${d.remV}</span><span class="gWho" data-g="who">${d.who}</span><div class="gBar"><i data-g="bar" style="width:${d.p}%"></i></div></div>`;
  const sun=`<div class="gCard gSun">${d.sun.map(s=>`<div><div class="gk">${s.k}</div><div class="gv">${s.v}</div></div>`).join('<span class="gSep"></span>')}</div>`;
  const head=`<div class="gCard gHead"><div style="display:flex;align-items:center"><span class="gWd">${d.wd}</span><span class="gSep"></span><div><div class="gD1">${d.hij}</div><div class="gD2">${d.greg}</div></div></div><div><div class="gHome">${esc(d.home)}</div><div class="gCity">${esc(d.city)}</div></div></div>`;
  const ann=d.ann?`<div class="gCard gAnn">${esc(d.ann)}</div>`:'';
  const grid = land
    ? `<div class="gGrid" style="grid-template-columns:7fr 5fr"><div class="gList">${rows}</div><div class="gSide">${clock}${rem}${sun}</div></div>`
    : `<div class="gGrid" style="grid-template-rows:auto 1fr;grid-template-columns:1fr 1fr">${clock}${rem}<div class="gList" style="grid-column:1 / 3">${rows}</div></div>${sun}`;
  return `<div class="gC" style="width:${W}px;height:${H}px;${varsOf(t)}">${head}${grid}${ann}</div>`;
}
function genFit(host, land){ const c=host.querySelector('.gC'); if(!c) return; const W=land?1280:800, H=land?800:1280, w=host.clientWidth, h=host.clientHeight, s=Math.min(w/W,h/H); c.style.transform=`translate(${(w-W*s)/2}px,${(h-H*s)/2}px) scale(${s})`; }
function genTick(host, d){ const q=k=>host.querySelector('[data-g="'+k+'"]'); const set=(k,v)=>{ const e=q(k); if(e&&e.innerHTML!==v) e.innerHTML=v; };
  set('hm',d.hm); set('sec',d.sec); set('rl',d.remL); set('rv',d.remV); set('who',d.who); const b=q('bar'); if(b) b.style.width=d.p+'%'; }

// ---------- معاينة مصغّرة لطريقتي (التخطيط الأصلي) بألوان القالب ----------
function mineMock(t, land, d){
  const bgImg = t.photo ? `${t.scrim?t.scrim+',':''}url('${t.photo}') center/cover` : t.bg;
  const W=land?160:100, H=land?100:160;
  return `<div style="position:absolute;inset:0;background:${bgImg};background-color:${t.base||'#000'}"><svg viewBox="0 0 ${W*8} ${H*8}" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">${ornSVG(t,W*8,H*8)}</svg>
   <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-around;padding:8% 4% 0;color:${t.tx};text-align:center;line-height:1.1">
    <div style="font:700 ${land?7:6}px 'IBM Plex Sans Arabic';color:${t.mut}">${d.wd} ${d.hij}</div>
    <div style="font:700 ${land?26:22}px '${t.f.num||'Outfit'}',sans-serif;direction:ltr">${d.hm}</div>
    <div><div style="font:700 ${land?7:6}px 'IBM Plex Sans Arabic';color:${t.mut}">الصلاة القادمة</div><div style="font:700 ${land?13:12}px '${t.f.name||'Amiri'}',serif">${d.who.replace('لصلاة ','')}</div></div>
    <div style="width:${land?22:20}px;height:${land?22:20}px;border-radius:50%;border:3px solid ${t.acc};border-left-color:transparent"></div>
    <div style="width:100%;font:700 6px 'IBM Plex Sans Arabic';background:rgba(0,0,0,.22);padding:3px 0;color:${t.tx};white-space:nowrap;overflow:hidden">${d.strip}</div>
   </div></div>`;
}
window.THEMES={list:L, get:id=>T[id], classicTheme, ornSVG, genHTML, genFit, genTick, mineMock};
})();
