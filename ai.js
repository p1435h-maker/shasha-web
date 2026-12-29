// ================= الذكاء الاصطناعي (الإصدار ١١) =================
// يعمل بمفتاح Gemini المجاني من Google AI Studio، ويُحفظ المفتاح في الجهاز نفسه فقط ولا يُرسل للمزامنة.
// النتائج (النصوص والخلفيات والنغمات والتذكيرات) تُحفظ في الإعدادات فتظهر على الشاشة.
(function(){
const changed=()=>window.sChanged&&sChanged();
const KEY_LS='shasha_aikey', HIST_LS='shasha_aihist';
const MODELS=['gemini-flash-latest','gemini-2.5-flash','gemini-2.0-flash'];
const aiKey=()=>{ try{ return localStorage.getItem(KEY_LS)||''; }catch(e){ return ''; } };
const setKey=k=>{ try{ k?localStorage.setItem(KEY_LS,k):localStorage.removeItem(KEY_LS); }catch(e){} };
const hist=()=>{ try{ return JSON.parse(localStorage.getItem(HIST_LS)||'[]'); }catch(e){ return []; } };
const addHist=(type,text)=>{ try{ const h=hist().filter(x=>!(x.type===type&&x.text===text)); h.unshift({type,text,at:Date.now()}); localStorage.setItem(HIST_LS, JSON.stringify(h.slice(0,20))); }catch(e){} };

// ---------- الاتصال بـ Gemini ----------
let goodModel='';
async function ask(sys, prompt, temp){
  const key=aiKey(); if(!key) throw new Error('أضف المفتاح أولًا من قسم «المفتاح»');
  const list=goodModel?[goodModel]:MODELS; let last='';
  for(const m of list){
    let r;
    try{
      r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+m+':generateContent', {method:'POST',
        headers:{'Content-Type':'application/json','x-goog-api-key':key},
        body:JSON.stringify({systemInstruction:{parts:[{text:sys}]}, contents:[{role:'user',parts:[{text:prompt}]}], generationConfig:{responseMimeType:'application/json', temperature:temp??0.4}})});
    }catch(e){ throw new Error('لا يوجد اتصال بالإنترنت أو تعذّر الوصول إلى الخدمة'); }
    if(r.status===404){ last='404'; continue; }
    if(!r.ok){
      let msg=''; try{ msg=((await r.json()).error||{}).message||''; }catch(e){}
      if(r.status===400 && /api key/i.test(msg)) throw new Error('المفتاح غير صحيح، انسخه من جديد');
      if(r.status===403) throw new Error('المفتاح غير مفعّل لهذه الخدمة');
      if(r.status===429) throw new Error('وصلت للحد المجاني مؤقتًا، جرّب بعد دقيقة');
      if(r.status>=500) throw new Error('الخدمة مشغولة الآن، جرّب بعد قليل');
      throw new Error('تعذّر الطلب ('+r.status+')');
    }
    goodModel=m;
    const j=await r.json(), parts=((((j.candidates||[])[0]||{}).content||{}).parts)||[];
    let txt=parts.filter(p=>!p.thought).map(p=>p.text||'').join('').trim().replace(/^```(json)?/i,'').replace(/```$/,'').trim();
    try{ return JSON.parse(txt); }catch(e){ throw new Error('وصل رد غير مفهوم، أعد المحاولة'); }
  }
  throw new Error(last==='404'?'لم أجد نموذجًا متاحًا لهذا المفتاح':'تعذّر الطلب');
}

// ---------- التعليمات لكل نوع ----------
const SYS_EXT=`أنت مساعد يستخرج من النص الذي يعطيك إياه المستخدم: الآيات القرآنية والأحاديث النبوية والأدعية والأذكار فقط، ويحذف كل ما سواها من شرح وأسانيد وكلام على الرجال والجرح والتعديل والتعليقات.
أعد JSON بالشكل: {"items":[{"k":"ayah|hadith|dua|dhikr","t":"النص","s":"المصدر المختصر","from":"text|known|none"}]}
القواعد:
- انقل النص حرفيًا كما ورد في النص المعطى، بلا إعادة صياغة ولا إضافة كلمات، ولا تكمل نصًا ناقصًا من عندك. احتفظ بالتشكيل إن وُجد ولا تضف تشكيلًا.
- الحديث: انقل المتن فقط (كلام النبي ﷺ أو الفعل المروي)، واحذف السند وسلسلة الرواة{NARR}.
- مصدر الآية: "سورة البقرة: ٢٠١" بالأرقام الهندية. إن ذُكر الموضع في النص فـ from=text، وإن لم يُذكر وأنت متأكد تمامًا من موضع الآية فاكتبه و from=known، وإلا اترك s فارغًا و from=none.
- مصدر الحديث: لخّص التخريج المذكور في النص إلى صيغة قصيرة مثل: "متفق عليه" (إذا رواه البخاري ومسلم) أو "رواه البخاري" أو "رواه مسلم" أو "رواه أبو داود والترمذي". إن ذُكر حكم صريح مختصر (صحيح/حسن) جاز إضافته بعد الصيغة مثل "رواه الترمذي وحسّنه". من النص فقط و from=text. لا تخترع تخريجًا: إن لم يُذكر في النص فاترك s فارغًا و from=none.
- الدعاء والذكر: المصدر كما سبق إن ذُكر، وإلا فارغ و from=none.
- لا تكرر العنصر نفسه. إن لم تجد شيئًا فأعد {"items":[]}.
- استخدم الأرقام الهندية (١٢٣) في المصادر.`;
const SYS_BG=`أنت مصمم خلفيات لشاشة مواقيت صلاة في مسجد وبيت. يطلب المستخدم خلفية بالوصف، فتعيد ثلاث خلفيات مختلفة بصيغة JSON:
{"items":[{"name":"اسم عربي قصير","base":"#لون الأساس","light":false,"svg":"<svg ...>...</svg>"}]}
القواعد:
- svg بلاطة تتكرر بلا فواصل ظاهرة: xmlns="http://www.w3.org/2000/svg" و viewBox="0 0 W H" بحيث W و H بين 80 و 240، مع width و height مساويين لهما.
- زخارف هادئة (خطوط ونجوم وأشكال هندسية إسلامية ونقوش خفيفة) بشفافية منخفضة فوق خلفية شفافة؛ لون الأساس يُوضع في base لا داخل svg.
- النص فوقها كبير ويجب أن يُقرأ بوضوح: إن كان الأساس داكنًا فـ light=false، وإن كان فاتحًا فـ light=true، والتباين بين الزخرفة والأساس قليل.
- ممنوع: النصوص والكلمات، والصور الخارجية، والسكربتات، والروابط، وصور الأشخاص والحيوانات. اجعل كل svg أقل من 3000 حرف.
- إلا إن طلب المستخدم ألوانًا محددة، نوّع بين الثلاث.`;
const SYS_TONE=`أنت مؤلف نغمات تنبيه قصيرة لشاشة مسجد وبيت. يطلب المستخدم نغمة بالوصف، فتعيد ثلاث نغمات مختلفة بصيغة JSON:
{"items":[{"name":"اسم عربي قصير","notes":[{"f":523.25,"t":0,"d":0.4,"w":"sine","v":0.5}]}]}
f التردد بالهرتز (110 إلى 2000)، t بداية النغمة بالثواني، d مدتها، w من sine أو triangle أو square، v الشدة من 0.05 إلى 1.
القواعد: الطول الكلي من نصف ثانية إلى ٦ ثوانٍ ما لم يطلب غير ذلك، وعدد النغمات لا يزيد عن ٤٠، ويمكن تراكب نغمات في الوقت نفسه. اجعلها لطيفة ووقورة ومناسبة للمسجد، ولا تقلّد ألحانًا أو أغاني معروفة. استعمل square بقلة وبشدة منخفضة.`;
const SYS_REM=`أنت مساعد يكتب نص تذكير قصير لشاشة مسجد وبيت بحسب فكرة المستخدم. أعد JSON:
{"title":"عنوان قصير","text":"النص","src":"المصدر المختصر","from":"text|known|none","note":"ملاحظة قصيرة إن وُجدت"}
القواعد: إن كان النص آية أو حديثًا أو ذكرًا مأثورًا فاختر نصًا ثابتًا مشهورًا صحيحًا وانقله بلفظه المعروف، مع مصدره المختصر (مثل "رواه البخاري" أو "سورة البقرة: ١٥٢")، و from=known. لا تنسب إلى النبي ﷺ ما لم يثبت، ولا تخترع حديثًا ولا مصدرًا؛ إن لم تكن متأكدًا فاكتب عبارة تذكير عامة من إنشائك بلا نسبة واجعل src فارغًا و from=none. اجعل النص أقل من ٢٥ كلمة، والأرقام هندية (١٢٣).`;

// ---------- تحويل الرد إلى نتائج (من المفتاح أو من رد ملصوق) ----------
const sysExt=()=>SYS_EXT.replace('{NARR}', ST.narr==='sahabi'?'، مع الإبقاء على اسم الصحابي في أول الحديث مثل: عن أبي هريرة رضي الله عنه قال':'، ولا تذكر الراوي');
function normExt(j){ const L=(j.items||[]).filter(x=>x&&x.t&&String(x.t).trim().length>2).map(x=>({k:KN[x.k]?x.k:'dhikr', t:String(x.t).trim(), s:String(x.s||'').trim(), from:x.from||(x.s?'text':'none'), sel:true})); if(!L.length) throw new Error('لم أجد في النص آيات أو أحاديث أو أدعية'); return L; }
function normBg(j){ const L=(j.items||[]).map(b=>({name:String(b.name||'خلفية').slice(0,30), base:hexOk(b.base), light:!!b.light, svg:cleanSvg(b.svg)})).filter(b=>b.svg); if(!L.length) throw new Error('لم تصل خلفية صالحة'); return L; }
function normTone(j){ const L=(j.items||[]).map(t=>({name:String(t.name||'نغمة').slice(0,30), notes:cleanNotes(t.notes)})).filter(t=>t.notes.length); if(!L.length) throw new Error('لم تصل نغمة صالحة'); return L; }
function normRem(j){ if(!j.text) throw new Error('لم يصل نص'); return {title:String(j.title||'تذكير').slice(0,40), text:String(j.text), src:String(j.src||''), from:j.from||'none', note:String(j.note||'')}; }
// قراءة رد ملصوق من أي موقع ذكاء اصطناعي: JSON داخل ``` أو بدونه، أو أسطر «النص | المصدر»
function parsePasted(txt, type){
  txt=String(txt||'').trim(); if(!txt) throw new Error('الصق الرد أولًا');
  let s=txt.replace(/```(json)?/gi,'').trim(); const a=s.indexOf('{'), b=s.lastIndexOf('}');
  if(a>=0 && b>a){ try{ return JSON.parse(s.slice(a,b+1)); }catch(e){} }
  if(type==='ext'){ const items=txt.split(/\n+/).map(l=>l.trim()).filter(l=>l.length>2).map(l=>{ const p=l.split('|'); const t=p[0].replace(/^[-•*\d.\s]+/,'').trim(), src=(p[1]||'').trim(); return {k:/سورة/.test(src)?'ayah':/رواه|متفق|أخرجه/.test(src)?'hadith':'dua', t, s:src, from:src?'text':'none'}; }); if(items.length) return {items}; }
  throw new Error('لم أفهم الرد؛ تأكد أنك نسخته كاملًا');
}
const PROMPT={
  ext:()=>sysExt()+'\n\nأعد JSON فقط بلا أي كلام قبله أو بعده.\n\nالنص:\n[الصق نص مصادرك هنا]',
  bg:()=>SYS_BG+'\n\nأعد JSON فقط بلا أي كلام قبله أو بعده.\n\nالطلب: [اكتب وصف الخلفية هنا]',
  tone:()=>SYS_TONE+'\n\nأعد JSON فقط بلا أي كلام قبله أو بعده.\n\nالطلب: [اكتب وصف النغمة هنا]',
  rem:()=>SYS_REM+'\n\nأعد JSON فقط بلا أي كلام قبله أو بعده.\n\nالفكرة: [اكتب فكرة التذكير هنا]'
};
function manualBlock(type){
  const open=!aiKey();
  return `<details class="aiman" ${open||ST.manOpen===type?'open':''} data-aiman="${type}"><summary>${open?'بدون مفتاح':'بدون مفتاح (يدويًا)'}: انسخ التعليمات إلى أي ذكاء اصطناعي</summary>
   <ol class="aimsteps"><li>اضغط «نسخ التعليمات».</li><li>افتح Gemini أو Google AI Studio أو ChatGPT، والصق التعليمات، وضع ${type==='ext'?'نص مصادرك':'طلبك'} مكان الأقواس [ ].</li><li>انسخ الرد كاملًا وارجع هنا، والصقه في المربع، واضغط «استيراد».</li></ol>
   <textarea readonly rows="4" class="aita aipr" id="aiPr_${type}">${esc(PROMPT[type]())}</textarea>
   <div class="row"><button class="btn" data-aicopy="${type}">📋 نسخ التعليمات</button></div>
   <textarea rows="3" class="aita" id="aiPaste_${type}" placeholder="الصق رد الذكاء الاصطناعي هنا">${esc((ST.paste||{})[type]||'')}</textarea>
   <div class="row"><button class="btn p" data-aiimp="${type}">⬇ استيراد</button></div>${ST.err && ST.errK==='m'+type?`<div class="row"><div class="aiw">${esc(ST.err)}</div></div>`:''}</details>`;
}

// ---------- تشغيل النغمة ----------
let ctx=null;
const AC=()=>{ try{ if(window.ac) return window.ac(); ctx=ctx||new (window.AudioContext||window.webkitAudioContext)(); if(ctx.state==='suspended') ctx.resume(); return ctx; }catch(e){ return null; } };
function cleanNotes(n){ return (Array.isArray(n)?n:[]).slice(0,40).map(x=>({f:Math.min(2000,Math.max(110,+x.f||440)), t:Math.min(8,Math.max(0,+x.t||0)), d:Math.min(4,Math.max(0.03,+x.d||0.3)), w:['sine','triangle','square'].includes(x.w)?x.w:'sine', v:Math.min(1,Math.max(0.05,+x.v||0.4))})); }
function playNotes(notes, vol){
  const a=AC(); if(!a) return; if(window.muted&&muted()) return;
  const V=(vol??1)*((window.cfg&&cfg.snd&&cfg.snd.vol)||0.9)*0.4;
  cleanNotes(notes).forEach(n=>{ const o=a.createOscillator(), g=a.createGain(), T=a.currentTime+0.02+n.t, v=n.v*V*(n.w==='square'?0.35:1);
    o.type=n.w; o.frequency.value=n.f; g.gain.setValueAtTime(0.0001,T); g.gain.exponentialRampToValueAtTime(Math.max(0.0002,v),T+0.02); g.gain.setValueAtTime(Math.max(0.0002,v),T+Math.max(0.025,n.d*0.6)); g.gain.exponentialRampToValueAtTime(0.0001,T+n.d);
    o.connect(g); g.connect(a.destination); o.start(T); o.stop(T+n.d+0.03); });
}
const toneById=id=>((window.cfg&&cfg.aiTones)||[]).find(x=>x.id===id);
function playTone(id, vol){ const t=toneById(id); if(t){ playNotes(t.notes, vol); return true; } return false; }

// ---------- الخلفيات ----------
function cleanSvg(s){ s=String(s||'').trim(); if(!/^<svg[\s>]/i.test(s) || s.length>8000) return ''; if(/<script|on\w+\s*=|href\s*=|<image|<foreignObject|url\s*\(\s*['"]?(?!#)/i.test(s)) return ''; if(!/xmlns=/.test(s)) s=s.replace(/^<svg/i,'<svg xmlns="http://www.w3.org/2000/svg"'); return s; }
const hexOk=c=>/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(c||'')?c:'#0f3d33';
const bgCss=b=>`background-color:${hexOk(b.base)};background-image:${BG.svgURL(b.svg).replace(/"/g,"'")};background-repeat:repeat;background-position:center`;

// ---------- واجهة التبويب ----------
const ST={paste:{}, manOpen:'', busy:'', err:'', ext:[], bg:[], tone:[], rem:null, inp:{ext:'',bg:'',tone:'',rem:''}, narr:'matn', dest:'custom', keyMsg:''};
window.AIST=ST;
const KN={ayah:'آية', hadith:'حديث', dua:'دعاء', dhikr:'ذكر'};
const SRCNOTE=x=> x.from==='none'||!x.s ? '<span class="aiw">المصدر غير مذكور في النص</span>' : x.from==='known' ? '<span class="aiw soft">الموضع من معرفة الذكاء الاصطناعي، تحقّق منه</span>' : '';
const btn=(id,t,cls)=>`<button class="btn ${cls||''}" id="${id}" ${ST.busy?'disabled':''}>${t}</button>`;
const busyRow=k=> ST.busy===k ? '<div class="row"><div class="aibusy">⏳ جارٍ العمل… قد يستغرق بضع ثوانٍ</div></div>' : (ST.err && ST.errK===k ? `<div class="row"><div class="aiw">${esc(ST.err)}</div></div>` : '');
const ta=(id,ph,rows)=>`<textarea id="${id}" rows="${rows||3}" class="aita" placeholder="${esc(ph)}">${esc(ST.inp[id.slice(2)]||'')}</textarea>`;
const histRow=type=>{ const h=hist().filter(x=>x.type===type).slice(0,5); return h.length?`<div class="aihist"><span class="d">طلبات سابقة:</span>${h.map((x,i)=>`<button class="chip" data-aih="${type}|${i}">${esc(x.text.slice(0,40))}${x.text.length>40?'…':''}</button>`).join('')}</div>`:''; };

function keyBody(){
  const k=aiKey();
  return `<div class="row"><div>الحالة<span class="d">${k?'المفتاح محفوظ في هذا الجهاز ✓ ('+esc(k.slice(0,4))+'…'+esc(k.slice(-4))+')':'لا يوجد مفتاح — المفتاح اختياري: بدونه استعمل «انسخ التعليمات» في كل قسم'}</span></div>${k?'<button class="btn r" id="aiKeyDel">حذف</button>':''}</div>
  <div class="row"><input type="password" id="aiKeyIn" class="aiin" placeholder="الصق المفتاح هنا" autocomplete="off"><button class="btn p" id="aiKeySave">حفظ</button>${k?btn('aiKeyTest','اختبار'):''}</div>
  ${ST.keyMsg?`<div class="row"><div class="${ST.keyOk?'aiok':'aiw'}">${esc(ST.keyMsg)}</div></div>`:''}
  <details class="aisteps"><summary>كيف أحصل على المفتاح المجاني؟</summary><ol>
   <li>افتح الموقع <b>aistudio.google.com/apikey</b> وسجّل الدخول بحساب Google.</li>
   <li>اضغط <b>Create API key</b> (إنشاء مفتاح)، ثم انسخ المفتاح.</li>
   <li>ارجع هنا والصقه في المربع واضغط «حفظ»، ثم «اختبار».</li></ol>
   <span class="d">المفتاح يُحفظ في هذا الجهاز فقط. إذا استعملت التبويب من الجوال فاحفظه في الجوال أيضًا.</span></details>`;
}
function extBody(){
  const r=ST.ext;
  return `<div class="row"><div><span class="d">الصق نصًّا من كتاب أو موقع، ولو كان فيه شرح وتخريج طويل؛ يرجع لك الآيات والأحاديث والأدعية فقط مع مصدر مختصر.</span></div></div>
   ${ta('aiext','الصق النص هنا',6)}
   <div class="row"><div>نص الحديث</div><select id="aiNarr"><option value="matn" ${ST.narr==='matn'?'selected':''}>المتن فقط</option><option value="sahabi" ${ST.narr==='sahabi'?'selected':''}>مع اسم الصحابي</option></select></div>
   <div class="row">${btn('aiExtGo','✨ استخرج','p')}${r.length?btn('aiExtClear','مسح النتائج'):''}</div>${busyRow('ext')}${histRow('ext')}${manualBlock('ext')}
   ${r.length?`<div class="aires">${r.map((x,i)=>`<div class="aicard ${x.sel===false?'off':''}"><div class="aihd"><label class="aichk"><input type="checkbox" data-aisel="${i}" ${x.sel!==false?'checked':''}><span>${KN[x.k]||'نص'}</span></label><select data-aik="${i}">${Object.entries(KN).map(([k,t])=>`<option value="${k}" ${x.k===k?'selected':''}>${t}</option>`).join('')}</select></div>
     <textarea data-ait="${i}" rows="2" class="aita q">${esc(x.t)}</textarea><input type="text" data-ais="${i}" class="aiin" value="${esc(x.s||'')}" placeholder="المصدر">${SRCNOTE(x)}</div>`).join('')}</div>
   <div class="row"><div>أضف المختار إلى</div><select id="aiDest"><option value="custom" ${ST.dest==='custom'?'selected':''}>نصوصي (شاشة الذكر)</option><option value="rem" ${ST.dest==='rem'?'selected':''}>التذكيرات</option></select></div>
   <div class="row"><button class="btn p" id="aiExtAdd">＋ أضف المختار (${r.filter(x=>x.sel!==false).length})</button></div>
   <div class="row"><div><span class="d">راجع النصوص قبل الإضافة، خصوصًا نص القرآن؛ الذكاء الاصطناعي قد يخطئ.</span></div></div>`:''}`;
}
function bgBodyAI(){
  const saved=(cfg.bg.photos||[]).filter(p=>p.id.startsWith('a:'));
  return `<div class="row"><div><span class="d">صف الخلفية التي تريدها، ويعطيك ثلاث خلفيات تختار منها. تُحفظ في «صوري ← خلفيات الذكاء الاصطناعي» وتدخل في المفضلة والاختيار العشوائي.</span></div></div>
   ${ta('aibg','مثال: خلفية خضراء هادئة بزخرفة إسلامية خفيفة',2)}
   <div class="row">${btn('aiBgGo','✨ صمّم','p')}</div>${busyRow('bg')}${histRow('bg')}${manualBlock('bg')}
   ${ST.bg.length?`<div class="aigrid">${ST.bg.map((b,i)=>`<div class="aibg"><div class="aisw" style="${bgCss(b)}"><span style="color:${b.light?'#123':'#fff'}">١٢:٣٠</span></div><b>${esc(b.name||'خلفية')}</b><div class="aiacts"><button class="btn" data-aibgpv="${i}">معاينة</button><button class="btn p" data-aibgsave="${i}" ${b.saved?'disabled':''}>${b.saved?'محفوظة ✓':'حفظ'}</button></div></div>`).join('')}</div>`:''}
   ${saved.length?`<h3 class="aih3">المحفوظة (${dg(saved.length)})</h3><div class="aigrid">${saved.map(p=>{ const b=(cfg.aiBg||{})[p.id.slice(2)]; return b?`<div class="aibg"><div class="aisw" style="${bgCss(b)}"></div><b>${esc(b.name||'خلفية')}</b><div class="aiacts"><button class="btn r" data-aibgdel="${esc(p.id)}">حذف</button></div></div>`:''; }).join('')}</div>`:''}`;
}
const TSLOTS=[['takbeer','التكبيرات عند دخول الوقت'],['toot','صوت الإقامة'],['soft','الرنّة الناعمة'],['alarm','نغمة انتهاء المؤقت'],['beep','بيبات قبل الأذان']];
function toneBody(){
  const L=cfg.aiTones||[];
  return `<div class="row"><div><span class="d">صف النغمة، ويؤلف لك ثلاث نغمات تسمعها وتحفظ ما يعجبك، ثم تختارها مكان أي صوت في الشاشة أو في التذكيرات.</span></div></div>
   ${ta('aitone','مثال: نغمة هادئة قصيرة قبل الإقامة',2)}
   <div class="row">${btn('aiToneGo','✨ ألّف','p')}</div>${busyRow('tone')}${histRow('tone')}${manualBlock('tone')}
   ${ST.tone.map((t,i)=>`<div class="row"><div>${esc(t.name||'نغمة')}<span class="d">${dg((Math.max(...cleanNotes(t.notes).map(n=>n.t+n.d),0)).toFixed(1))} ث</span></div><div style="display:flex;gap:6px"><button class="btn" data-aitpl="${i}">▶ اسمع</button><button class="btn p" data-aitsave="${i}" ${t.saved?'disabled':''}>${t.saved?'محفوظة ✓':'حفظ'}</button></div></div>`).join('')}
   ${L.length?`<h3 class="aih3">نغماتي (${dg(L.length)})</h3>`+L.map(t=>`<div class="row"><div>${esc(t.name)}</div><div style="display:flex;gap:6px"><button class="btn" data-aitplay="${esc(t.id)}">▶</button><button class="btn r" data-aitdel="${esc(t.id)}">حذف</button></div></div>`).join('')
     + `<h3 class="aih3">استعمالها مكان أصوات الشاشة</h3>` + TSLOTS.map(([k,l])=>`<div class="row"><div>${l}</div><select data-aisub="${k}"><option value="">الصوت الأصلي</option>${L.map(t=>`<option value="${esc(t.id)}" ${(cfg.toneSub||{})[k]===t.id?'selected':''}>${esc(t.name)}</option>`).join('')}</select></div>`).join('')
     + `<div class="row"><div><span class="d">وفي كل تذكير تجد نغماتك ضمن قائمة «الصوت».</span></div></div>`:''}`;
}
function remBodyAI(){
  const r=ST.rem;
  return `<div class="row"><div><span class="d">اكتب فكرة التذكير، ويصوغ لك نصًا قصيرًا مع مصدره، ثم تضيفه إلى التذكيرات وتضبط وقته من «المناسبات والبيت».</span></div></div>
   ${ta('airem','مثال: تذكير بصلاة الضحى',2)}
   <div class="row">${btn('aiRemGo','✨ اكتب','p')}</div>${busyRow('rem')}${histRow('rem')}${manualBlock('rem')}
   ${r?`<div class="aicard"><input type="text" id="aiRemT" class="aiin" value="${esc(r.title||'')}" placeholder="العنوان"><textarea id="aiRemX" rows="2" class="aita q">${esc(r.text||'')}</textarea><input type="text" id="aiRemS" class="aiin" value="${esc(r.src||'')}" placeholder="المصدر">${(r.text&&(r.from==='known'))?'<span class="aiw soft">تحقّق من النص والمصدر قبل الإضافة</span>':''}${r.note?`<span class="d">${esc(r.note)}</span>`:''}</div>
   <div class="row"><button class="btn p" id="aiRemAdd">＋ أضف إلى التذكيرات</button></div>`:''}`;
}
window.aiBody=function(sec){
  return sec('المفتاح', keyBody())
   + sec('استخراج الآيات والأحاديث والأدعية', extBody())
   + sec('اطلب خلفية', bgBodyAI())
   + sec('اطلب نغمة', toneBody())
   + sec('اكتب لي تذكيرًا', remBodyAI());
};

// ---------- الأوامر ----------
function run(k, fn){ if(ST.busy) return; ST.busy=k; ST.err=''; ST.errK=''; redrawSettings();
  fn().catch(e=>{ ST.err=e.message||'حدث خطأ'; ST.errK=k; }).finally(()=>{ ST.busy=''; redrawSettings(); }); }
const keep=()=>['ext','bg','tone','rem'].forEach(k=>{ const e=$('ai'+k); if(e) ST.inp[k]=e.value; });
const need=(k,min)=>{ keep(); const v=(ST.inp[k]||'').trim(); if(v.length<(min||3)){ toast('اكتب الطلب أولًا'); return ''; } return v; };

window.aiBind=function(S){
  ['ext','bg','tone','rem'].forEach(k=>{ const e=$('ai'+k); if(e) e.oninput=()=>{ ST.inp[k]=e.value; }; });
  const on=(id,f)=>{ const e=$(id); if(e) e.onclick=f; };
  // المفتاح
  on('aiKeySave',()=>{ const v=($('aiKeyIn').value||'').trim(); if(v.length<20){ toast('المفتاح قصير، تأكد من نسخه كاملًا'); return; } setKey(v); goodModel=''; ST.keyMsg='حُفظ المفتاح. اضغط «اختبار» للتأكد.'; ST.keyOk=true; redrawSettings(); });
  on('aiKeyDel',()=>{ if(confirm('حذف المفتاح من هذا الجهاز؟')){ setKey(''); ST.keyMsg=''; redrawSettings(); } });
  on('aiKeyTest',()=>{ ST.keyMsg='⏳ جارٍ الاختبار…'; ST.keyOk=true; redrawSettings();
    ask('أعد JSON فقط.','أعد {"ok":true}',0).then(()=>{ ST.keyMsg='المفتاح يعمل ✓'; ST.keyOk=true; }).catch(e=>{ ST.keyMsg=e.message; ST.keyOk=false; }).finally(()=>redrawSettings()); });
  // الوضع اليدوي
  S.querySelectorAll('[data-aiman]').forEach(d=>d.addEventListener('toggle',()=>{ if(d.open) ST.manOpen=d.dataset.aiman; }));
  S.querySelectorAll('[id^=aiPaste_]').forEach(e=>e.oninput=()=>{ ST.paste=ST.paste||{}; ST.paste[e.id.slice(8)]=e.value; });
  S.querySelectorAll('[data-aicopy]').forEach(e=>e.onclick=()=>{ const t=e.dataset.aicopy, ta=$('aiPr_'+t), txt=PROMPT[t]();
    const done=()=>toast('نُسخت التعليمات ✓ الصقها في الذكاء الاصطناعي');
    const fb=()=>{ try{ ta.removeAttribute('readonly'); ta.focus(); ta.select(); ta.setSelectionRange(0,txt.length); const ok=document.execCommand('copy'); ta.setAttribute('readonly',''); ok?done():toast('حدّد النص في المربع وانسخه'); }catch(er){ toast('حدّد النص في المربع وانسخه'); } };
    try{ if(window.A&&A.copy){ A.copy(txt); done(); } else if(navigator.clipboard&&window.isSecureContext) navigator.clipboard.writeText(txt).then(done,fb); else fb(); }catch(er){ fb(); } });
  S.querySelectorAll('[data-aiimp]').forEach(e=>e.onclick=()=>{ const t=e.dataset.aiimp; ST.manOpen=t; ST.err=''; ST.errK='';
    try{ const j=parsePasted(($('aiPaste_'+t)||{}).value, t);
      if(t==='ext') ST.ext=normExt(j); else if(t==='bg') ST.bg=normBg(j); else if(t==='tone') ST.tone=normTone(j); else ST.rem=normRem(j);
      ST.paste[t]=''; toast('تم الاستيراد ✓ راجع النتائج'); }catch(er){ ST.err=er.message; ST.errK='m'+t; }
    redrawSettings(); });
  // السجل
  S.querySelectorAll('[data-aih]').forEach(e=>e.onclick=()=>{ const [t,i]=e.dataset.aih.split('|'); const h=hist().filter(x=>x.type===t)[+i]; if(h){ ST.inp[t]=h.text; redrawSettings(); } });
  // الاستخراج
  const narr=$('aiNarr'); if(narr) narr.onchange=()=>{ ST.narr=narr.value; };
  const dest=$('aiDest'); if(dest) dest.onchange=()=>{ ST.dest=dest.value; };
  on('aiExtGo',()=>{ const v=need('ext',10); if(!v) return; addHist('ext',v);
    run('ext', async()=>{ ST.ext=normExt(await ask(sysExt(), v.slice(0,30000), 0.1)); }); });
  on('aiExtClear',()=>{ ST.ext=[]; redrawSettings(); });
  S.querySelectorAll('[data-aisel]').forEach(e=>e.onchange=()=>{ ST.ext[+e.dataset.aisel].sel=e.checked; redrawSettings(); });
  S.querySelectorAll('[data-aik]').forEach(e=>e.onchange=()=>{ ST.ext[+e.dataset.aik].k=e.value; });
  S.querySelectorAll('[data-ait]').forEach(e=>e.oninput=()=>{ ST.ext[+e.dataset.ait].t=e.value; });
  S.querySelectorAll('[data-ais]').forEach(e=>e.oninput=()=>{ const x=ST.ext[+e.dataset.ais]; x.s=e.value; if(x.s.trim()) x.from='text'; });
  on('aiExtAdd',()=>{ const L=ST.ext.filter(x=>x.sel!==false && x.t.trim()); if(!L.length){ toast('اختر نصًا واحدًا على الأقل'); return; }
    if(ST.dest==='rem'){ L.forEach((x,i)=>cfg.rem2.push({id:'u'+Date.now().toString(36)+i, on:true, title:KN[x.k]||'تذكير', text:x.t.trim(), src:x.s.trim(), kind:'text', when:'beforeFajr', mins:30, every:0, dur:15, how:'screen', snd:'soft', rec:''})); }
    else { cfg.custom=cfg.custom||[]; L.forEach(x=>{ if(!cfg.custom.some(c=>c.t===x.t.trim())) cfg.custom.push({t:x.t.trim(), s:x.s.trim(), k:x.k, on:true}); }); }
    ST.ext=ST.ext.filter(x=>x.sel===false); changed(); toast('أُضيف '+dg(L.length)+(ST.dest==='rem'?' إلى التذكيرات — اضبط أوقاتها من «المناسبات والبيت»':' إلى نصوصي')); redrawSettings(); });
  // الخلفيات
  on('aiBgGo',()=>{ const v=need('bg'); if(!v) return; addHist('bg',v);
    run('bg', async()=>{ ST.bg=normBg(await ask(SYS_BG, v, 0.9)); }); });
  S.querySelectorAll('[data-aibgpv]').forEach(e=>e.onclick=()=>{ const b=ST.bg[+e.dataset.aibgpv]; const k='pv'; cfg.aiBg=cfg.aiBg||{}; cfg.aiBg[k]=b; if(window.REMOTE_MODE){ toast('احفظها أولًا ثم اخترها من «المظهر» لتظهر على الشاشة'); return; } if(window.previewBgId) previewBgId('a:'+k); });
  S.querySelectorAll('[data-aibgsave]').forEach(e=>e.onclick=()=>{ const b=ST.bg[+e.dataset.aibgsave]; const k=Date.now().toString(36); cfg.aiBg=cfg.aiBg||{}; cfg.aiBg[k]={name:b.name, base:b.base, light:b.light, svg:b.svg}; delete cfg.aiBg.pv; cfg.bg.photos.push({id:'a:'+k, fav:true}); b.saved=true; changed(); toast('حُفظت في خلفياتك'); redrawSettings(); });
  S.querySelectorAll('[data-aibgdel]').forEach(e=>e.onclick=()=>{ if(!confirm('حذف هذه الخلفية؟')) return; const id=e.dataset.aibgdel; cfg.bg.photos=cfg.bg.photos.filter(p=>p.id!==id); delete (cfg.aiBg||{})[id.slice(2)]; changed(); redrawSettings(); });
  // النغمات
  on('aiToneGo',()=>{ const v=need('tone'); if(!v) return; addHist('tone',v);
    run('tone', async()=>{ ST.tone=normTone(await ask(SYS_TONE, v, 0.9)); }); });
  S.querySelectorAll('[data-aitpl]').forEach(e=>e.onclick=()=>playNotes(ST.tone[+e.dataset.aitpl].notes,1));
  S.querySelectorAll('[data-aitsave]').forEach(e=>e.onclick=()=>{ const t=ST.tone[+e.dataset.aitsave]; cfg.aiTones=cfg.aiTones||[]; cfg.aiTones.push({id:'t'+Date.now().toString(36), name:t.name, notes:t.notes}); t.saved=true; changed(); toast('حُفظت في نغماتي'); redrawSettings(); });
  S.querySelectorAll('[data-aitplay]').forEach(e=>e.onclick=()=>playTone(e.dataset.aitplay,1));
  S.querySelectorAll('[data-aitdel]').forEach(e=>e.onclick=()=>{ if(!confirm('حذف هذه النغمة؟')) return; const id=e.dataset.aitdel; cfg.aiTones=cfg.aiTones.filter(t=>t.id!==id); for(const k in (cfg.toneSub||{})) if(cfg.toneSub[k]===id) cfg.toneSub[k]=''; (cfg.rem2||[]).forEach(r=>{ if(r.snd==='ai:'+id) r.snd='soft'; }); changed(); redrawSettings(); });
  S.querySelectorAll('[data-aisub]').forEach(e=>e.onchange=()=>{ cfg.toneSub=cfg.toneSub||{}; cfg.toneSub[e.dataset.aisub]=e.value; changed(); if(e.value) playTone(e.value,1); });
  // التذكير
  on('aiRemGo',()=>{ const v=need('rem'); if(!v) return; addHist('rem',v);
    run('rem', async()=>{ ST.rem=normRem(await ask(SYS_REM, v, 0.5)); }); });
  on('aiRemAdd',()=>{ const r=ST.rem; if(!r) return; const t=($('aiRemX').value||'').trim(); if(!t){ toast('النص فارغ'); return; }
    const id='u'+Date.now().toString(36); cfg.rem2.push({id, on:true, title:($('aiRemT').value||'تذكير').trim(), text:t, src:($('aiRemS').value||'').trim(), kind:'text', when:'beforeFajr', mins:30, every:0, dur:15, how:'screen', snd:'soft', rec:''});
    ST.rem=null; changed(); toast('أُضيف إلى التذكيرات — اضبط وقته من «المناسبات والبيت»'); redrawSettings(); });
};

window.AI={ask, playNotes, playTone, toneById, cleanSvg, bgCss};
})();
