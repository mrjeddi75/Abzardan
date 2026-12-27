/* ==================== ارقام سالانهٔ مالی و قوانین ==================== */
/* برای افزودن یا اصلاح یک سال، فقط یک ردیف زیر را تغییر دهید:
   exemption = سقف معافیت ماهانهٔ مالیات حقوق (تومان)
   eidiCap   = سقف قانونی عیدی سالانه (تومان)
   منبع: قانون بودجهٔ همان سال و مصوبهٔ شورای عالی کار */
const FISCAL_YEARS={
  1404:{exemption:24000000,eidiCap:31172904},
  1405:{exemption:40000000,eidiCap:49876650}
};
const FISCAL_LATEST=Math.max(...Object.keys(FISCAL_YEARS).map(Number));
const fiscalYear=jy=>FISCAL_YEARS[jy]||FISCAL_YEARS[FISCAL_LATEST];
const FISCAL_OPTS=()=>Object.keys(FISCAL_YEARS).map(Number).sort((a,b)=>b-a).map(y=>[String(y),'سال '+faD(y)]);

/* ==================== هسته‌های محاسباتی مالی (مشترک بین ابزارها و تست عددی) ==================== */
function calcSalaryTax(salary,exemption){
  let remaining=Math.max(0,salary-exemption);
  const bands=[[1,10],[1,15],[2,20],[2,25],[Infinity,30]];
  let tax=0;const rows=[];
  for(const[mult,rate] of bands){
    if(remaining<=0)break;
    const bandSize=mult===Infinity?remaining:exemption*mult;
    const amt=Math.min(remaining,bandSize);
    const t=amt*rate/100;
    tax+=t;remaining-=amt;
    if(amt>0)rows.push({rate,amt,tax:t});
  }
  return{tax,net:salary-tax,rows};
}
function calcSeveranceEidi({salary,years=0,months=0,eidiMonths=2,workDays=365,eidiCap=null}){
  const yrs=(years||0)+((months||0)/12);
  const sanavat=salary*yrs;
  const eidiFull=salary*eidiMonths;
  const wd=workDays===null?365:Math.min(365,Math.max(0,workDays));
  let eidi=eidiFull*(wd/365);
  if(eidiCap!==null&&eidiCap>0)eidi=Math.min(eidi,eidiCap);
  return{sanavat,eidi,total:sanavat+eidi};
}
function calcInstallment(p,rPct,n){
  const i=rPct/100/12;
  const pay=i===0?p/n:p*i*Math.pow(1+i,n)/(Math.pow(1+i,n)-1);
  const total=pay*n;
  return{pay,total,profit:total-p,monthlyRate:i};
}
function calcInvoiceTotals(lines,vatPct){
  let sub=0,disc=0;
  const out=lines.map(l=>{
    const qty=+l.qty||0,price=+l.price||0,d=+l.disc||0;
    const line=Math.max(0,qty*price-d);
    if(qty*price>0){sub+=qty*price;disc+=d}
    return{qty,price,disc:d,line};
  });
  const taxable=Math.max(0,sub-disc);
  const vat=taxable*(+vatPct||0)/100;
  return{lines:out,subtotal:sub,discount:disc,taxable,vat,grand:taxable+vat};
}

/* ==================== واحدهای سنتی و تبدیل تومان/ریال ==================== */
const TRAD_UNITS={
  kharvar:{name:'خروار',dim:'weight',g:300000},
  man:{name:'من (تبریز)',dim:'weight',g:3000},
  sir:{name:'سیر',dim:'weight',g:75},
  mesghal:{name:'مثقال',dim:'weight',g:4.6083},
  ghirat:{name:'قیراط',dim:'weight',g:0.2},
  kg:{name:'کیلوگرم',dim:'weight',g:1000},
  gram:{name:'گرم',dim:'weight',g:1},
  toman:{name:'تومان',dim:'money',rial:10},
  rial:{name:'ریال',dim:'money',rial:1}
};
function convertTraditional(value,from,to){
  const f=TRAD_UNITS[from],t=TRAD_UNITS[to];
  if(!f||!t)throw new Error('واحد نامعتبر است.');
  if(f.dim!==t.dim)throw new Error('تبدیل وزن به پول ممکن نیست؛ از یک دسته (وزن یا پول) انتخاب کنید.');
  if(f.dim==='weight')return value*f.g/t.g;
  return value*f.rial/t.rial;
}

/* ماندهٔ مرخصی استحقاقی بر پایهٔ سابقه: annualDays روز در سال (۳۶۵ روز) */
function calcLeaveBalance(annualDays,totalDaysWorked,usedDays=0){
  const accrued=(+annualDays||0)*(+totalDaysWorked||0)/365;
  const remaining=accrued-(+usedDays||0);
  return{accrued,used:+usedDays||0,remaining};
}

/* محاسبهٔ پلکانی: tiers = [{upto: سقف تجمعی, rate: نرخ}]؛ آخری upto: Infinity */
function calcTiered(usage,tiers){
  let total=0,prev=0;const rows=[];
  const u=Math.max(0,+usage||0);
  for(const t of tiers){
    if(u<=prev)break;
    const to=Math.min(u,t.upto);
    const amount=to-prev;
    const cost=amount*(+t.rate||0);
    if(amount>0){rows.push({from:prev,to,amount,rate:+t.rate||0,cost});total+=cost}
    prev=to;
  }
  return{total,rows};
}
