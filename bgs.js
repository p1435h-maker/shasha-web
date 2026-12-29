// مكتبة الخلفيات المرسومة: زخارف كاملة، زخارف جزئية، خلفيات المناسبات
(function(){
  const PAL=[
    {n:'زمردي',bg:'#085041',ln:'#FAC775'},{n:'كحلي',bg:'#0C447C',ln:'#FAC775'},{n:'ليلي',bg:'#26215C',ln:'#FAC775'},
    {n:'عنابي',bg:'#72243E',ln:'#F4C0D1'},{n:'بني',bg:'#633806',ln:'#FAC775'},{n:'فيروزي',bg:'#0F6E56',ln:'#E1F5EE'},
    {n:'أزرق عميق',bg:'#042C53',ln:'#B5D4F4'},{n:'زيتي',bg:'#27500A',ln:'#EAF3DE'},{n:'أسود فاخر',bg:'#161616',ln:'#BA7517'},
    {n:'بنفسجي',bg:'#3C3489',ln:'#CECBF6'},{n:'رملي فاتح',bg:'#E9DFC8',ln:'#854F0B'},{n:'كريمي',bg:'#F3EBDD',ln:'#0F6E56'}
  ];
  const svgURL=s=>'url("data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s).replace(/'/g,'%27').replace(/\(/g,'%28').replace(/\)/g,'%29')+'")';
  const T=(w,h,body)=>`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`;
  const G=(c,o,sw,inner)=>`<g fill='none' stroke='${c}' stroke-opacity='${o}' stroke-width='${sw}'>${inner}</g>`;
  const sq=(cx,cy,s,a)=>`<rect x='${cx-s/2}' y='${cy-s/2}' width='${s}' height='${s}' transform='rotate(${a} ${cx} ${cy})'/>`;
  // الزخارف الكاملة: دالة تعيد بلاطة SVG بحجمها
  const PATTERNS=[
    {n:'نجمة الخاتم',f:c=>T(64,64,G(c,.30,1.3,sq(32,32,26,0)+sq(32,32,26,45)+`<circle cx='32' cy='32' r='6'/>`))},
    {n:'النجمة الاثنا عشرية',f:c=>T(70,70,G(c,.28,1.2,sq(35,35,30,0)+sq(35,35,30,30)+sq(35,35,30,60)+`<circle cx='35' cy='35' r='7'/>`))},
    {n:'النجمة الست عشرية',f:c=>T(80,80,G(c,.26,1.1,sq(40,40,34,0)+sq(40,40,34,22.5)+sq(40,40,34,45)+sq(40,40,34,67.5)+`<circle cx='40' cy='40' r='9'/>`))},
    {n:'الدوائر المتشابكة',f:c=>T(60,52,G(c,.28,1.1,`<circle cx='0' cy='0' r='30'/><circle cx='60' cy='0' r='30'/><circle cx='30' cy='26' r='30'/><circle cx='0' cy='52' r='30'/><circle cx='60' cy='52' r='30'/>`))},
    {n:'المشربية',f:c=>T(44,44,G(c,.32,1.2,`<path d='M22 0L44 22L22 44L0 22Z'/><circle cx='22' cy='22' r='4.5'/><circle cx='0' cy='0' r='3.5'/><circle cx='44' cy='0' r='3.5'/><circle cx='0' cy='44' r='3.5'/><circle cx='44' cy='44' r='3.5'/>`))},
    {n:'ربع الحزب',f:c=>T(72,72,`<g fill='${c}' fill-opacity='.10'>${sq(36,36,30,0)+sq(36,36,30,45)}</g>`+G(c,.32,1.1,sq(36,36,30,0)+sq(36,36,30,45)+`<circle cx='36' cy='36' r='5'/>`))},
    {n:'الأرابيسك',f:c=>T(48,36,G(c,.30,1.2,`<path d='M0 36a24 24 0 0 1 48 0'/><path d='M-24 18a24 24 0 0 1 48 0M24 18a24 24 0 0 1 48 0'/>`))},
    {n:'الكوفي المربع',f:c=>T(48,48,G(c,.28,2.4,`<path d='M6 6H42V42H15V15H33V33H24'/>`))},
    {n:'المحاريب الصغيرة',f:c=>T(48,80,G(c,.30,1.4,`<path d='M8 80V36a16 18 0 0 1 32 0v44'/><path d='M24 18V6'/><circle cx='24' cy='5' r='2'/>`))},
    {n:'المثمنات',f:c=>{const o='M20 0H44L64 20V44L44 64H20L0 44V20Z';return T(64,64,G(c,.28,1.2,`<path d='${o}'/><rect x='-8' y='-8' width='16' height='16' transform='rotate(45 0 0)'/><rect x='56' y='-8' width='16' height='16' transform='rotate(45 64 0)'/><rect x='-8' y='56' width='16' height='16' transform='rotate(45 0 64)'/><rect x='56' y='56' width='16' height='16' transform='rotate(45 64 64)'/>`))}},
    {n:'خلية النحل',f:c=>T(60,104,G(c,.26,1.2,`<path d='M30 0L60 17V52L30 69L0 52V17Z'/><path d='M30 69V104M0 52V-10M60 52V-10'/><circle cx='30' cy='35' r='8'/>`))},
    {n:'الشبكة المزدوجة',f:c=>T(40,40,G(c,.26,1,`<path d='M0 0L40 40M40 0L0 40'/><path d='M0 6L34 40M6 0L40 34M40 6L6 40M34 0L0 34'/>`))},
    {n:'نجوم متناثرة',f:c=>T(90,90,`<g fill='${c}' fill-opacity='.22'>${sq(20,22,9,0)+sq(20,22,9,45)+sq(66,60,7,0)+sq(66,60,7,45)+sq(40,78,5,0)+sq(40,78,5,45)}</g>`)},
    {n:'شبكة النجوم',f:c=>T(60,60,G(c,.28,1.1,sq(30,30,22,0)+sq(30,30,22,45)+`<path d='M0 30H15.4M44.6 30H60M30 0V15.4M30 44.6V60'/>`))},
    {n:'الوردة',f:c=>{let p='';for(let a=0;a<360;a+=45)p+=`<ellipse cx='36' cy='22' rx='5' ry='12' transform='rotate(${a} 36 36)'/>`;return T(72,72,G(c,.28,1.1,p+`<circle cx='36' cy='36' r='5'/>`))}},
    {n:'الغصن',f:c=>T(80,40,G(c,.28,1.3,`<path d='M0 20C20 0 20 40 40 20S60 0 80 20'/><circle cx='20' cy='11' r='3'/><circle cx='60' cy='29' r='3'/>`))},
    {n:'الصلبان والنجوم',f:c=>T(56,56,G(c,.28,1.1,sq(28,28,18,0)+sq(28,28,18,45)+`<path d='M0 0H8V8H0ZM48 0H56V8H48ZM0 48H8V56H0ZM48 48H56V56H48Z'/>`))},
    {n:'السلسلة',f:c=>T(40,24,G(c,.30,1.2,`<path d='M0 12L10 2L20 12L10 22Z M20 12L30 2L40 12L30 22Z'/>`))},
    {n:'القباب',f:c=>T(60,60,G(c,.26,1.2,`<path d='M10 50V38a20 20 0 0 1 40 0v12Z'/><path d='M30 18V8'/><path d='M27 8a3 3 0 1 0 6 0'/>`))},
    {n:'الفوانيس',f:c=>T(54,90,G(c,.28,1.2,`<path d='M27 0V14'/><path d='M19 14H35L39 22V44L35 52H19L15 44V22Z'/><path d='M22 52L27 60L32 52'/><path d='M15 30H39'/>`))}
  ];
  // الزخارف الجزئية: SVG بحجم الشاشة الفعلي
  const PARTIALS=[
    {n:'إطار محراب',f:(c,W,H)=>{const m=W*.08,top=H*.06,sh=Math.min(W,H)*.42;const a=`M${m} ${H} V${top+sh} Q${m} ${top+sh*.25} ${W/2} ${top} Q${W-m} ${top+sh*.25} ${W-m} ${top+sh} V${H}`;
      return `<path d='${a}' fill='none' stroke='${c}' stroke-width='${Math.max(3,W*.006)}' stroke-opacity='.75'/><path d='M${m+W*.025} ${H} V${top+sh+H*.01} Q${m+W*.025} ${top+sh*.3+H*.01} ${W/2} ${top+H*.03} Q${W-m-W*.025} ${top+sh*.3+H*.01} ${W-m-W*.025} ${top+sh+H*.01} V${H}' fill='none' stroke='${c}' stroke-width='1.5' stroke-opacity='.45'/><circle cx='${W/2}' cy='${top-H*.018}' r='${Math.max(4,W*.008)}' fill='${c}' fill-opacity='.8'/>`}},
    {n:'زخارف الزوايا',f:(c,W,H)=>{const s=Math.min(W,H)*.22,i=Math.min(W,H)*.025;const cor=(tx,ty,sx,sy)=>`<g transform='translate(${tx} ${ty}) scale(${sx} ${sy})' fill='none' stroke='${c}' stroke-opacity='.75' stroke-width='2'><path d='M${i} ${s} Q${i} ${i} ${s} ${i}'/><path d='M${i} ${s*.65} Q${i} ${i} ${s*.65} ${i}'/><circle cx='${s*.3}' cy='${s*.3}' r='${s*.09}'/>${sq(s*.3,s*.3,s*.12,45)}</g>`;
      return `<rect x='${i}' y='${i}' width='${W-2*i}' height='${H-2*i}' fill='none' stroke='${c}' stroke-opacity='.6' stroke-width='2'/><rect x='${i*1.7}' y='${i*1.7}' width='${W-3.4*i}' height='${H-3.4*i}' fill='none' stroke='${c}' stroke-opacity='.35' stroke-width='1'/>`+cor(0,0,1,1)+cor(W,0,-1,1)+cor(0,H,1,-1)+cor(W,H,-1,-1)}},
    {n:'مسجد وشريط',f:(c,W,H)=>{const b=H*.045,gy=H;const d=W*.16,x0=W*.18;const sil=`M0 ${gy} V${gy-H*.08} H${x0} V${gy-H*.1} a${d} ${d} 0 0 1 ${d*2} 0 V${gy-H*.08} H${x0+d*2+W*.05} V${gy-H*.19} l${W*.012} ${-H*.025} l${W*.012} ${H*.025} V${gy-H*.08} H${W*.7} V${gy-H*.085} a${W*.1} ${W*.1} 0 0 1 ${W*.2} 0 V${gy-H*.08} H${W} V${gy} Z`;
      return `<rect width='${W}' height='${b}' fill='${c}' fill-opacity='.18'/><line x1='0' y1='${b}' x2='${W}' y2='${b}' stroke='${c}' stroke-opacity='.7' stroke-width='2'/><path d='${sil}' fill='#000' fill-opacity='.28'/>`}},
    {n:'أروقة',f:(c,W,H)=>{let p='';const n=Math.max(4,Math.round(W/150)),w=W/n,h=H*.14;for(let k=0;k<n;k++){const x=k*w;p+=`<path d='M${x} ${h} V${h*.55} Q${x} ${h*.12} ${x+w/2} ${h*.06} Q${x+w} ${h*.12} ${x+w} ${h*.55} V${h}'/>`}
      return `<g fill='none' stroke='${c}' stroke-opacity='.6' stroke-width='2'>${p}<line x1='0' y1='${h}' x2='${W}' y2='${h}'/></g>`}},
    {n:'فوانيس معلّقة',f:(c,W,H)=>{let p='';const xs=[.12,.3,.7,.88],ls=[.12,.2,.16,.1];xs.forEach((x,k)=>{const X=W*x,L=H*ls[k],s=Math.min(W,H)*.035;p+=`<line x1='${X}' y1='0' x2='${X}' y2='${L}' stroke='${c}' stroke-opacity='.6'/><path d='M${X-s} ${L} H${X+s} L${X+s*1.3} ${L+s*.8} V${L+s*2.6} L${X+s} ${L+s*3.3} H${X-s} L${X-s*1.3} ${L+s*2.6} V${L+s*.8} Z' fill='${c}' fill-opacity='.25' stroke='${c}' stroke-opacity='.7'/>`});return p}},
    {n:'إطار مزخرف',f:(c,W,H)=>{const b=Math.min(W,H)*.045;return `<defs><pattern id='fp' width='44' height='44' patternUnits='userSpaceOnUse'>${PATTERNS[4].f(c).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</pattern></defs><path d='M0 0H${W}V${H}H0Z M${b} ${b}V${H-b}H${W-b}V${b}Z' fill='url(#fp)' fill-rule='evenodd'/><rect x='${b}' y='${b}' width='${W-2*b}' height='${H-2*b}' fill='none' stroke='${c}' stroke-opacity='.7' stroke-width='2'/>`}},
    {n:'وردة كبيرة',f:(c,W,H)=>{const r=Math.min(W,H)*.42,x=W/2,y=H/2;let p='';for(let a=0;a<90;a+=22.5)p+=sq(x,y,r*1.4,a);return `<g fill='none' stroke='${c}' stroke-opacity='.13' stroke-width='2'>${p}<circle cx='${x}' cy='${y}' r='${r}'/><circle cx='${x}' cy='${y}' r='${r*.45}'/></g>`}},
    {n:'مئذنتان',f:(c,W,H)=>{const mw=Math.min(W,H)*.05,mt=H*.28;const mn=x=>`<path d='M${x-mw/2} ${H} V${mt+H*.06} H${x-mw*.75} V${mt+H*.045} H${x+mw*.75} V${mt+H*.06} H${x+mw/2} V${H} Z M${x-mw/2} ${mt+H*.045} V${mt+H*.01} L${x} ${mt-H*.04} L${x+mw/2} ${mt+H*.01} V${mt+H*.045}Z' fill='#000' fill-opacity='.25' stroke='${c}' stroke-opacity='.5'/>`;return mn(W*.07)+mn(W*.93)}},
    {n:'قبة',f:(c,W,H)=>{const r=Math.min(W,H)*.38;return `<path d='M${W/2-r} ${H*.05+r*1.05} Q${W/2-r} ${H*.05} ${W/2} ${H*.02} Q${W/2+r} ${H*.05} ${W/2+r} ${H*.05+r*1.05}' fill='none' stroke='${c}' stroke-opacity='.4' stroke-width='3'/><line x1='${W/2}' y1='0' x2='${W/2}' y2='${H*.02}' stroke='${c}' stroke-opacity='.5' stroke-width='3'/>`}},
    {n:'أرباع الوردة',f:(c,W,H)=>{const r=Math.min(W,H)*.3;const q=(x,y)=>{let p='';for(let a=0;a<90;a+=30)p+=sq(x,y,r*1.4,a);return p+`<circle cx='${x}' cy='${y}' r='${r}'/><circle cx='${x}' cy='${y}' r='${r*.5}'/>`};return `<g fill='none' stroke='${c}' stroke-opacity='.3' stroke-width='1.6'>${q(0,0)+q(W,H)}</g>`}},
    {n:'شريطان',f:(c,W,H)=>{const b=H*.055;return `<defs><pattern id='kp' width='48' height='48' patternUnits='userSpaceOnUse'>${PATTERNS[7].f(c).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</pattern></defs><rect width='${W}' height='${b}' fill='url(#kp)'/><rect y='${H-b}' width='${W}' height='${b}' fill='url(#kp)'/><line x1='0' y1='${b}' x2='${W}' y2='${b}' stroke='${c}' stroke-opacity='.6' stroke-width='2'/><line x1='0' y1='${H-b}' x2='${W}' y2='${H-b}' stroke='${c}' stroke-opacity='.6' stroke-width='2'/>`}},
    {n:'قوس أندلسي',f:(c,W,H)=>{const m=W*.09,r=(W-2*m)/2,cy=H*.06+r*1.05;return `<path d='M${m} ${H} V${cy} A${r*1.08} ${r*1.08} 0 1 1 ${W-m} ${cy} V${H}' fill='none' stroke='${c}' stroke-opacity='.7' stroke-width='3'/><path d='M${m+W*.02} ${H} V${cy} A${r*1.02} ${r*1.02} 0 1 1 ${W-m-W*.02} ${cy} V${H}' fill='none' stroke='${c}' stroke-opacity='.35' stroke-width='1.5'/>`}}
  ];
  // خلفيات المناسبات
  const OCC={
    ramadan1:{n:'رمضان: هلال وفوانيس ومسجد',bg:'#26215C',ln:'#FAC775',f:(c,W,H)=>{const r=Math.min(W,H)*.11,cx=W*.78,cy=H*.13;let st='';for(let k=0;k<26;k++){const x=(k*137.5%100)/100*W,y=((k*61.8)%100)/100*H*.55;st+=`<circle cx='${x}' cy='${y}' r='${1+(k%3)}' fill='${c}' fill-opacity='.7'/>`}
      let lan='';[[.12,.16],[.24,.1],[.36,.2]].forEach(([x,l])=>{const X=W*x,L=H*l,s=Math.min(W,H)*.03;lan+=`<line x1='${X}' y1='0' x2='${X}' y2='${L}' stroke='${c}'/><path class='swing' style='transform-origin:${X}px 0px' d='M${X-s} ${L} H${X+s} L${X+s*1.3} ${L+s*.8} V${L+s*2.6} L${X+s} ${L+s*3.3} H${X-s} L${X-s*1.3} ${L+s*2.6} V${L+s*.8} Z' fill='#BA7517' stroke='${c}'/><rect x='${X-s*.7}' y='${L+s}' width='${s*1.4}' height='${s*1.5}' rx='${s*.3}' fill='${c}' fill-opacity='.85'/>`});
      const gy=H,d=W*.16;const sil=`M0 ${gy} V${gy-H*.1} H${W*.2} V${gy-H*.12} a${d} ${d} 0 0 1 ${d*2} 0 V${gy-H*.1} H${W*.58} V${gy-H*.24} l${W*.014} ${-H*.03} l${W*.014} ${H*.03} V${gy-H*.1} H${W*.7} V${gy-H*.105} a${W*.1} ${W*.1} 0 0 1 ${W*.2} 0 V${gy-H*.1} H${W} V${gy} Z`;
      return st+`<circle cx='${cx}' cy='${cy}' r='${r}' fill='${c}'/><circle cx='${cx+r*.42}' cy='${cy-r*.28}' r='${r*.88}' fill='#26215C'/>`+lan+`<path d='${sil}' fill='#3C3489'/>`}},
    ramadan2:{n:'رمضان: هلال كبير',bg:'#042C53',ln:'#FAC775',pat:12,f:(c,W,H)=>{const r=Math.min(W,H)*.3,cx=W*.5,cy=H*.45;return `<circle cx='${cx}' cy='${cy}' r='${r}' fill='${c}' fill-opacity='.18'/><circle cx='${cx+r*.4}' cy='${cy-r*.25}' r='${r*.86}' fill='#042C53'/>`}},
    eid1:{n:'العيد: نجوم احتفالية',bg:'#085041',ln:'#FAC775',pat:0,f:(c,W,H)=>{let p='';const cols=['#FAC775','#F4C0D1','#9FE1CB','#B5D4F4','#F0997B'];for(let k=0;k<40;k++){const x=((k*137.5)%100)/100*W,y=((k*73.3)%100)/100*H,s=6+(k%4)*4;p+=`<g fill='${cols[k%5]}' fill-opacity='.55'>${sq(x,y,s,0)+sq(x,y,s,45)}</g>`}return p}},
    eid2:{n:'العيد: فوانيس ووردة',bg:'#72243E',ln:'#FAC775',f:(c,W,H)=>PARTIALS[6].f(c,W,H).replace(/stroke-opacity='.13'/,"stroke-opacity='.22'")+PARTIALS[4].f(c,W,H)},
    adha:{n:'الأضحى: الكعبة',bg:'#0C447C',ln:'#FAC775',pat:1,f:(c,W,H)=>{const s=Math.min(W,H)*.22,x=W/2-s/2,y=H-s*1.15;return `<rect x='${x}' y='${y}' width='${s}' height='${s}' fill='#111'/><rect x='${x}' y='${y+s*.22}' width='${s}' height='${s*.1}' fill='${c}'/><path d='M${x+s*.38} ${y+s} V${y+s*.55} H${x+s*.62} V${y+s}' fill='none' stroke='${c}' stroke-width='2'/>`}}
  };
  function lum(hex){const v=[1,3,5].map(i=>parseInt(hex.substr(i,2),16)/255).map(x=>x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]}
  // تجهيز خلفية من معرّفها
  function build(id,W,H){
    const [kind,a,b]=id.split(':');
    if(kind==='p'){const P=PAL[+b]||PAL[0];return {base:P.bg,img:svgURL(PATTERNS[+a].f(P.ln)),svg:'',light:lum(P.bg)>.4,photo:false}}
    if(kind==='q'){const P=PAL[+b]||PAL[0];return {base:P.bg,img:'none',svg:PARTIALS[+a].f(P.ln,W,H),light:lum(P.bg)>.4,photo:false}}
    if(kind==='o'){const O=OCC[a];return {base:O.bg,img:O.pat!=null?svgURL(PATTERNS[O.pat].f(O.ln).replace(/stroke-opacity='[.\d]+'/g,"stroke-opacity='.12'")):'none',svg:O.f(O.ln,W,H),light:false,photo:false}}
    if(kind==='a'){ const B=(window.cfg&&cfg.aiBg||{})[a]; if(!B||!B.svg) return build('p:0:0',W,H); return {base:B.base||'#0f3d33',img:svgURL(B.svg),svg:'',light:!!B.light,photo:false}; }
    if(kind==='u'||kind==='w'||kind==='m'||kind==='l'){ const u=window.mediaURL?mediaURL(id):id.slice(2); if(!u) return build('p:0:0',W,H); return {base:'#000',img:'url("'+u+'")',svg:'',light:false,photo:true}}
    return build('p:0:0',W,H);
  }
  function allIds(){const r=[];PATTERNS.forEach((_,i)=>PAL.forEach((_,j)=>r.push('p:'+i+':'+j)));PARTIALS.forEach((_,i)=>PAL.forEach((_,j)=>r.push('q:'+i+':'+j)));return r}
  window.BG={PAL,PATTERNS,PARTIALS,OCC,build,allIds,lum,svgURL};
})();
