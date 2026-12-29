// شاشة ميقاتي — منطق الشاشة
// AboEliasEduApps-AEEA
'use strict';
const VW=()=>((cfg.rot||0)%180)?innerHeight:innerWidth;
const VH=()=>((cfg.rot||0)%180)?innerWidth:innerHeight;
// ---------------- التاريخ الهجري ----------------
function hijri(ms){
  if(A && A.hijri){ try{ const r=A.hijri(ms, cfg.hAdj); if(r){ const [y,m,d]=r.split('|').map(Number); return {y,m,d}; } }catch(e){} }
  try{
    const f=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'});
    const p={}; f.formatToParts(new Date(ms+cfg.hAdj*86400000)).forEach(x=>p[x.type]=parseInt(x.value));
    return {y:p.year, m:p.month, d:p.day};
  }catch(e){ return {y:0,m:0,d:0}; }
}

// ---------------- المواقيت ----------------
let dayCache = {};
function dayTimes(y, mo, d){
  const key=y+'-'+mo+'-'+d+'|'+JSON.stringify(cfg.loc)+cfg.hAdj;
  if(dayCache[key]) return dayCache[key];
  const noon=new Date(y, mo-1, d, 12).getTime();
  const h=hijri(noon);
  const t=PrayerCalc.base(cfg.loc, y, mo, d, h.m===9);
  const r={t, h, ram:h.m===9, date:new Date(y,mo-1,d), wd:new Date(y,mo-1,d).getDay()};
  dayCache[key]=r; return r;
}
function dayOf(ms, off){ const d=new Date(ms); d.setHours(12,0,0,0); d.setDate(d.getDate()+(off||0)); return dayTimes(d.getFullYear(), d.getMonth()+1, d.getDate()); }
function events(now){
  const L=[];
  for(const off of [-1,0,1,2]){
    const D=dayOf(now, off);
    D.t.forEach((t,k)=>{
      const fri = D.wd===5 && k===2;
      L.push({k, t, D, fri, name: fri?'الجمعة':PN[k]});
    });
  }
  return L.sort((a,b)=>a.t-b.t);
}
function iqMin(ev){ if(ev.fri) return cfg.jum.iq; return cfg.iq[PK[ev.k]]||0; }

// حالة الشاشة الآن
function phaseAt(now){
  const ev=events(now);
  let cur=null;
  for(const e of ev){ if(e.k===1) continue; if(e.t<=now) cur=e; else break; }
  const res={phase:'normal', cur, ev};
  if(cur){
    const t=cur.t, adE=t+cfg.adhanScr*60000;
    if(cur.fri && !cfg.jum.iq){
      const qE=t+cfg.jum.quiet*60000;
      if(now<adE) res.phase='adhan';
      else if(now<qE) res.phase='pray';
      else if(now<qE+cfg.afterMin*60000) res.phase='after';
    } else {
      const iq=t+iqMin(cur)*60000, iqE=iq+30000, pE=iq+cfg.prayMin*60000, aE=pE+cfg.afterMin*60000;
      res.iq=iq;
      if(now<adE && now<iq) res.phase='adhan';
      else if(now<iq) res.phase='iqwait';
      else if(now<iqE) res.phase='iqama';
      else if(now<pE) res.phase='pray';
      else if(now<aE) res.phase='after';
    }
  }
  res.next = ev.find(e=>e.t>now && (e.k!==1 || cfg.show.sunrise));
  res.nextAdhan = ev.find(e=>e.t>now && e.k!==1);
  return res;
}

// ---------------- الخلفيات ----------------
let curBg='', curBgInfo=null;
function occasionNow(now){
  const h=dayOf(now,0).h;
  if(h.m===9 && cfg.occ.ramadan) return 'ramadan';
  if(h.m===10 && h.d<=3 && cfg.occ.eid) return 'eid';
  if(h.m===12 && h.d>=10 && h.d<=13 && cfg.occ.eid) return 'adha';
  return null;
}
function periodIdx(now){
  const D=dayOf(now,0).t; // fajr,sunrise,dhuhr,asr,maghrib,isha
  if(now<D[0]) return 5; if(now<D[1]) return 0; if(now<D[2]) return 1; if(now<D[3]) return 2; if(now<D[4]) return 3; if(now<D[5]) return 4; return 5;
}
function pickBg(now){
  const occ=occasionNow(now);
  let pool;
  if(occ && cfg.bg.occasion) pool = occ==='ramadan'?['o:ramadan1','o:ramadan2']:occ==='eid'?['o:eid1','o:eid2']:['o:adha','o:eid1'];
  else {
    const s=cfg.bg.sched[periodIdx(now)]||'fav';
    pool = s==='fav' ? cfg.bg.fav.concat(cfg.bg.photos.filter(p=>p.fav!==false).map(p=>p.id)) : [s];
    pool = pool.filter(Boolean); if(!pool.length) pool=DEF.bg.fav;
  }
  const slot=Math.floor(now/(Math.max(1,cfg.bg.rotate)*60000));
  let id=pool[(slot*7+3)%pool.length];
  if(cfg.bg.friday && dayOf(now,0).wd===5 && !occ){ const p=id.split(':'); if(p[0]==='p'||p[0]==='q') id=p[0]+':'+p[1]+':'+cfg.bg.fridayPal; else id='p:0:'+cfg.bg.fridayPal; }
  return id;
}
let previewBg=null, previewUntil=0;
function applyBg(force){
  const now=Date.now(), L=window.lookNow?lookNow(now):{id:'c'};
  const W=VW(), H=VH();
  if(L.theme && !(previewBg && now<previewUntil)){ // خلفية القالب وزخرفته وألوانه
    const t=L.theme, key='t:'+t.id;
    if(!force && curBg===key && curBgInfo && curBgInfo.W===W && curBgInfo.H===H) return;
    curBg=key; curBgInfo={W,H,theme:t};
    const bg=$('bg'); bg.classList.toggle('photo', !!t.photo); bg.style.backgroundColor=t.base||'#000';
    bg.style.backgroundImage = t.photo ? (t.scrim&&t.scrim.includes('gradient')?t.scrim+',':(t.scrim?'linear-gradient('+t.scrim+','+t.scrim+'),':''))+"url('"+t.photo+"')" : t.bg;
    const ov=$('ov'); ov.setAttribute('viewBox','0 0 '+W+' '+H); ov.innerHTML=THEMES.ornSVG(t,W,H); $('scrim').style.display='none';
    const r=document.documentElement.style; document.body.classList.toggle('light', !!t.light);
    r.setProperty('--tx',t.tx); r.setProperty('--mut',t.mut); r.setProperty('--acc',t.acc); r.setProperty('--sh', t.light?'none':'0 0 .05em rgba(0,0,0,.45)');
    return;
  }
  const id = (previewBg && now<previewUntil) ? previewBg : (L.bg || pickBg(now));
  if(!force && id===curBg && curBgInfo && curBgInfo.W===W && curBgInfo.H===H) return;
  const b=BG.build(id, W, H);
  b.W=W; b.H=H; curBg=id; curBgInfo=b;
  const bg=$('bg'); bg.style.backgroundColor=b.base; bg.style.backgroundImage=b.img; bg.classList.toggle('photo', b.photo);
  const ov=$('ov'); ov.setAttribute('viewBox','0 0 '+W+' '+H); ov.innerHTML=b.svg||'';
  $('scrim').style.display=b.photo?'block':'none';
  setColors(b, id);
}
function contrast(a,b){ const x=BG.lum(a), y=BG.lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); }
function setColors(b, id){
  let light = b.light;
  if(cfg.text==='light') light=false; else if(cfg.text==='dark') light=true;
  const r=document.documentElement.style;
  document.body.classList.toggle('light', light && !b.photo);
  if(light && !b.photo){
    r.setProperty('--tx','#141414'); r.setProperty('--mut','rgba(20,20,20,.72)'); r.setProperty('--sh','none');
    const p=id.split(':'); const ln=(p[0]==='p'||p[0]==='q')?BG.PAL[+p[2]].ln:'#7A3D0A';
    r.setProperty('--acc', contrast(ln,b.base)>=4.5?ln:'#7A3D0A');
  } else {
    r.setProperty('--tx','#ffffff'); r.setProperty('--mut','rgba(255,255,255,.8)'); r.setProperty('--sh','0 0 .05em rgba(0,0,0,.55)');
    const base=b.photo?'#333333':b.base;
    const p=id.split(':'); const ln=(p[0]==='p'||p[0]==='q')?BG.PAL[+p[2]].ln:'#E9CF8A';
    const cands=[ln,'#FAC775','#9FE1CB','#FFFFFF'];
    let best=cands.find(c=>contrast(c,base)>=6) || cands.sort((x,y)=>contrast(y,base)-contrast(x,base))[0];
    if(contrast(ln,base)>=6 && ln!=='#F4C0D1' && ln!=='#E1F5EE' && ln!=='#EAF3DE' && ln!=='#B5D4F4' && ln!=='#CECBF6') best=ln; else if(contrast('#FAC775',base)>=4.5) best='#FAC775';
    r.setProperty('--acc', best);
  }
}

// ---------------- بطاقات لوحة المطار ----------------
function flapSet(el, str, small){
  const isAr = cfg.clock.digits!=='hindi';
  let w=el.querySelector('.flap');
  if(!w || w.dataset.len!=String(str.length) || w.dataset.ar!=String(isAr)){
    let h='<span class="flap'+(small?' small':'')+'" data-len="'+str.length+'" data-ar="'+isAr+'">';
    for(const ch of str){ if(/[:٫.]/.test(ch)) h+='<span class="fcol">:</span>'; else if(ch===' ') h+='<span style="width:.2em"></span>'; else h+='<span class="t'+(isAr?' arab':'')+'" data-v="'+ch+'"><span class="h tp"><span>'+ch+'</span></span><span class="h bt"><span>'+ch+'</span></span></span>'; }
    el.innerHTML=h+'</span>'; return true;
  }
  const chars=[...str].filter(c=>!/[: :٫.]/.test(c)&&c!==' ');
  w.querySelectorAll('.t').forEach((t,i)=>{
    const nv=chars[i], ov=t.dataset.v; if(nv===undefined||nv===ov) return;
    t.dataset.v=nv; t.querySelector('.tp span').textContent=nv;
    const a=document.createElement('span'); a.className='h tp ft'; a.innerHTML='<span>'+ov+'</span>';
    const b=document.createElement('span'); b.className='h bt fb'; b.innerHTML='<span>'+nv+'</span>';
    t.appendChild(a); t.appendChild(b);
    setTimeout(()=>{ t.querySelector('.bt span').textContent=nv; a.remove(); b.remove(); }, 560);
  });
  return false;
}

// ---------------- الساعة ----------------
function clockStr(now, sec){ const d=new Date(now); let h=d.getHours(); if(!cfg.clock.h24) h=h%12||12; return dg(h+':'+p2(d.getMinutes())+(sec?':'+p2(d.getSeconds()):'')); }
// خط كل عنصر: اختيار المستخدم، وإلا خط القالب، وإلا الخط الأصلي
// كل جزء: عنصره في الشاشة، ونوع خطه الافتراضي (رقم/اسم/عنوان)، وخطه الأصلي
const PARTS={home:['home','name','Cairo'], date:['date','label','Cairo'], temp:['temp','label','Cairo'], clock:['clock','num','Reem Kufi'], nextLbl:['nextLbl','label','Cairo'], nextName:['pname','name','Cairo'], nextTime:['ptime','num','Reem Kufi'], remLbl:['remLbl','label','Cairo'], remNum:['rem','num','Reem Kufi'], banner:['banner','label','Cairo'], strip:['mqIn','label','Reem Kufi']};
const OLDK={next:'nextName', rem:'remNum'};
function elFont(k){
  k=OLDK[k]||k; const st=cfg.st&&cfg.st[k];
  if(st&&st.font) return st.font;
  if(k==='remNum'&&cfg.st.clock.font) return cfg.st.clock.font;
  if(k==='nextTime'&&cfg.st.clock.font) return cfg.st.clock.font;
  const L=window.lookNow?lookNow():null, t=L&&L.theme, P=PARTS[k];
  if(t&&P) return t.f[P[1]];
  return P?P[2]:'Cairo';
}
const COLV={acc:'var(--acc)', tx:'var(--tx)', mut:'var(--mut)'};
const elColor=k=>{ const c=cfg.st&&cfg.st[k]&&cfg.st[k].color; return c?(COLV[c]||c):''; };
const elSz=k=>Math.max(.5,Math.min(2,((cfg.st&&cfg.st[k]&&cfg.st[k].sz)||100)/100));
// تطبيق خط ولون وحجم كل جزء
const BASE_EM={nextLbl:.17, nextName:.6, nextTime:.56, remLbl:.17, remNum:.8};
function applyParts(){
  for(const k in PARTS){ const e=$(PARTS[k][0]); if(!e) continue;
    e.style.fontFamily = k==='clock'?'' : "'"+elFont(k)+"','Cairo',sans-serif";
    e.style.color = elColor(k);
    if(BASE_EM[k]) e.style.fontSize=(BASE_EM[k]*elSz(k)).toFixed(3)+'em';
  }
  const rc=elColor('remNum'), rl=elColor('remLbl');
  ['ringTxt','gTxt'].forEach(i=>{ const e=$(i); if(e) e.style.fill=rc||''; });
  ['ringLbl','gLbl'].forEach(i=>{ const e=$(i); if(e){ e.style.fill=rl||''; e.setAttribute('font-family', elFont('remLbl')); } });
}
function numFont(k){ if(cfg.clock.style==='digital') return cfg.clock.digits==='hindi'?"'Changa'":"'Orbitron'"; return "'"+elFont(k||'clock')+"','Cairo'"; }
function renderClockInto(el, now, opts){
  const st=cfg.clock.style, sec=cfg.clock.sec && !opts.noSec;
  const ap = cfg.clock.ampm && !cfg.clock.h24 ? (new Date(now).getHours()<12?'ص':'م') : '';
  if(st==='flap'){ const changed=flapSet(el, clockStr(now, sec)); return changed; }
  if(st==='analog'){
    const d=new Date(now), hr=(d.getHours()%12+d.getMinutes()/60)*30, mn=(d.getMinutes()+d.getSeconds()/60)*6, sc=d.getSeconds()*6;
    let svg=el.querySelector('svg.an'), first=false;
    if(!svg){
      let nums=''; for(let n=1;n<=12;n++){ const a=n*Math.PI/6; nums+=`<text x="${100+74*Math.sin(a)}" y="${107-74*Math.cos(a)}" text-anchor="middle" font-size="19" font-weight="700" fill="currentColor" font-family="${elFont('clock')}">${dg(n)}</text>`; }
      el.innerHTML=`<svg class="an" viewBox="0 0 200 200" style="height:1em;width:1em;color:var(--tx)"><circle cx="100" cy="100" r="95" fill="rgba(0,0,0,.18)" stroke="var(--acc)" stroke-width="4"/>${nums}<line id="aH" x1="100" y1="100" x2="100" y2="52" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><line id="aM" x1="100" y1="100" x2="100" y2="30" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><line id="aS" x1="100" y1="114" x2="100" y2="26" stroke="var(--acc)" stroke-width="2"/><circle cx="100" cy="100" r="6" fill="var(--acc)"/></svg>`;
      svg=el.querySelector('svg.an'); first=true;
    }
    svg.querySelector('#aH').setAttribute('transform',`rotate(${hr} 100 100)`);
    svg.querySelector('#aM').setAttribute('transform',`rotate(${mn} 100 100)`);
    const s=svg.querySelector('#aS'); s.style.display=sec?'':'none'; s.setAttribute('transform',`rotate(${sc} 100 100)`);
    return first;
  }
  const d=new Date(now); let h=d.getHours(); if(!cfg.clock.h24) h=h%12||12;
  const html='<span class="cl" style="font-family:'+numFont()+'">'+dg(h+':'+p2(d.getMinutes()))+(sec?'<span class="secs">:'+dg(p2(d.getSeconds()))+'</span>':'')+(ap?'<span class="ap">'+ap+'</span>':'')+'</span>';
  const key=html.replace(/<span class="secs">.*?<\/span>/,'');
  if(el._k!==key){ el._k=key; el.innerHTML=html; return true; }
  if(sec){ const s=el.querySelector('.secs'); if(s) s.textContent=':'+dg(p2(d.getSeconds())); }
  return false;
}
// دائرة المتبقي بألوان الطيف (من البنفسجي إلى الأحمر)
const SPEC=['#7F77DD','#378ADD','#1D9E75','#97C459','#FAC775','#EF9F27','#E24B4A'];
function specColor(p){ p=Math.max(0,Math.min(1,p)); const s=p*(SPEC.length-1), i=Math.min(SPEC.length-2,Math.floor(s)), f=s-i; const a=[1,3,5].map(k=>parseInt(SPEC[i].substr(k,2),16)), b=[1,3,5].map(k=>parseInt(SPEC[i+1].substr(k,2),16)); return 'rgb('+a.map((v,k)=>Math.round(v+(b[k]-v)*f)).join(',')+')'; }
function setRing(now, label, str){
  let start, end;
  if(ph.phase==='iqwait'){ start=ph.cur.t; end=ph.iq; }
  else if(ph.next){ end=ph.next.t; const prev=ph.ev.filter(e=>e.t<=now && (e.k!==1||cfg.show.sunrise)).pop(); start = cfg.show.ringMode==='before' ? end-cfg.show.ringBefore*60000 : (prev?prev.t:end-6*3600000); }
  else return;
  const p=(now-start)/Math.max(1,end-start), arc=$('ringArc');
  arc.setAttribute('stroke-dashoffset', (540.35*Math.max(0,Math.min(1,p))).toFixed(1)); arc.setAttribute('stroke', specColor(p));
  if($('ringLbl').textContent!==label) $('ringLbl').textContent=label;
  const t=$('ringTxt'); if(t.textContent!==str){ t.textContent=str; t.setAttribute('font-family', numFont('rem').replace(/'/g,'')); t.setAttribute('font-size', str.length>4?50:58); }
}
// الساعة الرملية: الرمل ينزل من الأعلى إلى الأسفل
const GLASS_DEFS=`<defs><linearGradient id="gWood" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F3D98C"/><stop offset=".5" stop-color="#C9963B"/><stop offset="1" stop-color="#8A5F1E"/></linearGradient>
<linearGradient id="gSand" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F6DE9A"/><stop offset="1" stop-color="#D49A3A"/></linearGradient>
<linearGradient id="gGl" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".14"/></linearGradient>
<clipPath id="gcU"><path d="M112 36 C112 78 140 96 146 108 L154 108 C160 96 188 78 188 36 Z"/></clipPath>
<clipPath id="gcD"><path d="M146 112 C140 124 112 142 112 186 L188 186 C188 142 160 124 154 112 Z"/></clipPath></defs>`;
const GLASS_G=`<rect x="104" y="196" width="92" height="12" rx="5" fill="url(#gWood)"/><rect x="104" y="20" width="92" height="12" rx="5" fill="url(#gWood)"/>
<rect x="107" y="30" width="5" height="168" rx="2" fill="url(#gWood)" opacity=".9"/><rect x="188" y="30" width="5" height="168" rx="2" fill="url(#gWood)" opacity=".9"/>
<path d="M114 34 C114 78 142 96 147 110 C142 124 114 142 114 194 L186 194 C186 142 158 124 153 110 C158 96 186 78 186 34 Z" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.5)" stroke-width="2"/>
<rect id="gUp" x="110" y="38" width="80" height="70" clip-path="url(#gcU)" fill="url(#gSand)"/>
<path id="gPile" d="M112 186 L112 183 Q150 178 188 183 L188 186 Z" clip-path="url(#gcD)" fill="url(#gSand)"/>
<line id="gStream" x1="150" y1="108" x2="150" y2="186" stroke="#E9C46A" stroke-width="2.2" stroke-dasharray="4 5"><animate attributeName="stroke-dashoffset" from="18" to="0" dur=".6s" repeatCount="indefinite"/></line>
<path d="M114 34 C114 78 142 96 147 110 C142 124 114 142 114 194 L186 194 C186 142 158 124 153 110 C158 96 186 78 186 34 Z" fill="url(#gGl)"/>
<path d="M121 44 C122 70 134 86 141 96" stroke="#fff" stroke-opacity=".45" stroke-width="3" fill="none" stroke-linecap="round"/>`;
// الوقت يمين الساعة الرملية أو يسارها أو فوقها أو تحتها
let glassPos='';
function buildGlass(){
  const pos=cfg.show.glassPos||'right'; if(pos===glassPos && $('gUp')) return; glassPos=pos;
  const g=$('glass'), T=(x,y,fs)=>`<text id="gLbl" x="${x}" y="${y}" text-anchor="middle" font-size="${Math.round(fs*.24)}" font-weight="700" fill="var(--mut)" font-family="Cairo"></text><text id="gTxt" x="${x}" y="${y+fs*.95}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="var(--acc)" style="direction:ltr;unicode-bidi:bidi-override"></text>`;
  let vb, gt, tx;
  if(pos==='right'){ vb='0 0 400 230'; gt='translate(-96 0)'; tx=T(272,74,96); }
  else if(pos==='left'){ vb='0 0 400 230'; gt='translate(196 0)'; tx=T(128,74,96); }
  else if(pos==='top'){ vb='0 0 300 370'; gt='translate(0 140)'; tx=T(150,30,96); }
  else { vb='0 0 300 370'; gt='translate(0 0)'; tx=T(150,246,96); }
  g.setAttribute('viewBox', vb); g.innerHTML=GLASS_DEFS+`<g transform="${gt}">${GLASS_G}</g>`+tx;
  applyParts();
}
function setGlass(now, label, str){
  let start, end;
  if(ph.phase==='iqwait'){ start=ph.cur.t; end=ph.iq; }
  else if(ph.next){ end=ph.next.t; const prev=ph.ev.filter(e=>e.t<=now && (e.k!==1||cfg.show.sunrise)).pop(); start = cfg.show.ringMode==='before' ? end-cfg.show.ringBefore*60000 : (prev?prev.t:end-6*3600000); }
  else return;
  buildGlass();
  const p=Math.max(0,Math.min(1,(now-start)/Math.max(1,end-start)));
  const up=$('gUp'), pile=$('gPile'); if(!up) return;
  const topY=38+70*p; up.setAttribute('y', topY.toFixed(1)); up.setAttribute('height', Math.max(0,108-topY).toFixed(1));
  const hgt=6+62*p, yb=186;
  pile.setAttribute('d', `M112 ${yb} L112 ${yb-hgt*.45} Q150 ${yb-hgt*1.25} 188 ${yb-hgt*.45} L188 ${yb} Z`);
  $('gStream').style.opacity = p<.995 ? 1 : 0;
  if($('gLbl').textContent!==label) $('gLbl').textContent=label;
  const t=$('gTxt'); if(t.textContent!==str){ t.textContent=str; t.setAttribute('font-family', numFont('rem').replace(/'/g,'')); t.setAttribute('font-size', str.length>5?78:96); }
}
function remStr(ms, withSec){
  if(withSec){ const s=Math.max(0,Math.ceil(ms/1000)); const m=Math.floor(s/60); return dg(m+':'+p2(s%60)); }
  const m=Math.max(0,Math.ceil(ms/60000)); return dg(Math.floor(m/60)+':'+p2(m%60));
}
function setRem(str){
  const el=$('rem');
  if(cfg.clock.style==='flap'){ if(flapSet(el, str, true)) needFit=true; }
  else { el.style.fontFamily=numFont('rem'); if(el.textContent!==str){ if(el.textContent.length!==str.length) needFit=true; el.textContent=str; } }
}

// ---------------- التخطيط وملاءمة الخطوط ----------------
let needFit=true;
function applyRot(){
  const r=$('root'), rot=cfg.rot||0, iw=innerWidth, ih=innerHeight;
  if(rot===90){ r.style.width=ih+'px'; r.style.height=iw+'px'; r.style.transform='translateX('+iw+'px) rotate(90deg)'; }
  else if(rot===270){ r.style.width=ih+'px'; r.style.height=iw+'px'; r.style.transform='translateY('+ih+'px) rotate(-90deg)'; }
  else if(rot===180){ r.style.width=iw+'px'; r.style.height=ih+'px'; r.style.transform='translate('+iw+'px,'+ih+'px) rotate(180deg)'; }
  else { r.style.width='100%'; r.style.height='100%'; r.style.transform='none'; }
}
function layout(){
  applyRot();
  const W=VW(), H=VH(), land=W>H;
  document.documentElement.style.setProperty('--vw', (W/100)+'px'); document.documentElement.style.setProperty('--vh', (H/100)+'px');
  document.body.classList.toggle('land', land);
  const far=cfg.mode==='far';
  const sigH=Math.max(14, Math.round(H*(land?.032:.024)));
  const E=cfg.el, sc=k=>Math.max(.6,Math.min(1.5,((E[k]&&E[k].scale)||100)/100));
  const mqH=cfg.show.marquee ? Math.round(H*(land?.105:.072)*Math.max(.6,Math.min(2.2,((E.strip&&E.strip.scale)||cfg.show.mqSize||100)/100))) : 0;
  const s=$('sig'); s.style.height=sigH+'px'; s.style.fontSize=Math.round(sigH*.62)+'px';
  const mq=$('marquee'); mq.style.display=cfg.show.marquee?'flex':'none'; mq.style.bottom=(sigH-Math.round(((E.strip&&E.strip.dy)||0)*H/800))+'px'; mq.style.height=mqH+'px'; $('mqIn').style.fontSize=Math.round(mqH*.68*Math.min(1.3,elSz('strip')))+'px';
  const main=$('main'); main.style.height=(H-sigH-mqH)+'px';
  const tb=$('topbar'); const tbH=Math.round(H*(land?.085:.06)); tb.style.height=tbH+'px'; tb.style.marginTop=Math.round(H*.012)+'px'; $('temp').style.fontSize=Math.round(tbH*.62*elSz('temp'))+'px'; const hn=$('home'); hn.style.fontSize=Math.round(tbH*.66*elSz('home'))+'px'; hn.textContent=cfg.show.home!==false?((cfg.rw&&cfg.rw.home)||''):'';
  $('timerBar').style.bottom=(sigH+mqH+Math.round(H*.015))+'px'; $('timerBar').style.fontSize=Math.round(H*(land?.075:.05))+'px';
  const mid=$('mid'), colB=$('colB');
  const rs=cfg.show.remStyle||'text';
  $('remBlk').classList.toggle('ringOn', rs==='ring'); $('remBlk').classList.toggle('glassOn', rs==='glass');
  $('clock').classList.toggle('hide', E.clock.on===false); $('nextBlk').classList.toggle('hide', E.next.on===false);
  const AL={r:'flex-start', c:'center', l:'flex-end'};
  [['date','date'],['clock','clock'],['next','nextBlk'],['rem','remBlk']].forEach(([k,id])=>{ const e=$(id), c=E[k]||{}; e.style.alignItems=AL[c.al||'c']; e.style.textAlign={r:'right',c:'center',l:'left'}[c.al||'c']; e.style.transform=c.dy?'translateY('+Math.round(c.dy*H/800)+'px)':''; });
  const rr=document.documentElement.style; rr.setProperty('--pnf', "'"+elFont('next')+"','Cairo',sans-serif"); rr.setProperty('--mqf', "'"+elFont('strip')+"','Cairo',sans-serif"); rr.setProperty('--dtf', "'"+elFont('date')+"','Cairo',sans-serif"); rr.setProperty('--nf', "'"+elFont('clock')+"','Cairo',sans-serif"); rr.setProperty('--rmf', numFont('rem'));
  applyParts(); $('clock').style.color=elColor('clock');
  mid.style.flexDirection = land?'row':'column';
  const showRem = remVisible;
  $('remBlk').classList.toggle('hide', !showRem);
  $('hadBlk').classList.toggle('hide', !cfg.show.hadith);
  $('date').classList.toggle('hide', !cfg.show.date);
  $('temp').style.visibility = cfg.show.temp?'visible':'hidden';
  ['nextBlk','remBlk'].forEach(i=>{ $(i).classList.toggle('box', !!cfg.show.prayerBox); });
  const W8 = land
    ? {date:.75, mid:5.2, clock:1.15, colB:1, next:1, rem:1.05, ram:1.15, had:1.5, banner:.75}
    : (far ? {date:.7, mid:8.6, clock:3.1, colB:5.5, next:2.8, rem:2.7, ram:1.4, had:2.4, banner:.75}
           : {date:.7, mid:6.8, clock:2.4, colB:4.4, next:2.3, rem:2.1, ram:1.3, had:3.2, banner:.7});
  if(!showRem){ W8.next+=W8.rem*.45; if(!land) { W8.colB-=W8.rem*.55; W8.mid-=W8.rem*.55; } }
  if(rs==='glass' && showRem){ W8.rem*=1.4; W8.colB+=W8.rem*.25; }
  W8.date*=sc('date'); W8.clock*=sc('clock'); W8.next*=sc('next'); W8.rem*=sc('rem');
  if(E.clock.on===false){ if(land) W8.colB+=W8.clock; else { W8.colB+=W8.clock*.6; W8.mid-=W8.clock*.4; } W8.clock=0; }
  if(E.next.on===false){ W8.rem+=W8.next*.6; W8.next=0; }
  $('date').style.flex=W8.date+' 1 0'; mid.style.flex=W8.mid+' 1 0'; $('clock').style.flex=W8.clock+' 1 0'; colB.style.flex=W8.colB+' 1 0';
  $('nextBlk').style.flex=W8.next+' 1 0'; $('remBlk').style.flex=W8.rem+' 1 0'; $('ramBlk').style.flex=W8.ram+' 1 0'; $('hadBlk').style.flex=W8.had+' 1 0'; $('banner').style.flex=W8.banner+' 1 0';
  needFit=true;
}
function fitEl(el, maxPx){
  if(el.classList.contains('hide') || !el.offsetParent) return;
  const H=el.clientHeight, W=el.clientWidth; if(H<4||W<4) return;
  let lo=6, hi=Math.min(maxPx||H*1.2, 2000), best=lo;
  for(let i=0;i<16;i++){
    const mid=(lo+hi)/2; el.style.fontSize=mid+'px';
    if(el.scrollHeight<=H+1 && el.scrollWidth<=W+1){ best=mid; lo=mid; } else hi=mid;
    if(hi-lo<0.5) break;
  }
  el.style.fontSize=Math.floor(best)+'px';
}
function fitAll(){
  needFit=false;
  const H=VH();
  fitEl($('date'), H*.06);
  fitEl($('clock'));
  fitEl($('nextBlk'));
  fitEl($('remBlk'));
  if((cfg.show.remStyle||'text')==='text'){ const pt=parseFloat(getComputedStyle($('ptime')).fontSize), rb=$('remBlk'), rf=parseFloat(rb.style.fontSize||'0'); if(pt && rf*0.8>pt) rb.style.fontSize=Math.floor(pt/0.8)+'px'; }
  fitEl($('ramBlk'));
  fitEl($('hadBlk'), H*.075);
  fitEl($('banner'), H*.06);
}

// ---------------- العرض كل ثانية ----------------
let remVisible=true, lastMinute=-1, dateAlt=0, ph=null, fullMode=null;
function render(){
  const now=Date.now();
  ph=phaseAt(now);
  // الساعة
  if(renderClockInto($('clock'), now, {})) needFit=true;
  // الصلاة القادمة والمتبقي
  let showRem=true, label='الصلاة القادمة', name='', time='', rlabel='المتبقي', rstr='';
  if(ph.phase==='iqwait'){
    label='الإقامة'; name=ph.cur.name; time=hm(ph.iq); rlabel='المتبقي للإقامة'; rstr=remStr(ph.iq-now, cfg.iqSec);
  } else if(ph.next){
    name=ph.next.name; time=hm(ph.next.t); rstr=remStr(ph.next.t-now, false);
    const r=cfg.show.rem; showRem = r==='always' || (r==='within' && ph.next.t-now<=cfg.show.remWithin*60000);
    if(ph.next.k===1) label='الشروق بعد';
  }
  if(label==='الشروق بعد'){ label='القادم'; }
  if(showRem!==remVisible){ remVisible=showRem; layout(); }
  if($('nextLbl').textContent!==label) $('nextLbl').textContent=label;
  if($('pname').textContent!==name){ $('pname').textContent=name; needFit=true; }
  if($('ptime').textContent!==time){ $('ptime').textContent=time; needFit=true; }
  if($('remLbl').textContent!==rlabel){ $('remLbl').textContent=rlabel; needFit=true; }
  if(showRem){ const rs=cfg.show.remStyle||'text'; if(rs==='ring') setRing(now, rlabel, rstr); else if(rs==='glass') setGlass(now, rlabel, rstr); else setRem(rstr); }
  // كل دقيقة
  const mi=Math.floor(now/60000);
  if(mi!==lastMinute){ lastMinute=mi; minuteTasks(now); }
  // الطبقات
  phaseLayers(now);
  sounds(now);
  timerTick(now);
  window.tplRender&&tplRender();
  if(needFit) fitAll();
}
function minuteTasks(now){
  occDeco(); friDeco();
  if(window.tplLookChanged && tplLookChanged(now)) swapLook();
  applyBg();
  marquee(now);
  ramadanBlk(now);
  bannerBlk(now);
  nightCheck(now);
  needFit=true;
}
setInterval(()=>{ // التاريخ بالتناوب
  if(!cfg.show.date) return;
  dateAlt=1-dateAlt; const e=$('date'); e.style.opacity=0;
  setTimeout(()=>{ e.textContent=dateText(Date.now()); e.style.opacity=1; }, 450);
}, 6000);
function dateText(now){
  const d=new Date(now), D=dayOf(now,0); const wd=WD[d.getDay()];
  if(dateAlt===0){ const h=hijri(now); return wd+' '+dg(h.d)+' '+HM[h.m-1]+' '+dg(h.y)+'هـ'; }
  return wd+' '+dg(d.getDate())+' '+GM[d.getMonth()]+' '+dg(d.getFullYear())+'م';
}

function marquee(now){
  const D=dayOf(now,0), N=dayOf(now,1);
  const nx=ph&&ph.next?ph.next.t:0;
  let h='';
  const tom = now>D.t[5]+60000, X = tom?N:D;
  const ev=events(now).filter(e=>e.t>=X.t[0]-1 && e.t<=X.t[5]+1 && (e.k!==1||cfg.show.sunrise));
  if(tom) h+='<span class="rm">مواقيت الغد</span>';
  if(X.ram) h+='<span>الإمساك '+hm(X.t[0]-cfg.imsak*60000)+'</span>';
  ev.forEach(e=>{ h+='<span class="'+(e.t===nx?'nx':'')+'">'+e.name+' '+hm(e.t)+'</span>'; });
  const fr=fastingReminder(now); if(fr) h+='<span class="rm">تذكير: غدًا '+fr.title+'</span>';
  if(cfg.home&&cfg.home.nightTimes){ const mg=now>D.t[4]?D.t[4]:dayOf(now,-1).t[4], fj=now>D.t[4]?N.t[0]:D.t[0], len=fj-mg; h+='<span>منتصف الليل '+hm(mg+len/2)+'</span><span>الثلث الأخير '+hm(mg+len*2/3)+'</span>'; }
  if(cfg.home&&cfg.home.forecast&&weather&&weather.max!=null) h+='<span class="rm">طقس اليوم '+dg(weather.max)+'° '+dg(weather.min)+'°'+(weather.rain>=30?' مطر '+dg(weather.rain)+'٪':'')+'</span>';
  const el=$('mqIn');
  if(el._h!==h){ el._h=h; el.innerHTML=h; startMarquee(); }
}
function startMarquee(){
  const el=$('mqIn'), box=$('marquee');
  if(el._anim) el._anim.cancel();
  el.style.paddingInlineStart='0'; el.style.position='absolute'; el.style.left='0';
  requestAnimationFrame(()=>{
    const w=el.scrollWidth, W=box.clientWidth; if(!w||!W) return;
    const pxs=Math.max(60, W*.085);
    el._anim=el.animate([{transform:'translateX('+(-w)+'px)'},{transform:'translateX('+W+'px)'}], {duration:(w+W)/pxs*1000, iterations:Infinity});
  });
}
function ramadanBlk(now){
  const D=dayOf(now,0); const show=D.ram && cfg.occ.ramadan;
  $('ramBlk').classList.toggle('hide', !show);
  if(show){ $('imsak').textContent=hm(D.t[0]-cfg.imsak*60000); $('iftar').textContent=hm(D.t[4]); }
}
function fastingReminder(now){
  // من مغرب اليوم السابق حتى فجر يوم الصيام
  const D0=dayOf(now,0), D1=dayOf(now,1);
  let target=null;
  if(now>=D0.t[4]) target=D1; else if(now<D0.t[0]) target=D0; else return null;
  const h=target.h, F=CONTENT.fasting, on=cfg.occ.fasting;
  for(const k of ['arafah','tasua','ashura','d11']){ if(on[k] && h.m===F[k].m && h.d===F[k].d) return Object.assign({k},F[k]); }
  if(on.white && h.m!==9 && (h.d===13||h.d===14||h.d===15) && !(h.m===12&&h.d===13)) return Object.assign({k:'white'},F.white);
  if(on.shawwal && h.m===10 && h.d>=2 && h.d<=7) return Object.assign({k:'shawwal'},F.shawwal);
  if(on.monthu && h.m!==9 && (target.wd===1||target.wd===4) && !(h.m===10&&h.d===1) && !(h.m===12&&h.d>=10&&h.d<=13)) return Object.assign({k:'monthu'},F.monthu);
  return null;
}
function homeItems(now){
  const L=[], D=dayOf(now,0), H=cfg.home||{}, occ=occasionNow(now), h=D.h, fr=fastingReminder(now);
  if(cfg.guest&&cfg.guest.on&&cfg.guest.text) L.push(cfg.guest.text);
  if(occ==='ramadan') L.push(CONTENT.greetings.ramadan.title);
  else if(occ==='eid'||occ==='adha') L.push(CONTENT.greetings.eid.title);
  else if(h.m===12&&h.d===9) L.push('يوم عرفة');
  if(fr) L.push('غدًا '+fr.title);
  if(D.ram && cfg.occ.ramadan && H.ramCount){ const m=D.t[4]-now; if(m>0 && now>D.t[0]) L.push('متبقٍّ للإفطار '+remStr(m,false)); }
  if(D.wd===5){ const m=D.t[4]-now;
    if(H.friHour && m>0 && m<=3600000) L.push('آخر ساعة من الجمعة '+remStr(m,false));
    else if(H.kahf && now<D.t[3]) L.push('تذكير بقراءة سورة الكهف'); }
  return L;
}
let banIdx=0;
function bannerBlk(now){
  const L=homeItems(now); const t=L.length?L[banIdx++%L.length]:'';
  const e=$('banner'); const show=!!t && cfg.show.banner;
  e.classList.toggle('hide', !show);
  if(e.textContent!==t){ e.textContent=t; needFit=true; }
}
setInterval(()=>{ if(homeItems(Date.now()).length>1) bannerBlk(Date.now()); }, 8000);

// ---------------- الطبقات الكاملة (أذان، إقامة، صلاة، أذكار) ----------------
let dhikrUntil=0, nextDhikr=Date.now()+20000, dhikrCount=0, afterIdx=0, afterNext=0, lastPhase='';
function showFull(kind, top, txt, src, big, cd, dur){
  const f=$('full'); f._dur=dur||15000;
  const key=kind+'|'+top+'|'+txt+'|'+src;
  if(!f.classList.contains('on')){ f.classList.add('on','fade'); document.body.classList.add('fullon'); }
  if(f._k!==key){
    f._k=key; f.classList.remove('fade'); void f.offsetWidth; f.classList.add('fade');
    $('fullTop').textContent=top||''; $('fullTxt').textContent=txt||''; $('fullTxt').className=big?'big':'';
    $('fullSrc').textContent=src||''; $('fullCd').textContent=cd||'';
    fitFull();
  } else if(cd!==undefined && $('fullCd').textContent!==cd){ $('fullCd').textContent=cd; }
}
// ملء الشاشة بأكبر خط ممكن؛ والنص الطويل يبقى بخط كبير مثل النص القصير ويصعد تدريجيًا حتى نهايته
const REF_TXT='سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ، لَا إِلَهَ إِلَّا اللَّهُ';
let refSz={}, fullNeed=0;
const READ_WPS={slow:1.4, mid:1.9, fast:2.6}; // كلمات في الثانية لقارئ الشاشة
function fitSize(f, inn, avH, avW, H){ let lo=10, hi=H*.2, best=lo; for(let i=0;i<16;i++){ const m=(lo+hi)/2; f.style.fontSize=m+'px'; if(inn.scrollHeight<=avH && inn.scrollWidth<=avW+1){best=m;lo=m;} else hi=m; } return Math.floor(best); }
function fitFull(){
  const f=$('full'), H=VH(), inn=$('fullIn'), tx=$('fullTxt');
  $('fullTop').style.fontSize='.32em'; $('fullSrc').style.fontSize='.36em'; $('fullCd').style.fontSize=$('fullCd').textContent?'1.3em':'0';
  tx.style.fontSize=tx.className==='big'?'1.25em':'1em';
  f.classList.remove('scroll'); inn.style.transition='none'; inn.style.transform=''; clearTimeout(f._sc); fullNeed=0;
  const cs=getComputedStyle(f), avH=f.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom), avW=inn.clientWidth;
  let best=fitSize(f, inn, avH, avW, H);
  if(tx.className==='big' || cfg.dhikr.scroll==='off'){ f.style.fontSize=best+'px'; return; }
  // حجم النص القصير المعتاد على هذه الشاشة
  const rk=Math.round(avW)+'x'+Math.round(avH);
  if(!refSz[rk]){ const t0=tx.textContent, s0=$('fullSrc').textContent; tx.textContent=REF_TXT; $('fullSrc').textContent='متفق عليه'; refSz[rk]=fitSize(f, inn, avH, avW, H); tx.textContent=t0; $('fullSrc').textContent=s0; }
  const ref=refSz[rk];
  if(best>=ref*.85){ f.style.fontSize=best+'px'; return; }
  f.style.fontSize=ref+'px'; f.classList.add('scroll');
  const off=inn.scrollHeight-avH; if(off<=0) return;
  // المرحلة ١: يبقى ثابتًا حتى يقرأ القارئ ما ظهر منه؛ المرحلة ٢: يصعد بما يناسب بقية المدة المقررة،
  // وإن كان النص أطول من أن يُقرأ فيها يُبطَّأ الصعود ويُزاد الوقت؛ المرحلة ٣: يبقى آخره ظاهرًا قليلًا
  const wps=READ_WPS[cfg.dhikr.scroll]||1.9, words=(tx.textContent.match(/\S+/g)||[]).length;
  const visFrac=Math.max(.15, Math.min(1, (avH - tx.offsetTop) / Math.max(1, tx.offsetHeight)));
  const visW=Math.round(words*visFrac), restW=Math.max(1, words-visW);
  const hold=Math.max(3000, (1+visW/wps)*1000), end=3000;
  const readMove=restW/wps*1000, plan=f._dur||15000;
  const move=Math.max(readMove, plan-hold-end, 4000);
  fullNeed=hold+move+end; // وقت عرض النص كاملًا
  f._plan={hold, move, end, words, visW};
  f._sc=setTimeout(()=>{ inn.style.transition='transform '+(move/1000)+'s linear'; inn.style.transform='translateY(-'+off+'px)'; }, hold);
}
// وقت العرض: المدة المقررة، أو أطول قليلًا إن احتاج النص الطويل وقتًا ليكتمل
const fullDur=ms=>Math.max(ms, fullNeed);
function hideFull(){ const f=$('full'); f.classList.remove('on'); f._k=''; document.body.classList.remove('fullon'); }
function pool(now){
  const D=dayOf(now,0), C=CONTENT, items=[];
  const off=cfg.dhikr.off||{};
  const add=(arr,top,cat)=>arr.forEach((x,i)=>{ if(!off[cat+i]) items.push({top, t:x.t, s:x.s}); });
  const t=D.t; let ctx=null;
  if(now>t[0] && now<t[1]+2*3600000) ctx='morning'; else if(now>t[3] && now<t[4]) ctx='evening';
  if(now>t[5]+30*60000 && cfg.home && cfg.home.sleep!==false && C.sleep) ctx='sleep';
  if(ctx==='sleep'){ add(C.sleep,'أذكار النوم','s'); add(C.sleep,'أذكار النوم','s'); }
  if(ctx==='morning') add(C.morning,'أذكار الصباح','m');
  else if(ctx==='evening') add(C.evening,'أذكار المساء','e');
  if(D.h.m===12 && D.h.d===9) add(C.arafah,'يوم عرفة','a');
  if(D.ram && D.h.d>=20 && (now>t[4]||now<t[0])) add(C.lastTen,'العشر الأواخر','l');
  add(C.dhikr,'اذكر الله','d');
  if(!cfg.show.hadith) add(C.hadith,'','h');
  (cfg.custom||[]).forEach(x=>{ if(x.on!==false && x.t && (x.k!=='hadith'&&x.k!=='ayah' || !cfg.show.hadith)) items.push({top:x.k==='dhikr'?'اذكر الله':x.k==='dua'?'دعاء':'', t:x.t, s:x.s||''}); });
  return items;
}
function special(now){
  const occ=occasionNow(now), fr=fastingReminder(now), G=CONTENT.greetings;
  if(fr) return {top:'تذكير', t:'غدًا '+fr.title, s:fr.t?fr.t+' — '+fr.s:'', big:true};
  if(occ==='ramadan') return {top:'', t:G.ramadan.title, s:G.ramadan.sub, big:true};
  if(occ==='eid'||occ==='adha') return {top:'', t:G.eid.title, s:G.eid.sub, big:true};
  return null;
}
function phaseLayers(now){
  const p=ph.phase;
  const quiet=$('quiet');
  if(p!==lastPhase){ lastPhase=p; if(p!=='after') afterNext=0; if(p==='normal') hideFull(); }
  if(nightOn && p==='normal'){ hideFull(); quiet.classList.remove('on'); return; }
  if(p==='adhan'){
    const D=ph.cur.D; const isIftar=D.ram && ph.cur.k===4;
    const sub = isIftar ? CONTENT.iftar[0] : CONTENT.adhan[Math.floor((now-ph.cur.t)/20000)%CONTENT.adhan.length];
    showFull('adhan', 'حان الآن موعد أذان', (ph.cur.fri?'صلاة الجمعة':'صلاة '+ph.cur.name), sub.t+' — '+sub.s, true);
    quiet.classList.remove('on'); return;
  }
  if(p==='iqama'||p==='pray'){ hideFull(); quiet.classList.add('on'); $('qClock').textContent=clockStr(now,false); $('qName').textContent=ph.cur.fri?'الجمعة':ph.cur.name;
    const H=VH(), W=VW(), m=Math.min(W,H*.62); $('qTop').style.fontSize=(m*.085)+'px'; $('qName').style.fontSize=(m*.2)+'px'; $('qClock').style.fontSize=(m*.13)+'px';
    const ts=cfg.tone.soft; if(ts.on && ts.every>0 && ppOn(ph.cur.k,'soft')){ const k=Math.floor((now-(ph.iq||ph.cur.t))/(ts.every*1000)); if(k>0) fire('qp'+(ph.iq||ph.cur.t)+'_'+k, SND.soft); }
    return; }
  quiet.classList.remove('on');
  if(p==='after'){
    if(now>=afterNext){ const C=CONTENT.after, x=C[afterIdx++%C.length]; showFull('after','أذكار بعد الصلاة', x.t, x.s, false, undefined, 20000); afterNext=now+fullDur(20000); }
    return;
  }
  if(p==='iqwait'){ hideFull(); return; }
  // الوضع العادي: التذكيرات ثم شاشة الأذكار الدورية
  if(!(dhikrUntil && now<dhikrUntil) && reminders(now)) return;
  if(dhikrUntil && now<dhikrUntil) return;
  if(dhikrUntil && now>=dhikrUntil){ dhikrUntil=0; hideFull(); }
  const blocked = !cfg.dhikr.on || (ph.nextAdhan && ph.nextAdhan.t-now<10*60000) || $('settings').classList.contains('on') || $('lock').classList.contains('on');
  if(!blocked && now>=nextDhikr){
    dhikrCount++;
    const sp=special(now);
    let it;
    if(sp && dhikrCount%Math.max(1,cfg.occ.greetEvery)===0) it=sp;
    else { const P=pool(now); it=P[Math.floor(Math.random()*P.length)]; }
    if(it){ showFull('dhikr', it.top, it.t, it.s, !!it.big, undefined, cfg.dhikr.durS*1000); dhikrUntil=now+fullDur(cfg.dhikr.durS*1000); }
    nextDhikr=Math.max(now+Math.max(cfg.dhikr.everyS, cfg.dhikr.durS+5)*1000, (dhikrUntil||now)+5000);
  }
}
// مربع الحديث (الوضع العادي)
let hadIdx=Math.floor(Math.random()*50);
function hadithBox(){
  if(!cfg.show.hadith) return;
  const L=CONTENT.hadith.filter((x,i)=>!(cfg.dhikr.off||{})['h'+i] && x.t.replace(/[ً-ْ]/g,'').length<=110).concat((cfg.custom||[]).filter(x=>x.on!==false && (x.k==='hadith'||x.k==='ayah') && x.t.replace(/[ً-ْ]/g,'').length<=110));
  if(!L.length) return; const x=L[hadIdx++%L.length]; const e=$('hadBlk');
  e.style.opacity=0; setTimeout(()=>{ e.innerHTML=esc(x.t)+'<small>'+esc(x.s)+'</small>'; e.style.opacity=1; fitEl(e, VH()*.075); }, 600);
}
setInterval(hadithBox, (cfg.had.every||40)*1000);

// ---------------- الأصوات ----------------
let AC=null;
function ac(){ if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(AC&&AC.state==='suspended') AC.resume(); return AC; }
function tone(f, t0, dur, type, vol){ const a=ac(); if(!a || muted()) return; const o=a.createOscillator(), g=a.createGain(); o.type=type||'sine'; o.frequency.value=f; const v=(vol||.3)*cfg.snd.vol, T=a.currentTime+t0; g.gain.setValueAtTime(0.0001,T); g.gain.exponentialRampToValueAtTime(v,T+.015); g.gain.setValueAtTime(v,T+Math.max(.02,dur-.06)); g.gain.exponentialRampToValueAtTime(.0001,T+dur); o.connect(g); g.connect(a.destination); o.start(T); o.stop(T+dur+.02); }
const TN=k=>(cfg.tone&&cfg.tone[k])||{};
const muted=()=>!!(window.PREVIEW || (cfg.guest&&cfg.guest.on&&cfg.guest.mute));
const SND={
  beep:()=>tone(1000,0,.18,'sine',.45*(TN('beep').vol??1)),
  toot:()=>{ const v=TN('toot').vol??1, d=Math.max(.4,TN('toot').dur||1.5); tone(740,0,d,'square',.16*v); tone(370,0,d,'sine',.25*v); },
  chime:()=>{ const v=TN('takbeer').vol??1; [659,523,392].forEach((f,i)=>{ tone(f,i*.55,1.3,'sine',.35*v); tone(f*2,i*.55,.9,'sine',.08*v); }); },
  tick:()=>{ const a=ac(); if(!a) return; const b=a.createBuffer(1,a.sampleRate*.022,a.sampleRate),d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,6); const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain(); f.type='bandpass'; f.frequency.value=3000; if(muted()||TN('tick').on===false) return; g.gain.value=cfg.snd.vol*(TN('tick').vol??.6); s.buffer=b; s.connect(f); f.connect(g); g.connect(a.destination); s.start(); },
  unlock:()=>{ if(TN('tick').on===false) return; const v=TN('tick').vol??.6; tone(190,0,.08,'square',.5*v); tone(120,.08,.14,'square',.5*v); },
  alarm:()=>{ if(TN('alarm').on===false) return; const v=TN('alarm').vol??1; tone(880,0,.16,'sine',.4*v); tone(880,.24,.16,'sine',.4*v); tone(1175,.48,.22,'sine',.4*v); },
  soft:()=>{ const v=(TN('soft').vol??.35)/.35; tone(528,0,1.6,'sine',.22*v); tone(792,.05,1.2,'sine',.06*v); }
};
// استبدال أصوات الشاشة بنغمات الذكاء الاصطناعي
[['beep','beep'],['toot','toot'],['chime','takbeer'],['alarm','alarm'],['soft','soft']].forEach(([k,tk])=>{ const orig=SND[k]; SND[k]=()=>{ const id=(cfg.toneSub||{})[tk]; if(id && window.AI && AI.toneById(id)){ if(tk==='alarm'&&TN('alarm').on===false) return; AI.playTone(id, TN(tk).vol??1); } else orig(); }; });
window.previewBgId=id=>{ closeSettings(); previewBg=id; previewUntil=Date.now()+10000; applyBg(true); setTimeout(()=>{ previewBg=null; applyBg(true); },10200); };
let audioEl=null;
function playFile(src, fallback, vol){ if(muted()) return; src=mediaURL(src); if(!src){ fallback&&fallback(); return; } try{ if(audioEl){ audioEl.pause(); } audioEl=new Audio(src); audioEl.volume=Math.max(0,Math.min(1,cfg.snd.vol*(vol??1))); const p=audioEl.play(); if(p&&p.catch) p.catch(()=>fallback&&fallback()); }catch(e){ fallback&&fallback(); } }
const fired={};
function fire(key, fn){ if(fired[key]) return; fired[key]=1; fn(); }
const ppOn=(k,t)=>{ const p=cfg.pp&&cfg.pp[PK[k]]; return !p || p[t]!==false; };
function sounds(now){
  const n=ph.nextAdhan, T=cfg.tone;
  if(n){ const s=Math.ceil((n.t-now)/1000), N=Math.max(1,Math.min(5,T.beep.n||3));
    if(T.beep.on && ppOn(n.k,'beep') && s>=1 && s<=N) fire(n.t+'p'+s, SND.beep); }
  const c=ph.cur;
  if(c && now-c.t<4000 && now>=c.t && T.takbeer.on && ppOn(c.k,'takbeer'))
    fire(c.t+'a', ()=>{ if(cfg.snd.takbeerFile) playFile(cfg.snd.takbeerFile, SND.chime, T.takbeer.vol); else SND.chime(); });
  if(c && ph.iq && now>=ph.iq && now-ph.iq<4000){
    const toot=T.toot.on && ppOn(c.k,'toot'), voice=T.voice.on && ppOn(c.k,'voice') && cfg.snd.voiceFile;
    fire(ph.iq+'i', ()=>{ if(toot) SND.toot(); if(voice) setTimeout(()=>playFile(cfg.snd.voiceFile, null, T.voice.vol), toot?Math.max(.4,T.toot.dur||1.5)*1000+200:0); });
  }
}
function testTone(a){ ac();
  if(a==='beep'){ for(let i=0;i<Math.max(1,cfg.tone.beep.n||3);i++) setTimeout(SND.beep,i*1000); }
  else if(a==='takbeer') cfg.snd.takbeerFile?playFile(cfg.snd.takbeerFile, SND.chime, cfg.tone.takbeer.vol):SND.chime();
  else if(a==='toot') SND.toot();
  else if(a==='voice'||a==='iqama'){ if(a==='iqama') SND.toot(); if(cfg.snd.voiceFile) setTimeout(()=>playFile(cfg.snd.voiceFile,null,cfg.tone.voice.vol), a==='iqama'?1700:0); }
  else if(a==='soft') SND.soft();
  else if(a==='vr') playVR();
  else if(a==='tick'){ SND.tick(); setTimeout(SND.tick,120); setTimeout(SND.unlock,400); }
  else if(a==='alarm') SND.alarm();
  else if(a && a.startsWith('m:')) playFile(a);
}
window.testTone=testTone;

// ---------------- الطقس ----------------
let weather=null;
const WICON={
  sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  cloud:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.6 1.6A3.3 3.3 0 0 0 7 18z"/></svg>',
  rain:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 15h10a4 4 0 0 0 0-8 6 6 0 0 0-11.6 1.6A3.3 3.3 0 0 0 7 15z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/></svg>',
  storm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 14h10a4 4 0 0 0 0-8 6 6 0 0 0-11.6 1.6A3.3 3.3 0 0 0 7 14z"/><path d="M12 15l-2 4h3l-2 4"/></svg>',
  fog:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h16M3 13h18M5 17h14"/></svg>'
};
function wIcon(code, day){ if(code===0||code===1) return day?WICON.sun:WICON.moon; if(code<=3) return WICON.cloud; if(code===45||code===48) return WICON.fog; if(code>=95) return WICON.storm; if(code>=51) return WICON.rain; return WICON.cloud; }
function fetchWeather(){
  if(!cfg.show.temp) return;
  const u='https://api.open-meteo.com/v1/forecast?latitude='+cfg.loc.lat+'&longitude='+cfg.loc.lng+'&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=1&timezone=auto';
  http(u, b=>{ try{ const j=JSON.parse(b), c=j.current; const dl=j.daily||{}; weather={t:Math.round(c.temperature_2m), code:c.weather_code, day:c.is_day===1, at:Date.now(), max:dl.temperature_2m_max?Math.round(dl.temperature_2m_max[0]):null, min:dl.temperature_2m_min?Math.round(dl.temperature_2m_min[0]):null, rain:dl.precipitation_probability_max?dl.precipitation_probability_max[0]:0}; }catch(e){ if(weather && Date.now()-weather.at>3*3600000) weather=null; } renderTemp(); });
}
function renderTemp(){
  const e=$('temp'); let h='';
  if(weather) h+=wIcon(weather.code, weather.day)+'<span>'+dg(weather.t)+'°</span>';
  try{ if(A && A.hasAmbient && A.hasAmbient()){ const v=A.ambientTemp(); if(!isNaN(v)) h+='<span style="font-size:.7em;margin-inline-start:.6em">داخل '+dg(Math.round(v))+'°</span>'; } }catch(e){}
  e.innerHTML=h;
}
setInterval(fetchWeather, 30*60000);

// ---------------- الوضع الليلي ----------------
let nightOn=false, wakeUntil=0;
function nightCheck(now){
  const D=dayOf(now,0), P=dayOf(now,-1), N=dayOf(now,1);
  let on=false;
  if(cfg.night.on && ph && ph.phase==='normal' && now>wakeUntil){
    const s1=D.t[5]+cfg.night.after*60000, e1=N.t[0]-cfg.night.before*60000;
    const s0=P.t[5]+cfg.night.after*60000, e0=D.t[0]-cfg.night.before*60000;
    on=(now>=s1&&now<e1)||(now>=s0&&now<e0);
  }
  if(on!==nightOn){ nightOn=on; $('night').classList.toggle('on', on); try{ A&&A.setBrightness(on?cfg.night.dim:-1); }catch(e){} }
  if(on){
    const nf = now<D.t[0]?D.t[0]:N.t[0];
    $('nClock').textContent=clockStr(now,false); $('nFajr').textContent='الفجر '+hm(nf);
    const H=VH(), W=VW(); const n=$('nightIn'); $('nClock').style.fontSize=(Math.min(W,H)*.14)+'px'; $('nFajr').style.fontSize=(Math.min(W,H)*.045)+'px';
    n.style.left=(Math.random()*(W-n.offsetWidth-20)+10)+'px'; n.style.top=(Math.random()*(H-n.offsetHeight-20)+10)+'px';
  }
}
$('night').addEventListener('click', ()=>{ wakeUntil=Date.now()+60000; nightCheck(Date.now()); });

// ---------------- النبضة ----------------
const PULSE_PAL={rainbow:['#E24B4A','#EF9F27','#FAC775','#97C459','#5DCAA5','#378ADD','#7F77DD','#D4537E'], gold:['#FAC775','#BA7517','#5DCAA5','#FFFFFF'], soft:['#9FE1CB','#B5D4F4','#CECBF6','#F4C0D1']};
let PW=[], pRAF=0;
function pulseOne(delay){
  setTimeout(()=>{
    const W=VW(), H=VH(), x=Math.random()*W, y=Math.random()*H;
    const far=Math.max(Math.hypot(x,y),Math.hypot(W-x,y),Math.hypot(x,H-y),Math.hypot(W-x,H-y))*1.05;
    let cols=PULSE_PAL[cfg.pulse.pal]||PULSE_PAL.rainbow;
    const occ=occasionNow(Date.now()); if(cfg.pulse.pal==='occasion') cols = occ==='ramadan'?['#FAC775','#7F77DD','#BA7517']:occ?['#FAC775','#F4C0D1','#9FE1CB','#B5D4F4']:PULSE_PAL.gold;
    const st=Math.floor(Math.random()*cols.length), u=Math.min(W,H)/100, t0=performance.now();
    for(let i=0;i<6;i++) PW.push({x, y, far, c:cols[(st+i)%cols.length], w:(14-i*1.6)*u/3, t:t0+i*230});
    if(!pRAF) pRAF=requestAnimationFrame(pulseDraw);
  }, delay);
}
function pulseDraw(now){
  const cv=$('pulses'), W=VW(), H=VH(), k=.5; // نصف الدقة يكفي للنبضة الناعمة
  if(cv.width!==Math.round(W*k)||cv.height!==Math.round(H*k)){ cv.width=Math.round(W*k); cv.height=Math.round(H*k); }
  const g=cv.getContext('2d'); g.clearRect(0,0,cv.width,cv.height);
  PW=PW.filter(p=>now-p.t<3200);
  PW.forEach(p=>{ const e=now-p.t; if(e<0) return; const q=e/3200, r=(1-Math.pow(1-q,3))*p.far, a=q<.7?.85-.4*(q/.7):.45*(1-(q-.7)/.3);
    g.globalAlpha=Math.max(0,a); g.beginPath(); g.arc(p.x*k, p.y*k, Math.max(1,r*k), 0, Math.PI*2);
    g.fillStyle=p.c+'1f'; g.fill(); g.lineWidth=p.w*k; g.strokeStyle=p.c; g.stroke(); });
  g.globalAlpha=1;
  pRAF = PW.length ? requestAnimationFrame(pulseDraw) : 0;
  if(!PW.length) g.clearRect(0,0,cv.width,cv.height);
}
function pulse(){ for(let j=0;j<Math.max(1,cfg.pulse.count);j++) pulseOne(j*180); }
let nextPulse=Date.now()+90000;
setInterval(()=>{ const now=Date.now(); if(!cfg.pulse.on||!ph||ph.phase!=='normal'||nightOn||$('full').classList.contains('on')) return; if(now>=nextPulse){ nextPulse=now+cfg.pulse.every*60000; pulse(); } }, 5000);

// ---------------- المؤقت (قفل الحقائب) ----------------
let timer=null; try{ timer=JSON.parse(localStorage.getItem('shasha_timer')||'null'); }catch(e){}
let alarmIv=null;
function buildWheel(id, max){ const el=$(id), IH=()=>el.querySelector('.it').offsetHeight; let h='<div class="pad"></div>'; for(let i=0;i<=max;i++) h+='<div class="it">'+dg(p2(i))+'</div>'; el.innerHTML=h+'<div class="pad"></div>';
  el.querySelectorAll('.pad').forEach(p=>p.style.height=(el.clientHeight/2-el.querySelector('.it').offsetHeight/2)+'px');
  el._last=-1; el.onscroll=()=>{ const v=Math.round(el.scrollTop/IH()); if(v!==el._last){ el._last=v; el.querySelectorAll('.it').forEach((x,k)=>x.classList.toggle('on',k===v)); SND.tick(); $('lerr').textContent=''; } };
  el._val=()=>Math.round(el.scrollTop/IH()); el._set=v=>{ el.scrollTop=v*IH(); el._last=v; el.querySelectorAll('.it').forEach((x,k)=>x.classList.toggle('on',k===v)); };
}
$('dot').addEventListener('click', ()=>{ ac(); $('lock').classList.add('on'); buildWheel('whH',24); buildWheel('whM',59); $('whH')._set(cfg.timer.h); $('whM')._set(cfg.timer.m); });
$('lcl').onclick=()=>$('lock').classList.remove('on');
$('lgo').onclick=()=>{ const h=$('whH')._val(), m=$('whM')._val(); if(!h&&!m){ $('lerr').textContent='اختر مدة أكبر من صفر'; return; } if(h===24&&m>0){ $('lerr').textContent='أقصى مدة ٢٤ ساعة'; return; }
  cfg.timer={h,m}; saveCfg(); SND.unlock(); timer={end:Date.now()+(h*60+m)*60000}; localStorage.setItem('shasha_timer',JSON.stringify(timer)); $('lock').classList.remove('on'); };
$('tbx').onclick=()=>{ timer=null; localStorage.removeItem('shasha_timer'); $('timerBar').classList.remove('on'); };
$('timerEnd').onclick=()=>{ $('timerEnd').classList.remove('on'); clearInterval(alarmIv); alarmIv=null; };
function timerTick(now){
  const bar=$('timerBar');
  if(!timer){ bar.classList.remove('on'); return; }
  const left=timer.end-now;
  if(left<=0){
    if(ph.phase==='adhan'||ph.phase==='iqama') return; // ينتظر انتهاء الأذان
    timer=null; localStorage.removeItem('shasha_timer'); bar.classList.remove('on');
    $('timerEnd').classList.add('on'); SND.alarm(); clearInterval(alarmIv); alarmIv=setInterval(SND.alarm, 1500);
    setTimeout(()=>{ if(alarmIv){ clearInterval(alarmIv); alarmIv=null; } }, Math.max(.25,cfg.tone.alarm.mins||3)*60000);
    return;
  }
  bar.classList.add('on');
  const s=Math.ceil(left/1000), h=Math.floor(s/3600), m=Math.floor(s%3600/60), ss=s%60;
  $('tbv').textContent=dg((h?h+':'+p2(m):m)+':'+p2(ss));
}

// ---------------- الموقع ----------------
window.onLocated=(json, how)=>{
  if(!json){ if(!silentLoc) toast('تعذّر تحديد الموقع — يمكنك كتابة اسم المدينة في الإعدادات'); window.onLocDone&&onLocDone(null); return; }
  try{ const h=JSON.parse(json); const old=cfg.loc;
    cfg.loc=Object.assign({}, old, {name:h.name||old.name, cc:h.cc||old.cc, lat:h.lat, lng:h.lng, tz:h.tz, how:h.how||how, auto:true});
    if(h.cc && h.cc!=='SA' && old.method==='uq') cfg.loc.method='mwl';
    saveCfg(); dayCache={}; minuteTasks(Date.now()); fetchWeather();
    const hw={gps:'GPS', net:'الشبكة', ip:'الإنترنت'}[cfg.loc.how]||'';
    if(!silentLoc) toast('الموقع: '+cfg.loc.name+(hw?' (عبر '+hw+')':''));
    window.onLocDone&&onLocDone(cfg.loc);
  }catch(e){}
};
let silentLoc=false;
function locate(silent){ silentLoc=!!silent; if(A&&A.locate) A.locate(); else window.onLocated(null); }

// ---------------- اللمس ----------------
document.addEventListener('touchstart', ()=>ac(), {passive:true, once:true});
$('full').addEventListener('click', ()=>{ if(ph && ph.phase==='normal'){ dhikrUntil=0; hideFull(); } });
window.onBack=()=>{ if($('settings').classList.contains('on')) window.closeSettings&&closeSettings(); else if($('lock').classList.contains('on')) $('lock').classList.remove('on'); };
window.onResumeApp=()=>{ needFit=true; applyBg(true); };


// ---------------- التذكير الصوتي ----------------
const VR_TTS=['اذكر الله','صلِّ على النبي','سبحان الله وبحمده','أستغفر الله'];
let nextVR=Date.now()+5*60000, vrIdx=0;
setInterval(()=>{
  const now=Date.now(); if(!cfg.tone.vr.on || !ph || ph.phase!=='normal' || nightOn || muted()) return;
  if(ph.nextAdhan && ph.nextAdhan.t-now<5*60000) return;
  if(now<nextVR) return; nextVR=now+Math.max(1,cfg.tone.vr.every||10)*60000;
  playVR();
}, 5000);
function playVR(){
  const clips=(cfg.vr.clips||[]).filter(c=>c.on!==false && mediaURL(c.id));
  if(clips.length){ const c=clips[vrIdx++%clips.length]; playFile(c.id, null, cfg.tone.vr.vol); return; }
  if(cfg.vr.tts && A && A.speak){ try{ A.speak(VR_TTS[vrIdx++%VR_TTS.length]); }catch(e){} }
}

// ---------------- تنزيل الملفات ----------------
const dlCb={};
window.onDownloaded=(id, path)=>{ const f=dlCb[id]; delete dlCb[id]; f&&f(path); };
function downloadTo(url, cb){ const id='d'+Math.random().toString(36).slice(2); if(A&&A.download){ dlCb[id]=cb; A.download(id, url); } else cb(null); }
function cacheWebPhotos(){
  cfg.bg.photos.forEach(p=>{ if(p.id.startsWith('w:')){ const u=p.id.slice(2); if(!WMAP[u]) downloadTo(u, path=>{ if(path){ WMAP[u]=path; kv('wmap', JSON.stringify(WMAP)); } }); } });
}

// ---------------- التحكم من الجوال (Firebase) ----------------
let SID=kv('id'); if(!SID){ SID=Sync.newId(); kv('id', SID); }
Sync.id=SID;
let pushT=null, syncOk=false, lastCmd=kv('lastcmd')||'';
window.onCfgSaved=()=>{ clearTimeout(pushT); pushT=setTimeout(()=>Sync.put('/cfg', cfg).catch(()=>{}), 800); };
function remoteCfg(r){
  if(!r || typeof r!=='object' || r._by===CLIENT) return;
  if((r._ts||0) <= (cfg._ts||0)) return;
  cfg=migrate(merge(clone(DEF), r)); storeCfgLocal(); fetchMedia(); cacheWebPhotos(); applyAll();
  if($('settings').classList.contains('on') && window.redrawSettings) redrawSettings();
  toast('وصلت إعدادات جديدة من الجوال', 2500);
}
function mediaIds(){ const L=[]; cfg.bg.photos.forEach(p=>L.push(p.id)); L.push(cfg.snd.takbeerFile, cfg.snd.voiceFile); (cfg.vr.clips||[]).forEach(c=>L.push(c.id)); return L.filter(x=>x&&x.startsWith('m:')).map(x=>x.slice(2)); }
function fetchMedia(){
  mediaIds().forEach(k=>{ if(MEDIA[k]) return; Sync.get('/media/'+k).then(m=>{ if(!m||!m.d) return;
    let path=null; try{ if(A&&A.saveMedia) path=A.saveMedia(k, m.d); }catch(e){}
    MEDIA[k]=path||m.d; if(path){ const keep={}; for(const x in MEDIA) if(!String(MEDIA[x]).startsWith('data:')) keep[x]=MEDIA[x]; kv('media', JSON.stringify(keep)); }
    applyBg(true);
  }).catch(()=>{}); });
}
// تبديل الخلفية بتلاشٍ هادئ
let swapping=false;
function swapLook(){
  const go=()=>{ layout(); window.tplApply&&tplApply(); applyBg(true); friDeco(); occDeco(); };
  if(!cfg.lk2.fade || swapping || window.PREVIEW){ go(); return; }
  swapping=true; document.body.classList.add('lkfade');
  setTimeout(()=>{ go(); requestAnimationFrame(()=>{ document.body.classList.remove('lkfade'); swapping=false; }); }, 700);
}
window.swapLook=swapLook;
// «التالي» و«تثبيت الحالية»
function lkNext(){ cfg.lk2.pin=''; cfg.lk2.skip=(cfg.lk2.skip||0)+1; saveCfg(); swapLook(); }
function lkPin(){ cfg.lk2.pin = cfg.lk2.pin ? '' : (window.lookCurId?lookCurId():''); saveCfg(); swapLook(); }
window.lkNext=lkNext; window.lkPin=lkPin;
// زخرفة الجمعة: إطار ذهبي ونجوم صغيرة حول الشاشة
function friDeco(){
  let d=$('friDeco'); const on=cfg.friDeco && ph && dayOf(Date.now(),0).wd===5;
  if(!on){ if(d) d.style.display='none'; return; }
  if(!d){ d=document.createElement('div'); d.id='friDeco'; $('root').appendChild(d); }
  const W=VW(), H=VH(), g='#E9C46A', i=Math.min(W,H)*.012, st=(x,y,r)=>`<path d="M${x} ${y-r}L${x+r*.3} ${y-r*.3}L${x+r} ${y}L${x+r*.3} ${y+r*.3}L${x} ${y+r}L${x-r*.3} ${y+r*.3}L${x-r} ${y}L${x-r*.3} ${y-r*.3}Z" fill="${g}"/>`;
  const r=Math.min(W,H)*.018;
  d.style.display='block';
  d.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%"><rect x="${i}" y="${i}" width="${W-2*i}" height="${H-2*i}" rx="${i*2}" fill="none" stroke="${g}" stroke-width="${Math.max(2,i*.35)}" stroke-opacity=".75"/><rect x="${i*2.2}" y="${i*2.2}" width="${W-4.4*i}" height="${H-4.4*i}" rx="${i*1.6}" fill="none" stroke="${g}" stroke-width="1" stroke-opacity=".45" stroke-dasharray="${i*.8} ${i*.6}"/>${st(W/2,i*1.1,r)}${st(W/2,H-i*1.1,r)}${st(i*1.1,H/2,r*.8)}${st(W-i*1.1,H/2,r*.8)}</svg>`;
}
// ================= زينة المناسبات =================
// كل عنصر: fixed ظاهر طوال المناسبة، fade يظهر ويتلاشى، cross يعبر الشاشة، off إيقاف
const DG='#F2C86B';
const DECO_ITEMS={
  ramadan:[['lanterns','القناديل',['fixed','fade','cross','off']],['moon','الهلال',['fixed','fade','off']],['stars','نجوم متلألئة',['fade','cross','off']]],
  eid:[['flowers','الورود',['fixed','fade','cross','off']],['fireworks','الألعاب النارية',['fade','off']],['balloons','البالونات',['cross','fade','off']]],
  adha:[['kaaba','الكعبة',['fixed','fade','off']],['flowers','الورود',['fixed','fade','cross','off']],['fireworks','الألعاب النارية',['fade','off']]]
};
window.DECO_ITEMS=DECO_ITEMS;
const D_=(()=>{
  const lantern=(s,ns)=>`${ns?'':`<line x1="0" y1="${-s*.6}" x2="0" y2="0" stroke="${DG}" stroke-width="${Math.max(1,s*.04)}" opacity=".8"/>`}<path d="M${-s*.18} 0 H${s*.18} L${s*.1} ${s*.12} H${-s*.1}Z" fill="${DG}"/><path d="M${-s*.3} ${s*.12} H${s*.3} L${s*.22} ${s*.72} H${-s*.22}Z" fill="#7A2E0E" stroke="${DG}" stroke-width="${s*.03}"/><path d="M${-s*.2} ${s*.2} H${s*.2} L${s*.14} ${s*.64} H${-s*.14}Z" fill="#FFD98A" class="glow"/><path d="M0 ${s*.2} V${s*.64} M${-s*.17} ${s*.42} H${s*.17}" stroke="#7A2E0E" stroke-width="${s*.025}"/><path d="M${-s*.22} ${s*.72} H${s*.22} L${s*.12} ${s*.86} H${-s*.12}Z" fill="${DG}"/><circle cy="${s*.93}" r="${s*.05}" fill="${DG}"/>`;
  const moon=(s,id)=>`<defs><mask id="${id}"><rect x="${-s}" y="${-s}" width="${2*s}" height="${2*s}" fill="#fff"/><circle cx="${s*.45}" cy="${-s*.2}" r="${s*.88}" fill="#000"/></mask></defs><circle r="${s}" fill="#F7E3A1" mask="url(#${id})"/>`;
  const star=(s)=>`<path d="M0 ${-s}L${s*.25} ${-s*.25}L${s} 0L${s*.25} ${s*.25}L0 ${s}L${-s*.25} ${s*.25}L${-s} 0L${-s*.25} ${-s*.25}Z" fill="#FFF3C4"/>`;
  const flower=(s,c)=>{ let p=''; for(let i=0;i<6;i++) p+=`<ellipse cx="0" cy="${-s*.32}" rx="${s*.2}" ry="${s*.34}" fill="${c}" opacity=".92" transform="rotate(${i*60})"/>`; return p+`<circle r="${s*.17}" fill="#F7D774"/>`; };
  const leaf=(s,r)=>`<path transform="rotate(${r})" d="M0 0 Q${s*.5} ${-s*.35} ${s} 0 Q${s*.5} ${s*.35} 0 0Z" fill="#3E8E5E" opacity=".9"/>`;
  const bouquet=(s)=>`${leaf(s*.9,-30)}${leaf(s*.8,-80)}<g transform="translate(${s*.55} ${-s*.35})">${flower(s*.42,'#ED93B1')}</g><g transform="translate(${s*.1} ${-s*.75})">${flower(s*.36,'#F4C0D1')}</g><g transform="translate(${s*.85} ${-s*.85})">${flower(s*.3,'#FAECE7')}</g>`;
  const firework=(r,c)=>{ let l=''; for(let i=0;i<14;i++){ const an=i*Math.PI/7; l+=`<line x1="${(Math.cos(an)*r*.25).toFixed(1)}" y1="${(Math.sin(an)*r*.25).toFixed(1)}" x2="${(Math.cos(an)*r).toFixed(1)}" y2="${(Math.sin(an)*r).toFixed(1)}" stroke="${c}" stroke-width="${Math.max(1.5,r*.04)}" stroke-linecap="round"/>`; } return l+`<circle r="${r*.08}" fill="#fff"/>`; };
  const balloon=(s,c)=>`<path d="M0 ${s*.55} Q${-s*.08} ${s*.9} ${s*.05} ${s*1.25}" stroke="#ddd" stroke-width="1.2" fill="none"/><ellipse rx="${s*.36}" ry="${s*.46}" fill="${c}"/><ellipse cx="${-s*.12}" cy="${-s*.16}" rx="${s*.08}" ry="${s*.14}" fill="#fff" opacity=".45"/><path d="M${-s*.06} ${s*.46} L${s*.06} ${s*.46} L0 ${s*.56}Z" fill="${c}"/>`;
  const kaaba=(s)=>`<path d="M0 ${-s*.62} L${s*.46} ${-s*.5} L${s*.46} ${s*.18} L0 ${s*.3}Z" fill="#141414"/><path d="M0 ${-s*.62} L${-s*.42} ${-s*.52} L${-s*.42} ${s*.16} L0 ${s*.3}Z" fill="#232323"/><path d="M0 ${-s*.62} L${s*.46} ${-s*.5} L0 ${-s*.4} L${-s*.42} ${-s*.52}Z" fill="#2c2c2c"/><path d="M0 ${-s*.38} L${s*.46} ${-s*.27} L${s*.46} ${-s*.19} L0 ${-s*.3}Z M0 ${-s*.38} L${-s*.42} ${-s*.29} L${-s*.42} ${-s*.21} L0 ${-s*.3}Z" fill="${DG}"/><path d="M${s*.14} ${-s*.12} L${s*.3} ${-s*.15} L${s*.3} ${s*.14} L${s*.14} ${s*.18}Z" fill="${DG}" opacity=".9"/><ellipse cx="0" cy="${s*.34}" rx="${s*.75}" ry="${s*.08}" fill="#000" opacity=".25"/>`;
  return {lantern,moon,star,flower,bouquet,firework,balloon,kaaba};
})();
const decoMode=(occ,k)=>{ const o=occ==='adha'?'adha':occ==='eid'?'eid':'ramadan'; const v=cfg.deco&&cfg.deco[o]&&cfg.deco[o][k]; return v||(DECO_ITEMS[o].find(x=>x[0]===k)||[,,['off']])[2][0]; };
const occKey=occ=>occ==='adha'?'adha':occ==='eid'?'eid':'ramadan';
let occDecoKey='';
// الطبقة الثابتة
function occDeco(){
  const occ=(cfg.occ.deco!==false && ph) ? occasionNow(Date.now()) : null, W=VW(), H=VH(), o=occ?occKey(occ):'';
  const key=occ+'|'+W+'|'+H+'|'+JSON.stringify(cfg.deco&&cfg.deco[o]||{});
  let d=$('occDeco');
  if(!occ){ if(d) d.style.display='none'; occDecoKey=''; return; }
  if(!d){ d=document.createElement('div'); d.id='occDeco'; $('root').appendChild(d); }
  d.style.display='block'; if(key===occDecoKey) return; occDecoKey=key;
  const m=Math.min(W,H), fixed=k=>decoMode(occ,k)==='fixed'; let svg='';
  if(o==='ramadan'){
    if(fixed('lanterns')){ const s=m*.11, xs=W>H?[.04,.1,.9,.96]:[.06,.15,.85,.94], ls=[.13,.05,.05,.13]; xs.forEach((f,i)=>{ const x=W*f, y=ls[i]*H, sc=(i===0||i===3?1:.82); svg+=`<g class="lnt" style="transform-origin:${x}px 0;animation-delay:${i*.7}s"><line x1="${x}" y1="0" x2="${x}" y2="${y}" stroke="${DG}" stroke-width="1.5" opacity=".8"/><g transform="translate(${x} ${y})">${D_.lantern(s*sc)}</g></g>`; }); }
    if(fixed('moon')) svg+=`<g transform="translate(${W*.27} ${H*.07})" opacity=".9">${D_.moon(m*.045,'mcutF')}</g>`;
  } else {
    const by=H*.9, bs=m*.18;
    if(fixed('flowers')){ svg+=`<g transform="translate(${W-m*.01} ${by}) scale(-1 1)">${D_.bouquet(bs)}</g>`; if(o==='eid' || !fixed('kaaba')) svg+=`<g transform="translate(${m*.01} ${by})">${D_.bouquet(bs)}</g>`; }
    if(o==='adha' && fixed('kaaba')) svg+=`<g transform="translate(${m*.13} ${by-m*.02})">${D_.kaaba(m*.16)}</g>`;
  }
  d.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%">${svg}</svg>`;
}
// العروض المتحركة: تظهر كل فترة ثم تختفي
let nextDecoShow=Date.now()+15000;
function decoShow(force){
  const now=Date.now(), occ=(cfg.occ.deco!==false && ph && !nightOn) ? occasionNow(now) : null;
  if(!occ || (!force && (now<nextDecoShow || (ph.phase!=='normal'&&ph.phase!=='iqwait')))) return;
  nextDecoShow=now+Math.max(1,(cfg.deco&&cfg.deco.every)||3)*60000;
  const o=occKey(occ), W=VW(), H=VH(), m=Math.min(W,H), R=Math.random;
  let a=$('occAnim'); if(!a){ a=document.createElement('div'); a.id='occAnim'; $('root').appendChild(a); }
  let svg=''; const dur=14;
  const cross=(draw,n,dir)=>{ for(let i=0;i<n;i++){ const s=m*(.07+R()*.06), x=W*(.08+R()*.84), y=H*(.1+R()*.8), dl=(R()*5).toFixed(1), d2=(dur-3+R()*4).toFixed(1);
      const from = dir==='up' ? `translate(${x}px,${H+s*2}px)` : `translate(${W+s*2}px,${y}px)`, to = dir==='up' ? `translate(${x+(R()-.5)*m*.3}px,${-s*2}px)` : `translate(${-s*2}px,${y+(R()-.5)*m*.3}px)`;
      svg+=`<g class="dx" style="--f:${from};--t:${to};animation-duration:${d2}s;animation-delay:${dl}s"><g class="spin">${draw(s,i)}</g></g>`; } };
  const fade=(draw,n,cls)=>{ for(let i=0;i<n;i++){ const s=m*(.06+R()*.07), x=W*(.12+R()*.76), y=H*(.08+R()*.5), dl=(R()*(dur-4)).toFixed(1); svg+=`<g transform="translate(${x} ${y})"><g class="${cls||'df'}" style="animation-delay:${dl}s">${draw(s,i)}</g></g>`; } };
  const BC=['#ED93B1','#85B7EB','#F2C86B','#5DCAA5','#F0997B'];
  const items=DECO_ITEMS[o];
  items.forEach(([k])=>{ const md=decoMode(occ,k); if(md!=='fade'&&md!=='cross') return;
    const draw = k==='lanterns'?s=>D_.lantern(s,true) : k==='moon'?(s,i)=>D_.moon(s*.8,'mA'+i+now) : k==='stars'?s=>D_.star(s*.35) : k==='flowers'?(s,i)=>D_.flower(s*.5,BC[i%5]) : k==='fireworks'?(s,i)=>D_.firework(s*1.4,BC[i%5]) : k==='balloons'?(s,i)=>D_.balloon(s,BC[i%5]) : s=>D_.kaaba(s*1.6);
    const n = k==='moon'||k==='kaaba'?1 : k==='fireworks'?6 : k==='stars'?(md==='cross'?5:12) : 7;
    if(md==='cross') cross(draw, n, k==='flowers'||k==='stars'?'side':'up'); else fade(draw, n, k==='fireworks'?'fw':'df');
  });
  if(!svg) return;
  a.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%">${svg}</svg>`; a.style.display='block';
  clearTimeout(a._t); a._t=setTimeout(()=>{ a.innerHTML=''; a.style.display='none'; }, (dur+6)*1000);
}
window.decoShow=decoShow;
setInterval(()=>decoShow(false), 5000);
// ---------------- التذكيرات ----------------
const FRI_SUNNAH=[
  {t:'إِذَا جَاءَ أَحَدُكُمُ الْجُمُعَةَ فَلْيَغْتَسِلْ', s:'متفق عليه'},
  {t:'لَا يَغْتَسِلُ رَجُلٌ يَوْمَ الْجُمُعَةِ، وَيَتَطَهَّرُ مَا اسْتَطَاعَ مِنْ طُهْرٍ، وَيَدَّهِنُ مِنْ دُهْنِهِ، أَوْ يَمَسُّ مِنْ طِيبِ بَيْتِهِ … إِلَّا غُفِرَ لَهُ مَا بَيْنَهُ وَبَيْنَ الْجُمُعَةِ الْأُخْرَى', s:'رواه البخاري'},
  {t:'مَنِ اغْتَسَلَ يَوْمَ الْجُمُعَةِ ثُمَّ رَاحَ فِي السَّاعَةِ الْأُولَى فَكَأَنَّمَا قَرَّبَ بَدَنَةً', s:'متفق عليه'},
  {t:'إِذَا قُلْتَ لِصَاحِبِكَ يَوْمَ الْجُمُعَةِ: أَنْصِتْ، وَالْإِمَامُ يَخْطُبُ، فَقَدْ لَغَوْتَ', s:'متفق عليه'},
  {t:'مَنْ قَرَأَ سُورَةَ الْكَهْفِ يَوْمَ الْجُمُعَةِ أَضَاءَ لَهُ مِنَ النُّورِ مَا بَيْنَ الْجُمُعَتَيْنِ', s:'رواه الحاكم والبيهقي وصححه الألباني'}
];
const LASTTEN=[
  {t:'تَحَرَّوْا لَيْلَةَ الْقَدْرِ فِي الْوِتْرِ مِنَ الْعَشْرِ الْأَوَاخِرِ مِنْ رَمَضَانَ', s:'رواه البخاري'},
  {t:'كَانَ رَسُولُ اللَّهِ ﷺ إِذَا دَخَلَ الْعَشْرُ أَحْيَا اللَّيْلَ، وَأَيْقَظَ أَهْلَهُ، وَجَدَّ وَشَدَّ الْمِئْزَرَ', s:'متفق عليه'},
  {t:'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي', s:'رواه الترمذي وصححه الألباني'}
];
const ODD={t:'مَنْ قَامَ لَيْلَةَ الْقَدْرِ إِيمَانًا وَاحْتِسَابًا غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ', s:'متفق عليه'};
// ليلة من العشر الأواخر: من مغرب اليوم ٢٠-٢٩ رمضان إلى فجر الغد؛ رقم الليلة = اليوم + ١
function tenNight(now){
  for(const off of [0,-1]){ const D=dayOf(now,off), N=dayOf(now,off+1); if(D.h.m===9 && D.h.d>=20 && D.h.d<=29 && now>=D.t[4] && now<N.t[0]) return {night:D.h.d+1, start:D.t[4], end:N.t[0]}; }
  return null;
}
const REM_WHEN={lastTen:'ليالي العشر الأواخر', oddNights:'الليالي الوترية من العشر', friday:'طوال يوم الجمعة', friLast:'آخر ساعة من الجمعة', beforeSunrise:'قبل الشروق', beforeMaghrib:'قبل الغروب', beforeFajr:'قبل الفجر', afterIsha:'بعد العشاء'};
window.REM_WHEN=REM_WHEN;
// نافذة كل تذكير اليوم: [البداية، النهاية]
function remWindow(r, now){
  const D=dayOf(now,0), t=D.t, m=Math.max(0,r.mins||0)*60000;
  if(r.when==='lastTen'||r.when==='oddNights'){ const n=tenNight(now); if(!n || (r.when==='oddNights' && n.night%2===0)) return null; return [n.start+30*60000, n.end]; }
  if(r.when==='friday') return D.wd===5?[t[0],t[4]]:null;
  if(r.when==='friLast') return D.wd===5?[t[4]-Math.max(m,60000),t[4]]:null;
  if(r.when==='beforeSunrise') return [t[1]-m,t[1]];
  if(r.when==='beforeMaghrib') return [t[4]-m,t[4]];
  if(r.when==='beforeFajr') return [t[0]-m,t[0]];
  if(r.when==='afterIsha') return [t[5]+(cfg.iq.isha||0)*60000+m, t[5]+(cfg.iq.isha||0)*60000+m+3600000];
  return null;
}
let remUntil=0, remSeen={};
const TIME_NOW_NIGHT=()=>tenNight(Date.now());
function remContent(r, k){
  if(r.kind==='morning'){ const L=CONTENT.morning; const x=L[k%L.length]; return {top:r.title||'أذكار الصباح', t:x.t, s:x.s}; }
  if(r.kind==='evening'){ const L=CONTENT.evening; const x=L[k%L.length]; return {top:r.title||'أذكار المساء', t:x.t, s:x.s}; }
  if(r.kind==='lastTen'){ const n=TIME_NOW_NIGHT(), odd=n&&n.night%2===1; const x = odd && k%2===0 ? ODD : LASTTEN[k%LASTTEN.length];
    return {top:(r.title||'العشر الأواخر')+(n?' — ليلة '+dg(n.night)+(odd?' (وترية)':''):''), t:x.t, s:x.s}; }
  if(r.kind==='friSunnah'){ const x=FRI_SUNNAH[k%FRI_SUNNAH.length]; return {top:r.title||'من سنن الجمعة', t:x.t, s:x.s}; }
  return {top:r.title||'تذكير', t:r.text||r.title, s:r.src||''};
}
function remSound(r){
  if(String(r.snd).startsWith('ai:') && window.AI && AI.playTone(r.snd.slice(3))) return;
  if(r.snd==='rec' && r.rec) playFile(r.rec);
  else if(r.snd==='tts' && A && A.speak && !muted()) { try{ A.speak((r.title||'')+'. '+(r.kind==='text'?r.text:'')); }catch(e){} }
  else SND.soft();
}
// يعيد true إذا عُرض تذكير الآن
function reminders(now){
  if(remUntil && now<remUntil) return true;
  if(remUntil && now>=remUntil){ remUntil=0; hideFull(); }
  if(!cfg.rem2 || $('settings').classList.contains('on') || $('lock').classList.contains('on')) return false;
  for(const r of cfg.rem2){
    if(!r.on) continue; const w=remWindow(r, now); if(!w || now<w[0] || now>=w[1]) continue;
    const ev=Math.max(1,r.every||30)*60000, k=Math.floor((now-w[0])/ev), key=r.id+'|'+w[0]+'|'+k;
    if(remSeen[key]) continue; remSeen[key]=1;
    if(r.every===0 && k>0) continue;
    const c=remContent(r, k+Math.floor(w[0]/86400000));
    if(r.how!=='sound'){ showFull('rem', c.top, c.t, c.s, false, undefined, Math.max(5,r.dur||15)*1000); remUntil=now+fullDur(Math.max(5,r.dur||15)*1000); nextDhikr=Math.max(nextDhikr, remUntil+20000); }
    if(r.how!=='screen') remSound(r);
    return r.how!=='sound';
  }
  return false;
}
function runCmd(c){
  if(!c || !c.id || c.id===lastCmd) return; lastCmd=c.id; kv('lastcmd', c.id);
  if(Date.now()-(c.t||0) > 120000) return;
  ac();
  if(c.type==='locate') locate(false);
  else if(c.type==='pulse') pulse();
  else if(c.type==='dhikr'){ nextDhikr=0; }
  else if(c.type==='reload') reloadFresh();
  else if(c.type==='vr') playVR();
  else if(c.type==='preview'){ let i=0; const L=cfg.bg.fav.slice(0,12); const iv=setInterval(()=>{ if(i>=L.length){ clearInterval(iv); previewBg=null; applyBg(true); return; } previewBg=L[i++]; previewUntil=Date.now()+3000; applyBg(true); }, 2500); }
  else if(c.type==='test') testTone(c.arg);
  else if(c.type==='lknext') lkNext();
  else if(c.type==='deco') decoShow(true);
  else if(c.type==='lkpin') lkPin();
  else if(c.type==='rem'){ const r=(cfg.rem2||[]).find(x=>x.id===c.arg); if(r){ const x=remContent(r,0); if(r.how!=='sound'){ showFull('rem', x.top, x.t, x.s, false, undefined, Math.max(5,r.dur||15)*1000); remUntil=Date.now()+fullDur(Math.max(5,r.dur||15)*1000); } if(r.how!=='screen') remSound(r); } }
}
function ping(){ Sync.put('/ping', {t:Date.now(), v:WEB_VER, apk:(A&&A.version)?A.version():'', loc:cfg.loc.name, w:Math.round(VW()), h:Math.round(VH())}).catch(()=>{}); }
function startSync(){
  Sync.get('/cfg').then(r=>{
    syncOk=true;
    if(r && (r._ts||0) > (cfg._ts||0)) remoteCfg(r); else Sync.put('/cfg', cfg).catch(()=>{});
    Sync.listen('/cfg', remoteCfg); Sync.listen('/cmd', runCmd); ping(); fetchMedia();
  }).catch(()=>setTimeout(startSync, 60000));
}
setInterval(ping, 5*60000);
function unlinkAll(){
  const old=SID; SID=Sync.newId(); kv('id', SID); Sync.stop(); Sync.del(old); Sync.id=SID;
  cfg._ts=Date.now(); cfg._by=CLIENT; storeCfgLocal();
  Sync.put('/cfg', cfg).then(()=>{ Sync.listen('/cfg', remoteCfg); Sync.listen('/cmd', runCmd); ping(); }).catch(()=>{});
}
window.remoteLink=()=>REMOTE_URL+'#'+SID;
window.unlinkAll=unlinkAll;

// ---------------- التحديث التلقائي للواجهة ----------------
function reloadFresh(){ try{ A&&A.clearWebCache&&A.clearWebCache(); }catch(e){} setTimeout(()=>location.reload(), 300); }
function checkVersion(){
  fetch('version.json?fresh='+Date.now(), {cache:'no-store'}).then(r=>r.json()).then(j=>{ if(j && j.v && String(j.v)!==WEB_VER && !$('settings').classList.contains('on')) reloadFresh(); }).catch(()=>{});
}
setInterval(checkVersion, 15*60000);

// ---------------- البدء ----------------
function applyAll(){
  ['sig','tplSig'].forEach(i=>{ const s=$(i); if(s) s.textContent='AboEliasEduApps-AEEA — الإصدار '+dg(WEB_VER); });
  dayCache={};
  try{ A&&A.setOrientation(cfg.orient); }catch(e){}
  layout(); applyBg(true); minuteTasks(Date.now());
  window.tplApply&&tplApply(); layout(); applyBg(true); friDeco(); occDeco();
  $('date').textContent=dateText(Date.now());
  $('clock').innerHTML=''; $('clock')._k=''; $('rem').innerHTML='';
  if(cfg.show.hadith) hadithBox();
  needFit=true; render();
}
window.addEventListener('resize', ()=>{ layout(); applyBg(true); startMarquee(); render(); });
document.fonts && document.fonts.ready.then(()=>{ needFit=true; startMarquee(); if($('full').classList.contains('on')) fitFull(); });
setTimeout(()=>{ needFit=true; if($('full').classList.contains('on')) fitFull(); }, 1500);
applyAll();
setInterval(render, 1000);
if(window.PREVIEW){
  window.addEventListener('message', e=>{ const m=e.data||{}; if(m.type!=='cfg') return; if(m.media) Object.assign(MEDIA, m.media); if(m.weather) weather=m.weather; cfg=migrate(merge(clone(DEF), m.cfg)); cfg.rot=0; dayCache={}; applyAll(); });
  parent.postMessage({type:'ready'}, '*'); fetchWeather();
} else {
setTimeout(startSync, 1500); setTimeout(checkVersion, 60000); cacheWebPhotos();
fetchWeather();
}
if(window.PREVIEW){} else if(!localStorage.getItem('shasha_init')){ localStorage.setItem('shasha_init','1'); setTimeout(()=>locate(false), 2500); }
else if(cfg.loc.auto===true && !cfg.loc.how){ setTimeout(()=>locate(true), 4000); }
