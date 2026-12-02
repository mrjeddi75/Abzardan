/* ============================================================
   ابزارهای جدید — سنوات، مالیات حقوق، اعتبارسنجی، املاک و سلامت
============================================================ */
T('severance-eidi','محاسبه سنوات و عیدی','Severance & Eid Bonus','محاسبه حق سنوات پایان کار و عیدی سالانه طبق قانون کار ایران','util','gift',['سنوات','عیدی','پایان کار','قانون کار','severance','eidi','پاداش'],formTool({live:true,
  fields:[
    {k:'salary',label:'آخرین حقوق ماهانه (مبنا + مزایای مشمول)',v:'',num:true,ph:'مثلاً ۱۵٬۰۰۰٬۰۰۰',unit:'تومان'},
    {k:'years',label:'سابقه کار — سال',v:'1',num:true},
    {k:'months',label:'سابقه کار — ماه اضافه',v:'0',num:true},
    {k:'eidiMonths',label:'ضریب عیدی',opts:[['2','۲ ماه (حداقل قانونی)'],['3','۳ ماه (حداکثر قانونی)']],v:'2'},
    {k:'workDays',label:'روزهای کارکرد در سال جاری',v:'365',num:true,hint:'اگر کل سال را کار کرده‌اید ۳۶۵ بگذارید'},
    {k:'eidiCap',label:'سقف قانونی عیدی سال جاری',v:'',num:true,ph:'اختیاری',unit:'تومان',hint:'هرساله توسط دولت اعلام می‌شود؛ اگر خالی بگذارید محدود نمی‌شود'}
  ],
  compute(v){
    if(v.salary===null)return null;
    if(v.salary<=0)throw new Error('حقوق باید مثبت باشد.');
    const yrs=(v.years||0)+((v.months||0)/12);
    const sanavat=v.salary*yrs;
    const eidiFull=v.salary*parseFloat(v.eidiMonths);
    const wd=v.workDays===null?365:Math.min(365,Math.max(0,v.workDays));
    let eidi=eidiFull*(wd/365);
    if(v.eidiCap!==null&&v.eidiCap>0)eidi=Math.min(eidi,v.eidiCap);
    const total=sanavat+eidi;
    return{
      html:`جمع سنوات و عیدی: ${fmt(total,0)} <span style="font-size:13px;color:var(--muted);font-weight:500">تومان</span>`,
      copy:String(Math.round(total)),
      sub:`سنوات: ${fmt(sanavat,0)} تومان — عیدی: ${fmt(eidi,0)} تومان`,
      table:[['عنوان','مبلغ (تومان)'],['حق سنوات پایان کار',fmt(sanavat,0)],['عیدی (با احتساب سقف/روزهای کارکرد)',fmt(eidi,0)],['جمع کل',fmt(total,0)]],
      hist:`سنوات و عیدی ${v.salary} × ${fmt(yrs,1)} سال ← ${Math.round(total)}`
    };
  }
}),{g:'حق سنوات طبق ماده ۲۴ قانون کار، به ازای هر سال سابقه یک ماه آخرین حقوق است. عیدی طبق ماده ۳ اصلاحی، بین ۲ تا ۳ ماه آخرین حقوق و مشمول سقف سالانه‌ای است که دولت اعلام می‌کند — این عدد را در فیلد سقف وارد کنید تا محاسبه دقیق‌تر شود. این محاسبه تقریبی است و ارقام نهایی را واحد منابع انسانی مشخص می‌کند.',x:'حقوق ۱۵ میلیونی با ۳ سال سابقه ← سنوات ۴۵ میلیون + عیدی (۲ ماه) ۳۰ میلیون'});

T('salary-tax','محاسبه مالیات حقوق','Salary Income Tax','محاسبه مالیات پلکانی حقوق ماهانه با سقف معافیت قابل‌ویرایش','util','banknote',['مالیات حقوق','مالیات دستمزد','معافیت مالیاتی','salary tax','مالیات بر درآمد'],formTool({live:true,
  fields:[
    {k:'salary',label:'حقوق و مزایای ماهانه مشمول',v:'',num:true,ph:'مثلاً ۳۰٬۰۰۰٬۰۰۰',unit:'تومان'},
    {k:'exemption',label:'سقف معافیت ماهانه',v:'24000000',num:true,unit:'تومان',hint:'طبق قانون بودجه سال جاری — در صورت تغییر قانون، این عدد را اصلاح کنید'}
  ],
  compute(v){
    if(v.salary===null||v.exemption===null)return null;
    if(v.salary<0||v.exemption<0)throw new Error('مقادیر باید مثبت باشند.');
    let remaining=Math.max(0,v.salary-v.exemption);
    const bands=[[1,10],[1,15],[2,20],[2,25],[Infinity,30]];
    let tax=0;const rows=[];
    for(const[mult,rate] of bands){
      if(remaining<=0)break;
      const bandSize=mult===Infinity?remaining:v.exemption*mult;
      const amt=Math.min(remaining,bandSize);
      const t=amt*rate/100;
      tax+=t;remaining-=amt;
      if(amt>0)rows.push([`${faD(rate)}٪`,fmt(amt,0),fmt(t,0)]);
    }
    const net=v.salary-tax;
    return{
      html:`مالیات ماهانه: ${fmt(tax,0)} <span style="font-size:13px;color:var(--muted);font-weight:500">تومان</span>`,
      copy:String(Math.round(tax)),
      sub:`حقوق خالص پس از مالیات: ${fmt(net,0)} تومان`,
      table:[['نرخ پلکان','مبلغ مشمول','مالیات پلکان'],...rows,['—','جمع مالیات',fmt(tax,0)]],
      hist:`مالیات حقوق ${v.salary} ← ${Math.round(tax)}`
    };
  }
}),{g:'اگر حقوق کمتر از سقف معافیت باشد، مالیاتی تعلق نمی‌گیرد. مازاد بر معافیت به‌صورت پلکانی (۱۰ تا ۳۰٪) محاسبه می‌شود. نرخ‌ها و سقف معافیت هرساله توسط قانون بودجه تغییر می‌کند؛ برای دقت کامل، عدد سقف معافیت را با آخرین اعلام سازمان امور مالیاتی تطبیق دهید.',x:'حقوق ۳۰ میلیون با سقف معافیت ۲۴ میلیون ← مالیات فقط روی ۶ میلیون مازاد محاسبه می‌شود'});

T('national-id-check','اعتبارسنجی کد ملی','National ID Validator','بررسی صحت کد ملی ۱۰ رقمی ایران با الگوریتم رسمی ثبت‌احوال','util','contact',['کد ملی','اعتبارسنجی کد ملی','national id','شماره ملی'],formTool({live:true,
  fields:[{k:'nid',label:'کد ملی',v:'',ph:'مثلاً ۰۴۹۹۳۷۰۸۹۹',full:true}],
  compute(v){
    const raw=enD(v.nid||'').replace(/\D/g,'');
    if(!raw)return null;
    if(raw.length!==10)throw new Error('کد ملی باید دقیقاً ۱۰ رقم باشد.');
    if(/^(\d)\1{9}$/.test(raw))throw new Error('کد ملی نامعتبر است (تکرار یک رقم).');
    const digits=raw.split('').map(Number);
    const check=digits[9];
    let sum=0;
    for(let i=0;i<9;i++)sum+=digits[i]*(10-i);
    const rem=sum%11;
    const valid=rem<2?check===rem:check===(11-rem);
    if(!valid)throw new Error('کد ملی نامعتبر است (رقم کنترلی مطابقت ندارد).');
    return{
      html:`✓ کد ملی معتبر است`,
      copy:raw,
      sub:`کد وارد‌شده: ${faD(raw)}`,
      hist:`اعتبارسنجی کد ملی ${raw}: معتبر`
    };
  }
}),{g:'کد ملی ۱۰ رقمی را وارد کنید؛ رقم آخر بر اساس الگوریتم رسمی سازمان ثبت‌احوال (پیمانه ۱۱) بررسی می‌شود. این ابزار فقط صحت ساختاری کد را می‌سنجد و مالکیت یا فعال‌بودن آن را تأیید نمی‌کند.',x:'۰۴۹۹۳۷۰۸۹۹ ← بررسی رقم کنترلی'});

T('sheba-check','اعتبارسنجی شماره شبا','Sheba (IBAN) Validator','بررسی صحت ساختار شماره شبای ایران با استاندارد بین‌المللی IBAN','util','credit-card',['شبا','شماره شبا','iban','اعتبارسنجی شبا'],formTool({live:true,
  fields:[{k:'sheba',label:'شماره شبا',v:'',ph:'IR820540102680020817909002',full:true}],
  compute(v){
    let raw=enD(v.sheba||'').toUpperCase().replace(/[\s-]/g,'');
    if(!raw)return null;
    if(!raw.startsWith('IR'))raw='IR'+raw.replace(/^IR/,'');
    if(!/^IR\d{24}$/.test(raw))throw new Error('فرمت شبا نامعتبر است؛ باید IR و سپس ۲۴ رقم باشد.');
    const bankCode=raw.slice(4,7);
    const rearranged=raw.slice(4)+raw.slice(0,4);
    const numeric=rearranged.split('').map(c=>/[A-Z]/.test(c)?(c.charCodeAt(0)-55):c).join('');
    let rem=0;
    for(let i=0;i<numeric.length;i++)rem=(rem*10+Number(numeric[i]))%97;
    const valid=rem===1;
    if(!valid)throw new Error('ساختار شبا نامعتبر است (رقم کنترلی مطابقت ندارد).');
    return{
      html:`✓ ساختار شبا معتبر است`,
      copy:raw,
      sub:`کد بانک استخراج‌شده: ${faD(bankCode)}`,
      table:[['بخش','مقدار'],['کد کشور','IR'],['رقم کنترلی',raw.slice(2,4)],['کد بانک (۳ رقم)',bankCode],['شماره حساب پایه',raw.slice(7)]],
      hist:`اعتبارسنجی شبا ${raw}: معتبر`
    };
  }
}),{g:'شماره شبا با الگوریتم بین‌المللی ISO 7064 (Mod-97) بررسی می‌شود. کد سه‌رقمی بانک استخراج می‌شود اما نام بانک نمایش داده نمی‌شود چون این کدها گاه بر اثر ادغام بانک‌ها تغییر می‌کنند؛ کد استخراج‌شده را با بانک مقصد مطابقت دهید. این ابزار فقط ساختار را می‌سنجد، فعال‌بودن حساب را تأیید نمی‌کند.',x:'IR820540102680020817909002 ← بررسی صحت و استخراج کد بانک'});

T('rent-deposit-convert','تبدیل رهن به اجاره','Rent/Deposit Converter','تبدیل بخشی از ودیعه مسکن به اجاره ماهانه و برعکس','util','home',['رهن به اجاره','تبدیل ودیعه','اجاره','رهن','مسکن'],formTool({live:true,
  fields:[
    {k:'amount',label:'مبلغی که می‌خواهید تبدیل کنید',v:'',num:true,ph:'مثلاً ۱۰۰٬۰۰۰٬۰۰۰',unit:'تومان'},
    {k:'rate',label:'نرخ تبدیل ماهانه',v:'3',num:true,unit:'٪',hint:'نرخ رایج بازار؛ بسته به توافق طرفین و اعلام سالانه متفاوت است — عدد را ویرایش کنید'}
  ],
  compute(v){
    if(v.amount===null||v.rate===null)return null;
    if(v.amount<=0)throw new Error('مبلغ باید مثبت باشد.');
    const monthly=v.amount*v.rate/100;
    return{
      html:`اجاره معادل: ${fmt(monthly,0)} <span style="font-size:13px;color:var(--muted);font-weight:500">تومان در ماه</span>`,
      copy:String(Math.round(monthly)),
      sub:`یعنی هر ${fmt(v.amount,0)} تومان ودیعه ≈ ${fmt(monthly,0)} تومان اجاره ماهانه`,
      table:[['مبلغ ودیعه',fmt(v.amount,0)+' تومان'],['نرخ تبدیل ماهانه',fmt(v.rate,1)+'٪'],['اجاره معادل',fmt(monthly,0)+' تومان در ماه']],
      hist:`تبدیل رهن ${v.amount} با نرخ ${v.rate}٪ ← ${Math.round(monthly)}`
    };
  }
}),{g:'برای تبدیل بخشی از رهن به اجاره (یا برعکس)، مبلغ موردنظر و نرخ تبدیل ماهانه توافق‌شده را وارد کنید. این نرخ ثابت قانونی نیست و هرساله/در هر معامله متفاوت است؛ قبل از قرارداد با نرخ روز بازار یا اعلام اتحادیه مشاوران املاک تطبیق دهید.',x:'۱۰۰ میلیون تبدیل با نرخ ۳٪ ← ۳ میلیون تومان اجاره اضافه در ماه'});

T('mehrieh-value','محاسبه مهریه به نرخ روز','Mehrieh Current Value','محاسبه ارزش روز مهریه بر اساس تعداد سکه و قیمت روز','util','gem',['مهریه','نرخ روز مهریه','سکه بهار آزادی','mehrieh'],formTool({live:true,
  fields:[
    {k:'coins',label:'تعداد سکه بهار آزادی',v:'',num:true,ph:'مثلاً ۲۵۰'},
    {k:'coinPrice',label:'قیمت هر سکه (امروز)',v:'',num:true,ph:'قیمت روز را وارد کنید',unit:'تومان'},
    {k:'cash',label:'مبلغ نقدی مهریه (غیر از سکه)',v:'',num:true,ph:'اختیاری',unit:'تومان'}
  ],
  compute(v){
    if(v.coins===null||v.coinPrice===null)return null;
    if(v.coins<0||v.coinPrice<0)throw new Error('مقادیر باید مثبت باشند.');
    const coinsValue=v.coins*v.coinPrice;
    const total=coinsValue+(v.cash||0);
    return{
      html:`ارزش کل مهریه: ${fmt(total,0)} <span style="font-size:13px;color:var(--muted);font-weight:500">تومان</span>`,
      copy:String(Math.round(total)),
      sub:`ارزش سکه‌ها: ${fmt(coinsValue,0)} تومان`,
      table:[['بخش','مبلغ (تومان)'],['ارزش سکه‌ها',fmt(coinsValue,0)],['مبلغ نقدی',fmt(v.cash||0,0)],['جمع کل',fmt(total,0)]],
      hist:`مهریه ${v.coins} سکه × ${v.coinPrice} ← ${Math.round(total)}`
    };
  }
}),{g:'تعداد سکه مندرج در عقدنامه و قیمت روز هر سکه (طلا) را وارد کنید تا ارزش روز مهریه محاسبه شود. قیمت سکه بابت نوسان بازار، روزانه در سایت‌های معتبر طلا و ارز قابل مشاهده است.',x:'۲۵۰ سکه × ۵۰ میلیون تومان ← ۱۲٬۵۰۰٬۰۰۰٬۰۰۰ تومان'});

T('realestate-commission','محاسبه کمیسیون املاک','Real Estate Commission','محاسبه حق کمیسیون مشاور املاک در معاملات خرید/فروش و رهن/اجاره','util','key-round',['کمیسیون املاک','حق کمیسیون','مشاور املاک','commission'],formTool({live:true,
  fields:[
    {k:'mode',label:'نوع معامله',opts:[['sale','خرید و فروش'],['rent','رهن و اجاره']],full:true},
    {k:'price',label:'مبلغ معامله (قیمت ملک یا رهن)',v:'',num:true,unit:'تومان'},
    {k:'rentMonthly',label:'اجاره ماهانه (فقط حالت رهن/اجاره)',v:'',num:true,ph:'اختیاری',unit:'تومان',hint:'اگر معامله رهن کامل است، اجارهٔ معادل رهن را وارد کنید تا کمیسیون درست حساب شود'},
    {k:'rateSale',label:'نرخ کمیسیون فروش (هر طرف)',v:'0.5',num:true,unit:'٪'},
    {k:'rateRent',label:'نرخ کمیسیون اجاره (از یک ماه اجاره، هر طرف)',v:'25',num:true,unit:'٪'}
  ],
  compute(v){
    if(v.mode==='sale'){
      if(v.price===null)return null;
      const each=v.price*(v.rateSale||0)/100;
      return{
        html:`کمیسیون هر طرف: ${fmt(each,0)} <span style="font-size:13px;color:var(--muted);font-weight:500">تومان</span>`,
        copy:String(Math.round(each)),
        sub:`جمع کمیسیون (خریدار + فروشنده): ${fmt(each*2,0)} تومان`,
        table:[['طرف','کمیسیون (تومان)'],['خریدار',fmt(each,0)],['فروشنده',fmt(each,0)],['جمع',fmt(each*2,0)]],
        hist:`کمیسیون فروش ${v.price} ← ${Math.round(each)} هر طرف`
      };
    }
    if(v.rentMonthly===null)return null;
    const each=v.rentMonthly*(v.rateRent||0)/100;
    return{
      html:`کمیسیون هر طرف: ${fmt(each,0)} <span style="font-size:13px;color:var(--muted);font-weight:500">تومان</span>`,
      copy:String(Math.round(each)),
      sub:`جمع کمیسیون (موجر + مستأجر): ${fmt(each*2,0)} تومان`,
      table:[['طرف','کمیسیون (تومان)'],['مستأجر',fmt(each,0)],['موجر',fmt(each,0)],['جمع',fmt(each*2,0)]],
      hist:`کمیسیون اجاره ${v.rentMonthly} ← ${Math.round(each)} هر طرف`
    };
  }
}),{g:'نرخ‌های پیش‌فرض (۰٫۵٪ برای خرید و فروش، ۲۵٪ از یک ماه اجاره برای رهن و اجاره) رایج‌ترین نرخ‌های مصوب اتحادیهٔ مشاوران املاک است، اما ممکن است بر اساس شهر یا مبلغ معامله متفاوت باشد — قبل از قرارداد با بنگاه تطبیق دهید.',x:'رهن با اجاره ۵ میلیونی ← کمیسیون هر طرف ۱٬۲۵۰٬۰۰۰ تومان'});

T('diya-fraction','محاسبه دیه','Diya (Blood Money) Calculator','تبدیل کسر دیه به مبلغ تومانی بر اساس دیه کامل سال جاری','util','scale',['دیه','ارش','دیه کامل','diya'],formTool({live:true,
  fields:[
    {k:'full',label:'مبلغ دیه کامل سال جاری',v:'',num:true,ph:'طبق اعلام سالانه قوه قضاییه',unit:'تومان'},
    {k:'frac',label:'کسر دیه (طبق حکم یا نظر کارشناس)',opts:[['1','کامل (۱)'],['0.5','نصف (۱/۲)'],['0.3333','ثلث (۱/۳)'],['0.25','ربع (۱/۴)'],['0.2','خمس (۱/۵)'],['0.1','عشر (۱/۱۰)'],['custom','مقدار دلخواه (٪)']]},
    {k:'customPct',label:'درصد دلخواه',v:'',num:true,unit:'٪',ph:'فقط اگر «مقدار دلخواه» را انتخاب کردید'}
  ],
  compute(v){
    if(v.full===null)return null;
    if(v.full<=0)throw new Error('مبلغ دیه کامل باید مثبت باشد.');
    let ratio;
    if(v.frac==='custom'){
      if(v.customPct===null)return null;
      ratio=v.customPct/100;
    }else ratio=parseFloat(v.frac);
    const amount=v.full*ratio;
    return{
      html:`مبلغ محاسبه‌شده: ${fmt(amount,0)} <span style="font-size:13px;color:var(--muted);font-weight:500">تومان</span>`,
      copy:String(Math.round(amount)),
      sub:`معادل ${fmt(ratio*100,2)}٪ از دیه کامل`,
      table:[['دیه کامل',fmt(v.full,0)+' تومان'],['کسر مورد نظر',fmt(ratio*100,2)+'٪'],['مبلغ نهایی',fmt(amount,0)+' تومان']],
      hist:`دیه ${fmt(ratio*100,0)}٪ از ${v.full} ← ${Math.round(amount)}`
    };
  }
}),{g:'مبلغ «دیه کامل» را طبق آخرین اعلام سالانه قوه قضاییه وارد کنید و کسر مشخص‌شده در حکم دادگاه یا نظر کارشناس پزشکی‌قانونی را انتخاب کنید. تعیین کسر دقیق برای هر نوع آسیب، موضوعی تخصصی و حقوقی است و باید توسط پزشکی قانونی یا وکیل مشخص شود؛ این ابزار فقط محاسبهٔ ریاضی کسر به مبلغ را انجام می‌دهد.',x:'دیه کامل ۱٬۲۰۰٬۰۰۰٬۰۰۰ با کسر ۱/۲ ← ۶۰۰٬۰۰۰٬۰۰۰ تومان'});
