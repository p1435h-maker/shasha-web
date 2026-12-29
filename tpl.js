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
#tplSig{position:absolute;z-index:7;left:0;right:0;bottom:0;padding:14px 0 3px;text-align:center;font:12px 'Roboto Mono',monospace;letter-spacing:.05em;opacity:.55;pointer-events:auto;display:none}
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
// ================= محرّك الخلفيات (الإصدار ٩) =================
function curPeriod(now){ const t=dayOf(now,0).t; return now<t[0]?'isha':now<t[2]?'fajr':now<t[3]?'dhuhr':now<t[4]?'asr':now<t[5]?'maghrib':'isha'; }
function periodStart(now){ const D=dayOf(now,0), t=D.t; if(now<t[0]) return dayOf(now,-1).t[5]; return now<t[2]?t[0]:now<t[3]?t[2]:now<t[4]?t[3]:now<t[5]?t[4]:t[5]; }
const ORD={fajr:0,dhuhr:1,asr:2,maghrib:3,isha:4};
const hash=s=>{ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; };
// شجرة الاختيار: all ← (القوالب، خلفياتي، صوري) والمفضلة
const favList=()=>{ const f=(cfg.bg.fav||[]).slice(); (cfg.bg.photos||[]).forEach(p=>{ if(p.fav!==false && !f.includes(p.id)) f.push(p.id); }); return f; };
const photoIds=()=>(cfg.bg.photos||[]).map(p=>p.id);
function kids(tok){
  if(tok==='all') return ['cat:tpl','cat:mine','cat:photo'];
  if(tok==='cat:tpl') return ['cat:tpl:dark','cat:tpl:light'];
  if(tok==='cat:tpl:dark') return THEMES.list.filter(t=>!t.light).map(t=>'t:'+t.id);
  if(tok==='cat:tpl:light') return THEMES.list.filter(t=>t.light).map(t=>'t:'+t.id);
  if(tok==='cat:mine') return BG.PAL.map((_,n)=>'cat:mine:'+n);
  if(tok.startsWith('cat:mine:')){ const n=tok.slice(9); return BG.PATTERNS.map((_,i)=>'p:'+i+':'+n).concat(BG.PARTIALS.map((_,i)=>'q:'+i+':'+n)); }
  if(tok==='cat:photo') return ['cat:photo:up','cat:photo:web','cat:photo:ai'];
  if(tok==='cat:photo:up') return photoIds().filter(id=>!id.startsWith('w:')&&!id.startsWith('a:'));
  if(tok==='cat:photo:ai') return photoIds().filter(id=>id.startsWith('a:'));
  if(tok==='cat:photo:web') return photoIds().filter(id=>id.startsWith('w:'));
  if(tok==='cat:fav') return favList();
  return [];
}
const isCat=t=>t==='all'||t.startsWith('cat:');
function parentOf(t){
  if(t==='all'||t==='cat:fav') return null;
  if(t==='cat:tpl'||t==='cat:mine'||t==='cat:photo') return 'all';
  if(t.startsWith('cat:tpl:')) return 'cat:tpl'; if(t.startsWith('cat:mine:')) return 'cat:mine'; if(t.startsWith('cat:photo:')) return 'cat:photo';
  if(t.startsWith('t:')){ const x=THEMES.get(t.slice(2)); return x&&x.light?'cat:tpl:light':'cat:tpl:dark'; }
  if(/^[pq]:/.test(t)) return 'cat:mine:'+t.split(':')[2];
  return t.startsWith('w:')?'cat:photo:web':t.startsWith('a:')?'cat:photo:ai':'cat:photo:up';
}
function leaves(t){ return isCat(t) ? kids(t).flatMap(leaves) : [t]; }
function expand(sel){ const S=new Set(); (sel&&sel.length?sel:['all']).forEach(t=>leaves(t).forEach(x=>S.add(x))); return S; }
// تبديل عقدة في الاختيار: فئة كاملة أو جزء منها أو عنصر واحد
function toggleSel(sel, tok){
  sel=(sel&&sel.length?sel:['all']).slice();
  const covered=expand(sel), on=isCat(tok)?leaves(tok).every(x=>covered.has(x))&&leaves(tok).length>0:covered.has(tok);
  const under=(t,a)=>{ for(let p=t;p;p=parentOf(p)) if(p===a) return true; return false; };
  if(!on){ sel=sel.filter(t=>!under(t,tok)); sel.push(tok); return sel; }
  // إزالة: فكّ كل فئة تغطيه إلى أبنائها ثم حذفه
  const want=new Set([...covered].filter(x=>!leaves(tok).includes(x)));
  // أعد البناء بأكبر الفئات الممكنة
  const out=[]; const build=t=>{ const L=leaves(t); if(!L.length) return; if(L.every(x=>want.has(x))){ out.push(t); return; } if(isCat(t)) kids(t).forEach(build); };
  build('all'); if(sel.includes('cat:fav')||favList().some(x=>want.has(x)&&!out.some(o=>leaves(o).includes(x)))) favList().forEach(x=>{ if(want.has(x)&&!out.some(o=>leaves(o).includes(x))) out.push(x); });
  return out;
}
function isLight(id){ if(id.startsWith('t:')){ const t=THEMES.get(id.slice(2)); return !!(t&&t.light); } if(/^[pq]:/.test(id)){ const P=BG.PAL[+id.split(':')[2]]; return P?BG.lum(P.bg)>.4:false; } return false; }
function seededShuffle(a, seed){ const r=a.slice(); let x=seed||1; for(let i=r.length-1;i>0;i--){ x=(Math.imul(x,1103515245)+12345)>>>0; const j=x%(i+1); [r[i],r[j]]=[r[j],r[i]]; } return r; }
// السطر المطبّق: المناسبة، ثم الصلاة (في المخصص)، ثم الجميع
function rowNow(now){
  const N=cfg.lk2, O=N.occ;
  if(TIME){
    const occ=occasionNow(now), D=dayOf(now,0);
    if((occ==='eid'||occ==='adha') && O.eid.on) return ['eid',O.eid];
    if(occ==='ramadan' && O.ramadan.on) return ['ramadan',O.ramadan];
    if(D.wd===5 && O.friday.on) return ['friday',O.friday];
    if(N.mode==='custom'){ const k=curPeriod(now); const r=N.per[k]; return [k, {sel:r.sel&&r.sel.length?r.sel:N.all.sel, info:r.info}]; }
  }
  return ['all',N.all];
}
function lookId(now){
  const N=cfg.lk2, [key,row]=rowNow(now);
  let pool=[...expand(row.sel)].filter(x=>!(N.hidden||[]).includes(x));
  if(!pool.length) pool=[...expand(['all'])];
  let n;
  if(N.mode==='time') n=Math.floor(now/(Math.max(5,N.every||30)*60000));
  else { const ps=TIME?periodStart(now):0; n=Math.floor(ps/86400000)*5+(TIME?ORD[curPeriod(now)]:0); }
  n+=N.skip||0;
  if(N.dayNight && TIME && pool.length>1){ const t=dayOf(now,0).t, day=now>t[1]&&now<t[4]; const f=pool.filter(x=>isLight(x)===day); if(f.length) pool=f; }
  let id;
  if(N.pin) id=N.pin;
  else if(N.mode==='fixed' || pool.length===1) id=pool[0];
  else if(N.noRepeat!==false){ const L=pool.length, cyc=Math.floor(n/L); id=seededShuffle(pool, hash(key+'|'+cyc+'|'+L))[n%L]; }
  else id=pool[hash(key+'|'+n)%pool.length];
  if(id && !id.startsWith('t:') && TIME && cfg.bg.friday && dayOf(now,0).wd===5 && !occasionNow(now)){ const p=id.split(':'); if(p[0]==='p'||p[0]==='q') id=p[0]+':'+p[1]+':'+cfg.bg.fridayPal; }
  const inf=row.info||'auto', info = inf==='tpl'?'tpl' : inf==='normal'?'mine' : inf==='mix'?(hash('i'+n)%2?'tpl':'mine') : (id&&id.startsWith('t:')?'tpl':'mine');
  return {id:id||'t:rawdah', info, key};
}
window.lkExpand=expand; window.lkToggle=toggleSel; window.lkKids=kids; window.lkParent=parentOf; window.lkLeaves=leaves;
function resolve(o){
  const id=o.id, info=o.info==='tpl'?'tpl':'mine';
  if(id && id.startsWith('t:')){ const t=THEMES.get(id.slice(2)); if(t) return {id, theme:t, info}; return {id:'c', info}; }
  if(id && id!=='c') return {id, bg:id, info};
  return {id:'c', info};
}
window.lookNow=now=>{ if(!TIME) return resolve({id:'t:rawdah', info:'mine'}); return resolve(lookId(now||Date.now())); };
window.lookCurId=()=>curLook?curLook.id:'';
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
const LBL={all:'جميع الصلوات', fajr:'الفجر',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء',ramadan:'رمضان',eid:'العيدان',friday:'الجمعة'};
window.LOOK_LBL=LBL;
const isLand=()=>SCREEN?VW()>VH():false;
function lookName(id){ if(!id) return ''; if(id.startsWith('t:')){ const t=THEMES.get(id.slice(2)); return t?t.name:''; } if(id.startsWith('a:')) return ((cfg.aiBg||{})[id.slice(2)]||{}).name||'خلفية مصممة'; if(/^[uwml]:/.test(id)) return 'صورة'; if(id.startsWith('o:')) return 'خلفية مناسبة'; const p=id.split(':'); return 'خلفية '+((BG.PAL[+p[2]]||{}).n||''); }
window.lookName=lookName;
function nodeName(t){ return ({'all':'الكل','cat:tpl':'القوالب','cat:tpl:dark':'القوالب الداكنة','cat:tpl:light':'القوالب الفاتحة','cat:mine':'خلفياتي الإسلامية','cat:photo':'صوري','cat:photo:up':'صوري المرفوعة','cat:photo:web':'صور الإنترنت','cat:photo:ai':'خلفيات الذكاء الاصطناعي','cat:fav':'المفضلة'})[t] || (t.startsWith('cat:mine:')?'الخلفيات ال'+(BG.PAL[+t.slice(9)]||{}).n:lookName(t)); }
window.lkNodeName=nodeName;
// ملخص الاختيار في سطر واحد
window.lkSummary=sel=>{ sel=sel&&sel.length?sel:['all']; const n=expand(sel).size; const names=sel.slice(0,2).map(nodeName).join('، ')+(sel.length>2?' و'+dg(sel.length-2)+' أخرى':''); return names+' — '+dg(n)+(n===1?' خلفية':' خلفية'); };
// شجرة الاختيار: مستوى الفئات قائمة بخانات، ومستوى العناصر صور مصغّرة
window.lkTreeHTML=(key, sel, at)=>{
  sel=sel&&sel.length?sel:['all']; const cov=expand(sel), hid=cfg.lk2.hidden||[], fav=favList();
  const state=t=>{ const L=leaves(t); if(!L.length) return 'off'; const k=L.filter(x=>cov.has(x)).length; return k===L.length?'on':k?'part':'off'; };
  const crumbs=[]; for(let p=at;p;p=parentOf(p)) crumbs.unshift(p);
  let h=`<div class="lkTree"><div class="lkCrumb">${crumbs.map((c,i)=>i<crumbs.length-1?`<button data-tin="${key}" data-tok="${c}">${nodeName(c)}</button> ›`:`<b>${nodeName(c)}</b>`).join(' ')}</div>`;
  const ch=at==='all'?kids('all').concat(['cat:fav']):kids(at);
  if(!ch.length) return h+'<div class="d" style="padding:8px">لا يوجد شيء هنا بعد</div></div>';
  if(ch.some(isCat)){
    h+=ch.map(t=>{ const st=state(t), n=leaves(t).length; return `<div class="lkNode"><button class="lkChk ${st}" data-ttg="${key}" data-tok="${t}" aria-label="اختيار ${nodeName(t)}">${st==='on'?'✓':st==='part'?'−':''}</button><span>${nodeName(t)} <small>${dg(n)}</small></span>${n?`<button class="btn" data-tin="${key}" data-tok="${t}">دخول ›</button>`:''}</div>`; }).join('');
  } else {
    const land=isLand();
    h+=`<div class="tplCards">`+ch.map(id=>`<div class="tplCard${land?' land':''}${cov.has(id)?' on':''}${hid.includes(id)?' hid':''}"><div class="tth" data-lth="${esc(id)}" data-lki="${key}" data-ttg="${key}" data-tok="${esc(id)}" role="button" tabindex="0"></div><div class="lkAct"><button data-fav="${esc(id)}" class="${fav.includes(id)?'on':''}" aria-label="المفضلة">★</button><button data-hide="${esc(id)}" class="${hid.includes(id)?'on':''}" aria-label="إخفاء من العشوائي">⊘</button></div><b>${esc(lookName(id))}</b></div>`).join('')+`</div>`;
  }
  return h+'</div>';
};
function thumbBg(id){ // خلفية من خلفياتي كصورة مصغّرة
  const land=isLand(), W=land?160:100, H=land?100:160;
  if(id.startsWith('a:')){ const b=(cfg.aiBg||{})[id.slice(2)]; return b?`<div style="position:absolute;inset:0;${AI.bgCss(b)}"></div>`:''; }
  if(/^[uwml]:/.test(id)){ const u=mediaURL(id); return `<div style="position:absolute;inset:0;background:#222 ${u?`url('${esc(u)}') center/cover`:''}"></div>`; }
  const b=BG.build(id==='c'?(cfg.bg.fav[0]||'p:0:0'):id, W*4, H*4); const img=b.img&&b.img!=='none'?`background-image:${b.img.replace(/"/g,"'")};background-size:50%;`:'';
  return `<div style="position:absolute;inset:0;background-color:${b.base};${img}">${b.svg?`<svg viewBox="0 0 ${W*4} ${H*4}" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">${b.svg}</svg>`:''}</div>`;
}
window.lookCardsBind=(S, pick)=>{
  const land=isLand(), now=Date.now(), gd=(SCREEN&&TIME&&ph)?gdata(now):sampleData();
  const sd=(SCREEN&&TIME) ? data(now,dayOf(now,0)) : {homeName:(cfg.rw&&cfg.rw.home)||'بيتنا العامر', city:cfg.loc.name||'', numeralStyle:cfg.clock.digits==='hindi'?'arabic-indic':'western', timeFormat:cfg.clock.h24?'24h':'12h'};
  S.querySelectorAll('[data-lth]').forEach(el=>{
    const id=el.dataset.lth||'t:rawdah', rk=el.dataset.lki||'all', row=rk==='all'?cfg.lk2.all:(cfg.lk2.per[rk]||cfg.lk2.occ[rk]||{}), ri=row.info||'auto', info=ri==='tpl'||(ri==='auto'&&id.startsWith('t:'))?'tpl':'mine';
    const r=el.getBoundingClientRect(), w=r.width||110, h=r.height||176;
    const t=id.startsWith('t:')?THEMES.get(id.slice(2)):null;
    if(t && info==='tpl' && t.kind==='miqat' && window.MiqatTpl){ fonts(el); MiqatTpl.render(el,{templateId:t.id, orientation:land?'landscape':'portrait', width:w, height:h, nowMs:now, settings:sd, mode:'normal'}); return; }
    if(t && info==='tpl'){ el.innerHTML=`<div style="position:absolute;inset:0;background:${t.photo?`${t.scrim?t.scrim+',':''}url('${t.photo}') center/cover`:t.bg};background-color:${t.base}"></div><div class="gW" style="position:absolute;inset:0">${THEMES.genHTML(themeFonts(t), land, gd)}</div>`; THEMES.genFit(el.querySelector('.gW'), land); return; }
    if(t){ el.innerHTML=THEMES.mineMock(themeFonts(t), land, gd); return; }
    el.innerHTML=thumbBg(id)+(info==='tpl'?'':`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font:700 ${land?24:20}px 'Reem Kufi';text-shadow:0 0 4px #000;direction:ltr">${gd.hm}</div>`);
  });

};
if(SCREEN) setTimeout(()=>window.applyAll&&applyAll(),0);
if(SCREEN) window.addEventListener('resize',()=>{ if(tplActive()){ host._k=''; setTimeout(()=>tplRender(true),50); } });
})();
