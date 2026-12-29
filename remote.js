// شاشة ميقاتي — صفحة التحكم من الجوال
'use strict';
let RID=null, loaded=false, lastPing=null;
window.applyAll=()=>{};
window.locate=()=>{};
function upload(dataUrl, type){
  const key='k'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  return Sync.put('/media/'+key, {d:dataUrl, t:type, ts:Date.now()}).then(()=>{ MEDIA[key]=dataUrl; return 'm:'+key; });
}
function readFile(accept, cb){
  const fi=$('fileIn'); fi.value=''; fi.accept=accept;
  fi.onchange=()=>{ const f=fi.files&&fi.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>cb(r.result, f); r.readAsDataURL(f); };
  fi.click();
}
function compressImage(dataUrl, cb){
  const img=new Image();
  img.onload=()=>{ const M=1600, k=Math.min(1, M/Math.max(img.width,img.height)); const c=document.createElement('canvas'); c.width=Math.round(img.width*k); c.height=Math.round(img.height*k);
    c.getContext('2d').drawImage(img,0,0,c.width,c.height); cb(c.toDataURL('image/jpeg',0.8)); };
  img.onerror=()=>cb(null); img.src=dataUrl;
}
window.RemoteAct={
  cmd(type, arg){ return Sync.put('/cmd', {id:Math.random().toString(36).slice(2), type, arg:arg||'', t:Date.now()}).catch(()=>toast('تعذّر الإرسال — تحقق من الإنترنت')); },
  test(a){ this.cmd('test', a); toast('أُرسل إلى الشاشة'); },
  pulse(){ this.cmd('pulse'); }, preview(){ this.cmd('preview'); }, vr(){ this.cmd('vr'); },
  pickAudio(cb){ readFile('audio/*', (d,f)=>{ if(f.size>1500000){ toast('الملف كبير — اختر ملفًا أقصر من دقيقة'); return; } toast('جارٍ الإرسال…'); upload(d,'aud').then(cb).catch(()=>toast('تعذّر الإرسال')); }); },
  pickImage(cb){ readFile('image/*', d=>{ toast('جارٍ تجهيز الصورة…'); compressImage(d, c=>{ if(!c){ toast('تعذّر قراءة الصورة'); return; } upload(c,'img').then(cb).catch(()=>toast('تعذّر الإرسال')); }); }); },
  record(label, cb){ openRecorder(label, cb); },
  backup(){
    toast('جارٍ تجهيز النسخة…');
    const keys=[...new Set([...JSON.stringify(cfg).matchAll(/"m:([A-Za-z0-9]+)"/g)].map(m=>m[1]))];
    Promise.all(keys.map(k=>Sync.get('/media/'+k).then(v=>[k,v]).catch(()=>[k,null]))).then(L=>{
      const media={}; L.forEach(([k,v])=>{ if(v&&v.d) media[k]=v; });
      const data={app:'shasha-miqati', ver:WEB_VER, date:new Date().toISOString(), cfg, media};
      const b=new Blob([JSON.stringify(data)],{type:'application/json'}), a=document.createElement('a'), d=new Date();
      a.href=URL.createObjectURL(b); a.download='ميقاتي-نسخة-'+d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+'.json'; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 2000);
      const local=/"l:/.test(JSON.stringify(cfg));
      toast('حُفظت النسخة في جوالك'+(local?' — الصور والأصوات المختارة من الشاشة نفسها لا تدخل النسخة':''), 5000);
    });
  },
  restore(){
    const fi=$('fileIn'); fi.value=''; fi.accept='.json,application/json';
    fi.onchange=()=>{ const f=fi.files&&fi.files[0]; if(!f) return; const r=new FileReader();
      r.onload=()=>{ let d=null; try{ d=JSON.parse(r.result); }catch(e){}
        if(!d || d.app!=='shasha-miqati' || !d.cfg){ toast('هذا الملف ليس نسخة من شاشة ميقاتي'); return; }
        if(!confirm('استبدال إعدادات الشاشة بما في النسخة؟')) return;
        toast('جارٍ الاسترجاع…');
        Promise.all(Object.entries(d.media||{}).map(([k,v])=>Sync.put('/media/'+k, v).then(()=>{ MEDIA[k]=v.d; }))).then(()=>{
          const keepSnd=cfg.snd&&cfg.snd.vol; cfg=migrate(merge(clone(DEF), d.cfg)); saveCfg(); redrawSettings(); pvSend(); toast('تم الاسترجاع ✓'); })
        .catch(()=>toast('تعذّر الاسترجاع — تحقق من الإنترنت'));
      };
      r.readAsText(f); };
    fi.click();
  },
  forget(){ try{ localStorage.removeItem('shasha_rid'); }catch(e){} location.replace(location.pathname); }
};
// المسجّل
let mr=null, chunks=[], recBlob=null, recTimer=null, recCb=null, recStart=0;
function openRecorder(label, cb){
  recCb=cb; recBlob=null; $('recTitle').textContent='تسجيل: '+label; $('recT').textContent=''; $('recPlay').style.display='none'; $('recSave').style.display='none';
  $('recBtn').textContent='تسجيل'; $('recBtn').classList.remove('on'); $('rec').style.display='flex';
}
$('recCancel').onclick=()=>{ if(mr&&mr.state==='recording') mr.stop(); $('rec').style.display='none'; };
$('recBtn').onclick=async()=>{
  if(mr && mr.state==='recording'){ mr.stop(); return; }
  try{
    const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
    const mt=MediaRecorder.isTypeSupported('audio/webm;codecs=opus')?'audio/webm;codecs=opus':(MediaRecorder.isTypeSupported('audio/mp4')?'audio/mp4':'');
    mr=new MediaRecorder(st, mt?{mimeType:mt, audioBitsPerSecond:48000}:undefined); chunks=[];
    mr.ondataavailable=e=>{ if(e.data.size) chunks.push(e.data); };
    mr.onstop=()=>{ st.getTracks().forEach(t=>t.stop()); clearInterval(recTimer); $('recBtn').textContent='إعادة'; $('recBtn').classList.remove('on');
      recBlob=new Blob(chunks,{type:mr.mimeType||'audio/webm'}); const p=$('recPlay'); p.src=URL.createObjectURL(recBlob); p.style.display='block'; $('recSave').style.display='inline-block'; };
    mr.start(); recStart=Date.now(); $('recBtn').textContent='إيقاف'; $('recBtn').classList.add('on');
    recTimer=setInterval(()=>{ const s=Math.floor((Date.now()-recStart)/1000); $('recT').textContent=dg(Math.floor(s/60)+':'+p2(s%60)); if(s>=30) mr.stop(); }, 250);
  }catch(e){ toast('اسمح للصفحة باستخدام الميكروفون'); }
};
$('recSave').onclick=()=>{ if(!recBlob) return; const r=new FileReader(); r.onload=()=>{ toast('جارٍ الإرسال…'); upload(r.result,'aud').then(id=>{ $('rec').style.display='none'; recCb&&recCb(id); }).catch(()=>toast('تعذّر الإرسال')); }; r.readAsDataURL(recBlob); };

// المزامنة
let pushT=null;
window.onCfgSaved=()=>{ if(!loaded) return; pvSend(); clearTimeout(pushT); pushT=setTimeout(()=>Sync.put('/cfg', cfg).catch(()=>toast('تعذّر الحفظ — تحقق من الإنترنت')), 400); };
// المعاينة الحيّة: نسخة من الشاشة داخل إطار تتبع كل تعديل فورًا
let pvReady=false, pvT=null;
function pvSize(){
  const bar=$('pvBar'), box=$('pvBox'), f=$('pvF'); if(!bar||!f) return;
  const w=(lastPing&&lastPing.w)||800, h=(lastPing&&lastPing.h)||1280, land=w>h;
  const H=land?Math.round(innerWidth*.36):Math.min(260,Math.round(innerHeight*.3)); document.body.style.setProperty('--pvH', (H+12)+'px');
  let bh=H, bw=Math.round(bh*w/h);
  if(document.body.classList.contains('pvFull')){ const k=Math.min((innerWidth-8)/w,(innerHeight-8)/h); bw=Math.floor(w*k); bh=Math.floor(h*k); }
  box.style.width=bw+'px'; box.style.height=bh+'px';
  f.width=w; f.height=h; f.style.width=w+'px'; f.style.height=h+'px'; f.style.transform='scale('+(bh/h)+')';
}
function pvSend(){ clearTimeout(pvT); pvT=setTimeout(()=>{ const f=$('pvF'); if(!pvReady||!f||!f.contentWindow) return; try{ f.contentWindow.postMessage({type:'cfg', cfg:JSON.parse(JSON.stringify(cfg)), media:MEDIA}, '*'); }catch(e){} }, 150); }
window.addEventListener('message', e=>{ if(e.data&&e.data.type==='ready'){ pvReady=true; pvSend(); } });
function pvStart(){
  const f=$('pvF'); if(!f) return; pvSize(); f.src='index.html?preview=1';
  const off=kv('pvoff')==='1'; document.body.classList.toggle('pvOff', off); $('pvTog').textContent=off?'إظهار المعاينة':'إخفاء المعاينة';
  $('pvTog').onclick=()=>{ const o=!document.body.classList.contains('pvOff'); document.body.classList.toggle('pvOff', o); kv('pvoff', o?'1':'0'); $('pvTog').textContent=o?'إظهار المعاينة':'إخفاء المعاينة'; };
  addEventListener('resize', pvSize);
  $('pvBox').onclick=()=>{ document.body.classList.toggle('pvFull'); pvSize(); };
}
function loadThumbs(){
  const ks=[]; cfg.bg.photos.forEach(p=>{ if(p.id.startsWith('m:')) ks.push(p.id.slice(2)); });
  ks.forEach(k=>{ if(MEDIA[k]) return; Sync.get('/media/'+k).then(m=>{ if(m&&m.d){ MEDIA[k]=m.d; pvSend(); if(document.querySelector('[data-gk="u"].on')) redrawSettings(); } }).catch(()=>{}); });
}
function status(){
  window.lastPingV=lastPing&&lastPing.v; if(window.rSigUpd) rSigUpd();
  const e=$('rStatus'); if(!e) return;
  const V='صفحة التحكم: الإصدار '+dg(WEB_VER);
  if(!lastPing){ e.textContent='لم تصل إشارة من الشاشة بعد — '+V+' — AboEliasEduApps-AEEA'; return; }
  const m=Math.round((Date.now()-lastPing.t)/60000);
  e.textContent=(m<=7?'الشاشة متصلة ✓':'الشاشة غير متصلة منذ '+dg(m)+' دقيقة')+(lastPing.loc?' — '+lastPing.loc:'')+' — '+(lastPing.v?'الشاشة: الإصدار '+dg(lastPing.v)+(String(lastPing.v)!==WEB_VER?' (ستتحدث خلال دقائق)':'')+' — ':'')+V+' — AboEliasEduApps-AEEA';
}
window.onSettingsDrawn=()=>status();
setInterval(status, 30000);
function remoteStart(){
  const h=(location.hash||'').slice(1);
  if(h.length>=24){ RID=h; kv('rid', h); history.replaceState(null,'',location.pathname); } else RID=kv('rid');
  if(!RID || RID.length<24){ $('coverTxt').innerHTML='افتح إعدادات الشاشة بضغطة مطوّلة على التوقيع، ثم لسان «الجوال»، وامسح الرمز بكاميرا جوالك.'; return; }
  Sync.id=RID;
  Sync.listen('/cfg', r=>{
    if(!r){ if(!loaded) $('coverTxt').textContent='لم أجد الشاشة. تأكد أن الشاشة متصلة بالإنترنت، أو امسح الرمز من جديد.'; return; }
    if(r._by===CLIENT) return;
    if(!loaded || (r._ts||0)>(cfg._ts||0)){ const first=!loaded; cfg=migrate(merge(clone(DEF), r)); loaded=true; $('cover').style.display='none'; loadThumbs(); redrawSettings(); if(first) pvStart(); else pvSend(); }
  });
  Sync.listen('/ping', p=>{ const sz=!lastPing||!p||lastPing.w!==p.w||lastPing.h!==p.h; lastPing=p; status(); if(sz) pvSize(); });
  setTimeout(()=>{ if(!loaded) $('coverTxt').textContent='الاتصال بطيء… تأكد من الإنترنت في جوالك.'; }, 12000);
}
