/* ==================== تقویم جلالی ==================== */
const _div=(a,b)=>~~(a/b), _mod=(a,b)=>a-_div(a,b)*b;
const JBREAKS=[-61,9,38,199,426,686,756,818,1111,1181,1210,1635,2060,2097,2192,2262,2324,2394,2456,3178];
function jalCal(jy){
  let bl=JBREAKS.length,gy=jy+621,leapJ=-14,jp=JBREAKS[0],jm,jump=0,leap,n,i;
  for(i=1;i<bl;i++){jm=JBREAKS[i];jump=jm-jp;if(jy<jm)break;leapJ+=_div(jump,33)*8+_div(_mod(jump,33),4);jp=jm}
  n=jy-jp;leapJ+=_div(n,33)*8+_div(_mod(n,33)+3,4);
  if(_mod(jump,33)===4&&jump-n===4)leapJ+=1;
  const leapG=_div(gy,4)-_div((_div(gy,100)+1)*3,4)-150,march=20+leapJ-leapG;
  if(jump-n<6)n=n-jump+_div(jump+4,33)*33;
  leap=_mod(_mod(n+1,33)-1,4);if(leap===-1)leap=4;
  return{leap,gy,march};
}
function g2d(gy,gm,gd){
  let d=_div((gy+_div(gm-8,6)+100100)*1461,4)+_div(153*_mod(gm+9,12)+2,5)+gd-34840408;
  return d-_div(_div(gy+100100+_div(gm-8,6),100)*3,4)+752;
}
function d2g(jdn){
  let j=4*jdn+139361631;j+=_div(_div(4*jdn+183187720,146097)*3,4)*4-3908;
  const i=_div(_mod(j,1461),4)*5+308;
  const gd=_div(_mod(i,153),5)+1,gm=_mod(_div(i,153),12)+1;
  return{gy:_div(j,1461)-100100+_div(8-gm,6),gm,gd};
}
const j2d=(jy,jm,jd)=>{const r=jalCal(jy);return g2d(r.gy,3,r.march)+(jm-1)*31-_div(jm,7)*(jm-7)+jd-1};
function d2j(jdn){
  const gy=d2g(jdn).gy;let jy=gy-621;
  const r=jalCal(jy),jdn1f=g2d(gy,3,r.march);
  let k=jdn-jdn1f,jm,jd;
  if(k>=0){if(k<=185){jm=1+_div(k,31);jd=_mod(k,31)+1;return{jy,jm,jd}}else k-=186}
  else{jy--;k+=179;if(r.leap===1)k+=1}
  jm=7+_div(k,30);jd=_mod(k,30)+1;return{jy,jm,jd};
}
const isJLeap=jy=>jalCal(jy).leap===0;
const jMonthLen=(jy,jm)=>jm<=6?31:(jm<=11?30:(isJLeap(jy)?30:29));
const toJ=(gy,gm,gd)=>d2j(g2d(gy,gm,gd));
const toG=(jy,jm,jd)=>d2g(j2d(jy,jm,jd));
const todayJ=()=>{const d=new Date();return toJ(d.getFullYear(),d.getMonth()+1,d.getDate())};
const JMONTHS=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const GMONTHS=['ژانویه','فوریه','مارس','آوریل','مه','ژوئن','ژوئیه','اوت','سپتامبر','اکتبر','نوامبر','دسامبر'];
const WDAYS=['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];
const weekdayFaOf=(jy,jm,jd)=>{const g=toG(jy,jm,jd);return WDAYS[new Date(g.gy,g.gm-1,g.gd).getDay()]};
const fmtJ=j=>faD(`${j.jy}/${pad2(j.jm)}/${pad2(j.jd)}`);
function parseJ(s){
  const p=enD(String(s)).trim().split(/[/\-.، ]+/).map(Number);
  if(p.length!==3||!p.every(x=>isFinite(x)))return null;
  const[jy,jm,jd]=p;
  if(jy<1||jy>1600||jm<1||jm>12||jd<1||jd>jMonthLen(jy,jm))return null;
  return{jy,jm,jd};
}
function parseG(s){
  const p=enD(String(s)).trim().split(/[/\-.، ]+/).map(Number);
  if(p.length!==3)return null;
  const d=new Date(p[0],p[1]-1,p[2]);
  if(d.getFullYear()!==p[0]||d.getMonth()!==p[1]-1||d.getDate()!==p[2])return null;
  if(p[0]<1900||p[0]>2200)return null;
  return{gy:p[0],gm:p[1],gd:p[2]};
}
function jdiff(y1,m1,d1,y2,m2,d2){
  let months=(y2-y1)*12+(m2-m1);
  if(d2<d1)months--;
  let ay=y1+Math.floor(months/12),am=m1+months%12;
  if(am>12){am-=12;ay++}
  const days=j2d(y2,m2,d2)-j2d(ay,am,d1);
  return{y:Math.floor(months/12),m:months%12,d:days,total:Math.abs(j2d(y2,m2,d2)-j2d(y1,m1,d1))};
}
