/* ============================================================
   ابزارهای جدید — سنوات، مالیات حقوق، اعتبارسنجی، املاک و سلامت
============================================================ */
T('severance-eidi','محاسبه سنوات و عیدی','Severance & Eid Bonus','محاسبه حق سنوات پایان کار و عیدی سالانه طبق قانون کار ایران','fin','gift',['سنوات','عیدی','پایان کار','قانون کار','severance','eidi','پاداش'],formTool({live:true,
  fields:[
    {k:'year',label:'سال مالی',opts:FISCAL_OPTS(),v:String(FISCAL_LATEST),hint:'سقف عیدی سالانه از جدول سالانه پر می‌شود و قابل ویرایش است'},
    {k:'salary',label:'آخرین حقوق ماهانه (مبنا + مزایای مشمول)',v:'',num:true,ph:'مثلاً ۱۵٬۰۰۰٬۰۰۰',unit:'تومان'},
    {k:'years',label:'سابقه کار — سال',v:'1',num:true},
    {k:'months',label:'سابقه کار — ماه اضافه',v:'0',num:true},
    {k:'eidiMonths',label:'ضریب عیدی',opts:[['2','۲ ماه (حداقل قانونی)'],['3','۳ ماه (حداکثر قانونی)']],v:'2'},
    {k:'workDays',label:'روزهای کارکرد در سال جاری',v:'365',num:true,hint:'اگر کل سال را کار کرده‌اید ۳۶۵ بگذارید'},
    {k:'eidiCap',label:'سقف قانونی عیدی سال جاری',v:String(fiscalYear(FISCAL_LATEST).eidiCap),num:true,ph:'اختیاری',unit:'تومان',hint:'با تغییر سال مالی خودکار عوض می‌شود؛ خالی بگذارید تا بدون سقف حساب شود'}
  ],
  onField(k,val,root){
    if(k==='year'){
      const el=$('[data-k="eidiCap"]',root);
      if(el&&FISCAL_YEARS[+val])el.value=String(fiscalYear(+val).eidiCap);
    }
  },
  compute(v){
    if(v.salary===null)return null;
    if(v.salary<=0)throw new Error('حقوق باید مثبت باشد.');
    const yrs=(v.years||0)+((v.months||0)/12);
    const k=calcSeveranceEidi({salary:v.salary,years:v.years||0,months:v.months||0,eidiMonths:parseFloat(v.eidiMonths),workDays:v.workDays,eidiCap:v.eidiCap});
    const sanavat=k.sanavat,eidi=k.eidi,total=k.total;
    return{
      html:`جمع سنوات و عیدی: ${fmt(total,0)} <span style="font-size:13px;color:var(--muted);font-weight:500">تومان</span>`,
      copy:String(Math.round(total)),
      sub:`سنوات: ${fmt(sanavat,0)} تومان — عیدی: ${fmt(eidi,0)} تومان — سال مالی ${faD(v.year||FISCAL_LATEST)}`,
      table:[['عنوان','مبلغ (تومان)'],['حق سنوات پایان کار',fmt(sanavat,0)],['عیدی (با احتساب سقف/روزهای کارکرد)',fmt(eidi,0)],['جمع کل',fmt(total,0)]],
      hist:`سنوات و عیدی ${v.salary} × ${fmt(yrs,1)} سال ← ${Math.round(total)}`
    };
  }
}),{g:'حق سنوات طبق ماده ۲۴ قانون کار، به ازای هر سال سابقه یک ماه آخرین حقوق است. عیدی طبق ماده ۳ اصلاحی، بین ۲ تا ۳ ماه آخرین حقوق و مشمول سقف سالانه‌ای است که دولت اعلام می‌کند — این عدد را در فیلد سقف وارد کنید تا محاسبه دقیق‌تر شود. این محاسبه تقریبی است و ارقام نهایی را واحد منابع انسانی مشخص می‌کند.',x:'حقوق ۱۵ میلیونی با ۳ سال سابقه ← سنوات ۴۵ میلیون + عیدی (۲ ماه) ۳۰ میلیون'});

T('salary-tax','محاسبه مالیات حقوق','Salary Income Tax','محاسبه مالیات پلکانی حقوق ماهانه با سقف معافیت قابل‌ویرایش','fin','banknote',['مالیات حقوق','مالیات دستمزد','معافیت مالیاتی','salary tax','مالیات بر درآمد'],formTool({live:true,
  fields:[
    {k:'year',label:'سال مالی',opts:FISCAL_OPTS(),v:String(FISCAL_LATEST),full:true,hint:'سقف معافیت ماهانه از جدول سالانه پر می‌شود و قابل ویرایش است'},
    {k:'salary',label:'حقوق و مزایای ماهانه مشمول',v:'',num:true,ph:'مثلاً ۳۰٬۰۰۰٬۰۰۰',unit:'تومان'},
    {k:'exemption',label:'سقف معافیت ماهانه',v:String(fiscalYear(FISCAL_LATEST).exemption),num:true,unit:'تومان',hint:'طبق قانون بودجه همان سال — در صورت تغییر قانون، این عدد را اصلاح کنید'}
  ],
  onField(k,val,root){
    if(k==='year'){
      const el=$('[data-k="exemption"]',root);
      if(el&&FISCAL_YEARS[+val])el.value=String(fiscalYear(+val).exemption);
    }
  },
  compute(v){
    if(v.salary===null||v.exemption===null)return null;
    if(v.salary<0||v.exemption<0)throw new Error('مقادیر باید مثبت باشند.');
    const kt=calcSalaryTax(v.salary,v.exemption);
    const tax=kt.tax,net=kt.net;
    const rows=kt.rows.map(r=>[`${faD(r.rate)}٪`,fmt(r.amt,0),fmt(r.tax,0)]);
    return{
      html:`مالیات ماهانه: ${fmt(tax,0)} <span style="font-size:13px;color:var(--muted);font-weight:500">تومان</span>`,
      copy:String(Math.round(tax)),
      sub:`حقوق خالص پس از مالیات: ${fmt(net,0)} تومان — سال مالی ${faD(v.year||FISCAL_LATEST)}`,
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

T('rent-deposit-convert','تبدیل رهن به اجاره','Rent/Deposit Converter','تبدیل بخشی از ودیعه مسکن به اجاره ماهانه و برعکس','fin','home',['رهن به اجاره','تبدیل ودیعه','اجاره','رهن','مسکن'],formTool({live:true,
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

T('mehrieh-value','محاسبه مهریه به نرخ روز','Mehrieh Current Value','محاسبه ارزش روز مهریه بر اساس تعداد سکه و قیمت روز','fin','gem',['مهریه','نرخ روز مهریه','سکه بهار آزادی','mehrieh'],formTool({live:true,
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

T('realestate-commission','محاسبه کمیسیون املاک','Real Estate Commission','محاسبه حق کمیسیون مشاور املاک در معاملات خرید/فروش و رهن/اجاره','fin','key-round',['کمیسیون املاک','حق کمیسیون','مشاور املاک','commission'],formTool({live:true,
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

T('diya-fraction','محاسبه دیه','Diya (Blood Money) Calculator','تبدیل کسر دیه به مبلغ تومانی بر اساس دیه کامل سال جاری','fin','scale',['دیه','ارش','دیه کامل','diya'],formTool({live:true,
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

const CARD_BINS={
  '603799':'بانک ملی ایران','603770':'بانک کشاورزی','639217':'بانک کشاورزی','603769':'بانک صادرات ایران',
  '610433':'بانک ملت','610430':'بانک ملت','991020':'بانک ملت','627353':'بانک تجارت','585983':'بانک تجارت',
  '603700':'بانک سپه','589210':'بانک سپه','589463':'بانک رفاه کارگران','628023':'بانک مسکن',
  '502229':'بانک پاسارگاد','627488':'بانک پاسارگاد','639347':'بانک پاسارگاد','627412':'بانک اقتصاد نوین',
  '621986':'بانک سامان','622106':'بانک پارسیان','627884':'بانک پارسیان','639194':'بانک پارسیان',
  '627760':'پست بانک ایران','627893':'بانک کارآفرین','639346':'بانک سینا','504706':'بانک شهر',
  '502938':'بانک دی','627961':'بانک صنعت و معدن','606373':'بانک قرض‌الحسنه مهر ایران',
  '636214':'بانک آینده','505785':'بانک ایران زمین','627648':'بانک توسعه صادرات ایران'
};
const luhnOk=d=>{
  let sum=0;
  for(let i=0;i<d.length;i++){
    let n=Number(d[d.length-1-i]);
    if(i%2===1){n*=2;if(n>9)n-=9}
    sum+=n;
  }
  return sum%10===0;
};

T('bank-card-check','اعتبارسنجی کارت بانکی','Bank Card Validator','بررسی صحت شماره کارت ۱۶ رقمی با الگوریتم لان و تشخیص بانک از روی پیش‌شماره','util','credit-card',['کارت بانکی','شماره کارت','اعتبارسنجی کارت','luhn','bank card'],formTool({live:true,
  fields:[{k:'card',label:'شماره کارت ۱۶ رقمی',v:'',ph:'مثلاً ۶۱۰۴ ۳۳۷۰ ۱۲۳۴ ۵۶۷۸',full:true}],
  compute(v){
    const raw=enD(v.card||'').replace(/[\s-]/g,'');
    if(!raw)return null;
    if(!/^\d+$/.test(raw))throw new Error('شماره کارت فقط باید رقم باشد.');
    if(raw.length!==16)throw new Error('شماره کارت باید دقیقاً ۱۶ رقم باشد.');
    const bank=CARD_BINS[raw.slice(0,6)]||null;
    if(!luhnOk(raw))throw new Error('شماره کارت نامعتبر است (الگوریتم لان مطابقت ندارد).'+(bank?` پیش‌شماره مربوط به ${bank} است.`:''));
    const pretty=raw.replace(/(\d{4})(?=\d)/g,'$1 ');
    return{
      html:`✓ شماره کارت معتبر است`,
      copy:raw,
      sub:bank?`بانک: ${bank} — پیش‌شماره: ${faD(raw.slice(0,6))}`:`بانک برای پیش‌شمارهٔ ${faD(raw.slice(0,6))} در فهرست ما شناخته نشد`,
      table:[['شماره کارت',faD(pretty)],['بانک (از پیش‌شماره)',bank||'نامشخص'],['پیش‌شماره (۶ رقم)',faD(raw.slice(0,6))],['الگوریتم لان','معتبر']],
      hist:`اعتبارسنجی کارت ${raw}: معتبر${bank?' ('+bank+')':''}`
    };
  }
}),{g:'شماره کارت ۱۶ رقمی را (با یا بدون فاصله) وارد کنید؛ صحت آن با الگوریتم لان بررسی می‌شود و بانک از روی ۶ رقم اول تشخیص داده می‌شود. این ابزار فقط صحت ساختاری کارت را می‌سنجد و وجود حساب یا اعتبار کارت را تأیید نمی‌کند. فهرست پیش‌شماره‌ها ممکن است با ادغام بانک‌ها تغییر کند.',x:'۶۱۰۴ ۳۳۷۰ ۰۰۰۰ ۰۰۰۴ ← الگوریتم لان و بانک ملت'});

const MOBILE_OPS=[
  {name:'همراه اول',prefixes:['0910','0911','0912','0913','0914','0915','0916','0917','0918','0919','0990','0991']},
  {name:'ایرانسل',prefixes:['0901','0902','0903','0904','0905','0930','0933','0935','0936','0937','0938','0939','0941']},
  {name:'رایتل',prefixes:['0920','0921','0922','0923']}
];
T('mobile-operator','تشخیص اپراتور و پیش‌شماره موبایل','Mobile Operator Lookup','تشخیص اپراتور (همراه اول، ایرانسل، رایتل) و پیش‌شمارهٔ شماره موبایل ایران','util','contact',['اپراتور','پیش‌شماره','موبایل','همراه اول','ایرانسل','رایتل','همراه'],formTool({live:true,
  fields:[{k:'mobile',label:'شماره موبایل',v:'',ph:'۰۹۱۲۱۲۳۴۵۶۷',full:true}],
  compute(v){
    let raw=enD(v.mobile||'').replace(/[\s\-()]/g,'');
    if(!raw)return null;
    raw=raw.replace(/^(\+?98|0098)/,'0');
    if(/^9\d{9}$/.test(raw))raw='0'+raw;
    if(!/^09\d{9}$/.test(raw))throw new Error('شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.');
    const pre=raw.slice(0,4);
    const op=MOBILE_OPS.find(o=>o.prefixes.includes(pre));
    return{
      html:`${op?op.name:'اپراتور نامشخص'} <span style="font-size:13px;color:var(--muted);font-weight:500">— پیش‌شماره ${faD(pre)}</span>`,
      copy:raw,
      sub:`شمارهٔ واردشده: ${faD(raw)}`,
      table:[['اپراتور',op?op.name:'نامشخص'],['پیش‌شماره (۴ رقم)',faD(pre)],['شمارهٔ ۳ رقمی اپراتور',faD(raw.slice(0,3))],['تعداد ارقام',faD(raw.length)]],
      hist:`موبایل ${raw}: ${op?op.name:'نامشخص'}`
    };
  }
}),{g:'شماره موبایل را با یا بدون ۰ و +۹۸ وارد کنید؛ اپراتور و پیش‌شمارهٔ ۴ رقمی نمایش داده می‌شود. فهرست پیش‌شماره‌ها بر اساس محدوده‌های رایج همراه اول، ایرانسل و رایتل است؛ پیش‌شماره‌های تازه‌تر ممکن است به‌روزرسانی لازم داشته باشند.',x:'۰۹۱۲۱۲۳۴۵۶۷ ← همراه اول، پیش‌شماره ۰۹۱۲'});

T('traditional-units','مبدل واحدهای سنتی و تومان/ریال','Traditional Units & Toman/Rial','تبدیل من، سیر، خروار، مثقال و قیراط به کیلوگرم/گرم و تبدیل تومان به ریال','util','scale',['واحد سنتی','من','سیر','خروار','مثقال','قیراط','تومان','ریال','تبدیل واحد'],formTool({live:true,
  fields:[
    {k:'v',label:'مقدار',v:'1',num:true,ph:'مثلاً ۲'},
    {k:'from',label:'از واحد',opts:Object.entries(TRAD_UNITS).map(([k,u])=>[k,u.name]),v:'man'},
    {k:'to',label:'به واحد',opts:Object.entries(TRAD_UNITS).map(([k,u])=>[k,u.name]),v:'kg'},
    {k:'money',label:'مبلغ پول (برای تبدیل تومان/ریال)',v:'',num:true,unit:'تومان',hint:'این فیلد جداگانه تومان را به ریال و برعکس نشان می‌دهد'}
  ],
  compute(v){
    if(v.v===null)return null;
    if(v.v<0)throw new Error('مقدار نمی‌تواند منفی باشد.');
    const f=TRAD_UNITS[v.from],t=TRAD_UNITS[v.to];
    if(!f||!t)return null;
    const out=convertTraditional(v.v,v.from,v.to);
    const rows=Object.entries(TRAD_UNITS).filter(([k,u])=>u.dim===f.dim).map(([k,u])=>[u.name,fmt(convertTraditional(v.v,v.from,k),4)]);
    const moneyOut=v.money!==null&&v.money>=0?[['تومان',fmt(v.money,0)+' تومان'],['ریال',fmt(v.money*10,0)+' ریال']]:null;
    const subs=[];
    if(moneyOut)subs.push(`${fmt(v.money,0)} تومان = ${fmt(v.money*10,0)} ریال`);
    return{
      html:`${fmt(out,4)} <span style="font-size:13px;color:var(--muted);font-weight:500">${t.name}</span>`,
      copy:`${v.v} ${f.name} = ${+out.toPrecision(10)} ${t.name}`,
      sub:subs.join(' — ')||`${fmt(v.v,4)} ${f.name} = ${fmt(out,4)} ${t.name}`,
      table:[['واحد','مقدار بر حسب آن واحد'],...rows,...(moneyOut?[['—','—'],...moneyOut]:[])],
      hist:`${v.v} ${v.from} → ${+out.toPrecision(10)} ${v.to}`
    };
  }
}),{g:'واحد را انتخاب کنید و مقدار را بنویسید؛ جدول همهٔ واحدهای همان دسته را نشان می‌دهد. تعریف‌های استفاده‌شده: من تبریز = ۳ کیلوگرم، سیر = ۷۵ گرم، خروار = ۱۰۰ من (۳۰۰ کیلوگرم)، مثقال = ۴٫۶۰۸۳ گرم، قیراط = ۰٫۲ گرم و ۱ تومان = ۱۰ ریال. در بازارهای محلی، «من» و «سیر» در شهرها کمی متفاوت‌اند؛ اگر قرارداد شما تعریف دیگری دارد همان را مبنا بگیرید.',x:'۱ خروار = ۳۰۰ کیلوگرم؛ ۱۰۰٬۰۰۰ تومان = ۱٬۰۰۰٬۰۰۰ ریال'});

function addJalaliYears(d,n){
  let jy=d.jy+n,jm=d.jm,jd=d.jd;
  if(jm===12&&jd===30&&jMonthLen(jy,12)<30)jd=29;
  return{jy,jm,jd};
}
T('retirement-leave','بازنشستگی و مرخصی','Retirement & Leave Balance','محاسبهٔ تاریخ بازنشستگی (۳۰ سال سابقه یا ۶۰ سال سن) و ماندهٔ مرخصی استحقاقی بر پایهٔ تاریخ استخدام','fin','calendar-days',['بازنشستگی','مرخصی','مرخصی استحقاقی','سابقه کار','سنوات','retirement','leave'],formTool({live:true,
  fields:[
    {k:'hire',label:'تاریخ استخدام (شمسی)',v:'',ph:'۱۳۹۵/۰۱/۰۱',hint:'سال/ماه/روز'},
    {k:'birth',label:'تاریخ تولد (شمسی — اختیاری)',v:'',ph:'۱۳۶۵/۰۵/۱۰',hint:'برای بررسی شرط ۶۰ سال سن'},
    {k:'annualLeave',label:'سهمیهٔ مرخصی استحقاقی سالانه',v:'26',num:true,unit:'روز کاری',hint:'طبق قانون کار: ۲۶ روز کاری در سال (۳۰ روز با جمعه‌ها)'},
    {k:'usedLeave',label:'مرخصی استفاده‌شده تا امروز',v:'0',num:true,unit:'روز کاری'}
  ],
  compute(v){
    const hire=parseJ(v.hire||'');
    if(!hire)return null;
    const td=todayJ();
    const hd=j2d(hire.jy,hire.jm,hire.jd),tday=j2d(td.jy,td.jm,td.jd);
    if(hd>tday)throw new Error('تاریخ استخدام نمی‌تواند در آینده باشد.');
    const svc=jdiff(hire.jy,hire.jm,hire.jd,td.jy,td.jm,td.jd);
    const r30=addJalaliYears(hire,30),r30d=j2d(r30.jy,r30.jm,r30.jd)-tday;
    let birth=null,r60=null,r60d=null,ageNow=null;
    if(v.birth&&String(v.birth).trim()){
      birth=parseJ(v.birth);
      if(!birth)throw new Error('تاریخ تولد معتبر نیست (مثال: ۱۳۶۵/۰۵/۱۰).');
      if(j2d(birth.jy,birth.jm,birth.jd)>tday)throw new Error('تاریخ تولد نمی‌تواند در آینده باشد.');
      ageNow=jdiff(birth.jy,birth.jm,birth.jd,td.jy,td.jm,td.jd);
      r60=addJalaliYears(birth,60);r60d=j2d(r60.jy,r60.jm,r60.jd)-tday;
    }
    let earliest=r30,earliestLabel='۳۰ سال سابقه';
    if(r60&&j2d(r60.jy,r60.jm,r60.jd)<j2d(r30.jy,r30.jm,r30.jd)){earliest=r60;earliestLabel='۶۰ سال سن'}
    const earliestD=j2d(earliest.jy,earliest.jm,earliest.jd)-tday;
    const annual=v.annualLeave===null?26:Math.max(0,v.annualLeave);
    const used=v.usedLeave===null?0:Math.max(0,v.usedLeave);
    const lb=calcLeaveBalance(annual,tday-hd+1,used);
    const daysTxt=d=>d>0?`${faD(d)} روز دیگر`:(d===0?'همین امروز':`${faD(-d)} روز گذشته`);
    const rows=[['سابقهٔ فعلی',`${faD(svc.y)} سال و ${faD(svc.m)} ماه و ${faD(svc.d)} روز`],['تاریخ رسیدن به ۳۰ سال سابقه',`${fmtJ(r30)} (${daysTxt(r30d)})`]];
    if(birth){
      rows.push(['تاریخ تولد',`${fmtJ(birth)} (سن فعلی: ${faD(ageNow.y)} سال)`]);
      rows.push(['تاریخ ۶۰ سالگی',`${fmtJ(r60)} (${daysTxt(r60d)})`]);
    }
    rows.push(['زودترین زمان بازنشستگی',`${fmtJ(earliest)} — شرط ${earliestLabel} (${daysTxt(earliestD)})`]);
    rows.push(['مرخصی انباشته تا امروز',`${fmt(lb.accrued,1)} روز کاری`],['مرخصی استفاده‌شده',`${fmt(used,1)} روز کاری`],['ماندهٔ مرخصی استحقاقی',`${fmt(lb.remaining,1)} روز کاری`]);
    return{
      html:`بازنشستگی با ۳۰ سال سابقه: ${fmtJ(r30)}`,
      copy:`از ${fmtJ(hire)} — بازنشستگی ۳۰ سال سابقه: ${fmtJ(r30)}${r60?' / ۶۰ سالگی: '+fmtJ(r60):''} — مانده مرخصی: ${faD(Math.round(lb.remaining))} روز`,
      sub:`${daysTxt(r30d)} تا ۳۰ سال سابقه — ماندهٔ مرخصی: ${fmt(lb.remaining,1)} روز کاری${lb.remaining<0?' (بیش از سهمیه استفاده شده)':''}`,
      table:[['عنوان','مقدار'],...rows],
      hist:`بازنشستگی از ${v.hire}: ${fmtJ(r30)} — مرخصی ${Math.round(lb.remaining)} روز`
    };
  }
}),{g:'تاریخ استخدام (و در صورت داشتن، تاریخ تولد) را شمسی وارد کنید؛ سابقهٔ فعلی، تاریخ رسیدن به ۳۰ سال سابقه، تاریخ ۶۰ سالگی و زودترین زمان بازنشستگی محاسبه می‌شود. ماندهٔ مرخصی از ابتدای استخدام با سهمیهٔ سالانه (پیش‌فرض ۲۶ روز کاری) منهای مرخصی استفاده‌شده به‌دست می‌آید. شرایط بازنشستگی برای بانوان، مشاغل سخت و زیان‌آور و قوانین خاص متفاوت است؛ این ابزار راهنمای تقریبی است و برای تصمیم اداری باید با واحد منابع انسانی و قوانین جاری تطبیق شود.',x:'استخدام ۱۳۹۵/۰۱/۰۱ و تولد ۱۳۶۵/۰۵/۱۰ ← تاریخ‌های بازنشستگی و ماندهٔ مرخصی'});

T('utility-tiers','برق و گاز پلکانی خانگی','Tiered Electricity & Gas Bill','محاسبهٔ پلکانی قبض برق و گاز خانگی با نرخ‌های پیش‌فرض قابل ویرایش','fin','zap',['قبض برق','قبض گاز','برق پلکانی','گاز پلکانی','تعرفه برق','تعرفه گاز','utility'],formTool({live:true,
  fields:[
    {k:'kind',label:'نوع قبض',opts:[['elec','برق خانگی'],['gas','گاز خانگی']],full:true},
    {k:'usage',label:'مصرف ماهانه (کیلووات‌ساعت برای برق / مترمکعب برای گاز)',v:'',num:true,ph:'مثلاً ۲۵۰',full:true},
    {k:'e1',label:'برق — پله ۱ (۰ تا ۱۰۰)',v:'140',num:true,unit:'تومان/کیلووات‌ساعت'},
    {k:'e2',label:'برق — پله ۲ (۱۰۱ تا ۲۰۰)',v:'162',num:true,unit:'تومان/کیلووات‌ساعت'},
    {k:'e3',label:'برق — پله ۳ (۲۰۱ تا ۳۰۰)',v:'210',num:true,unit:'تومان/کیلووات‌ساعت'},
    {k:'e4',label:'برق — پله ۴ (۳۰۱ تا ۴۰۰)',v:'300',num:true,unit:'تومان/کیلووات‌ساعت'},
    {k:'e5',label:'برق — پله ۵ (۴۰۱ تا ۵۰۰)',v:'500',num:true,unit:'تومان/کیلووات‌ساعت'},
    {k:'e6',label:'برق — پله ۶ (بیش از ۵۰۰)',v:'800',num:true,unit:'تومان/کیلووات‌ساعت'},
    {k:'g1',label:'گاز — پله ۱ (۰ تا ۶۵)',v:'305',num:true,unit:'تومان/مترمکعب'},
    {k:'g2',label:'گاز — پله ۲ (۶۶ تا ۱۳۰)',v:'915',num:true,unit:'تومان/مترمکعب'},
    {k:'g3',label:'گاز — پله ۳ (۱۳۱ تا ۱۹۵)',v:'3600',num:true,unit:'تومان/مترمکعب'},
    {k:'g4',label:'گاز — پله ۴ (بیش از ۱۹۵)',v:'30000',num:true,unit:'تومان/مترمکعب'}
  ],
  compute(v){
    if(v.usage===null)return null;
    if(v.usage<0)throw new Error('مصرف نمی‌تواند منفی باشد.');
    const isElec=v.kind!=='gas';
    const tiers=isElec
      ? [{upto:100,rate:v.e1},{upto:200,rate:v.e2},{upto:300,rate:v.e3},{upto:400,rate:v.e4},{upto:500,rate:v.e5},{upto:Infinity,rate:v.e6}]
      : [{upto:65,rate:v.g1},{upto:130,rate:v.g2},{upto:195,rate:v.g3},{upto:Infinity,rate:v.g4}];
    const r=calcTiered(v.usage,tiers);
    const unit=isElec?'کیلووات‌ساعت':'مترمکعب';
    const rows=r.rows.map((x,i)=>[faD(i+1),`${faD(x.from+1)} تا ${isFinite(x.to)?faD(x.to):'بیشتر'}`,`${fmt(x.amount,1)} ${unit}`,fmt(x.rate,0),fmt(x.cost,0)]);
    return{
      html:`${fmt(r.total,0)} <span style="font-size:13px;color:var(--muted);font-weight:500">تومان (تقریبی)</span>`,
      copy:String(Math.round(r.total)),
      sub:`مصرف ${fmt(v.usage,1)} ${unit} — میانگین هر واحد: ${fmt(v.usage>0?r.total/v.usage:0,0)} تومان (${isElec?'برق خانگی':'گاز خانگی'})`,
      table:[['پله','بازه','مصرف','نرخ (تومان)','هزینه (تومان)'],...rows,['—','—','جمع','—',fmt(r.total,0)]],
      hist:`${isElec?'برق':'گاز'} ${v.usage} ${unit} ← ${Math.round(r.total)} تومان`
    };
  }
}),{g:'نوع قبض (برق یا گاز) و مصرف ماهانه را وارد کنید؛ هزینه به‌صورت پلکانی محاسبه و جدول هر پله نشان داده می‌شود. نرخ‌های پیش‌فرض تقریبی و قابل ویرایش‌اند (برق: نرخ‌های تقریبی خانگی ۱۴۰۴؛ گاز: پله‌های ۳۰۵، ۹۱۵، ۳٬۶۰۰ و ۳۰٬۰۰۰ تومان زمستان ۱۴۰۵ با مرزهای الگوی مصرف ۶۵/۱۳۰/۱۹۵ مترمکعب). این مبلغ تقریبی است و شامل آبونمان، عوارض، مالیات بر ارزش افزوده، تفاوت ساعات اوج/کم‌باری و تعرفه‌های اقلیمی یا سالانه نیست؛ تعرفه‌ها هرساله تغییر می‌کنند و باید با آخرین اعلامهای شرکت توانیر و شرکت ملی گاز تطبیق داده شوند.',x:'برق ۲۵۰ کیلووات‌ساعت با نرخ‌های پیش‌فرض ← ۴۰٬۷۰۰ تومان'});
