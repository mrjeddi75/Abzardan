T('bmr-calculator','محاسبه متابولیسم پایه (BMR)','BMR Calculator','محاسبه انرژی مصرفی پایه بدن و نیاز کالری روزانه','calc','flame',['bmr','متابولیسم','کالری روزانه','tdee','سوخت‌وساز'],formTool({live:true,
  fields:[
    {k:'gender',label:'جنسیت',opts:[['m','مرد'],['f','زن']],full:true},
    {k:'age',label:'سن',v:'',num:true,unit:'سال'},
    {k:'height',label:'قد',v:'',num:true,unit:'سانتی‌متر'},
    {k:'weight',label:'وزن',v:'',num:true,unit:'کیلوگرم'},
    {k:'activity',label:'سطح فعالیت روزانه',opts:[['1.2','کم‌تحرک (بدون ورزش)'],['1.375','فعالیت سبک (۱-۳ روز در هفته)'],['1.55','فعالیت متوسط (۳-۵ روز در هفته)'],['1.725','فعالیت زیاد (۶-۷ روز در هفته)'],['1.9','فعالیت خیلی زیاد (ورزش سنگین/شغل بدنی)']],full:true}
  ],
  compute(v){
    if(v.age===null||v.height===null||v.weight===null)return null;
    if(v.age<=0||v.height<=0||v.weight<=0)throw new Error('مقادیر باید مثبت باشند.');
    const base=10*v.weight+6.25*v.height-5*v.age+(v.gender==='m'?5:-161);
    const tdee=base*parseFloat(v.activity);
    return{
      html:`متابولیسم پایه: ${fmt(base,0)} <span style="font-size:13px;color:var(--muted);font-weight:500">کیلوکالری در روز</span>`,
      copy:String(Math.round(base)),
      sub:`نیاز کالری روزانه با فعالیت شما (TDEE): ${fmt(tdee,0)} کیلوکالری`,
      table:[['شاخص','مقدار'],['متابولیسم پایه (BMR)',fmt(base,0)+' کیلوکالری'],['نیاز روزانه با فعالیت (TDEE)',fmt(tdee,0)+' کیلوکالری']],
      hist:`BMR: ${Math.round(base)} — TDEE: ${Math.round(tdee)}`
    };
  }
}),{g:'BMR انرژی‌ای است که بدن شما فقط برای زنده‌ماندن (بدون هیچ فعالیتی) در روز می‌سوزاند؛ با فرمول استاندارد Mifflin-St Jeor محاسبه می‌شود. TDEE با ضرب آن در ضریب فعالیت، تقریبی از نیاز کالری روزانه شماست. این عدد صرفاً اطلاعاتی است، نه توصیه رژیم غذایی.',x:'مرد ۳۰ ساله، ۱۸۰cm، ۸۰kg ← BMR ≈ ۱۷۸۰ کیلوکالری'});

T('pregnancy-calculator','محاسبه دوران بارداری','Pregnancy Calculator','تخمین تاریخ زایمان و هفته بارداری بر اساس تاریخ شمسی','calc','baby',['بارداری','تاریخ زایمان','هفته بارداری','pregnancy'],formTool({live:true,
  fields:[{k:'lmp',label:'تاریخ اولین روز آخرین پریود (شمسی)',v:'',ph:'۱۴۰۴/۰۱/۱۵',full:true}],
  compute(v){
    const lmp=parseJ(v.lmp||'');
    if(!lmp)return null;
    const td=todayJ();
    const lmpAbs=j2d(lmp.jy,lmp.jm,lmp.jd);
    const todayAbs=j2d(td.jy,td.jm,td.jd);
    const dayCount=todayAbs-lmpAbs;
    if(dayCount<0)throw new Error('تاریخ آخرین پریود نمی‌تواند در آینده باشد.');
    if(dayCount>300)throw new Error('این تاریخ بیش از حد در گذشته است؛ بارداری معمولی حدود ۴۰ هفته (۲۸۰ روز) است.');
    const due=d2j(lmpAbs+280);
    const week=Math.floor(dayCount/7),dayInWeek=dayCount%7;
    const trimester=week<13?'سه‌ماههٔ اول':week<27?'سه‌ماههٔ دوم':'سه‌ماههٔ سوم';
    const daysLeft=Math.max(0,280-dayCount);
    return{
      html:`هفته ${faD(week)} و ${faD(dayInWeek)} روز`,
      copy:`هفته ${week}+${dayInWeek}`,
      sub:`${trimester} — تاریخ تقریبی زایمان: ${fmtJ(due)}`,
      table:[['هفته و روز بارداری',`${faD(week)} هفته و ${faD(dayInWeek)} روز`],['سه‌ماهه',trimester],['تاریخ تقریبی زایمان',fmtJ(due)],['روزهای باقی‌مانده',daysLeft===0?'در محدودهٔ زایمان':faD(daysLeft)+' روز']],
      hist:`بارداری از ${v.lmp}: هفته ${week}`
    };
  }
}),{g:'تاریخ شمسی اولین روز آخرین پریود را وارد کنید؛ بر مبنای قاعدهٔ استاندارد ۲۸۰ روزه (۴۰ هفته) تاریخ تقریبی زایمان و هفتهٔ فعلی بارداری محاسبه می‌شود. این فقط یک تخمین آماری است، نه تشخیص پزشکی؛ برای پیگیری دقیق بارداری حتماً به پزشک مراجعه کنید.',x:'آخرین پریود ۱۴۰۴/۰۱/۱۵ ← هفته بارداری و تاریخ تقریبی زایمان'});


