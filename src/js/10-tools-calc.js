/* ============================================================
   ابزارها — محاسباتی
============================================================ */
T('calculator','ماشین‌حساب','Calculator','ماشین حساب با ظاهر واقعی، کیبورد، درصد، ریشه و تاریخچه','calc','calculator',['calculator','ماشین حساب','حسابگر','calc'],function(root,t){
  root.innerHTML=`<div class="fade">
    <div class="calc">
      <div class="calc-screen">
        <div class="calc-expr" data-expr>&nbsp;</div>
        <div class="calc-val" data-val>0</div>
      </div>
      <div class="calc-grid">
        <button class="danger" data-act="c" aria-label="پاک کردن">C</button>
        <button data-act="back" aria-label="حذف رقم آخر">⌫</button>
        <button data-act="sqrt" aria-label="جذر">√</button>
        <button class="op" data-op="/" aria-label="تقسیم">÷</button>
        <button data-d="7">7</button><button data-d="8">8</button><button data-d="9">9</button>
        <button class="op" data-op="*" aria-label="ضرب">×</button>
        <button data-d="4">4</button><button data-d="5">5</button><button data-d="6">6</button>
        <button class="op" data-op="-" aria-label="تفریق">−</button>
        <button data-d="1">1</button><button data-d="2">2</button><button data-d="3">3</button>
        <button class="op" data-op="+" aria-label="جمع">+</button>
        <button data-act="pct" aria-label="درصد">%</button>
        <button data-d="0">0</button>
        <button data-act="dot" aria-label="ممیز">.</button>
        <button class="eq" data-act="eq" aria-label="نتیجه">=</button>
      </div>
    </div>
    <p class="fhint" style="text-align:center;margin-top:12px">با کیبورد هم کار می‌کند: اعداد، ‎+ − * /‎، Enter (نتیجه)، Backspace و Esc (پاک)</p>
    <div class="hist" data-hist></div>
  </div>`;
  const valEl=$('[data-val]',root),exprEl=$('[data-expr]',root);
  let cur='0',acc=null,op=null,justEq=false,freshNum=false;
  const OPS={'+':(a,b)=>a+b,'-':(a,b)=>a-b,'*':(a,b)=>a*b,'/':(a,b)=>a/b};
  const SYM={'+':'+','-':'−','*':'×','/':'÷'};
  const fmtNum=n=>{
    if(typeof n!=='number'||isNaN(n)||!isFinite(n))return 'خطا';
    return String(+n.toPrecision(12));
  };
  function display(){valEl.textContent=cur}
  function setExpr(html){exprEl.innerHTML=html||'&nbsp;'}
  function fresh(){cur='0';acc=null;op=null;justEq=false;freshNum=false;setExpr('')}
  function err(msg){fresh();setExpr(`<span style="color:var(--err)">${msg}</span>`)}
  function digit(d){
    if(justEq)fresh();
    if(freshNum){cur='0';freshNum=false}
    if(cur==='0')cur=d;
    else if(cur.replace('-','').replace('.','').length<15)cur+=d;
    display();
  }
  function dot(){
    if(justEq)fresh();
    if(freshNum){cur='0';freshNum=false}
    if(!cur.includes('.'))cur+='.';
    display();
  }
  function applyOp(next){
    const v=parseFloat(cur);
    if(op!==null&&!freshNum&&!justEq){
      if(op==='/'&&v===0)return err('تقسیم بر صفر ممکن نیست');
      acc=OPS[op](acc,v);
    }else if(op===null||justEq){
      acc=v;
    }
    op=next;justEq=false;freshNum=true;
    cur=fmtNum(acc);display();
    setExpr(`${fmtNum(acc)} ${SYM[next]}`);
  }
  function equals(){
    if(op===null||acc===null){justEq=true;freshNum=false;return}
    const a=acc,v=parseFloat(cur);
    if(op==='/'&&v===0)return err('تقسیم بر صفر ممکن نیست');
    const res=OPS[op](a,v);
    const line=`${fmtNum(a)} ${SYM[op]} ${fmtNum(v)} = ${fmtNum(res)}`;
    setExpr(`${fmtNum(a)} ${SYM[op]} ${fmtNum(v)} =`);
    cur=fmtNum(res);acc=null;op=null;justEq=true;freshNum=false;
    display();
    addHist(t.id,line);renderHist();
  }
  function pct(){
    const v=parseFloat(cur);
    cur=fmtNum(op!==null&&acc!==null&&!freshNum?acc*v/100:v/100);
    justEq=false;freshNum=false;display();
  }
  function sqroot(){
    const v=parseFloat(cur);
    if(v<0)return err('ریشه عدد منفی تعریف نشده است');
    cur=fmtNum(Math.sqrt(v));justEq=false;freshNum=false;display();
  }
  function back(){
    if(justEq){justEq=false;setExpr('')}
    if(freshNum)return;
    cur=cur.length>1?cur.slice(0,-1):'0';
    if(cur==='-'||cur==='')cur='0';
    display();
  }
  function renderHist(){
    const box=$('[data-hist]',root),h=getHist(t.id);
    if(!h.length){box.innerHTML='';return}
    box.innerHTML=`<h3>${ic('history')} تاریخچه محاسبات</h3><ul>${h.map(x=>`<li><span class="mono">${esc(x)}</span><button data-hc aria-label="کپی">${ic('copy')}</button></li>`).join('')}</ul><div class="pactions" style="margin-top:10px"><button class="btn sm danger" data-hclear>${ic('trash-2')} پاک کردن</button></div>`;
    $$('[data-hc]',box).forEach((b,i)=>b.addEventListener('click',()=>copyText(h[i])));
    $('[data-hclear]',box).addEventListener('click',()=>{store.set('hist:'+t.id,[]);renderHist()});
    refreshIcons();
  }
  $$('[data-d]',root).forEach(b=>b.addEventListener('click',()=>digit(b.dataset.d)));
  $$('[data-op]',root).forEach(b=>b.addEventListener('click',()=>applyOp(b.dataset.op)));
  $$('[data-act]',root).forEach(b=>b.addEventListener('click',()=>{
    const a=b.dataset.act;
    if(a==='eq')equals();else if(a==='c')fresh();else if(a==='back')back();
    else if(a==='dot')dot();else if(a==='pct')pct();else if(a==='sqrt')sqroot();
  }));
  function onKey(e){
    if(!document.body.contains(root)){document.removeEventListener('keydown',onKey);return}
    if(e.target.matches('input,textarea,select'))return;
    const so=$('#soverlay');
    if(so&&!so.hidden)return;
    if(e.key>='0'&&e.key<='9')digit(e.key);
    else if(e.key==='.')dot();
    else if(e.key==='+'||e.key==='-'||e.key==='*'||e.key==='/')applyOp(e.key);
    else if(e.key==='Enter'||e.key==='='){e.preventDefault();equals()}
    else if(e.key==='Backspace')back();
    else if(e.key==='Escape')fresh();
    else if(e.key==='%')pct();
  }
  document.addEventListener('keydown',onKey);
  renderHist();
},{g:'با دکمه‌ها یا کیبورد کار کنید. بعد از هر عملگر، عدد جدید به‌صورت مستقل وارد می‌شود. دکمه ٪ وقتی عملگری در جریان است درصد همان عدد را از جمع/تفریق حساب می‌کند (مثلاً ۲۰۰ + ۱۰٪ = ۲۲۰). √ جذر می‌گیرد و C همه‌چیز را صفر می‌کند.',x:'۱۲ + ۷ = ۱۹ — ۲۰۰ + ۱۰٪ = ۲۲۰ — √۱۴۴ = ۱۲',faq:[['تاریخچه کجا ذخیره می‌شود؟','فقط در حافظه مرورگر خودتان (localStorage) و هرگز به سروری ارسال نمی‌شود.'],['اگر دو عملگر پشت سر هم بزنم؟','فقط عملگر آخر جایگزین می‌شود؛ مثل ماشین‌حساب‌های واقعی.']]});

T('percentage','محاسبه درصد','Percentage Calculator','سه حالت محاسبه درصد: از کل، سهم از کل و تغییر درصدی','calc','percent',['percent','درصد','percentage'],formTool({live:true,
  fields:[
    {k:'mode',label:'حالت محاسبه',opts:[['1','چند درصد از یک عدد است؟'],['2','یک عدد چند درصدِ عدد دیگر است؟'],['3','تغییر از عددی به عدد دیگر چند درصد است؟']],full:true},
    {k:'a',label:'عدد اول',v:'',num:true,ph:'مثلاً ۱۵۰',hint:'حالت ۱: درصد — حالت ۲ و ۳: مقدار موردنظر'},
    {k:'b',label:'عدد دوم',v:'',num:true,ph:'مثلاً ۴۰۰',hint:'حالت ۱: عدد — حالت ۲ و ۳: کل / مقدار اولیه'}
  ],
  compute(v){
    if(v.a===null||v.b===null)return null;
    if(v.mode==='1'){
      const r=v.b/100*v.a;
      return{html:`${fmt(r)}`,copy:String(r),sub:`${fmt(v.b)}٪ از ${fmt(v.a)}`,hist:`${v.b}% از ${v.a} = ${r}`};
    }
    if(v.mode==='2'){
      if(v.b===0)throw new Error('عدد دوم نمی‌تواند صفر باشد.');
      const r=v.a/v.b*100;
      return{html:`${fmt(r)}٪`,copy:String(r),sub:`${fmt(v.a)} نسبت به ${fmt(v.b)}`,hist:`${v.a} از ${v.b} = ${r}%`};
    }
    if(v.b===0)throw new Error('مقدار اولیه نمی‌تواند صفر باشد.');
    const r=(v.a-v.b)/v.b*100;
    return{html:`${r>0?'+':''}${fmt(r)}٪`,copy:String(r),sub:r>0?'افزایش نسبت به مقدار اولیه':(r<0?'کاهش نسبت به مقدار اولیه':'بدون تغییر'),hist:`${v.b}→${v.a} = ${r}%`};
  }
}),{g:'حالت دلخواه را انتخاب و دو عدد را وارد کنید؛ نتیجه زنده به‌روز می‌شود.',x:'حالت ۱: ۱۵٪ از ۴۰۰ = ۶۰'});

T('bmi','محاسبه BMI','BMI Calculator','محاسبه شاخص توده بدنی و تعیین محدوده وزن سالم','calc','heart-pulse',['bmi','وزن','چاقی','تناسب اندام'],formTool({live:true,
  fields:[
    {k:'h',label:'قد',v:'',num:true,ph:'مثلاً ۱۷۵',unit:'سانتی‌متر'},
    {k:'w',label:'وزن',v:'',num:true,ph:'مثلاً ۷۰',unit:'کیلوگرم'}
  ],
  extraHTML:`<div class="bmi-bar" data-bmibar hidden><i style="background:#e8c268"></i><i style="background:#79b791"></i><i style="background:#e09a6a"></i><i style="background:#d9776e"></i><span class="pin" data-pin></span></div>
  <div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--muted);margin-top:5px" data-bmilbl hidden><span>کم‌وزن</span><span>نرمال</span><span>اضافه‌وزن</span><span>چاقی</span></div>`,
  compute(v,root){
    const bar=$('[data-bmibar]',root),lbl=$('[data-bmilbl]',root),pin=$('[data-pin]',root);
    const hideBar=()=>{if(bar)bar.hidden=true;if(lbl)lbl.hidden=true};
    if(v.h===null||v.w===null){hideBar();return null}
    if(v.h<50||v.h>250)throw new Error('قد بین ۵۰ تا ۲۵۰ سانتی‌متر معتبر است.');
    if(v.w<10||v.w>400)throw new Error('وزن واردشده معتبر نیست.');
    const bmi=v.w/Math.pow(v.h/100,2);
    const cat=bmi<18.5?['کم‌وزن','#b7791f']:(bmi<25?['وزن نرمال','var(--acc)']:(bmi<30?['اضافه‌وزن','#c05a2e']:['چاقی','var(--err)']));
    const lo=18.5*Math.pow(v.h/100,2),hi=24.9*Math.pow(v.h/100,2);
    if(bar&&lbl&&pin){bar.hidden=false;lbl.hidden=false;pin.style.left=Math.max(0,Math.min(100,(bmi-14)/(36-14)*100))+'%'}
    return{
      html:`${fmt(bmi,1)} <span style="color:${cat[1]};font-size:15px">${cat[0]}</span>`,
      copy:String(+bmi.toFixed(1)),
      sub:`محدوده وزن سالم برای قد شما: ${fmt(lo,1)} تا ${fmt(hi,1)} کیلوگرم`,
      table:[['شاخص','مقدار'],['BMI شما',fmt(bmi,1)],['وضعیت',cat[0]],['وزن سالم',`${fmt(lo,1)} – ${fmt(hi,1)} کیلوگرم`]],
      hist:`BMI ${+bmi.toFixed(1)} (${v.w}kg/${v.h}cm)`
    };
  },
  onReset(root){
    const bar=$('[data-bmibar]',root),lbl=$('[data-bmilbl]',root);
    if(bar)bar.hidden=true;if(lbl)lbl.hidden=true;
  }
}),{g:'قد و وزن را وارد کنید؛ شاخص BMI و بازه وزن سالم نمایش داده می‌شود.',x:'قد ۱۷۵ و وزن ۷۰ → BMI = ۲۲٫۹ (نرمال)',faq:[['BMI چیست؟','شاخص توده بدنی = وزن (کیلوگرم) تقسیم بر مجذور قد (متر). عدد بین ۱۸٫۵ تا ۲۵ نشان‌دهنده وزن نرمال است.'],['برای ورزشکاران دقیق است؟','خیر؛ چون عضله بیشتر از چربی سنگین است، BMI ممکن است در ورزشکاران به‌اشتباه بالا نمایش داده شود.']]});

T('bank-profit','محاسبه سود بانکی','Bank Interest','محاسبه سود ساده و مرکب سپرده بانکی با نرخ و دوره دلخواه','calc','landmark',['سود','سپرده','bank','interest'],formTool({live:true,
  fields:[
    {k:'p',label:'مبلغ سپرده',v:'',num:true,ph:'مثلاً ۱۰۰٬۰۰۰٬۰۰۰',unit:'تومان'},
    {k:'r',label:'نرخ سود سالانه',v:'20',num:true,unit:'٪'},
    {k:'t',label:'مدت',v:'12',num:true,unit:'ماه'},
    {k:'type',label:'نوع سود',opts:[['simple','ساده (بدون ترکیب)'],['m','مرکب ماهانه'],['q','مرکب سه‌ماهه'],['y','مرکب سالانه']],full:true}
  ],
  compute(v){
    if(v.p===null||v.r===null||v.t===null)return null;
    if(v.p<=0||v.r<0||v.t<=0)throw new Error('مقادیر باید مثبت باشند.');
    const yrs=v.t/12;let F;
    if(v.type==='simple')F=v.p*(1+v.r/100*yrs);
    else{const m={m:12,q:4,y:1}[v.type];F=v.p*Math.pow(1+v.r/(100*m),m*yrs)}
    const profit=F-v.p;
    return{
      html:`سود: ${fmt(profit,0)} تومان`,copy:String(Math.round(profit)),
      sub:`مانده نهایی: ${fmt(F,0)} تومان`,
      table:[['عنوان','مبلغ (تومان)'],['اصل',fmt(v.p,0)],['سود کل',fmt(profit,0)],['مانده نهایی',fmt(F,0)]],
      hist:`سود ${v.p} با ${v.r}٪ → ${Math.round(profit)}`
    };
  }
}),{g:'مبلغ، نرخ سالانه و مدت را وارد کنید. در سود مرکب، سود هر دوره به اصل اضافه و در دوره بعد روی آن سود محاسبه می‌شود.',x:'۱۰۰ میلیون با نرخ ۲۰٪ ساده برای ۱۲ ماه → سود ۲۰ میلیون'});

T('age','محاسبه سن','Age Calculator','محاسبه دقیق سن بر اساس تاریخ تولد شمسی','calc','cake',['سن','تولد','age','سال'],formTool({live:true,
  fields:[{k:'b',label:'تاریخ تولد (شمسی)',v:'',ph:'۱۳۷۰/۰۵/۱۲',hint:'سال/ماه/روز',full:true}],
  compute(v){
    const b=parseJ(v.b||'');
    if(!b)return null;
    const td=todayJ();
    if(j2d(b.jy,b.jm,b.jd)>j2d(td.jy,td.jm,td.jd))throw new Error('تاریخ تولد نمی‌تواند در آینده باشد.');
    const a=jdiff(b.jy,b.jm,b.jd,td.jy,td.jm,td.jd);
    let nextJ={jy:td.jy,jm:b.jm,jd:b.jd};
    if(j2d(nextJ.jy,nextJ.jm,nextJ.jd)<j2d(td.jy,td.jm,td.jd))nextJ.jy++;
    const daysLeft=j2d(nextJ.jy,nextJ.jm,nextJ.jd)-j2d(td.jy,td.jm,td.jd);
    return{
      html:`${faD(a.y)} سال و ${faD(a.m)} ماه و ${faD(a.d)} روز`,
      copy:`${a.y} سال ${a.m} ماه ${a.d} روز`,
      sub:`متولد ${weekdayFaOf(b.jy,b.jm,b.jd)} — ${fmtJ(b)}`,
      table:[['سن دقیق',`${faD(a.y)} سال، ${faD(a.m)} ماه، ${faD(a.d)} روز`],['روز تولد',weekdayFaOf(b.jy,b.jm,b.jd)],['کل روزهای زندگی',fmt(a.total,0)],['تولد بعدی',daysLeft===0?'امروز است!':`${faD(daysLeft)} روز دیگر (${weekdayFaOf(nextJ.jy,nextJ.jm,nextJ.jd)})`]],
      hist:`سن از ${v.b}: ${a.y} سال`
    };
  }
}),{g:'تاریخ تولدتان را به شمسی وارد کنید (مثلاً ۱۳۷۰/۰۵/۱۲).',x:'۱۳۷۰/۰۵/۱۲ → سن دقیق تا امروز + روز هفته تولد'});
