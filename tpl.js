// شاشة ميقاتي — ربط قوالب «ميقات» بمنطق البرنامج — AboEliasEduApps-AEEA
'use strict';
(function(){
const css=`
@font-face{font-family:'IBM Plex Sans Arabic';src:url(fonts/IBMPlexArabic-Regular.ttf);font-weight:400}
@font-face{font-family:'IBM Plex Sans Arabic';src:url(fonts/IBMPlexArabic-SemiBold.ttf);font-weight:500 600}
@font-face{font-family:'IBM Plex Sans Arabic';src:url(fonts/IBMPlexArabic-Bold.ttf);font-weight:700 900}
@font-face{font-family:'Outfit';src:url(fonts/Outfit.ttf);font-weight:100 900}
@font-face{font-family:'Amiri';src:url(fonts/Amiri-Regular.ttf);font-weight:400}
@font-face{font-family:'Amiri';src:url(fonts/Amiri-Bold.ttf);font-weight:700}
#tplHost{position:absolute;inset:0;display:none;z-index:5;overflow:hidden}
body.tplOn #tplHost{display:block}
body.tplOn #main,body.tplOn #marquee,body.tplOn #sig,body.tplOn #ov,body.tplOn #scrim,body.tplOn #topbar{display:none!important}
#tplSig{position:absolute;z-index:7;left:0;right:0;bottom:2px;text-align:center;font:12px 'Roboto Mono',monospace;letter-spacing:.05em;opacity:.55;pointer-events:auto;display:none}
#tplDot{position:absolute;z-index:7;left:4px;top:4px;width:16px;height:16px;border-radius:50%;background:#E24B4A;border:2px solid rgba(255,255,255,.55);display:none}
body.tplOn #tplSig,body.tplOn #tplDot{display:block}
body.tplOn #full{background:var(--tpBg);color:var(--tpTx);text-shadow:none}
body.tplOn #fullTop,body.tplOn #fullSrc{color:var(--tpMu);font-family:'IBM Plex Sans Arabic','Cairo',sans-serif}
body.tplOn #fullTxt{font-family:'Amiri',serif;color:var(--tpTx)}
body.tplOn #fullTxt.big,body.tplOn #fullCd{color:var(--tpAc);font-family:'Amiri',serif}
body.tplOn #fullCd{font-family:'Outfit','IBM Plex Sans Arabic',sans-serif}
.tplCards{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.tplCard{background:#13231e;border:2px solid transparent;border-radius:12px;padding:6px;cursor:pointer;text-align:center;color:#ddd}
.tplCard.on{border-color:#FAC775}
.tplCard .tth{position:relative;width:100%;aspect-ratio:5/8;border-radius:8px;overflow:hidden;background:#000}
.tplCard.land .tth{aspect-ratio:8/5}
.tplCard b{display:block;margin-top:5px;font-size:15px}.tplCard small{display:block;font-size:11px;color:#9bb}
`;
const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
const root=$('root'), SCREEN=!!(root && $('main'));
const host=document.createElement('div'); host.id='tplHost';
const sig=document.createElement('div'); sig.id='tplSig'; sig.textContent='AboEliasEduApps-AEEA';
const dot=document.createElement('div'); dot.id='tplDot';
if(SCREEN){
  root.insertBefore(host,$('main')); root.appendChild(sig); root.appendChild(dot);
  dot.onclick=()=>$('dot').click();
  longPress(sig,1200,()=>window.openSettings&&openSettings());
  longPress(host,2500,()=>window.openSettings&&openSettings());
}

const HH=ms=>{ const d=new Date(ms); return p2(d.getHours())+':'+p2(d.getMinutes()); };
const meta=id=>(window.MiqatTpl&&MiqatTpl.list.find(t=>t.id===id));
window.tplActive=()=>!!(SCREEN && window.MiqatTpl && cfg.tpl && cfg.tpl!=='classic' && meta(cfg.tpl));
let verseIdx=-1, verseAt=0;
function verse(now){
  const L=(MiqatTpl.verses||[]).concat((window.CONTENT&&CONTENT.dhikr||[]).filter(x=>x.t.length<80).map(x=>({text:x.t,source:x.s})));
  if(verseIdx<0 || now-verseAt>5*60000){ verseIdx=(verseIdx+1)%L.length; verseAt=now; }
  return L[verseIdx]||{text:'',source:''};
}
function data(now, X){
  const h=hijri(now), d=new Date(now), fri=X.wd===5;
  const prayers=PK.map((k,i)=>({key:k, nameAr:(fri&&i===2)?'الجمعة':PN[i], nameKashida:(fri&&i===2)?'الجمعـــة':PN[i], nameEn:['Fajr','Sunrise',fri?"Jumu'ah":'Dhuhr','Asr','Maghrib','Isha'][i], time:HH(X.t[i]), iqamaOffset:i===1?0:((fri&&i===2)?cfg.jum.iq:(cfg.iq[k]||0)), isMandatory:i!==1}));
  const v=verse(now), ban=$('banner'), bt=(ban && !ban.classList.contains('hide'))?ban.textContent:'';
  return {
    homeName:(cfg.rw&&cfg.rw.home)||'بيتنا العامر', city:cfg.loc.name||'', temperature:(cfg.show.temp&&weather)?weather.t:'--',
    hijriDateText:h.d+' '+HM[h.m-1]+' '+h.y+' هـ', hijriDay:p2(h.d), hijriMonthYear:HM[h.m-1]+' '+h.y,
    gregorianDateText:d.getDate()+' '+GM[d.getMonth()]+' '+d.getFullYear(), gregorianDay:p2(d.getDate()),
    gregorianMonthYear:['January','February','March','April','May','June','July','August','September','October','November','December'][d.getMonth()]+' '+d.getFullYear(),
    weekdayAr:WD[d.getDay()], weekdayEn:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()],
    jumuahTime:HH(X.t[2]), verseText:v.text, verseSource:v.source,
    announcement: bt || (cfg.rw&&cfg.rw.ann) || 'حافظوا على الصلوات والصلاة الوسطى',
    timeFormat:cfg.clock.h24?'24h':'12h', numeralStyle:cfg.clock.digits==='hindi'?'arabic-indic':'western',
    showSeconds:cfg.clock.sec!==false, showIqama:true, showEnglish:!!(cfg.rw&&cfg.rw.en), showVerse:cfg.rw?cfg.rw.verse!==false:true, prayers
  };
}
function fonts(el){
  const f=cfg.rw||{}, s=el.style;
  f.nameFont?s.setProperty('--mq-display',`'${f.nameFont}'`):s.removeProperty('--mq-display');
  f.numFont?s.setProperty('--mq-clock',`'${f.numFont}'`):s.removeProperty('--mq-clock');
  f.labelFont?s.setProperty('--mq-sans',`'${f.labelFont}'`):s.removeProperty('--mq-sans');
}
window.tplApply=()=>{
  const on=tplActive(); document.body.classList.toggle('tplOn',on);
  if(!on){ if(window.MiqatTpl) MiqatTpl.unmount(host); return; }
  const m=meta(cfg.tpl), r=document.documentElement.style, P=m.palette;
  r.setProperty('--tpBg',P.background); r.setProperty('--tpTx',P.primaryText); r.setProperty('--tpMu',P.secondaryText); r.setProperty('--tpAc',P.accent);
  sig.style.color = m.tone==='light' ? '#3d3a33' : '#E9D9A8';
  fonts(host); tplRender();
};
window.tplRender=()=>{
  if(!tplActive() || !ph) return;
  const now=Date.now(), D=dayOf(now,0), W=VW(), H=VH();
  const tom = now>D.t[5]+cfg.adhanScr*60000 && ph.phase==='normal';
  const o={templateId:cfg.tpl, orientation:W>H?'landscape':'portrait', width:W, height:H, nowMs:now, settings:data(now, tom?dayOf(now,1):D), mode:tom?'tomorrow':'normal'};
  if(ph.phase==='iqwait' && ph.cur){ o.mode='iq'; o.iqKey=PK[ph.cur.k]; o.iqEndMs=ph.iq; o.iqStartMs=ph.cur.t; }
  MiqatTpl.render(host,o);
};
// بطاقات اختيار القالب في الإعدادات
window.tplCardsHTML=()=>{
  if(!window.MiqatTpl) return '';
  const land=SCREEN?VW()>VH():false;
  const L=[...MiqatTpl.list.map(t=>[t.id,t.name,t.subtitle])];
  return `<div class="tplCards">${L.map(([id,n,s])=>`<div class="tplCard${land?' land':''}${cfg.tpl===id?' on':''}" data-tpl="${id}"><div class="tth" data-th="${id}"></div><b>${n}</b><small>${s}</small></div>`).join('')}<div class="tplCard${land?' land':''}${cfg.tpl==='classic'?' on':''}" data-tpl="classic"><div class="tth" style="display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#0F6E56,#04342C);color:#FAC775;font-size:20px">ألوان وخلفيات<br>البرنامج</div><b>الكلاسيكي</b><small>خلفياتك الإسلامية والمناسبات</small></div></div>`;
};
window.tplCardsBind=(S, pick)=>{
  if(!window.MiqatTpl) return;
  const land=SCREEN?VW()>VH():false, now=Date.now();
  const sd=(SCREEN && typeof dayOf==='function') ? data(now,dayOf(now,0)) : {homeName:(cfg.rw&&cfg.rw.home)||'بيتنا العامر', city:cfg.loc.name||'', numeralStyle:cfg.clock.digits==='hindi'?'arabic-indic':'western', timeFormat:cfg.clock.h24?'24h':'12h'};
  S.querySelectorAll('[data-th]').forEach(el=>{
    const r=el.getBoundingClientRect(); fonts(el);
    MiqatTpl.render(el,{templateId:el.dataset.th, orientation:land?'landscape':'portrait', width:r.width||150, height:r.height||240, nowMs:now, settings:sd, mode:'normal'});
  });
  S.querySelectorAll('[data-tpl]').forEach(el=>el.onclick=()=>pick(el.dataset.tpl));
};
if(SCREEN) setTimeout(()=>window.tplApply&&tplApply(),0);
if(SCREEN) window.addEventListener('resize',()=>{ if(tplActive()) setTimeout(tplRender,50); });
})();
