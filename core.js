// شاشة ميقاتي — المشترك بين الشاشة وصفحة التحكم
// AboEliasEduApps-AEEA
'use strict';
const WEB_VER = '8';
const A = window.Android || null;
const $ = id => document.getElementById(id);
const PN = ['الفجر','الشروق','الظهر','العصر','المغرب','العشاء'];
const PK = ['fajr','sunrise','dhuhr','asr','maghrib','isha'];
const HM = ['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
const GM = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const WD = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const CLIENT = Math.random().toString(36).slice(2,10);

// ---------------- الإعدادات ----------------
const DEF = {
  loc: {name:'جدة', cc:'SA', lat:21.4858, lng:39.1925, method:'uq', asr:'1', adj:[0,0,0,0,0,0], auto:true, how:''},
  hAdj: 0, imsak: 10,
  tpl: 'rawdah', rw: {home:'بيتنا العامر', ann:'', nameFont:'', numFont:'', labelFont:'', verse:true, en:false},
  // المظهر: الشكل الأساسي (t:قالب أو c لخلفياتي) + طريقة المعلومات + مظهر خاص لكل وقت ومناسبة
  look: {base:'t:rawdah', info:'mine', per:{fajr:'', dhuhr:'', asr:'', maghrib:'', isha:'', ramadan:'', eid:'', friday:''}},
  // الخلفيات والقوالب: واحد للجميع أو لكل صلاة؛ المصدر: pick محدد، rTpl عشوائي من القوالب، rMine عشوائي من خلفياتي، rAll عشوائي من الكل، base كالأساسي
  lk: {mode:'all', change:'prayer', every:30, all:{src:'pick', id:'t:rawdah', info:'mine'},
    per:{fajr:{src:'base',id:'',info:'mine'}, dhuhr:{src:'base',id:'',info:'mine'}, asr:{src:'base',id:'',info:'mine'}, maghrib:{src:'base',id:'',info:'mine'}, isha:{src:'base',id:'',info:'mine'}, ramadan:{src:'base',id:'',info:'mine'}, eid:{src:'base',id:'',info:'mine'}, friday:{src:'base',id:'',info:'mine'}}},
  // العناصر: الخط '' = خط القالب، الحجم ٪، الإزاحة رأسيًا، المحاذاة
  fonts: {name:'', marquee:'', date:'', rem:''},
  // خط ولون وحجم كل كلمة ورقم على الشاشة ('' = حسب القالب)
  st: {home:{font:'',color:'',sz:100}, date:{font:'',color:'',sz:100}, temp:{font:'',color:'',sz:100}, clock:{font:'',color:'',sz:100}, nextLbl:{font:'',color:'',sz:100}, nextName:{font:'',color:'',sz:100}, nextTime:{font:'',color:'',sz:100}, remLbl:{font:'',color:'',sz:100}, remNum:{font:'',color:'',sz:100}, banner:{font:'',color:'',sz:100}, strip:{font:'',color:'',sz:100}},
  el: {date:{scale:100, dy:0, al:'c'}, clock:{on:true, scale:100, dy:0, al:'c'}, next:{on:true, scale:100, dy:0, al:'c'}, rem:{scale:100, dy:0, al:'c'}, strip:{dy:0}},
  // الأصوات: كل نغمة بتشغيلها ومستواها ومدتها أو تكرارها
  tone: {beep:{on:true, vol:1, n:3}, takbeer:{on:true, vol:1}, toot:{on:true, vol:1, dur:1.5}, voice:{on:true, vol:1}, soft:{on:true, vol:0.35, every:20}, vr:{on:false, vol:1, every:10}, tick:{on:true, vol:0.6}, alarm:{on:true, vol:1, mins:3}},
  pp: {fajr:{beep:true,takbeer:true,toot:true,voice:true,soft:true}, dhuhr:{beep:true,takbeer:true,toot:true,voice:true,soft:true}, asr:{beep:true,takbeer:true,toot:true,voice:true,soft:true}, maghrib:{beep:true,takbeer:true,toot:true,voice:true,soft:true}, isha:{beep:true,takbeer:true,toot:true,voice:true,soft:true}},
  home: {kahf:true, friHour:true, ramCount:true, nightTimes:false, forecast:false, sleep:true},
  guest: {on:false, text:'أهلًا وسهلًا بكم', mute:true},
  mode: 'far', orient: 'auto', rot: 0,
  clock: {style:'flap', font:'', sec:false, digits:'hindi', h24:false, ampm:false},
  show: {home:true, date:true, temp:true, marquee:true, banner:true, hadith:false, prayerBox:false, rem:'always', remWithin:60, sunrise:true, ring:true, remStyle:'ring', glassPos:'right', ringMode:'prev', ringBefore:60, mqSize:100},
  iq: {fajr:25, dhuhr:20, asr:20, maghrib:10, isha:20}, iqSec:true,
  iqPulse: {sound:true, every:20, vol:0.35},
  jum: {iq:0, quiet:45},
  adhanScr: 3, prayMin: 10, afterMin: 5,
  snd: {pre:true, takbeer:true, toot:true, voice:true, vol:0.9, takbeerFile:'', voiceFile:'', on:{fajr:true,dhuhr:true,asr:true,maghrib:true,isha:true}},
  dhikr: {on:true, everyS:60, durS:15, off:{}},
  custom: [],
  had: {every:40},
  vr: {on:false, every:10, clips:[], tts:true},
  occ: {ramadan:true, eid:true, fasting:{arafah:true, tasua:true, ashura:true, d11:true, monthu:false, white:false, shawwal:false}, greetEvery:2},
  night: {on:false, after:90, before:30, dim:0.03},
  pulse: {on:true, every:15, count:3, pal:'rainbow'},
  bg: {fav:['p:0:0','p:1:1','p:2:2','p:5:4','p:4:3','p:13:6','p:8:9','p:9:8','p:14:5','p:3:7','p:15:2','p:16:1','q:0:0','q:1:1','q:2:2','q:5:3','q:11:6','q:3:9','q:4:2','q:6:0','q:7:1','p:6:10','q:0:11'],
       rotate:30, sched:{}, occasion:true, friday:true, fridayPal:4, photos:[]},
  text: 'auto',
  timer: {h:0, m:10},
  _v: 0, _ts: 0, _by: ''
};
const clone = o => JSON.parse(JSON.stringify(o));
let cfg;
function merge(d, s){ if(!s||typeof s!=='object'||Array.isArray(s)) return s===undefined?d:s; if(Array.isArray(d)) return Array.isArray(s)?s:d; const o={}; for(const k in d) o[k]=(k in s)?merge(d[k],s[k]):d[k]; for(const k in s) if(!(k in d)) o[k]=s[k]; return o; }
function rawLoad(){ let s=null; try{ if(A&&A.load) s=A.load('cfg'); }catch(e){} if(!s){ try{ s=localStorage.getItem('shasha_cfg'); }catch(e){} } return s; }
function loadCfg(){ try{ const raw=JSON.parse(rawLoad()||'{}'); cfg=merge(clone(DEF), raw); if(Object.keys(raw).length) migrate(cfg); else cfg._v=8; }catch(e){ cfg=clone(DEF); cfg._v=8; } }
// ترحيل الإعدادات القديمة إلى الترتيب الجديد دون فقد شيء
function migrate(c){
  const v=c._v||0;
  if(v>=8) return c;
  if(v<6) mig6(c);
  if(v<7) mig7(c);
  mig8(c); return c;
}
function mig6(c){
  c.look.base = c.tpl==='classic' ? 'c' : 't:'+(c.tpl||'rawdah');
  if(c.tpl && c.tpl!=='classic') c.look.info='tpl';
  if(c.rw){ if(c.rw.nameFont) c.fonts.name=c.rw.nameFont; if(c.rw.numFont) c.clock.font=c.rw.numFont; if(c.rw.labelFont) c.fonts.date=c.rw.labelFont; }
  if(c.fonts.name==='Cairo') c.fonts.name=''; if(c.fonts.marquee==='Reem Kufi') c.fonts.marquee=''; if(c.fonts.date==='Cairo') c.fonts.date='';
  if(c.clock.font==='Reem Kufi') c.clock.font='';
  c.el.strip.scale=c.show.mqSize||100;
  c.show.remStyle = c.show.ring ? 'ring' : 'text';
  const s=c.snd||{}, T=c.tone;
  T.beep.on=s.pre!==false; T.takbeer.on=s.takbeer!==false; T.toot.on=s.toot!==false; T.voice.on=s.voice!==false;
  if(c.iqPulse){ T.soft.on=c.iqPulse.sound!==false; T.soft.vol=c.iqPulse.vol||.35; T.soft.every=c.iqPulse.every||20; }
  if(c.vr){ T.vr.on=!!c.vr.on; T.vr.every=c.vr.every||10; }
  if(s.on) for(const k in s.on) if(s.on[k]===false && c.pp[k]) for(const t in c.pp[k]) c.pp[k][t]=false;
  const per=['fajr','dhuhr','dhuhr','asr','maghrib','isha']; // من خلفية لكل وقت (٦ فترات)
  for(const i in (c.bg&&c.bg.sched)||{}){ const v=c.bg.sched[i]; if(v && v!=='fav' && per[i] && !c.look.per[per[i]]) c.look.per[per[i]]=v; }
}
function mig7(c){ // الخطوط إلى نظام «خط ولون وحجم كل عنصر»
  const S=c.st; S.date.font=c.fonts.date||''; S.clock.font=c.clock.font||''; S.nextName.font=c.fonts.name||''; S.remNum.font=c.fonts.rem||''; S.strip.font=c.fonts.marquee||'';
  c._v=7;
}
function mig8(c){ // من «الشكل الأساسي ومظهر كل وقت» إلى «لكل صلاة مصدر ومعلومات»
  const L=c.look||{}, info=L.info==='tpl'?'tpl':'mine', P=L.per||{};
  const conv=id=>id==='c'?{src:'rMine',id:'',info}:{src:'pick',id,info};
  c.lk.all=conv(L.base||'t:rawdah');
  if(L.base==='c'){ c.lk.change='time'; c.lk.every=Math.max(5,(c.bg&&c.bg.rotate)||10); }
  let any=false;
  for(const k in c.lk.per){ const v=typeof P[k]==='string'?P[k]:''; if(v){ c.lk.per[k]=conv(v); if(!['ramadan','eid','friday'].includes(k)) any=true; } else c.lk.per[k]={src:'base',id:'',info}; }
  c.lk.mode=any?'per':'all';
  c._v=8;
}
function storeCfgLocal(){ const s=JSON.stringify(cfg); try{ localStorage.setItem('shasha_cfg', s); }catch(e){} try{ A&&A.store&&A.store('cfg', s); }catch(e){} }
function saveCfg(){ cfg._ts=Date.now(); cfg._by=CLIENT; storeCfgLocal(); if(window.onCfgSaved) onCfgSaved(); }
function kv(k, v){ // تخزين صغير دائم
  if(v===undefined){ let s=null; try{ if(A&&A.load) s=A.load(k); }catch(e){} if(!s){ try{ s=localStorage.getItem('shasha_'+k); }catch(e){} } return s; }
  try{ localStorage.setItem('shasha_'+k, v); }catch(e){} try{ A&&A.store&&A.store(k, v); }catch(e){}
}
loadCfg();

// ---------------- أدوات ----------------
const HD = '٠١٢٣٤٥٦٧٨٩';
const dg = s => cfg.clock.digits==='hindi' ? String(s).replace(/\d/g, d=>HD[d]) : String(s);
const p2 = n => (n<10?'0':'')+n;
function hm(ms, withAp){ const d=new Date(ms); let h=d.getHours(); const m=d.getMinutes(); const ap=h<12?'ص':'م'; if(!cfg.clock.h24) h=h%12||12; return dg(h+':'+p2(m))+(withAp&&!cfg.clock.h24?' '+ap:''); }
function toast(t, ms){ const e=$('toast'); if(!e) return; e.textContent=t; e.style.display='block'; clearTimeout(e._t); e._t=setTimeout(()=>e.style.display='none', ms||3500); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
const httpCb={};
window.onHttp=(id, body)=>{ const f=httpCb[id]; delete httpCb[id]; if(f) f(body); };
function http(url, cb){
  const id='h'+Math.random().toString(36).slice(2);
  if(A && A.httpGet){ httpCb[id]=cb; A.httpGet(id, url); }
  else fetch(url).then(r=>r.ok?r.text():null).then(cb).catch(()=>cb(null));
}
let lpT=null;
function longPress(el, ms, fn){
  const start=()=>{ clearTimeout(lpT); lpT=setTimeout(()=>{ lpT=null; fn(); }, ms); };
  const end=()=>{ clearTimeout(lpT); };
  el.addEventListener('touchstart', start, {passive:true}); el.addEventListener('touchend', end); el.addEventListener('touchmove', end, {passive:true});
  el.addEventListener('mousedown', start); el.addEventListener('mouseup', end); el.addEventListener('mouseleave', end);
}
// بحث المدن عبر الإنترنت (احتياط إذا لم تتوفر قاعدة المدن في الجهاز)
function searchCityOnline(q, cb){
  http('https://geocoding-api.open-meteo.com/v1/search?count=15&language=ar&name='+encodeURIComponent(q), b=>{
    try{ cb((JSON.parse(b).results||[]).map(r=>({name:r.name, country:r.country||'', cc:r.country_code||'', lat:r.latitude, lng:r.longitude, tz:r.timezone}))); }catch(e){ cb([]); }
  });
}

// ---------------- الوسائط (صور وأصوات) ----------------
// m:مفتاح = من الجوال عبر Firebase، l:مسار = ملف في الشاشة، w:رابط = صورة من الإنترنت
let MEDIA={}; try{ MEDIA=JSON.parse(kv('media')||'{}'); }catch(e){}
let WMAP={}; try{ WMAP=JSON.parse(kv('wmap')||'{}'); }catch(e){}
function mediaURL(id){
  if(!id) return '';
  if(id.startsWith('m:')) return MEDIA[id.slice(2)]||'';
  if(id.startsWith('l:')) return id.slice(2);
  if(id.startsWith('w:')) return WMAP[id.slice(2)]||id.slice(2);
  if(id.startsWith('u:')){ const p=id.slice(2), i=p.indexOf('/files/'); return i>=0?'local/'+p.slice(i+7):p; }
  if(id.startsWith('file://')){ const i=id.indexOf('/files/'); return i>=0?'local/'+id.slice(i+7):id; }
  return id;
}
window.mediaURL=mediaURL;
