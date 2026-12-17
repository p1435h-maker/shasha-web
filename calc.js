// حساب مواقيت الصلاة — نفس طريقة «منبه ميقاتي» (أم القرى افتراضيًا)
(function(){
  const METHODS={
    uq:{f:18.5,i:0,iv:90,ram:true,name:'أم القرى'},
    mwl:{f:18,i:17,name:'رابطة العالم الإسلامي'},
    eg:{f:19.5,i:17.5,name:'الهيئة المصرية'},
    kw:{f:18,i:17.5,name:'الكويت'},
    qa:{f:18,i:0,iv:90,name:'قطر'},
    gulf:{f:19.5,i:0,iv:90,name:'الخليج'},
    kr:{f:18,i:18,name:'كراتشي'},
    isna:{f:15,i:15,name:'أمريكا الشمالية'}
  };
  const rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI;
  const sin=d=>Math.sin(rad(d)), cos=d=>Math.cos(rad(d)), tan=d=>Math.tan(rad(d));
  const fix=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a};
  function julian(y,m,d){if(m<=2){y-=1;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
  function sunPos(jd){const D=jd-2451545,g=fix(357.529+.98560028*D,360),q=fix(280.459+.98564736*D,360);
    const L=fix(q+1.915*sin(g)+.02*sin(2*g),360),e=23.439-.00000036*D;
    const RA=fix(deg(Math.atan2(cos(e)*sin(L),cos(L)))/15,24);
    return [deg(Math.asin(sin(e)*sin(L))),q/15-RA]}
  // يعيد أوقات اليوم بالمللي ثانية (UTC): fajr,sunrise,dhuhr,asr,maghrib,isha
  function base(c,y,mo,d,isRamadan){
    const M=METHODS[c.method]||METHODS.uq, lat=c.lat, jDate=julian(y,mo,d)-c.lng/360, af=c.asr==='2'?2:1;
    const mid=t=>fix(12-sunPos(jDate+t)[1],24);
    const ang=(a,t,ccw)=>{const de=sunPos(jDate+t)[0],v=(-sin(a)-sin(de)*sin(lat))/(cos(de)*cos(lat));const T=deg(Math.acos(v))/15;return mid(t)+(ccw?-T:T)};
    const asr=t=>{const de=sunPos(jDate+t)[0];return ang(-deg(Math.atan(1/(af+tan(Math.abs(lat-de))))),t,false)};
    let fajr=5,sunrise=6,dhuhr=12,as=13,sunset=18,isha=19;
    for(let i=0;i<2;i++){
      const nf=ang(M.f,fajr/24,true),ns=ang(.833,sunrise/24,true),nd=mid(dhuhr/24),na=asr(as/24),nss=ang(.833,sunset/24,false),ni=M.iv?19:ang(M.i,isha/24,false);
      fajr=isNaN(nf)?5:nf;sunrise=isNaN(ns)?6:ns;dhuhr=isNaN(nd)?12:nd;as=isNaN(na)?13:na;sunset=isNaN(nss)?18:nss;isha=isNaN(ni)?19:ni;
    }
    const b0=Date.UTC(y,mo-1,d);
    const h=[fajr,sunrise,dhuhr,as,sunset,isha];
    const r=h.map(x=>Math.round((b0+(x-c.lng/15)*3600000)/60000)*60000);
    if(M.iv) r[5]=r[4]+((M.ram&&isRamadan)?120:M.iv)*60000;
    const adj=c.adj||[0,0,0,0,0,0];
    for(let k=0;k<6;k++) r[k]+=(adj[k]||0)*60000;
    return r;
  }
  window.PrayerCalc={METHODS,base};
})();
