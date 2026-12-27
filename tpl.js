// شاشة ميقاتي — محرّك المظهر: القالب الحالي حسب الوقت والمناسبة، وطريقة المعلومات، وبطاقات الاختيار — AboEliasEduApps-AEEA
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
body.tplOn #main,body.tplOn #marquee,body.tplOn #sig,body.tplOn #topbar,body.tplOn:not(.genC) #ov,body.tplOn:not(.genC) #scrim{display:none!important}
#tplSig{position:absolute;z-index:7;left:0;right:0;bottom:2px;text-align:center;font:12px 'Roboto Mono',monospace;letter-spacing:.05em;opacity:.55;pointer-events:auto;display:none}
#tplDot{position:absolute;z-index:7;left:4px;top:4px;width:16px;height:16px;border-radius:50%;background:#E24B4A;border:2px solid rgba(255,255,255,.55);display:none}
body.tplOn #tplSig,body.tplOn #tplDot{display:block}
body.tplOn #pulses{z-index:6;opacity:.75}
body.themed #full{background:var(--tpBg);background-color:var(--tpBase);color:var(--tpTx);text-shadow:none}
body.themed #fullTop,body.themed #fullSrc{color:var(--tpMu);font-family:'IBM Plex Sans Arabic','Cairo',sans-serif}
body.themed #fullTxt{font-family:'Amiri',serif;color:var(--tpTx)}
body.themed #fullTxt.big{color:var(--tpAc);font-family:'Amiri',serif}
body.themed #fullCd{color:var(--tpAc);font-family:'Outfit','IBM Plex Sans Arabic',sans-serif}
.tplCards{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:10px}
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
const TIME=typeof dayOf==='function';
// ---------- المظهر الحالي ----------
// يعيد {id, theme, bg, info} — theme لقالب، أو bg لخلفية محددة من خلفياتي، أو لا شيء لتناوب خلفياتي
// السطر المطبّق الآن: المناسبة ثم الجمعة ثم الصلاة (في «لكل صلاة») ثم الأساسي
function curPeriod(now){ const t=dayOf(now,0).t; return now<t[0]?'isha':now<t[2]?'fajr':now<t[3]?'dhuhr':now<t[4]?'asr':now<t[5]?'maghrib':'isha'; }
function periodStart(now){ const D=dayOf(now,0), t=D.t; if(now<t[0]) return dayOf(now,-1).t[5]; return now<t[2]?t[0]:now<t[3]?t[2]:now<t[4]?t[3]:now<t[5]?t[4]:t[5]; }
function rowNow(now){
  const L=cfg.lk, P=L.per, use=k=>P[k]&&P[k].src&&P[k].src!=='base';
  if(TIME){
    const occ=occasionNow(now), D=dayOf(now,0);
    if((occ==='eid'||occ==='adha') && use('eid')) return ['eid',P.eid];
    if(occ==='ramadan' && use('ramadan')) return ['ramadan',P.ramadan];
    if(D.wd===5 && use('friday')) return ['friday',P.friday];
    if(L.mode==='per'){ const k=curPeriod(now); if(use(k)) return [k,P[k]]; }
  }
  return ['all',L.all];
}
// قوائم العشوائي
const allThemes=()=>THEMES.list.map(t=>'t:'+t.id);
function myBgs(now){
  const occ=TIME?occasionNow(now):null;
  if(occ && cfg.bg.occasion) return occ==='ramadan'?['o:ramadan1','o:ramadan2']:occ==='eid'?['o:eid1','o:eid2']:['o:adha','o:eid1'];
  const L=(cfg.bg.fav||[]).concat((cfg.bg.photos||[]).filter(p=>p.fav!==false).map(p=>p.id)).filter(Boolean);
  return L.length?L:DEF.bg.fav;
}
function fridayTweak(id, now){ if(!(TIME && cfg.bg.friday && dayOf(now,0).wd===5 && !occasionNow(now))) return id; const p=id.split(':'); if(p[0]==='p'||p[0]==='q') return p[0]+':'+p[1]+':'+cfg.bg.fridayPal; return id; }
const hash=s=>{ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; };
function lookId(now){
  const [key,row]=rowNow(now); let src=row.src||'pick';
  if(src==='pick') return {id:row.id||'t:rawdah', info:row.info, key};
  const pool = src==='rTpl'?allThemes() : src==='rMine'?myBgs(now) : allThemes().concat(myBgs(now));
  const seed = cfg.lk.change==='time' ? 't'+Math.floor(now/(Math.max(5,cfg.lk.every||30)*60000)) : 'p'+(TIME?periodStart(now):0);
  let id=pool[hash(seed+key+src)%pool.length]||'t:rawdah';
  if(!id.startsWith('t:')) id=fridayTweak(id, now);
  return {id, info:row.info, key};
}
function resolve(o){
  const id=o.id, info=o.info==='tpl'?'tpl':'mine';
  if(id && id.startsWith('t:')){ const t=THEMES.get(id.slice(2)); if(t) return {id, theme:t, info}; return {id:'c', info}; }
  if(id && id!=='c') return {id, bg:id, info};
  return {id:'c', info};
}
window.lookNow=now=>{ if(!TIME) return resolve({id:cfg.lk.all.id||'t:rawdah', info:cfg.lk.all.info}); return resolve(lookId(now||Date.now())); };
let curLook=null, curMode='';
// الوضع: mine (تخطيطي) أو miqat (قالب ميقات) أو gen (التخطيط الكامل العام)
function modeOf(L){ if(L.info!=='tpl') return 'mine'; if(L.theme && L.theme.kind==='miqat' && window.MiqatTpl) return 'miqat'; return 'gen'; }
window.tplActive=()=>SCREEN && curMode && curMode!=='mine';
window.tplApply=()=>{
  if(!SCREEN) return;
  const L=lookNow(), mode=modeOf(L);
  const ch = !curLook || curLook.id!==L.id || mode!==curMode || curLook.info!==L.info;
  curLook=L; curMode=mode;
  document.body.classList.toggle('tplOn', mode!=='mine');
  document.body.classList.toggle('genC', mode==='gen' && !L.theme);
  document.body.classList.toggle('themed', !!L.theme);
  const r=document.documentElement.style;
  if(L.theme){ const t=L.theme; r.setProperty('--tpBg', t.photo?`${t.scrim?t.scrim+',':''}url('${t.photo}') center/cover`:t.bg); r.setProperty('--tpBase', t.base||'#000'); r.setProperty('--tpTx',t.tx); r.setProperty('--tpMu',t.mut); r.setProperty('--tpAc',t.acc); }
  sig.style.color = (L.theme?L.theme.light:document.body.classList.contains('light')) ? '#3d3a33' : '#E9D9A8';
  if(ch){ if(window.MiqatTpl) MiqatTpl.unmount(host); host.innerHTML=''; host._land=null; host.style.background=''; }
  if(mode==='gen'){ const t=L.theme; host.style.background = t ? (t.photo?`${t.scrim?t.scrim+',':''}url('${t.photo}') center/cover`:t.bg) : 'transparent'; if(t) host.style.backgroundColor=t.base||''; }
  fonts(host); tplRender(true);
};
window.tplLookChanged=now=>{ const L=lookNow(now); return !curLook || L.id!==curLook.id || L.info!==curLook.info; };
let verseIdx=-1, verseAt=0;
function verse(now){
  const L=((window.MiqatTpl&&MiqatTpl.verses)||[]).concat((window.CONTENT&&CONTENT.dhikr||[]).filter(x=>x.t.length<80).map(x=>({text:x.t,source:x.s})));
  if(verseIdx<0 || now-verseAt>5*60000){ verseIdx=(verseIdx+1)%Math.max(1,L.length); verseAt=now; }
  return L[verseIdx]||{text:'',source:''};
}
function annText(){ const ban=$('banner'); const bt=(ban && !ban.classList.contains('hide'))?ban.textContent:''; if(cfg.guest&&cfg.guest.on) return cfg.guest.text||bt; return bt || (cfg.rw&&cfg.rw.ann) || ''; }
function data(now, X){
  const h=hijri(now), d=new Date(now), fri=X.wd===5;
  const prayers=PK.map((k,i)=>({key:k, nameAr:(fri&&i===2)?'الجمعة':PN[i], nameKashida:(fri&&i===2)?'الجمعـــة':PN[i], nameEn:['Fajr','Sunrise',fri?"Jumu'ah":'Dhuhr','Asr','Maghrib','Isha'][i], time:HH(X.t[i]), iqamaOffset:i===1?0:((fri&&i===2)?cfg.jum.iq:(cfg.iq[k]||0)), isMandatory:i!==1}));
  const v=verse(now);
  return {
    homeName:(cfg.rw&&cfg.rw.home)||'بيتنا العامر', city:cfg.loc.name||'', temperature:(cfg.show.temp&&weather)?weather.t:'--',
    hijriDateText:h.d+' '+HM[h.m-1]+' '+h.y+' هـ', hijriDay:p2(h.d), hijriMonthYear:HM[h.m-1]+' '+h.y,
    gregorianDateText:d.getDate()+' '+GM[d.getMonth()]+' '+d.getFullYear(), gregorianDay:p2(d.getDate()),
    gregorianMonthYear:['January','February','March','April','May','June','July','August','September','October','November','December'][d.getMonth()]+' '+d.getFullYear(),
    weekdayAr:WD[d.getDay()], weekdayEn:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()],
    jumuahTime:HH(X.t[2]), verseText:v.text, verseSource:v.source,
    announcement: annText() || 'حافظوا على الصلوات والصلاة الوسطى',
    timeFormat:cfg.clock.h24?'24h':'12h', numeralStyle:cfg.clock.digits==='hindi'?'arabic-indic':'western',
    showSeconds:cfg.clock.sec!==false, showIqama:true, showEnglish:!!(cfg.rw&&cfg.rw.en), showVerse:cfg.rw?cfg.rw.verse!==false:true, prayers
  };
}
// بيانات التخطيط الكامل العام
function gdata(now){
  const d=new Date(now), h=hijri(now), D=dayOf(now,0);
  const tom = now>D.t[5]+cfg.adhanScr*60000 && ph && ph.phase==='normal', X=tom?dayOf(now,1):D, fri=X.wd===5;
  let hr=d.getHours(); const ap=cfg.clock.h24?'':(hr<12?'ص':'م'); if(!cfg.clock.h24) hr=hr%12||12;
  let remL='المتبقي على أذان', who='', remV='', p=0, end=0, start=0, nextT=0;
  if(ph && ph.phase==='iqwait' && ph.cur){ end=ph.iq; start=ph.cur.t; remL='المتبقي على الإقامة'; who='لصلاة '+ph.cur.name; nextT=ph.cur.t; }
  else if(ph && ph.nextAdhan){ end=ph.nextAdhan.t; const pv=ph.ev.filter(e=>e.t<=now&&e.k!==1).pop(); start=pv?pv.t:end-6*3600000; who=ph.nextAdhan.fri?'لصلاة الجمعة':'لصلاة '+ph.nextAdhan.name; nextT=end; }
  if(end){ const s=Math.max(0,Math.ceil((end-now)/1000)); remV=dg(Math.floor(s/3600)+':'+p2(Math.floor(s%3600/60)))+'<small>'+dg(':'+p2(s%60))+'</small>'; p=Math.round(Math.max(0,Math.min(1,(now-start)/Math.max(1,end-start)))*100); }
  const prayers=[0,2,3,4,5].map(k=>{ const t=X.t[k], isN=t===nextT, iqm=(fri&&k===2)?cfg.jum.iq:(cfg.iq[PK[k]]||0);
    return {name:(fri&&k===2)?'الجمعة':PN[k], time:hm(t), iq:iqm?'+'+dg(iqm)+'د':'', cls:isN?'next':(!tom&&t<now?'past':''), badge:isN?(ph&&ph.phase==='iqwait'?'الإقامة':'القادمة'):''}; });
  const sun = X.ram&&cfg.occ.ramadan ? [{k:'الإمساك',v:hm(X.t[0]-cfg.imsak*60000)},{k:'الإفطار',v:hm(X.t[4])}] : [{k:'الشروق',v:hm(X.t[1])},{k:'الضحى',v:hm(X.t[1]+15*60000)}];
  const tp=weather&&cfg.show.temp?dg(weather.t)+'°':'';
  return {wd:WD[d.getDay()], hij:dg(h.d)+' '+HM[h.m-1]+' '+dg(h.y)+' هـ', greg:dg(d.getDate())+' '+GM[d.getMonth()]+' '+dg(d.getFullYear())+' م', home:(cfg.rw&&cfg.rw.home)||'بيتنا العامر', city:(cfg.loc.name||'')+(tp?'  '+tp:''),
    hm:dg(hr+':'+p2(d.getMinutes())), sec:cfg.clock.sec?dg(p2(d.getSeconds())):'', ap, remL, remV, who, p, prayers, sun, ann:annText(), strip:''};
}
// بيانات تجريبية للمعاينات المصغّرة في الجوال
function sampleData(){ const H=s=>dg(s); return {wd:'الجمعة', hij:H('٩')+' رجب', greg:'', home:(cfg.rw&&cfg.rw.home)||'بيتنا العامر', city:cfg.loc.name||'', hm:H('2:04'), sec:'', ap:'م', remL:'المتبقي على أذان', remV:H('1:19'), who:'لصلاة العصر', p:60,
  prayers:[['الفجر','5:33',''],['الجمعة','12:20',''],['العصر','3:24','next'],['المغرب','5:45',''],['العشاء','7:15','']].map(([n,t,c])=>({name:n,time:H(t),iq:'+'+H(20)+'د',cls:c,badge:c?'القادمة':''})), sun:[{k:'الشروق',v:H('6:34')},{k:'الضحى',v:H('6:49')}], ann:'', strip:'الفجر '+H('5:33')+'   الظهر '+H('12:20')+'   العصر '+H('3:24')}; }
function fonts(el){
  const S=cfg.st||{}, s=el.style, n=S.nextName&&S.nextName.font, c=S.clock&&S.clock.font, d=S.date&&S.date.font;
  n?s.setProperty('--mq-display',`'${n}'`):s.removeProperty('--mq-display');
  c?s.setProperty('--mq-clock',`'${c}'`):s.removeProperty('--mq-clock');
  d?s.setProperty('--mq-sans',`'${d}'`):s.removeProperty('--mq-sans');
}
function themeFonts(t){ const S=cfg.st||{}, g=k=>S[k]&&S[k].font; return Object.assign({}, t, {f:{num:g('clock')||t.f.num, name:g('nextName')||t.f.name, label:g('date')||t.f.label}}); }
window.tplRender=(force)=>{
  if(!tplActive() || !ph) return;
  const now=Date.now(), D=dayOf(now,0), W=VW(), H=VH(), land=W>H;
  if(curMode==='miqat'){
    const tom = now>D.t[5]+cfg.adhanScr*60000 && ph.phase==='normal';
    const o={templateId:curLook.theme.id, orientation:land?'landscape':'portrait', width:W, height:H, nowMs:now, settings:data(now, tom?dayOf(now,1):D), mode:tom?'tomorrow':'normal'};
    if(ph.phase==='iqwait' && ph.cur){ o.mode='iq'; o.iqKey=PK[ph.cur.k]; o.iqEndMs=ph.iq; o.iqStartMs=ph.cur.t; }
    MiqatTpl.render(host,o); return;
  }
  // التخطيط الكامل العام: يُبنى كل دقيقة ويُحدَّث نصه كل ثانية
  const t=themeFonts(curLook.theme||THEMES.classicTheme());
  const d=gdata(now), key=Math.floor(now/60000)+'|'+land+'|'+d.prayers.map(p=>p.cls).join()+d.ann;
  if(force || host._k!==key || host._land!==land){ host._k=key; host._land=land; host.innerHTML='<div class="gW">'+THEMES.genHTML(t, land, d)+'</div>'; THEMES.genFit(host.firstChild, land); }
  else THEMES.genTick(host, d);
};
// ---------- بطاقات اختيار المظهر ----------
const LBL={all:'الأساسي', fajr:'الفجر',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء',ramadan:'رمضان',eid:'العيدان',friday:'الجمعة'};
window.LOOK_LBL=LBL;
const isLand=()=>SCREEN?VW()>VH():false;
const rowOf=k=>k==='all'?cfg.lk.all:cfg.lk.per[k];
function lookName(id){ if(!id) return 'لم يُختر'; if(id.startsWith('t:')){ const t=THEMES.get(id.slice(2)); return t?t.name:''; } if(/^[uwml]:/.test(id)) return 'صورة من صوري'; if(id.startsWith('o:')) return 'خلفية مناسبة'; return 'خلفية من خلفياتي'; }
window.lookName=lookName;
function card(id, key, on, name, sub){ const land=isLand(); return `<div class="tplCard${land?' land':''}${on?' on':''}" data-look="${esc(id)}" data-lk="${key}" role="button" tabindex="0"><div class="tth" data-lth="${esc(id)}" data-lki="${key}"></div><b>${esc(name)}</b>${sub?`<small>${esc(sub)}</small>`:''}</div>`; }
window.lookCardsHTML=(key)=>{
  const cur=rowOf(key).id||'';
  let h='<div class="tplCards">';
  THEMES.list.forEach(t=>{ h+=card('t:'+t.id, key, cur==='t:'+t.id, t.name, t.sub); });
  const mine=(cfg.bg.fav||[]).concat((cfg.bg.photos||[]).map(p=>p.id));
  mine.forEach(id=>{ h+=card(id, key, cur===id, /^[uwml]:/.test(id)?'من صوري':'من خلفياتي', ''); });
  return h+'</div>';
};
function thumbBg(id){ // خلفية من خلفياتي كصورة مصغّرة
  const land=isLand(), W=land?160:100, H=land?100:160;
  if(/^[uwml]:/.test(id)){ const u=mediaURL(id); return `<div style="position:absolute;inset:0;background:#222 ${u?`url('${esc(u)}') center/cover`:''}"></div>`; }
  const b=BG.build(id==='c'?(cfg.bg.fav[0]||'p:0:0'):id, W*4, H*4); const img=b.img&&b.img!=='none'?`background-image:${b.img.replace(/"/g,"'")};background-size:50%;`:'';
  return `<div style="position:absolute;inset:0;background-color:${b.base};${img}">${b.svg?`<svg viewBox="0 0 ${W*4} ${H*4}" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">${b.svg}</svg>`:''}</div>`;
}
window.lookCardsBind=(S, pick)=>{
  const land=isLand(), now=Date.now(), gd=(SCREEN&&TIME&&ph)?gdata(now):sampleData();
  const sd=(SCREEN&&TIME) ? data(now,dayOf(now,0)) : {homeName:(cfg.rw&&cfg.rw.home)||'بيتنا العامر', city:cfg.loc.name||'', numeralStyle:cfg.clock.digits==='hindi'?'arabic-indic':'western', timeFormat:cfg.clock.h24?'24h':'12h'};
  S.querySelectorAll('[data-lth]').forEach(el=>{
    const id=el.dataset.lth||'t:rawdah', info=(rowOf(el.dataset.lki||'all')||{}).info==='tpl'?'tpl':'mine';
    const r=el.getBoundingClientRect(), w=r.width||110, h=r.height||176;
    const t=id.startsWith('t:')?THEMES.get(id.slice(2)):null;
    if(t && info==='tpl' && t.kind==='miqat' && window.MiqatTpl){ fonts(el); MiqatTpl.render(el,{templateId:t.id, orientation:land?'landscape':'portrait', width:w, height:h, nowMs:now, settings:sd, mode:'normal'}); return; }
    if(t && info==='tpl'){ el.innerHTML=`<div style="position:absolute;inset:0;background:${t.photo?`${t.scrim?t.scrim+',':''}url('${t.photo}') center/cover`:t.bg};background-color:${t.base}"></div><div class="gW" style="position:absolute;inset:0">${THEMES.genHTML(themeFonts(t), land, gd)}</div>`; THEMES.genFit(el.querySelector('.gW'), land); return; }
    if(t){ el.innerHTML=THEMES.mineMock(themeFonts(t), land, gd); return; }
    el.innerHTML=thumbBg(id)+(info==='tpl'?'':`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font:700 ${land?24:20}px 'Reem Kufi';text-shadow:0 0 4px #000;direction:ltr">${gd.hm}</div>`);
  });
  S.querySelectorAll('[data-look]').forEach(el=>{ const go=()=>pick(el.dataset.lk, el.dataset.look); el.onclick=go; el.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); go(); } }; });
};
if(SCREEN) setTimeout(()=>window.applyAll&&applyAll(),0);
if(SCREEN) window.addEventListener('resize',()=>{ if(tplActive()){ host._k=''; setTimeout(()=>tplRender(true),50); } });
})();
