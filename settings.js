// شاشة ميقاتي — الإعدادات (في الشاشة بضغطة مطوّلة على التوقيع، وفي صفحة التحكم من الجوال)
'use strict';
(function(){
const S=$('settings');
const REMOTE=!!window.REMOTE_MODE;
const TABS=[['look','المظهر'],['el','العناصر'],['times','المواقيت والإقامة'],['sound','الأصوات'],['dhikr','الأذكار'],['occ','المناسبات والبيت'],['night','الليل والنبضة'],['ai','الذكاء الاصطناعي'],['sys','الجوال والنظام']];
let tab='look', galPal=0, galKind='p', reviewList=[], openPer='';
const CHANGELOG=[
  ['1.14','صعود النصوص الطويلة يقدّر وقت القراءة: يثبت النص حتى يُقرأ ما ظهر منه، ثم يصعد موزّعًا على بقية مدة شاشة الذكر، ويُبطَّأ ويُزاد الوقت إذا كان النص أطول من أن يُقرأ في المدة.'],
  ['1.13','النصوص الطويلة (الأحاديث وأذكار بعد الصلاة والتذكيرات) تظهر بخط كبير مثل النص القصير، وتصعد على الشاشة تدريجيًا حتى نهايتها، ويُزاد وقت ظهورها تلقائيًا إن احتاجت، مع اختيار سرعة الصعود.'],
  ['1.12','الذكاء الاصطناعي بدون مفتاح: في كل قسم زر «نسخ التعليمات» لتلصقها في Gemini أو ChatGPT مع مصادرك، ثم تلصق الرد في التطبيق وتضغط «استيراد» فتظهر النتائج للمراجعة والإضافة. ويقبل الاستيراد أيضًا أسطر «النص | المصدر».'],
  ['1.11','تبويب «الذكاء الاصطناعي»: استخراج الآيات والأحاديث والأدعية من أي نص طويل مع مصدر مختصر (رقم الآية أو «متفق عليه» و«رواه البخاري»…) ومراجعتها ثم إضافتها إلى نصوصي أو التذكيرات؛ وتصميم خلفيات بالوصف تُحفظ في «خلفيات الذكاء الاصطناعي»؛ وتأليف نغمات بالوصف واستعمالها مكان أصوات الشاشة أو في التذكيرات؛ وكتابة نص تذكير مع مصدره. يعمل بمفتاح Gemini المجاني ويُحفظ المفتاح في الجهاز فقط. ورقم الإصدار ظاهر دائمًا بجانب التوقيع في الشاشة وفي الإعدادات، وصفحة التحكم تعرض إصدارها وإصدار الشاشة.'],
  ['1.10','زينة المناسبات: قناديل وهلال ونجوم في رمضان، وورود وألعاب نارية وبالونات في عيد الفطر، والكعبة وورود وألعاب نارية في الأضحى. ولكل عنصر اختيار: ظاهر طوال المناسبة، أو يظهر ثم يتلاشى، أو متحرك يعبر الشاشة، أو إيقاف، مع مدة تكرار العروض المتحركة. وتذكير العشر الأواخر بالقيام وتحرّي ليلة القدر، مع تذكير خاص في الليالي الوترية.'],
  ['1.9','أربع طرق لتغيير الخلفيات: عشوائي مع كل صلاة، أو كل فترة زمنية، أو ثابت لكل الصلوات، أو مخصص لكل صلاة. واختيار الخلفيات من شجرة: الكل أو القوالب أو الخاصة أو المفضلة، ثم فئة أصغر كاللون أو نوع الصور، ثم خلفيات بعينها. والمعلومات: العادية أو القوالب أو حسب الخلفية أو خلط. وبلا تكرار، وفاتحة نهارًا وداكنة ليلًا، وانتقال ناعم، وإخفاء خلفية من العشوائي، وزرّا «التالي» و«تثبيت الحالية». وتذكيرات قابلة للتخصيص (شاشة أو صوت أو كلاهما، والوقت والتكرار والمدة): الصلاة على النبي ﷺ يوم الجمعة، وساعة الاستجابة، وسورة الكهف، وسنن الجمعة، وأذكار الصباح قبل الشروق والمساء قبل الغروب، وإضافة تذكير جديد. وزخرفة ذهبية يوم الجمعة. '],
  ['1.8','اختيار الخلفية أو القالب لكل صلاة ولرمضان والعيدين والجمعة، أو اختيار واحد لجميع الصلوات، مع «معلوماتي» أو «معلومات القالب» لكل وقت على حدة. والعشوائي من القوالب أو من خلفياتي أو من كل الخلفيات والقوالب بلا استثناء، يتبدّل مع كل صلاة أو كل فترة زمنية، ولون الكتابة يتبع كل خلفية ليبرز عليها. وخلفيات القوالب صارت خلفيات عامة تُستعمل مع معلوماتي.'],
  ['1.7','اسم المكان أعلى الشاشة في «معلوماتي». والتحكم في خط ولون وحجم كل كلمة ورقم على الشاشة: اسم المكان والتاريخ والحرارة والساعة، وعنوان الصلاة القادمة واسمها ووقتها، وعنوان المتبقي وأرقامه، وسطر المناسبة وشريط المواقيت. واختيار مكان الوقت من الساعة الرملية: يمينها أو يسارها أو فوقها أو تحتها. إصلاح: اختفاء العنصر عند رفعه أو خفضه خارج منطقته. وعرض المعاينة في الجوال بملء الشاشة بلمسة.'],
  ['1.6','خمسة قوالب جديدة (البنفسجي الملكي، فيروز الغروب، سماء السحر، الموج البترولي، النعناع النهاري) ليصبح المجموع ١٥ قالبًا. والجمع بين أي قالب أو خلفياتي وبين معلوماتي أو معلومات القالب. ومظهر مستقل لكل صلاة ولرمضان والعيدين والجمعة بالاختيار من صور مصغّرة. والتحكم في كل عنصر (التاريخ والساعة والصلاة القادمة والمتبقي والشريط): الإظهار والخط بمعاينة والحجم والموضع والمحاذاة. والساعة الرملية للمتبقي. وصف لكل نغمة بتشغيلها ومستواها ومدتها وتجربتها، مع جدول الأصوات لكل صلاة ونغمتي المؤقت. ومعاينة حيّة للشاشة في الجوال. ونسخة احتياطية واسترجاع من الجوال. وتذكير سورة الكهف وآخر ساعة من الجمعة وعدّاد الإفطار، ومنتصف الليل والثلث الأخير وطقس اليوم في الشريط، وأذكار النوم بعد العشاء، ووضع الضيوف. إصلاح: تقطّع القوالب أثناء نبضة الألوان.'],
  ['1.5','عشرة قوالب جديدة للشاشة (الروضة، المحراب الأزرق، النبوي، القبة، الصحيفة، الكوثر، الأفق، السجيّة، الأندلس، السكون) بالعمودي والأفقي، مع الإقامة والجمعة ومواقيت الغد وتهنئة المناسبات. واختيار القالب بمعاينة حيّة، واسم المكان وعبارة الشريط، واختيار خط الأسماء وخط الأرقام وخط العناوين، وخط اسم الصلاة وشريط المواقيت والتاريخ في الكلاسيكي.'],
  ['1.4','إضافة نصوص خاصة (ذكر أو دعاء أو حديث أو آية) مع مصادرها وتعديلها وحذفها، ولصق مجموعة نصوص دفعة واحدة بصيغة «النص | المصدر» أو ملف JSON.'],
  ['1.3','التحكم الكامل من الجوال بربط QR ومزامنة في الاتجاهين، وتحديث الواجهة تلقائيًا من الإنترنت دون تثبيت جديد مع نسخة تعمل بلا إنترنت، والتدوير الداخلي للشاشة (عمودي وعرضي من داخل التطبيق)، ودائرة المتبقي بألوان الطيف، وشاشة الإقامة النابضة مع رنّة ناعمة، والتذكير الصوتي بالذكر بتسجيلك من الجوال، وتسجيل التكبيرات و«قد قامت الصلاة» من الجوال، ومواقيت الغد في الشريط بعد العشاء، وشاشة واحدة للذكر والدعاء والحديث بمدة وتكرار بالثواني، وخيار إخفاء الحديث من الشاشة الرئيسية، وخيار تكبير شريط المواقيت. إصلاح: خيار إظهار المتبقي قبل الأذان.'],
  ['1.2','الإصدار الأول: مواقيت الصلاة بطريقة أم القرى مع تحديد الموقع تلقائيًا، والصلاة القادمة والمتبقي، وعدّ الإقامة، وشاشات الأذان والصلاة، والتاريخ الهجري والميلادي بالتناوب مع اسم اليوم، ودرجة الحرارة، وشريط المواقيت، وأشكال الساعة، والأرقام العربية والهندية، ووضع القراءة من بعيد، وأذكار الصباح والمساء وبعد الصلاة، وتهاني رمضان والعيدين بخلفياتها، والتذكير بالصيام، وتمييز الجمعة، والخلفيات الإسلامية وصور الجهاز وصور الإنترنت بعد المراجعة، وألوان الكتابة التلقائية، والمؤقت التنازلي، والوضع الليلي، ونبضات الألوان، والتشغيل بملء الشاشة دون انطفاء.']
];
const get=p=>p.split('.').reduce((o,k)=>o==null?o:o[k], cfg);
const set=(p,v)=>{ const ks=p.split('.'); let o=cfg; ks.slice(0,-1).forEach(k=>{ if(o[k]==null) o[k]={}; o=o[k]; }); o[ks[ks.length-1]]=v; };
let applyT=null;
window.sChanged=()=>changed();
function changed(){ saveCfg(); clearTimeout(applyT); applyT=setTimeout(()=>{ window.applyAll&&applyAll(); }, 250); }
const isPhoto=id=>/^[uwmla]:/.test(id||'');
// الأفعال: في الشاشة تُنفّذ مباشرة، وفي الجوال تُرسل للشاشة
const LocalAct={
  locate:()=>locate(false),
  test:a=>testTone(a),
  pulse:()=>{ closeSettings(); setTimeout(pulse,300); },
  preview:()=>{ closeSettings(); let i=0; const L=cfg.bg.fav.slice(0,12); const iv=setInterval(()=>{ if(i>=L.length){ clearInterval(iv); previewBg=null; applyBg(true); return; } previewBg=L[i++]; previewUntil=Date.now()+3000; applyBg(true); }, 2500); },
  vr:()=>playVR(),
  pickAudio:cb=>{ pickCb=p=>cb(p?'l:'+p:null); if(A&&A.pickAudio) A.pickAudio('a'); else toast('متاح في التطبيق على الجهاز'); },
  pickImage:cb=>{ pickCb=p=>cb(p?'l:'+p:null); if(A&&A.pickImage) A.pickImage('i'); else toast('متاح في التطبيق على الجهاز'); },
  record:null
};
const ACT=window.RemoteAct||LocalAct;
// عناصر الواجهة
const sw=(p,l,d)=>`<div class="row"><div>${l}${d?`<span class="d">${d}</span>`:''}</div><label class="sw"><input type="checkbox" data-sw="${p}" ${get(p)?'checked':''}><span></span></label></div>`;
const stp=(p,l,min,max,st,u,d)=>`<div class="row"><div>${l}${d?`<span class="d">${d}</span>`:''}</div><div class="stp"><button data-st="${p}" data-u="${u||''}" data-d="${-st}" data-min="${min}" data-max="${max}">−</button><b>${fmtV(get(p),u)}</b><button data-st="${p}" data-u="${u||''}" data-d="${st}" data-min="${min}" data-max="${max}">+</button></div></div>`;
const sel=(p,l,opts,d)=>`<div class="row"><div>${l}${d?`<span class="d">${d}</span>`:''}</div><select data-sel="${p}">${opts.map(([v,t])=>`<option value="${v}" ${String(get(p))===String(v)?'selected':''}>${t}</option>`).join('')}</select></div>`;
const chips=(p,opts)=>`<div class="chips">${opts.map(([v,t,st])=>`<button data-ch="${p}" data-v="${v}" class="${String(get(p))===String(v)?'on':''}" ${st?`style="${st}"`:''}>${t}</button>`).join('')}</div>`;
// أقسام قابلة للطي: الأول في كل لسان مفتوح، وتُحفظ حالة الفتح
const SECO={}; let secN=0;
const sec=(h,body)=>{ const k=tab+':'+h, o = k in SECO ? SECO[k] : (secN===0 || (tab==='look' && secN<=1) || k==='occ:التذكيرات'); secN++; return `<details class="sec" data-sk="${esc(k)}" ${o?'open':''}><summary><h3>${h}</h3></summary>${body}</details>`; };
function fmtV(v,u){
  if(typeof v!=='number') return v;
  if(u==='mmss'){ const m=Math.floor(v/60), s=v%60; return (m?dg(m)+' د':'')+(m&&s?' ':'')+(s||!m?dg(s)+' ث':''); }
  if(u==='±') return (v>0?'+':'')+dg(v)+' د';
  return dg(v)+(u?' '+u:'');
}
window.openSettings=()=>{ S.classList.add('on'); draw(); };
window.closeSettings=()=>{ if(REMOTE) return; S.classList.remove('on'); applyAll(); };
window.redrawSettings=()=>{ const b=$('sBody'), y=b?b.scrollTop:0; draw(); if($('sBody')) $('sBody').scrollTop=y; };
if(!REMOTE){ longPress($('sig'), 1200, openSettings); longPress($('temp'), 2500, openSettings); }

function draw(){
  const v=(A&&A.version)?A.version():'';
  S.innerHTML=`<div id="sHead"><div><h2>${REMOTE?'التحكم بشاشة ميقاتي':'الإعدادات'}</h2><div class="sub" id="rStatus">${REMOTE?'':'شاشة ميقاتي — الإصدار '+dg(WEB_VER)+(v?' (التطبيق '+dg(v)+')':'')+' — '}AboEliasEduApps-AEEA</div></div>${REMOTE?'':'<button class="btn p" id="sClose">رجوع للشاشة</button>'}</div>
  <div id="sTabs">${TABS.map(([k,t])=>`<button data-tab="${k}" class="${k===tab?'on':''}">${t}</button>`).join('')}</div>
  <div id="sBody">${body()}</div>`;
  if($('sClose')) $('sClose').onclick=closeSettings;
  S.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{ tab=b.dataset.tab; draw(); });
  wire();
  if(window.onSettingsDrawn) onSettingsDrawn(tab);
}
function fileRow(key, label){
  const f=cfg.snd[key];
  return `<div class="row"><div>${label}<span class="d">${f?(f.startsWith('m:')?'تسجيل من الجوال ✓':'ملف مختار ✓'):'لم يُختر بعد'}</span></div><div>${ACT.record?`<button class="btn" data-rec="${key}">🎙 تسجيل</button> `:''}<button class="btn" data-pick="${key}">اختيار ملف</button> ${f?`<button class="btn r" data-clr="${key}">حذف</button>`:''}</div></div>`;
}
const FONTS=['Amiri','IBM Plex Sans Arabic','Cairo','Reem Kufi','El Messiri','Alexandria','Changa','Lalezar','Aref Ruqaa','Rakkas','Marhey','Outfit','Orbitron'];
// قائمة خطوط منسدلة ومعاينة بجانبها
function fontSel(p, label, sample){ const v=get(p)||''; return `<div class="row"><div>${label}</div><div class="fpick"><span class="fpv" data-fpv="${p}" style="font-family:${v?"'"+v+"'":'inherit'}">${sample}</span><select data-font="${p}"><option value="">خط القالب</option>${FONTS.map(f=>`<option value="${f}" ${v===f?'selected':''} style="font-family:'${f}'">${f}</option>`).join('')}</select></div></div>`; }
const dim=(on,html)=>on?html:`<div class="dim">${html}</div>`;
// حجم وموضع ومحاذاة عنصر
const COLS=[['','تلقائي'],['acc','لون القالب'],['tx','لون النص'],['mut','باهت'],['#FFFFFF',''],['#FAC775',''],['#5DCAA5',''],['#85B7EB',''],['#F0997B',''],['#ED93B1',''],['#2C2C2C','']];
function colPick(k){ const v=(cfg.st[k]&&cfg.st[k].color)||''; return `<div class="row"><div>اللون</div><div class="cols">${COLS.map(([c,t])=>`<button data-col="${k}" data-v="${c}" class="${v===c?'on':''}" ${t?'':`style="background:${c}" aria-label="${c}"`}>${t}</button>`).join('')}</div></div>`; }
function partCtl(k, sample){ return fontSel('st.'+k+'.font','الخط',sample) + colPick(k) + stp('st.'+k+'.sz','حجم الكتابة',50,200,10,'٪'); }
let openEl=''; // العنصر المفتوح في لسان العناصر
function elCard(id, title, sample, on, inner){ const o=openEl===id; return `<div class="elc${o?' open':''}"><button class="elh" data-elo="${id}"><span>${title}</span><span class="els">${sample}</span><span class="ela">${o?'▾':'◂'}</span></button>${o?`<div class="elb">${inner}</div>`:''}</div>`; }
function smp(k, txt){ const st=cfg.st[k]||{}, c=st.color; return `<span style="font-family:${st.font?"'"+st.font+"'":'inherit'};${c?'color:'+(c.startsWith('#')?c:'var(--sacc)'):''}">${txt}</span>`; }
function elCtl(k, noAlign){ return stp('el.'+k+'.scale','الحجم',60,k==='strip'?220:150,10,'٪') + stp('el.'+k+'.dy','الموضع (أعلى − / أسفل +)',-300,300,10,'') + (noAlign?'':`<div class="row"><div>المحاذاة</div>${chips('el.'+k+'.al',[['r','يمين'],['c','وسط'],['l','يسار']])}</div>`); }
const TONES=[['beep','بيبات قبل الأذان','n','عدد البيبات',1,5,1,''],['takbeer','التكبيرات عند دخول الوقت'],['toot','صوت الإقامة الطويل (طوط)','dur','المدة',0.5,4,0.5,'ث'],['voice','«قد قامت الصلاة»'],['soft','الرنّة الناعمة في شاشة الإقامة','every','تتكرر كل',5,120,5,'ث'],['vr','التذكير الصوتي بالذكر','every','كل',1,120,1,'د'],['tick','صوت عجلات المؤقت'],['alarm','نغمة انتهاء المؤقت','mins','تستمر',0.5,10,0.5,'د']];
function toneRow([k,label,pk,pl,mn,mx,st,u]){ const t=cfg.tone[k]||{};
  return `<div class="tone"><div class="row" style="border:none"><div><b>${label}</b></div><div style="display:flex;gap:8px;align-items:center"><button class="btn" data-test="${k}" aria-label="تجربة ${label}">▶ تجربة</button><label class="sw"><input type="checkbox" data-sw="tone.${k}.on" ${t.on!==false?'checked':''}><span></span></label></div></div>`
   + dim(t.on!==false, `<div class="row" style="border:none;min-height:36px"><div>المستوى</div><input type="range" min="0.05" max="1" step="0.05" value="${t.vol??1}" data-vol="tone.${k}.vol" style="width:55%" aria-label="مستوى ${label}"></div>` + (pk?stp('tone.'+k+'.'+pk, pl, mn, mx, st, u):'')) + `</div>`; }
function ppTable(){ const C=[['beep','بيبات'],['takbeer','تكبير'],['toot','طوط'],['voice','قد قامت'],['soft','رنّة']];
  return `<table class="pp"><tr><th></th>${C.map(c=>`<th>${c[1]}</th>`).join('')}</tr>${['fajr','dhuhr','asr','maghrib','isha'].map((k,i)=>`<tr><th>${PN[[0,2,3,4,5][i]]}</th>${C.map(([t])=>`<td><button data-pp="${k}.${t}" class="${cfg.pp[k][t]!==false?'on':''}" aria-pressed="${cfg.pp[k][t]!==false}">${cfg.pp[k][t]!==false?'✓':'—'}</button></td>`).join('')}</tr>`).join('')}</table>`; }
// ================= الخلفيات (الإصدار ٩) =================
let LKOPEN={}, openRow='';
const rowOf2=k=>k==='all'?cfg.lk2.all:(cfg.lk2.per[k]||cfg.lk2.occ[k]);
const selOf2=k=>{ const r=rowOf2(k); return r.sel&&r.sel.length?r.sel:(k in cfg.lk2.per?(cfg.lk2.all.sel&&cfg.lk2.all.sel.length?cfg.lk2.all.sel:['all']):['all']); };
const CATS=[['all','الكل'],['cat:tpl','القوالب'],['mine','الخاصة (خلفياتي وصوري)'],['cat:fav','المفضلة']];
function catOf(sel){ sel=sel&&sel.length?sel:['all']; const j=JSON.stringify(sel.slice().sort()); if(j==='["all"]') return 'all'; if(j==='["cat:tpl"]') return 'cat:tpl'; if(j==='["cat:mine","cat:photo"]') return 'mine'; if(j==='["cat:fav"]') return 'cat:fav'; return 'custom'; }
function selBlock(k){
  const r=rowOf2(k), sel=selOf2(k), cat=catOf(sel), at=LKOPEN[k]||'';
  return `<div class="row" style="border:none"><div>الخلفيات</div><select data-lcat="${k}" aria-label="خلفيات ${LOOK_LBL[k]||k}">${CATS.map(([v,t])=>`<option value="${v}" ${cat===v?'selected':''}>${t}</option>`).join('')}<option value="custom" ${cat==='custom'?'selected':''}>اختيار مخصص…</option></select></div>`
   + `<button class="lkSum" data-lopen="${k}">${esc(lkSummary(sel))} <span>${at?'▾':'◂'}</span></button>`
   + (at?lkTreeHTML(k, sel, at):'')
   + `<div class="row" style="border:none"><div>المعلومات</div><select data-linfo2="${k}" aria-label="معلومات ${LOOK_LBL[k]||k}">${[['normal','العادية'],['tpl','القوالب'],['auto','حسب الخلفية'],['mix','خلط']].map(([v,t])=>`<option value="${v}" ${(r.info||'auto')===v?'selected':''}>${t}</option>`).join('')}</select></div>`;
}
let openRem='', openDeco='';
const DMODE={fixed:'ظاهر طوال المناسبة', fade:'يظهر ثم يتلاشى', cross:'متحرك يعبر الشاشة', off:'إيقاف'};
function decoBody(){
  const O=[['ramadan','رمضان'],['eid','عيد الفطر'],['adha','عيد الأضحى']];
  return O.map(([o,t])=>{ const op=openDeco===o; return `<div class="elc${op?' open':''}"><button class="elh" data-dopen="${o}"><span>${t}</span><span class="els" style="font-size:13px">${DECO_ITEMS[o].filter(([k,,m])=>((cfg.deco[o]||{})[k]||m[0])!=='off').map(x=>x[1]).join('، ')||'بلا زينة'}</span><span class="ela">${op?'▾':'◂'}</span></button>${op?`<div class="elb">${DECO_ITEMS[o].map(([k,l,modes])=>`<div class="row"><div>${l}</div><select data-dk="${o}.${k}">${modes.map(m=>`<option value="${m}" ${((cfg.deco[o]||{})[k]||modes[0])===m?'selected':''}>${DMODE[m]}</option>`).join('')}</select></div>`).join('')}</div>`:''}</div>`; }).join('')
   + `<div class="row"><div>العروض المتحركة تظهر كل</div><select data-sel="deco.every">${[1,2,3,5,10,15,30].map(v=>`<option value="${v}" ${cfg.deco.every==v?'selected':''}>${v===1?'دقيقة':v===2?'دقيقتين':dg(v)+' دقائق'}</option>`).join('')}</select></div>`
   + `<div class="row"><div><span class="d">تعمل التجربة في أيام المناسبة فقط</span></div><button class="btn" id="decoTest">▶ تجربة العرض</button></div>`;
}
const REMW=[['lastTen','ليالي العشر الأواخر'],['oddNights','الليالي الوترية من العشر'],['friday','طوال يوم الجمعة'],['friLast','آخر ساعة من الجمعة'],['beforeSunrise','قبل الشروق'],['beforeMaghrib','قبل الغروب'],['beforeFajr','قبل الفجر'],['afterIsha','بعد العشاء']];
const rsel=(i,f,opts,v)=>`<select data-rf="${i}.${f}">${opts.map(([a,b])=>`<option value="${a}" ${String(v)===String(a)?'selected':''}>${b}</option>`).join('')}</select>`;
function remCard(r,i){ const o=openRem===r.id, w=(REMW.find(x=>x[0]===r.when)||[,''])[1];
  return `<div class="elc${o?' open':''}"><button class="elh" data-ropen="${esc(r.id)}"><span>${r.on?'●':'○'} ${esc(r.title||'تذكير')}</span><span class="els" style="font-size:13px">${w}</span><span class="ela">${o?'▾':'◂'}</span></button>${o?`<div class="elb">`
   + `<div class="row"><div>تشغيل</div><label class="sw"><input type="checkbox" data-ron="${i}" ${r.on?'checked':''}><span></span></label></div>`
   + `<div class="row"><div>العنوان</div><input type="text" data-rt="${i}.title" value="${esc(r.title||'')}" style="width:58%"></div>`
   + (r.kind==='text'?`<div class="row"><div>النص</div><textarea data-rt="${i}.text" rows="3" style="width:58%">${esc(r.text||'')}</textarea></div><div class="row"><div>المصدر</div><input type="text" data-rt="${i}.src" value="${esc(r.src||'')}" style="width:58%"></div>`:`<div class="row"><div><span class="d">${r.kind==='morning'?'يعرض أذكار الصباح بالتناوب':r.kind==='evening'?'يعرض أذكار المساء بالتناوب':r.kind==='lastTen'?'يذكّر بالقيام وتحرّي ليلة القدر، ويخصّ الليالي الوترية بتذكير خاص':'يعرض سنن الجمعة بالتناوب'}</span></div></div>`)
   + `<div class="row"><div>الوقت</div>${rsel(i,'when',REMW,r.when)}</div>`
   + (['beforeSunrise','beforeMaghrib','beforeFajr','afterIsha','friLast'].includes(r.when)?`<div class="row"><div>${r.when==='afterIsha'?'بعد الإقامة بـ':'قبله بـ'}</div>${rsel(i,'mins',[5,10,15,20,30,45,60,90,120].map(v=>[v,dg(v)+' دقيقة']),r.mins)}</div>`:'')
   + `<div class="row"><div>يتكرر</div>${rsel(i,'every',[[0,'مرة واحدة'],[5,'كل ٥ دقائق'],[10,'كل ١٠ دقائق'],[15,'كل ١٥ دقيقة'],[20,'كل ٢٠ دقيقة'],[30,'كل ٣٠ دقيقة'],[45,'كل ٤٥ دقيقة'],[60,'كل ساعة'],[120,'كل ساعتين']],r.every)}</div>`
   + `<div class="row"><div>الطريقة</div>${rsel(i,'how',[['screen','شاشة'],['sound','صوت'],['both','شاشة وصوت']],r.how)}</div>`
   + (r.how!=='sound'?`<div class="row"><div>مدة الشاشة</div>${rsel(i,'dur',[5,10,15,20,30,45,60].map(v=>[v,dg(v)+' ثانية']),r.dur)}</div>`:'')
   + (r.how!=='screen'?`<div class="row"><div>الصوت</div>${rsel(i,'snd',[['soft','رنّة ناعمة'],['rec','تسجيل'],['tts','نطق آلي']].concat((cfg.aiTones||[]).map(t=>['ai:'+t.id,'نغمة: '+t.name])),r.snd)}</div>`+(r.snd==='rec'?`<div class="row"><div>التسجيل<span class="d">${r.rec?'موجود ✓':'لم يُسجّل'}</span></div><div style="display:flex;gap:6px">${ACT.record?`<button class="btn" data-rrec="${i}">🎙 تسجيل</button>`:''}<button class="btn" data-rfile="${i}">ملف</button></div></div>`:''):'')
   + `<div class="row"><div></div><div style="display:flex;gap:6px"><button class="btn" data-rtest="${esc(r.id)}">▶ تجربة</button>${/^(salah|hour|kahf|sunnah|morning|evening|lastTen)$/.test(r.id)?'':`<button class="btn r" data-rdel="${i}">حذف</button>`}</div></div>`
   + `</div>`:''}</div>`; }
function rowCard(k, extra){ const o=openRow===k, r=rowOf2(k); return `<div class="elc${o?' open':''}"><button class="elh" data-lrow="${k}"><span>${LOOK_LBL[k]}</span><span class="els" style="font-size:14px">${esc(r.on===false?'معطّل':lkSummary(selOf2(k)))}</span><span class="ela">${o?'▾':'◂'}</span></button>${o?`<div class="elb">${extra||''}${selBlock(k)}</div>`:''}</div>`; }
function body(){ secN=0; return body2(); }
function body2(){
  const c=cfg;
  if(tab==='look'){
    const N=c.lk2;
    return sec('الخلفيات والقوالب', `<div class="row"><div>طريقة التغيير</div><select data-sel="lk2.mode">${[['prayer','عشوائي مع كل صلاة'],['time','عشوائي كل فترة زمنية'],['fixed','ثابت لكل الصلوات'],['custom','مخصص لكل صلاة']].map(([v,t])=>`<option value="${v}" ${N.mode===v?'selected':''}>${t}</option>`).join('')}</select></div>`
        + (N.mode==='time'?`<div class="row"><div>كل</div><select data-sel="lk2.every">${[15,30,60,120,240].map(v=>`<option value="${v}" ${N.every==v?'selected':''}>${v<60?dg(v)+' دقيقة':v===60?'ساعة':v===120?'ساعتين':dg(v/60)+' ساعات'}</option>`).join('')}</select></div>`:'')
        + (N.mode==='custom' ? ['fajr','dhuhr','asr','maghrib','isha'].map(k=>rowCard(k)).join('') : selBlock('all'))
        + `<div class="row" style="border:none"><div>${N.pin?'الخلفية مثبّتة الآن':'تحكم سريع'}</div><div style="display:flex;gap:6px"><button class="btn" id="lkNext">التالي ›</button><button class="btn ${N.pin?'p':''}" id="lkPin">${N.pin?'إلغاء التثبيت':'تثبيت الحالية'}</button></div></div>`)
      + sec('المناسبات', `<div class="row"><div><span class="d">اختياري: مظهر خاص يحلّ محل المعتاد في رمضان والعيدين ويوم الجمعة.</span></div></div>` + ['ramadan','eid','friday'].map(k=>rowCard(k, sw('lk2.occ.'+k+'.on','تشغيل'))).join('') + sw('friDeco','زخرفة ذهبية يوم الجمعة','إطار ونجوم حول الشاشة'))
      + sec('خيارات العشوائي', sw('lk2.noRepeat','بلا تكرار','لا تعود خلفية حتى تمر على كل ما اخترته') + sw('lk2.dayNight','فاتحة نهارًا وداكنة ليلًا','من الشروق إلى المغرب فاتحة، وبعده داكنة') + sw('lk2.fade','انتقال ناعم بين الخلفيات') + `<div class="row"><div>المخفية من العشوائي<span class="d">${dg((N.hidden||[]).length)} — تُخفى بعلامة ⊘ على الصورة</span></div>${(N.hidden||[]).length?'<button class="btn" id="lkUnhide">إظهار الكل</button>':''}</div>` + `<div class="row"><div><span class="d">لون الكتابة يتبع كل خلفية تلقائيًا ليبرز عليها، إلا ما اخترت له لونًا في «العناصر». وتضيف إلى «المفضلة» بعلامة ★ على أي صورة.</span></div></div>`)
      + sec('بيانات القالب', `<div class="row"><div>اسم المكان<span class="d">يظهر في رأس القالب</span></div><input type="text" data-txt="rw.home" value="${esc(c.rw.home||'')}" style="width:50%"></div><div class="row"><div>عبارة الشريط<span class="d">تحلّ محلها تهنئة المناسبة إن وُجدت</span></div><input type="text" data-txt="rw.ann" value="${esc(c.rw.ann||'')}" placeholder="حافظوا على الصلوات والصلاة الوسطى" style="width:50%"></div>` + sw('rw.verse','آية أو ذكر قصير في القالب','يتغيّر كل ٥ دقائق') + sw('rw.en','الأسماء الإنجليزية الصغيرة','في القوالب التي تدعمها'))
      + bgBody() + sec('لون الكتابة على خلفياتي', chips('text',[['auto','تلقائي حسب الخلفية'],['light','فاتح'],['dark','داكن']]));
  }
  if(tab==='el'){
    const rw=c.show.rem==='within', rs=c.show.remStyle||'text';
    return sec('عناصر الشاشة', `<div class="row"><div><span class="d">اضغط أي عنصر لتغيير خطه ولونه وحجمه وموضعه. الحجم والموضع والألوان تعمل في «معلوماتي»، وفي «معلومات القالب» تعمل الخطوط فقط.</span></div></div>`
        + elCard('home','اسم المكان', smp('home', esc(c.rw.home||'بيتنا العامر')), 1, sw('show.home','إظهار') + `<div class="row"><div>الاسم</div><input type="text" data-txt="rw.home" value="${esc(c.rw.home||'')}" style="width:55%"></div>` + partCtl('home', esc(c.rw.home||'بيتنا العامر')))
        + elCard('date','التاريخ', smp('date','الجمعة ٩ رجب'), 1, sw('show.date','إظهار','الهجري والميلادي بالتناوب مع اسم اليوم') + partCtl('date','الجمعة ٩ رجب') + elCtl('date'))
        + elCard('temp','درجة الحرارة', smp('temp', dg('24')+'°'), 1, sw('show.temp','إظهار') + partCtl('temp', dg('24')+'°'))
        + elCard('clock','الساعة', smp('clock', dg('12:45')), 1, sw('el.clock.on','إظهار') + chips('clock.style',[['flap','لوحة المطار'],['font','خط'],['digital','رقمي'],['analog','عقارب']]) + partCtl('clock', dg('12:45')) + chips('clock.digits',[['hindi','أرقام هندية ١٢٣'],['arabic','أرقام عربية 123']]) + sw('clock.sec','الثواني') + sw('clock.h24','نظام ٢٤ ساعة') + sw('clock.ampm','ص / م') + elCtl('clock'))
        + elCard('next','الصلاة القادمة', smp('nextName','العصر')+' '+smp('nextTime', dg('3:24')), 1, sw('el.next.on','إظهار') + `<div class="sub">عنوان «الصلاة القادمة»</div>` + partCtl('nextLbl','الصلاة القادمة') + `<div class="sub">اسم الصلاة</div>` + partCtl('nextName','العصر') + `<div class="sub">وقت الصلاة</div>` + partCtl('nextTime', dg('3:24')) + `<div class="sub">مكان المجموعة</div>` + elCtl('next') + sw('show.prayerBox','مستطيل حول الصلاة والمتبقي'))
        + elCard('rem','المتبقي', smp('remNum', dg('1:19')), 1, chips('show.rem',[['always','يظهر دائمًا'],['within','قبل الأذان فقط'],['never','لا يظهر']]) + dim(rw, stp('show.remWithin','قبل الأذان بـ',5,180,5,'د'))
            + dim(c.show.rem!=='never', chips('show.remStyle',[['text','أرقام'],['ring','دائرة الطيف'],['glass','ساعة رملية']]) + (rs==='glass'?`<div class="row"><div>مكان الوقت من الساعة الرملية</div></div>`+chips('show.glassPos',[['right','يمينها'],['left','يسارها'],['top','فوقها'],['bottom','تحتها']]):'') + dim(rs!=='text', chips('show.ringMode',[['prev','من الأذان السابق'],['before','قبل الأذان بمدة']]) + dim(c.show.ringMode==='before', stp('show.ringBefore','مدة البداية',10,240,10,'د')))
            + `<div class="sub">عنوان «المتبقي»</div>` + partCtl('remLbl','المتبقي') + `<div class="sub">أرقام المتبقي</div>` + partCtl('remNum', dg('1:19')) + `<div class="sub">مكان المجموعة</div>` + elCtl('rem')))
        + elCard('banner','سطر المناسبة ومعلومات البيت', smp('banner','رمضان مبارك'), 1, sw('show.banner','إظهار') + partCtl('banner','رمضان مبارك'))
        + elCard('strip','شريط المواقيت', smp('strip','الفجر '+dg('5:33')), 1, sw('show.marquee','إظهار') + partCtl('strip','الفجر '+dg('5:33')) + elCtl('strip', true)))
      + sec('الشاشة', chips('mode',[['far','القراءة من بعيد'],['normal','عادي']]) + `<div class="row"><div>تدوير الشاشة<span class="d">يدير التطبيق نفسه</span></div></div>` + chips('rot',[['0','بلا تدوير'],['90','٩٠°'],['270','٢٧٠°'],['180','١٨٠°']]) + sel('orient','طلب الاتجاه من الجهاز',[['auto','تلقائي'],['portrait','عمودي'],['landscape','عرضي']]));
  }
  if(tab==='times') return sec('الموقع', `<div class="row"><div>${esc(c.loc.name||'')}<span class="d">${dg(c.loc.lat.toFixed(3))}، ${dg(c.loc.lng.toFixed(3))}${c.loc.how?' — '+({gps:'عبر GPS',net:'عبر الشبكة',ip:'عبر الإنترنت'}[c.loc.how]||''):' — يدوي'}</span></div><button class="btn p" id="locBtn">تحديد الموقع ${REMOTE?'من الشاشة':'من جديد'}</button></div>
      <div class="row"><input type="text" id="cityQ" placeholder="ابحث باسم المدينة، مثل: جدة" style="flex:1"></div><div id="cityRes"></div>`)
    + sec('طريقة الحساب', sel('loc.method','الطريقة',Object.entries(PrayerCalc.METHODS).map(([k,m])=>[k,m.name]),'أم القرى هي المعتمدة في السعودية، والعشاء بعد المغرب بساعة ونصف وبساعتين في رمضان') + sel('loc.asr','العصر',[['1','الجمهور'],['2','الحنفي']]) + stp('hAdj','تعديل التاريخ الهجري',-2,2,1,'يوم','إذا اختلف بدء الشهر عن الرؤية'))
    + sec('الإقامة بعد الأذان', ['fajr','dhuhr','asr','maghrib','isha'].map((k,i)=>stp('iq.'+k, PN[[0,2,3,4,5][i]], 0, 60, 1, 'د')).join('') + sw('iqSec','ثواني في عدّ الإقامة'))
    + sec('صلاة الجمعة', stp('jum.iq','الإقامة بعد الأذان',0,90,5,'د','صفر = بلا عدّ تنازلي (وقت الخطبة)') + stp('jum.quiet','مدة الشاشة الهادئة',10,90,5,'د'))
    + sec('الشاشات حول الصلاة', stp('adhanScr','مدة شاشة الأذان',1,10,1,'د') + stp('prayMin','شاشة الإقامة النابضة',0,30,1,'د','«أُقيمت صلاة» واسم الصلاة والساعة') + stp('afterMin','أذكار بعد الصلاة',0,15,1,'د','صفر = لا تظهر') + sw('show.sunrise','إظهار الشروق في القادم والشريط') + stp('imsak','الإمساك قبل الفجر',0,30,1,'د','في رمضان'))
    + sec('تعديل المواقيت بالدقائق', PN.map((n,k)=>stp('loc.adj.'+k, n, -30, 30, 1, '±')).join(''));
  if(tab==='sound') return sec('مستوى الصوت العام', `<div class="row"><input type="range" min="0.1" max="1" step="0.05" value="${c.snd.vol}" id="volR" style="flex:1" aria-label="مستوى الصوت العام"></div>` + (c.guest&&c.guest.on&&c.guest.mute?'<div class="row"><div><span class="d">وضع الضيوف مفعّل: الأصوات مكتومة</span></div></div>':''))
    + sec('النغمات', TONES.map(toneRow).join(''))
    + sec('التسجيلات', fileRow('takbeerFile','تسجيل التكبيرات') + fileRow('voiceFile','تسجيل «قد قامت الصلاة»'))
    + sec('تسجيلات التذكير الصوتي', vrList() + `<div class="row">${ACT.record?'<button class="btn p" data-vradd="rec">🎙 تسجيل جديد</button>':''}<button class="btn" data-vradd="file">إضافة ملف</button></div>` + sw('vr.tts','النطق الآلي احتياطًا','إن وُجد صوت عربي في الشاشة ولم توجد تسجيلات'))
    + sec('الأصوات لكل صلاة', `<div class="row"><div><span class="d">اضغط لتشغيل النغمة أو إيقافها في صلاة بعينها</span></div></div>` + ppTable());
  if(tab==='dhikr') return sec('شاشة الذكر والدعاء والحديث', sw('dhikr.on','تشغيل') + stp('dhikr.durS','مدة الظهور',5,120,5,'ث') + stp('dhikr.everyS','تظهر كل',20,1800,10,'mmss','مثال: ١٥ ثانية كل دقيقة') + sel('dhikr.scroll','النصوص الطويلة',[['mid','خط كبير وتصعد — قراءة متوسطة'],['slow','خط كبير وتصعد — قراءة متأنية'],['fast','خط كبير وتصعد — قراءة سريعة'],['off','تصغير الخط لتظهر كاملة']],'تثبت حتى يُقرأ أولها، ثم تصعد على بقية المدة المقررة، ويُزاد الوقت إن لم يكفِ للقراءة') + sw('home.sleep','أذكار النوم بعد العشاء','وأذكار الصباح بعد الفجر والمساء بعد العصر تلقائيًا') + `<div class="row"><button class="btn" data-cmd="dhikr">${REMOTE?'أظهرها الآن على الشاشة':'تجربة'}</button></div>`)
    + sec('الحديث في الشاشة الرئيسية', sw('show.hadith','إظهاره','إذا أُطفئ يظهر الحديث مع شاشة الذكر فقط') + dim(c.show.hadith, stp('had.every','يتبدل كل',15,180,5,'ث')))
    + sec('نصوصي', customBody())
    + sec('النصوص الجاهزة', `<div class="row"><div>النصوص مختارة من «حصن المسلم» مع مصادرها. أطفئ ما لا تريد ظهوره.</div></div>` + txtList());
  if(tab==='occ') return sec('التهاني', sw('occ.ramadan','رمضان','الإمساك والإفطار والتهنئة') + sw('occ.eid','عيد الفطر وعيد الأضحى') + stp('occ.greetEvery','التهنئة كل كم ظهور لشاشة الذكر',1,6,1,'') + sw('bg.occasion','خلفيات المناسبات في خلفياتي') + sw('bg.friday','لون مميز يوم الجمعة في خلفياتي'))
    + sec('زينة المناسبات', sw('occ.deco','تشغيل الزينة','تظهر في أيامها فقط') + dim(c.occ.deco!==false, decoBody()))
    + sec('التذكير بالصيام', `<div class="row"><div>يظهر من مغرب اليوم السابق حتى الفجر</div></div>` + sw('occ.fasting.arafah','يوم عرفة') + sw('occ.fasting.tasua','تاسوعاء') + sw('occ.fasting.ashura','عاشوراء') + sw('occ.fasting.d11','الحادي عشر من محرم') + sw('occ.fasting.monthu','الاثنين والخميس') + sw('occ.fasting.white','الأيام البيض') + sw('occ.fasting.shawwal','ست من شوال'))
    + sec('التذكيرات', `<div class="row"><div><span class="d">تظهر على الشاشة أو بصوت أو بكليهما، في أوقاتها، وتتكرر حسب اختيارك.</span></div></div>` + (c.rem2||[]).map((r,i)=>remCard(r,i)).join('') + `<div class="row"><button class="btn p" id="remAdd">＋ إضافة تذكير جديد</button></div>`)
    + sec('معلومات البيت', sw('home.friHour','آخر ساعة من الجمعة','عدّ تنازلي قبل المغرب') + sw('home.ramCount','عدّاد الإفطار في رمضان') + sw('home.nightTimes','منتصف الليل والثلث الأخير','في شريط المواقيت') + sw('home.forecast','طقس اليوم','العظمى والصغرى واحتمال المطر في الشريط'))
    + sec('وضع الضيوف', sw('guest.on','تشغيل','عبارة ترحيب في سطر المناسبة') + dim(c.guest.on, `<div class="row"><div>عبارة الترحيب</div><input type="text" data-txt="guest.text" value="${esc(c.guest.text||'')}" style="width:55%"></div>` + sw('guest.mute','كتم كل الأصوات أثناءه')));
  if(tab==='night') return sec('الوضع الليلي', sw('night.on','تشغيل','شاشة سوداء بساعة خافتة ووقت الفجر') + dim(c.night.on, stp('night.after','يبدأ بعد العشاء بـ',0,300,15,'د') + stp('night.before','ينتهي قبل الفجر بـ',0,120,5,'د') + `<div class="row"><div>إضاءة الشاشة ليلًا</div><input type="range" min="0.01" max="0.5" step="0.01" value="${c.night.dim}" id="dimR" style="width:50%" aria-label="إضاءة الشاشة ليلًا"></div>`))
    + sec('نبضة الألوان', sw('pulse.on','تشغيل') + dim(c.pulse.on, stp('pulse.every','كل',1,120,1,'د') + stp('pulse.count','عدد النبضات معًا',1,6,1,'') + chips('pulse.pal',[['rainbow','ألوان الطيف'],['gold','ذهبي وأخضر'],['soft','هادئة'],['occasion','حسب المناسبة']])) + `<div class="row"><button class="btn" data-cmd="pulse">تجربة</button></div>`);
  if(tab==='ai') return aiBody(sec);
  if(tab==='sys'){
    const log=sec('سجل التحديثات', CHANGELOG.map(([v,t])=>`<div class="row"><div><b>${dg(v)}</b><span class="d" style="font-size:14px;color:#cde">${t}</span></div></div>`).join(''));
    if(REMOTE) return sec('نسخة احتياطية', `<div class="row"><div>حفظ نسخة في جوالك<span class="d">الإعدادات والقوالب المختارة وخلفياتك وتسجيلاتك وأذكارك ونصوصك في ملف واحد</span></div><button class="btn p" id="bkSave">حفظ</button></div><div class="row"><div>استرجاع من ملف<span class="d">يستبدل إعدادات الشاشة الحالية بما في الملف</span></div><button class="btn" id="bkLoad">استرجاع</button></div>`)
      + sec('الشاشة', `<div class="row"><div>إعادة تحميل الشاشة<span class="d">لأخذ آخر تحديث للواجهة فورًا</span></div><button class="btn" data-cmd="reload">إعادة تحميل</button></div><div class="row"><div>معاينة الخلفيات المفضلة على الشاشة</div><button class="btn" data-cmd="preview">معاينة</button></div>`)
      + log + sec('هذا الجوال', `<div class="row"><div>فصل هذا الجوال عن الشاشة</div><button class="btn r" id="forgetBtn">فصل</button></div>`);
    const can=A&&A.canAutostart?A.canAutostart():false;
    return sec('التحكم من الجوال', `<div style="text-align:center;padding:10px"><div class="qrBox" id="qrBox"></div><div style="margin-top:10px;font-size:15px;color:#cde">امسح الرمز بكاميرا جوالك، فتفتح صفحة التحكم بهذه الشاشة مع معاينة حيّة لها. ومنها تحفظ نسخة احتياطية في جوالك.</div><div style="margin-top:8px;font-size:11px;color:#8fb;direction:ltr;word-break:break-all">${esc(window.remoteLink?remoteLink():'')}</div></div><div class="row"><div>إلغاء ربط كل الأجوال<span class="d">يغيّر الرمز السري، فيُفصل كل جوال مربوط</span></div><button class="btn r" id="unlinkBtn">إلغاء الربط</button></div>`)
    + sec('التشغيل التلقائي', `<div class="row"><div>بعد إعادة تشغيل الجهاز<span class="d">الأفضل اختيار «شاشة ميقاتي» في إعداد «تطبيق بدء التشغيل» بالجهاز. وهذا الإذن احتياط إضافي.</span></div><button class="btn ${can?'':'p'}" id="autoBtn">${can?'مفعّل ✓':'السماح'}</button></div><div class="row"><div>إعدادات الجهاز</div><button class="btn" id="sysBtn">فتح</button></div>`)
    + sec('التحديث', `<div class="row"><div>إصدار الواجهة ${dg(WEB_VER)}<span class="d">تتحدث الواجهة وحدها من الإنترنت</span></div><button class="btn" data-cmd="reload">تحديث الآن</button></div>`)
    + log + sec('أخرى', `<div class="row"><div>إعادة كل الإعدادات إلى الأصل</div><button class="btn r" id="resetBtn">إعادة</button></div><div class="row"><div>إغلاق التطبيق</div><button class="btn r" id="exitBtn">إغلاق</button></div>`);
  }
  return '';
}
const KT=[['dhikr','ذكر'],['dua','دعاء'],['hadith','حديث'],['ayah','آية']];
let editIdx=-1, addKind='dhikr', bulkKind='dhikr';
function customBody(){
  const L=cfg.custom||[], ed=editIdx>=0?L[editIdx]:null;
  const kchips=(name,cur)=>`<div class="chips" style="margin:6px 0">${KT.map(([k,t])=>`<button data-${name}="${k}" class="${cur===k?'on':''}">${t}</button>`).join('')}</div>`;
  let h=`<div class="row"><div>${ed?'تعديل النص':'إضافة نص'}<span class="d">يظهر في شاشة الذكر، والحديث والآية القصيرة تظهر أيضًا في مربع الحديث إن كان مفعّلًا</span></div></div>
   <textarea id="cuT" rows="3" style="width:100%;font-family:var(--hf);font-size:18px;background:#0b1512;color:#fff;border:1px solid #2b6b5c;border-radius:8px;padding:8px" placeholder="اكتب الذكر أو الدعاء أو الحديث">${esc(ed?ed.t:'')}</textarea>
   <input type="text" id="cuS" style="width:100%;margin-top:6px;font-family:var(--tf);font-size:16px;background:#0b1512;color:#fff;border:1px solid #2b6b5c;border-radius:8px;padding:8px" placeholder="المصدر، مثل: رواه مسلم" value="${esc(ed?ed.s||'':'')}">
   ${kchips('ck', ed?ed.k||'dhikr':addKind)}
   <div class="row"><button class="btn p" id="cuAdd">${ed?'حفظ التعديل':'إضافة'}</button>${ed?'<button class="btn" id="cuCancel">إلغاء</button>':''}</div>`;
  h+= L.length ? L.map((x,i)=>`<div class="txtItem"><p>${esc(x.t)}<small>${esc((KT.find(k=>k[0]===(x.k||'dhikr'))||KT[0])[1])}${x.s?' — '+esc(x.s):''}</small></p><div style="display:flex;flex-direction:column;gap:6px;align-items:center"><label class="sw"><input type="checkbox" data-cuon="${i}" ${x.on!==false?'checked':''}><span></span></label><div><button class="btn" data-cued="${i}">✎</button> <button class="btn r" data-cudel="${i}">حذف</button></div></div></div>`).join('') : `<div class="row"><div><span class="d">لم تُضف نصوصًا بعد</span></div></div>`;
  h+=`<h3 style="margin-top:14px;font-size:16px">لصق مجموعة دفعة واحدة</h3>
   <div class="row"><div><span class="d">كل نص في سطر، وبعده علامة | ثم المصدر. مثال:<br>سبحان الله وبحمده | متفق عليه<br>ويقبل أيضًا ملف JSON</span></div></div>
   <textarea id="cuBulk" rows="5" style="width:100%;font-family:var(--hf);font-size:17px;background:#0b1512;color:#fff;border:1px solid #2b6b5c;border-radius:8px;padding:8px;direction:rtl"></textarea>
   ${kchips('bk', bulkKind)}
   <div class="row"><button class="btn p" id="cuBulkAdd">إضافة الكل</button>${L.length?'<button class="btn r" id="cuClear">حذف كل نصوصي</button>':''}</div>`;
  return h;
}
function parseBulk(txt, kind){
  const out=[], push=(t,s)=>{ t=String(t||'').replace(/\s+/g,' ').trim(); s=String(s||'').replace(/\s+/g,' ').trim(); if(t.length>=3) out.push({t:t.slice(0,700), s:s.slice(0,150), k:kind, on:true}); };
  const raw=txt.trim(); if(!raw) return out;
  if(raw[0]==='['||raw[0]==='{'){
    try{ const j=JSON.parse(raw);
      const walk=v=>{ if(typeof v==='string') push(v,''); else if(Array.isArray(v)) v.forEach(walk); else if(v&&typeof v==='object'){
        const t=v.t||v.text||v.zekr||v.content||v.dhikr||v.arabic, s=v.s||v.source||v.reference||v.ref||'';
        if(typeof t==='string') push(t,s); else if(Array.isArray(v.text)) v.text.forEach(x=>push(x,'')); else Object.values(v).forEach(walk); } };
      walk(j); return out;
    }catch(e){ if(!raw.includes('\n')){ push(raw,''); return out; } }
  }
  raw.split(/\r?\n/).forEach(line=>{ line=line.trim(); if(!line) return; if(line[0]==='['||line[0]==='{'){ try{ parseBulk(line, kind).forEach(x=>out.push(x)); return; }catch(e){} } const i=line.lastIndexOf('|'); if(i>0) push(line.slice(0,i), line.slice(i+1)); else push(line,''); });
  return out;
}
function wireCustom(){
  const L=()=>{ cfg.custom=cfg.custom||[]; return cfg.custom; };
  S.querySelectorAll('[data-ck]').forEach(e=>e.onclick=()=>{ const t=$('cuT').value, s=$('cuS').value; if(editIdx>=0) L()[editIdx].k=e.dataset.ck; else addKind=e.dataset.ck; redrawSettings(); $('cuT').value=t; $('cuS').value=s; });
  S.querySelectorAll('[data-bk]').forEach(e=>e.onclick=()=>{ const b=$('cuBulk').value; bulkKind=e.dataset.bk; redrawSettings(); $('cuBulk').value=b; });
  const add=$('cuAdd'); if(add) add.onclick=()=>{ const t=$('cuT').value.trim(), s=$('cuS').value.trim(); if(t.length<3){ toast('اكتب النص أولًا'); return; }
    if(editIdx>=0){ Object.assign(L()[editIdx], {t, s}); editIdx=-1; toast('حُفظ التعديل'); } else { L().push({t, s, k:addKind, on:true}); toast('أُضيف النص'); }
    changed(); redrawSettings(); };
  const cc=$('cuCancel'); if(cc) cc.onclick=()=>{ editIdx=-1; redrawSettings(); };
  S.querySelectorAll('[data-cued]').forEach(e=>e.onclick=()=>{ editIdx=+e.dataset.cued; redrawSettings(); const t=$('cuT'); if(t){ t.scrollIntoView({block:'center'}); t.focus(); } });
  S.querySelectorAll('[data-cudel]').forEach(e=>e.onclick=()=>{ if(confirm('حذف هذا النص؟')){ L().splice(+e.dataset.cudel,1); editIdx=-1; changed(); redrawSettings(); } });
  S.querySelectorAll('[data-cuon]').forEach(e=>e.onchange=()=>{ const x=L()[+e.dataset.cuon]; if(x){ x.on=e.checked; changed(); } });
  const ba=$('cuBulkAdd'); if(ba) ba.onclick=()=>{ const items=parseBulk($('cuBulk').value, bulkKind); if(!items.length){ toast('لم أجد نصوصًا — ضع كل نص في سطر'); return; }
    const have=new Set(L().map(x=>x.t)); const fresh=items.filter(x=>!have.has(x.t)); cfg.custom=L().concat(fresh); changed(); redrawSettings(); toast('أُضيف '+dg(fresh.length)+' نصًا'+(items.length>fresh.length?' (تُرك '+dg(items.length-fresh.length)+' مكرر)':'')); };
  const cl=$('cuClear'); if(cl) cl.onclick=()=>{ if(confirm('حذف كل نصوصك المضافة؟')){ cfg.custom=[]; editIdx=-1; changed(); redrawSettings(); } };
}
function vrList(){
  const L=cfg.vr.clips||[];
  if(!L.length) return `<div class="row"><div><span class="d">لا توجد تسجيلات بعد</span></div></div>`;
  return L.map((c,i)=>`<div class="row"><div>${esc(c.name||('تسجيل '+(i+1)))}</div><div><button class="btn" data-vrplay="${i}">▶</button> <label class="sw" style="display:inline-block;vertical-align:middle"><input type="checkbox" data-vron="${i}" ${c.on!==false?'checked':''}><span></span></label> <button class="btn r" data-vrdel="${i}">حذف</button></div></div>`).join('');
}
function txtList(){
  const C=CONTENT, off=cfg.dhikr.off||{};
  const grp=[['d','اذكر الله',C.dhikr],['h','الأحاديث',C.hadith],['m','أذكار الصباح',C.morning],['e','أذكار المساء',C.evening]];
  return grp.map(([p,t,L])=>`<h3 style="margin-top:12px;font-size:16px">${t}</h3>`+L.map((x,i)=>`<div class="txtItem"><p>${esc(x.t)}<small>${esc(x.s)}</small></p><label class="sw"><input type="checkbox" data-off="${p+i}" ${off[p+i]?'':'checked'}><span></span></label></div>`).join('')).join('');
}
function thumb(id){
  const land=(typeof VW==='function')?VW()>VH():innerWidth>innerHeight, W=land?160:100, H=land?100:160;
  const ph=isPhoto(id)&&!id.startsWith('a:'), url=ph?mediaURL(id):'';
  const fav=cfg.bg.fav.includes(id)||cfg.bg.photos.some(p=>p.id===id&&p.fav!==false);
  if(ph){ const unav=REMOTE&&(id.startsWith('l:')||id.startsWith('u:'));
    return `<div class="th ${land?'land':''} ${fav?'fav':''} photo" data-id="${esc(id)}" style="background-color:#222;${url&&!unav?`background-image:url('${esc(url)}');`:''}"><div class="st">${fav?'★':'☆'}</div>${unav?'<div class="nm">صورة محفوظة في الشاشة</div>':''}</div>`; }
  const b=BG.build(id, W*4, H*4);
  const nm = id[0]==='a'?((cfg.aiBg||{})[id.slice(2)]||{}).name||'' : id[0]==='p'?BG.PATTERNS[+id.split(':')[1]].n : id[0]==='q'?BG.PARTIALS[+id.split(':')[1]].n : '';
  const img=b.img&&b.img!=='none'?`background-image:${b.img.replace(/"/g,"'")};background-size:50%;`:'';
  return `<div class="th ${land?'land':''} ${fav?'fav':''}" data-id="${esc(id)}" style="background-color:${b.base};${img}">${b.svg?`<svg viewBox="0 0 ${W*4} ${H*4}" preserveAspectRatio="none">${b.svg}</svg>`:''}<div class="st">${fav?'★':'☆'}</div>${nm?`<div class="nm">${nm}</div>`:''}</div>`;
}
function bgBody(){
  const c=cfg.bg, PER=['الفجر إلى الشروق','الشروق إلى الظهر','الظهر إلى العصر','العصر إلى المغرب','المغرب إلى العشاء','العشاء إلى الفجر'];
  const favOpts=[['fav','المفضلة بالتناوب']].concat(c.fav.map(id=>[id, (id[0]==='p'?BG.PATTERNS[+id.split(':')[1]].n:BG.PARTIALS[+id.split(':')[1]].n)+' — '+BG.PAL[+id.split(':')[2]].n]));
  let g='';
  if(galKind==='p'||galKind==='q'){
    g = `<div class="chips" style="margin-bottom:8px">${BG.PAL.map((p,i)=>`<button data-gp="${i}" class="${galPal===i?'on':''}" style="border-color:${p.ln}">${p.n}</button>`).join('')}</div>`;
    const L=galKind==='p'?BG.PATTERNS:BG.PARTIALS;
    g += `<div class="gal">${L.map((_,i)=>thumb(galKind+':'+i+':'+galPal)).join('')}</div>`;
  } else {
    g = `<div class="row"><button class="btn p" id="addPhoto">إضافة صورة من ${REMOTE?'الجوال':'الجهاز'}</button></div>
      <div class="row"><div>جلب صور من الإنترنت<span class="d">من ويكيميديا كومنز (صور مجانية الاستخدام). كل صورة تُراجع قبل أن تظهر.</span></div></div>
      <div class="chips">${[['mountain landscape','جبال'],['desert dunes','صحراء'],['sea sunset','بحر وغروب'],['waterfall','شلالات'],['clouds sky','غيوم'],['green valley','وديان'],['mosque','مساجد'],['mosque interior','داخل المساجد'],['mihrab','محاريب'],['islamic dome','قباب']].map(([q,t])=>`<button data-web="${q}">${t}</button>`).join('')}</div>
      <div id="review"></div>
      <h3 style="margin:12px 0 6px;font-size:16px">صوري</h3>
      <div class="gal">${c.photos.map(p=>thumb(p.id)).join('')||'<div style="color:#8fb">لا توجد صور بعد</div>'}</div>
      ${c.photos.length?'<div class="row"><div>اضغط الصورة لإيقافها أو تشغيلها في التناوب، واضغط مطولًا لحذفها</div></div>':''}`;
  }
  return sec('خلفياتي: لون الجمعة', `<div class="row"><div>لون الجمعة<span class="d">يعمل عند تفعيل «لون مميز يوم الجمعة» في المناسبات</span></div></div>`
      + `<div class="chips" style="margin:6px 0">${BG.PAL.map((p,i)=>`<button data-ch="bg.fridayPal" data-v="${i}" class="${c.fridayPal===i?'on':''}" style="border-color:${p.ln}">${p.n}</button>`).join('')}</div>`
      + `<div class="row"><button class="btn" data-cmd="preview">معاينة التناوب الآن</button></div>`)
    + sec('خلفياتي: المعرض', `<div class="chips" style="margin-bottom:8px">${[['p','زخارف كاملة'],['q','زخارف جزئية'],['u','صور']].map(([k,t])=>`<button data-gk="${k}" class="${galKind===k?'on':''}">${t}</button>`).join('')}</div><div class="row"><div>اضغط الخلفية لإضافتها إلى المفضلة ★ أو إزالتها. المفضلة هي التي تتناوب على الشاشة.</div></div>` + g);
}
function wire(){
  S.querySelectorAll('[data-sw]').forEach(e=>e.onchange=()=>{ set(e.dataset.sw, e.checked); changed(); });
  S.querySelectorAll('[data-st]').forEach(e=>e.onclick=()=>{ const p=e.dataset.st; let v=(+get(p)||0)+(+e.dataset.d); v=Math.max(+e.dataset.min, Math.min(+e.dataset.max, v)); set(p,v);
    e.parentNode.querySelector('b').textContent=fmtV(v, e.dataset.u);
    if(p==='show.remWithin' && cfg.show.rem!=='within'){ cfg.show.rem='within'; changed(); redrawSettings(); return; }
    if(p==='show.ringBefore' && cfg.show.ringMode!=='before'){ cfg.show.ringMode='before'; changed(); redrawSettings(); return; }
    changed(); });
  S.querySelectorAll('[data-sw]').forEach(e=>e.addEventListener('change',()=>{ if(S.querySelector('.dim')||/show\.|el\.|tone\.|guest\.|night\.on|pulse\.on/.test(e.dataset.sw)) setTimeout(redrawSettings,0); }));
  S.querySelectorAll('[data-sel]').forEach(e=>e.onchange=()=>{ set(e.dataset.sel, e.value); changed(); });
  if(window.lookCardsBind) lookCardsBind(S, ()=>{});
  S.querySelectorAll('details.sec').forEach(d=>d.addEventListener('toggle',()=>{ SECO[d.dataset.sk]=d.open; if(d.open && d.querySelector('[data-lth]') && window.lookCardsBind) lookCardsBind(d, ()=>{}); }));
  S.querySelectorAll('[data-elo]').forEach(e=>e.onclick=()=>{ openEl = openEl===e.dataset.elo ? '' : e.dataset.elo; redrawSettings(); });
  S.querySelectorAll('[data-col]').forEach(e=>e.onclick=()=>{ cfg.st[e.dataset.col].color=e.dataset.v; changed(); redrawSettings(); });
  // الخلفيات
  const lkCh=()=>{ cfg.lk2.pin=''; changed(); redrawSettings(); };
  S.querySelectorAll('[data-lcat]').forEach(e=>e.onchange=()=>{ const k=e.dataset.lcat, r=rowOf2(k), v=e.value; if(v==='custom'){ LKOPEN[k]='all'; redrawSettings(); return; } r.sel = v==='all'?['all'] : v==='mine'?['cat:mine','cat:photo'] : [v]; LKOPEN[k]=''; lkCh(); });
  S.querySelectorAll('[data-linfo2]').forEach(e=>e.onchange=()=>{ rowOf2(e.dataset.linfo2).info=e.value; lkCh(); });
  S.querySelectorAll('[data-lopen]').forEach(e=>e.onclick=()=>{ const k=e.dataset.lopen; LKOPEN[k]=LKOPEN[k]?'':'all'; redrawSettings(); });
  S.querySelectorAll('[data-tin]').forEach(e=>e.onclick=()=>{ LKOPEN[e.dataset.tin]=e.dataset.tok; redrawSettings(); });
  S.querySelectorAll('[data-ttg]').forEach(e=>{ const go=()=>{ const k=e.dataset.ttg, r=rowOf2(k); r.sel=lkToggle(selOf2(k), e.dataset.tok); lkCh(); }; e.onclick=go; e.onkeydown=ev=>{ if(ev.key==='Enter'||ev.key===' '){ ev.preventDefault(); go(); } }; });
  S.querySelectorAll('[data-fav]').forEach(e=>e.onclick=ev=>{ ev.stopPropagation(); const id=e.dataset.fav; if(/^[uwmla]:/.test(id)){ const p=cfg.bg.photos.find(x=>x.id===id); if(p){ p.fav = p.fav===false; } } else { const f=cfg.bg.fav, i=f.indexOf(id); if(i>=0) f.splice(i,1); else f.push(id); } changed(); redrawSettings(); });
  S.querySelectorAll('[data-hide]').forEach(e=>e.onclick=ev=>{ ev.stopPropagation(); const h=cfg.lk2.hidden, id=e.dataset.hide, i=h.indexOf(id); if(i>=0) h.splice(i,1); else h.push(id); lkCh(); });
  S.querySelectorAll('[data-lrow]').forEach(e=>e.onclick=()=>{ openRow = openRow===e.dataset.lrow ? '' : e.dataset.lrow; redrawSettings(); });
  const ln=$('lkNext'); if(ln) ln.onclick=()=>{ if(REMOTE) ACT.cmd('lknext'); else lkNext(); setTimeout(redrawSettings,300); };
  const lp=$('lkPin'); if(lp) lp.onclick=()=>{ if(REMOTE) ACT.cmd('lkpin'); else lkPin(); setTimeout(redrawSettings,300); };
  const lu=$('lkUnhide'); if(lu) lu.onclick=()=>{ cfg.lk2.hidden=[]; lkCh(); };
  if(tab==='ai') aiBind(S);
  // الزينة
  S.querySelectorAll('[data-dopen]').forEach(e=>e.onclick=()=>{ openDeco = openDeco===e.dataset.dopen ? '' : e.dataset.dopen; redrawSettings(); });
  S.querySelectorAll('[data-dk]').forEach(e=>e.onchange=()=>{ const [o,k]=e.dataset.dk.split('.'); cfg.deco[o]=cfg.deco[o]||{}; cfg.deco[o][k]=e.value; changed(); redrawSettings(); });
  const dt=$('decoTest'); if(dt) dt.onclick=()=>{ if(REMOTE) ACT.cmd('deco'); else { closeSettings(); setTimeout(()=>decoShow(true),400); } };
  // التذكيرات
  const RR=i=>cfg.rem2[+i];
  S.querySelectorAll('[data-ropen]').forEach(e=>e.onclick=()=>{ openRem = openRem===e.dataset.ropen ? '' : e.dataset.ropen; redrawSettings(); });
  S.querySelectorAll('[data-ron]').forEach(e=>e.onchange=()=>{ RR(e.dataset.ron).on=e.checked; changed(); redrawSettings(); });
  S.querySelectorAll('[data-rt]').forEach(e=>e.onchange=()=>{ const [i,f]=e.dataset.rt.split('.'); RR(i)[f]=e.value.trim(); changed(); });
  S.querySelectorAll('[data-rf]').forEach(e=>e.onchange=()=>{ const [i,f]=e.dataset.rf.split('.'); const v=e.value; RR(i)[f]=/^\d+$/.test(v)?+v:v; changed(); redrawSettings(); });
  S.querySelectorAll('[data-rdel]').forEach(e=>e.onclick=()=>{ if(!confirm('حذف هذا التذكير؟')) return; cfg.rem2.splice(+e.dataset.rdel,1); openRem=''; changed(); redrawSettings(); });
  S.querySelectorAll('[data-rtest]').forEach(e=>e.onclick=()=>{ if(REMOTE) ACT.cmd('rem', e.dataset.rtest); else { closeSettings(); runCmd({id:'r'+Date.now(), type:'rem', arg:e.dataset.rtest, t:Date.now()}); } });
  S.querySelectorAll('[data-rrec]').forEach(e=>e.onclick=()=>ACT.record&&ACT.record(RR(e.dataset.rrec).title||'تذكير', k=>{ RR(e.dataset.rrec).rec=k; changed(); redrawSettings(); }));
  S.querySelectorAll('[data-rfile]').forEach(e=>e.onclick=()=>ACT.pickAudio&&ACT.pickAudio(k=>{ RR(e.dataset.rfile).rec=k; changed(); redrawSettings(); }));
  const ra=$('remAdd'); if(ra) ra.onclick=()=>{ const id='u'+Date.now().toString(36); cfg.rem2.push({id, on:true, title:'تذكير جديد', text:'', src:'', kind:'text', when:'beforeFajr', mins:30, every:0, dur:15, how:'screen', snd:'soft', rec:''}); openRem=id; changed(); redrawSettings(); };
  S.querySelectorAll('[data-per]').forEach(e=>e.onclick=()=>{ openPer = openPer===e.dataset.per ? '' : e.dataset.per; redrawSettings(); });
  S.querySelectorAll('[data-font]').forEach(e=>e.onchange=()=>{ set(e.dataset.font, e.value); const pv=S.querySelector('[data-fpv="'+e.dataset.font+'"]'); if(pv) pv.style.fontFamily=e.value?"'"+e.value+"'":'inherit'; changed(); });
  S.querySelectorAll('[data-vol]').forEach(e=>e.oninput=()=>{ set(e.dataset.vol, +e.value); saveCfg(); });
  S.querySelectorAll('[data-pp]').forEach(e=>e.onclick=()=>{ const [k,t]=e.dataset.pp.split('.'); cfg.pp[k][t]=cfg.pp[k][t]===false; changed(); redrawSettings(); });
  const bs=$('bkSave'); if(bs) bs.onclick=()=>RemoteAct.backup();
  const bl=$('bkLoad'); if(bl) bl.onclick=()=>RemoteAct.restore();
  S.querySelectorAll('[data-txt]').forEach(e=>e.onchange=()=>{ set(e.dataset.txt, e.value.trim()); changed(); });
  S.querySelectorAll('[data-ch]').forEach(e=>e.onclick=()=>{ const p=e.dataset.ch, cur=get(p); set(p, typeof cur==='number'?+e.dataset.v:e.dataset.v); changed(); redrawSettings(); });
  S.querySelectorAll('[data-tog]').forEach(e=>e.onclick=()=>{ const p=e.dataset.tog; set(p, get(p)===false); changed(); redrawSettings(); });
  S.querySelectorAll('[data-off]').forEach(e=>e.onchange=()=>{ cfg.dhikr.off=cfg.dhikr.off||{}; if(e.checked) delete cfg.dhikr.off[e.dataset.off]; else cfg.dhikr.off[e.dataset.off]=1; saveCfg(); });
  S.querySelectorAll('[data-gp]').forEach(e=>e.onclick=()=>{ galPal=+e.dataset.gp; redrawSettings(); });
  S.querySelectorAll('[data-gk]').forEach(e=>e.onclick=()=>{ galKind=e.dataset.gk; redrawSettings(); });
  S.querySelectorAll('.th[data-id]').forEach(e=>{
    const id=e.dataset.id;
    e.onclick=()=>{ if(isPhoto(id)){ const p=cfg.bg.photos.find(x=>x.id===id); if(p) p.fav=p.fav===false; } else { const i=cfg.bg.fav.indexOf(id); if(i>=0) cfg.bg.fav.splice(i,1); else cfg.bg.fav.push(id); } changed(); redrawSettings(); };
    if(isPhoto(id)) longPress(e, 900, ()=>{ if(confirm('حذف هذه الصورة؟')){ cfg.bg.photos=cfg.bg.photos.filter(x=>x.id!==id); if(!REMOTE&&id.startsWith('l:')){ try{A&&A.deleteFile(id.slice(2));}catch(er){} } changed(); redrawSettings(); } });
  });
  const vr=$('volR'); if(vr) vr.oninput=()=>{ cfg.snd.vol=+vr.value; saveCfg(); };
  const dr=$('dimR'); if(dr) dr.oninput=()=>{ cfg.night.dim=+dr.value; saveCfg(); };
  S.querySelectorAll('[data-test]').forEach(e=>e.onclick=()=>ACT.test(e.dataset.test));
  S.querySelectorAll('[data-cmd]').forEach(e=>e.onclick=()=>{ const c=e.dataset.cmd;
    if(REMOTE){ RemoteAct.cmd(c); toast('أُرسل إلى الشاشة'); return; }
    if(c==='pulse') ACT.pulse(); else if(c==='preview') ACT.preview(); else if(c==='vr') ACT.vr(); else if(c==='reload') reloadFresh(); else if(c==='dhikr'){ closeSettings(); nextDhikr=0; } });
  S.querySelectorAll('[data-pick]').forEach(e=>e.onclick=()=>{ const k=e.dataset.pick; ACT.pickAudio(id=>{ if(id){ cfg.snd[k]=id; changed(); toast('تم اختيار الملف'); redrawSettings(); } }); });
  S.querySelectorAll('[data-rec]').forEach(e=>e.onclick=()=>{ const k=e.dataset.rec; ACT.record(k==='takbeerFile'?'التكبيرات':'قد قامت الصلاة', id=>{ if(id){ cfg.snd[k]=id; changed(); toast('حُفظ التسجيل'); redrawSettings(); } }); });
  S.querySelectorAll('[data-clr]').forEach(e=>e.onclick=()=>{ cfg.snd[e.dataset.clr]=''; changed(); redrawSettings(); });
  S.querySelectorAll('[data-vradd]').forEach(e=>e.onclick=()=>{
    const add=(id,name)=>{ if(!id) return; cfg.vr.clips=(cfg.vr.clips||[]).concat([{id, name:name||('تسجيل '+((cfg.vr.clips||[]).length+1)), on:true}]); changed(); redrawSettings(); };
    if(e.dataset.vradd==='rec') ACT.record('التذكير (مثل: اذكر الله)', id=>{ if(id){ const n=prompt('اسم التسجيل (مثل: اذكر الله)','')||''; add(id,n); } });
    else ACT.pickAudio(id=>add(id));
  });
  S.querySelectorAll('[data-vrplay]').forEach(e=>e.onclick=()=>{ const c=cfg.vr.clips[+e.dataset.vrplay]; if(c) ACT.test(c.id); });
  S.querySelectorAll('[data-vron]').forEach(e=>e.onchange=()=>{ const c=cfg.vr.clips[+e.dataset.vron]; if(c){ c.on=e.checked; changed(); } });
  S.querySelectorAll('[data-vrdel]').forEach(e=>e.onclick=()=>{ if(confirm('حذف هذا التسجيل؟')){ cfg.vr.clips.splice(+e.dataset.vrdel,1); changed(); redrawSettings(); } });
  const lb=$('locBtn'); if(lb) lb.onclick=()=>{ if(REMOTE){ RemoteAct.cmd('locate'); toast('طُلب من الشاشة تحديد موقعها'); return; } toast('جارٍ تحديد الموقع…'); window.onLocDone=()=>{ window.onLocDone=null; if(S.classList.contains('on')) redrawSettings(); }; locate(false); };
  const cq=$('cityQ'); if(cq){ let qt=null; cq.oninput=()=>{ clearTimeout(qt); qt=setTimeout(()=>{ const q=cq.value.trim(); const R=$('cityRes'); if(!q){ R.innerHTML=''; return; }
    const show=L=>{ R.innerHTML=L.map((c,i)=>`<div data-ci="${i}">${esc(c.name)} <span style="color:#8fb;font-size:13px">${esc(c.country||c.cc)}</span></div>`).join('')||'<div style="color:#8fb">لا نتائج</div>';
      R.querySelectorAll('[data-ci]').forEach(d=>d.onclick=()=>{ const c=L[+d.dataset.ci]; cfg.loc=Object.assign({},cfg.loc,{name:c.name,cc:c.cc,lat:c.lat,lng:c.lng,tz:c.tz,how:'',auto:false}); if(c.cc&&c.cc!=='SA'&&cfg.loc.method==='uq') cfg.loc.method='mwl'; if(c.cc==='SA') cfg.loc.method='uq'; changed(); window.fetchWeather&&fetchWeather(); toast('الموقع: '+c.name); redrawSettings(); }); };
    let L=[]; try{ if(A&&A.searchCity) L=JSON.parse(A.searchCity(q)); }catch(e){}
    if(L.length) show(L); else searchCityOnline(q, show);
  }, 350); }; }
  const ab=$('autoBtn'); if(ab) ab.onclick=()=>{ A&&A.openAutostart&&A.openAutostart(); };
  const sb=$('sysBtn'); if(sb) sb.onclick=()=>{ A&&A.openSettings&&A.openSettings(); };
  const rb=$('resetBtn'); if(rb) rb.onclick=()=>{ if(confirm('إعادة كل الإعدادات؟')){ const loc=cfg.loc; cfg=clone(DEF); cfg._v=10; cfg.loc=loc; saveCfg(); redrawSettings(); applyAll(); } };
  const xb=$('exitBtn'); if(xb) xb.onclick=()=>{ if(confirm('إغلاق شاشة ميقاتي؟')) A&&A.exitApp&&A.exitApp(); };
  const ub=$('unlinkBtn'); if(ub) ub.onclick=()=>{ if(confirm('إلغاء ربط كل الأجوال؟ ستحتاج مسح الرمز من جديد.')){ unlinkAll(); toast('أُلغي الربط — امسح الرمز الجديد'); setTimeout(redrawSettings,300); } };
  const fb=$('forgetBtn'); if(fb) fb.onclick=()=>{ if(confirm('فصل هذا الجوال عن الشاشة؟')) RemoteAct.forget(); };
  const ap=$('addPhoto'); if(ap) ap.onclick=()=>ACT.pickImage(id=>{ if(id){ cfg.bg.photos.push({id, fav:true}); changed(); redrawSettings(); toast('أُضيفت الصورة'); } });
  S.querySelectorAll('[data-web]').forEach(e=>e.onclick=()=>webSearch(e.dataset.web));
  const qb=$('qrBox'); if(qb && window.qrcode && window.remoteLink){ try{ const q=qrcode(0,'M'); q.addData(remoteLink()); q.make(); qb.innerHTML=q.createSvgTag({cellSize:6, margin:2, scalable:true}); }catch(e){ qb.textContent='تعذّر إنشاء الرمز'; } }
  wireCustom();
  drawReview();
}
let pickCb=null;
window.onPicked=(id, path)=>{ const f=pickCb; pickCb=null; f&&f(path); };
function webSearch(q){
  const R=$('review'); if(R) R.innerHTML='<div style="padding:10px;color:#8fb">جارٍ البحث…</div>';
  const u='https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=24&gsrsearch='+encodeURIComponent(q+' filetype:bitmap filew:>1400')+'&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=1280&iiextmetadatafilter=Artist|LicenseShortName';
  http(u, b=>{
    try{ const j=JSON.parse(b); reviewList=Object.values(j.query.pages).map(p=>{ const ii=p.imageinfo&&p.imageinfo[0]; if(!ii||!ii.thumburl) return null; const em=ii.extmetadata||{}; return {thumb:ii.thumburl, artist:(em.Artist&&em.Artist.value||'').replace(/<[^>]+>/g,'').slice(0,60), lic:em.LicenseShortName&&em.LicenseShortName.value||''}; }).filter(Boolean); }
    catch(e){ reviewList=[]; toast('تعذّر الاتصال بالإنترنت'); }
    drawReview();
  });
}
function drawReview(){
  const R=$('review'); if(!R) return;
  if(!reviewList.length){ R.innerHTML=''; return; }
  R.innerHTML=`<h3 style="margin:10px 0 6px;font-size:16px">صندوق المراجعة — اقبل ما ليس فيه أشخاص أو أرواح</h3><div class="gal">${reviewList.map((r,i)=>`<div class="th photo" style="background-image:url('${esc(r.thumb)}')"><div class="nm" style="display:flex;justify-content:space-around;font-size:14px;padding:4px"><b data-acc="${i}" style="color:#9FE1CB">✓ قبول</b><b data-rej="${i}" style="color:#F09595">✗</b></div></div>`).join('')}</div>`;
  R.querySelectorAll('[data-rej]').forEach(e=>e.onclick=()=>{ reviewList.splice(+e.dataset.rej,1); drawReview(); });
  R.querySelectorAll('[data-acc]').forEach(e=>e.onclick=()=>{ const r=reviewList[+e.dataset.acc]; reviewList.splice(+e.dataset.acc,1);
    cfg.bg.photos.push({id:'w:'+r.thumb, fav:true, credit:(r.artist?r.artist+' — ':'')+r.lic+' — ويكيميديا كومنز'}); changed(); toast('أُضيفت الصورة إلى خلفياتك');
    if(!REMOTE && window.cacheWebPhotos) cacheWebPhotos();
    drawReview(); });
}
if(REMOTE) window.openSettings();
})();
