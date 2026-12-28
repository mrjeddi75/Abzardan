/* ==================== محاسبهٔ نجومی اوقات شرعی و قبله (بدون API) ==================== */
const PRAYER_CITIES=[
  {name:'تهران',lat:35.6892,lng:51.3890},{name:'مشهد',lat:36.2605,lng:59.6168},
  {name:'اصفهان',lat:32.6546,lng:51.6680},{name:'کرج',lat:35.8400,lng:50.9391},
  {name:'شیراز',lat:29.5918,lng:52.5837},{name:'تبریز',lat:38.0962,lng:46.2738},
  {name:'قم',lat:34.6416,lng:50.8746},{name:'اهواز',lat:31.3183,lng:48.6706},
  {name:'کرمانشاه',lat:34.3142,lng:47.0650},{name:'ارومیه',lat:37.5527,lng:45.0761},
  {name:'رشت',lat:37.2808,lng:49.5832},{name:'زاهدان',lat:29.4963,lng:60.8629},
  {name:'همدان',lat:34.7983,lng:48.5147},{name:'کرمان',lat:30.2839,lng:57.0788},
  {name:'یزد',lat:31.8974,lng:54.3569},{name:'اردبیل',lat:38.2498,lng:48.2933},
  {name:'بندرعباس',lat:27.1865,lng:56.2808},{name:'اراک',lat:34.0954,lng:49.7013},
  {name:'قزوین',lat:36.2688,lng:50.0041},{name:'سنندج',lat:35.3144,lng:46.9923},
  {name:'گرگان',lat:36.8427,lng:54.4439},{name:'ساری',lat:36.5633,lng:53.0601},
  {name:'بوشهر',lat:28.9684,lng:50.8385},{name:'بیرجند',lat:32.8663,lng:59.2211},
  {name:'بجنورد',lat:37.4747,lng:57.3290},{name:'ایلام',lat:33.6350,lng:46.4227},
  {name:'یاسوج',lat:30.6682,lng:51.5880},{name:'خرم‌آباد',lat:33.4667,lng:48.3500},
  {name:'سمنان',lat:35.5729,lng:53.3971},{name:'زنجان',lat:36.6736,lng:48.4787},
  {name:'چابهار',lat:25.2919,lng:60.6430},{name:'کیش',lat:26.5578,lng:54.0194},
  {name:'قشم',lat:26.9492,lng:56.2691},{name:'دزفول',lat:32.3831,lng:48.4236},
  {name:'نیشابور',lat:36.2133,lng:58.7957},{name:'سبزوار',lat:36.2126,lng:57.6819}
];
const _D2R=Math.PI/180,_R2D=180/Math.PI;
const _dsin=d=>Math.sin(d*_D2R),_dcos=d=>Math.cos(d*_D2R),_dtan=d=>Math.tan(d*_D2R);
const _darcsin=x=>Math.asin(x)*_R2D,_darccos=x=>Math.acos(Math.max(-1,Math.min(1,x)))*_R2D,_darccot=x=>Math.atan(1/x)*_R2D;
const _fixAngle=a=>((a%360)+360)%360,_fixHour=h=>((h%24)+24)%24;
function astroJulian(y,m,d){
  if(m<=2){y-=1;m+=12}
  const A=Math.floor(y/100),B=2-A+Math.floor(A/4);
  return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5;
}
function astroSun(jd){
  const D=jd-2451545.0;
  const g=_fixAngle(357.529+0.98560028*D);
  const q=_fixAngle(280.459+0.98564736*D);
  const L=_fixAngle(q+1.915*_dsin(g)+0.020*_dsin(2*g));
  const e=23.439-0.00000036*D;
  const RA=Math.atan2(_dcos(e)*_dsin(L),_dcos(L))*_R2D/15;
  const eqt=q/15-_fixHour(RA);
  const decl=_darcsin(_dsin(e)*_dsin(L));
  return{decl,eqt};
}
function _astroRaw(jd,lat,lng,tz){
  const midDay=t=>{const eqt=astroSun(jd+t).eqt;return _fixHour(12-eqt)};
  const sunAngleTime=(angle,t,ccw)=>{
    const decl=astroSun(jd+t).decl;
    const noon=midDay(t);
    const c=(-_dsin(angle)-_dsin(decl)*_dsin(lat))/(_dcos(decl)*_dcos(lat));
    const t2=_darccos(c)/15;
    return noon+(ccw?-t2:t2);
  };
  const asrTime=(factor,t)=>{
    const decl=astroSun(jd+t).decl;
    const angle=-_darccot(factor+_dtan(Math.abs(lat-decl)));
    return sunAngleTime(angle,t);
  };
  const adj=t=>_fixHour(t+tz-lng/15);
  return{
    fajr:adj(sunAngleTime(17.7,5/24,true)),
    sunrise:adj(sunAngleTime(0.833,6/24,true)),
    dhuhr:adj(midDay(12/24)),
    asr:adj(asrTime(1,13/24)),
    sunset:adj(sunAngleTime(0.833,18/24,false)),
    maghrib:adj(sunAngleTime(4.5,18/24,false)),
    isha:adj(sunAngleTime(14,18/24,false))
  };
}
/* روش مؤسسهٔ ژئوفیزیک دانشگاه تهران؛ خروجی: ساعت اعشاری به وقت ایران (UTC+3:30) */
function prayerTimes(gy,gm,gd,lat,lng){
  const tz=3.5;
  const jd=astroJulian(gy,gm,gd)-lng/(15*24);
  const t=_astroRaw(jd,lat,lng,tz);
  const tn=_astroRaw(jd+1,lat,lng,tz);
  let diff=tn.fajr-t.sunset;
  if(diff<0)diff+=24;
  t.midnight=_fixHour(t.sunset+diff/2);
  return t;
}
function qiblaBearing(lat,lng){
  const la=lat*_D2R,lo=lng*_D2R,kLa=21.4225*_D2R,kLo=39.8262*_D2R,dl=kLo-lo;
  const b=Math.atan2(Math.sin(dl),Math.cos(la)*Math.tan(kLa)-Math.sin(la)*Math.cos(dl))*_R2D;
  return((b%360)+360)%360;
}
