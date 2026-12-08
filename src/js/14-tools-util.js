/* ============================================================
   کاربردی
============================================================ */
T('dang-calculator','تقسیم هزینه گروهی (دنگ)','Split Expenses','هر نفر چقدر خرج کرده؟ سهم هر نفر و اینکه چه کسی به چه کسی چقدر بدهکار است','util','users',['دنگ','تقسیم هزینه','خرج','سهم','بدهکار','بستانکار','سفر','dang','split'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div data-people></div>
    <div class="pactions">
      <button type="button" class="btn ghost sm" data-add>${ic('plus')} افزودن نفر</button>
      <button type="button" class="btn ghost sm" data-reset>${ic('rotate-ccw')} بازنشانی</button>
    </div>
    <div class="res idle" data-res hidden></div>
  </div></div>`;
  const box=$('[data-people]',root),res=$('[data-res]',root);
  let people=[{name:'',paid:'',share:'1'},{name:'',paid:'',share:'1'}];

  function build(){
    box.innerHTML=people.map((p,i)=>`<div class="dg-row2" data-p="${i}">
      <div class="fld name"><label for="dgN${i}">نام نفر ${faD(i+1)}</label><input id="dgN${i}" data-f="name" data-i="${i}" value="${esc(p.name)}" placeholder="مثلاً علی" autocomplete="off"></div>
      <div class="fld paid"><label for="dgP${i}">پرداخت کرده</label><div class="in"><input id="dgP${i}" data-f="paid" data-i="${i}" inputmode="decimal" value="${esc(p.paid)}" placeholder="۰"><span>تومان</span></div></div>
      <div class="fld share"><label for="dgS${i}">وزن سهم</label><input id="dgS${i}" data-f="share" data-i="${i}" inputmode="decimal" value="${esc(p.share)}" placeholder="۱"></div>
      <button type="button" class="btn ghost sm dg-rm2" data-rm="${i}" aria-label="حذف نفر ${faD(i+1)}">${ic('trash-2')}</button>
    </div>`).join('');
    $$('[data-f]',box).forEach(el=>el.addEventListener('input',()=>{people[+el.dataset.i][el.dataset.f]=el.value;calc()}));
    $$('[data-rm]',box).forEach(b=>b.addEventListener('click',()=>{
      people.splice(+b.dataset.rm,1);
      if(people.length<1)people.push({name:'',paid:'',share:'1'});
      build();calc();
    }));
    refreshIcons();
  }

  function calc(){
    const valid=people.map(p=>({name:(p.name||'').trim(),
      paid:pnum(p.paid)||0,
      share:pnum(p.share)===null?1:pnum(p.share)}))
      .filter((p,i)=>p.name||p.paid>0||people[i].share!=='1');
    const total=valid.reduce((a,p)=>a+p.paid,0);
    if(valid.length<2){
      res.hidden=false;res.className='res idle';
      res.innerHTML=`<div class="res-body" style="color:var(--muted);font-size:13.5px;font-weight:500">حداقل نام دو نفر را وارد کنید.</div>`;
      return;
    }
    if(valid.some(p=>!p.name)){
      res.hidden=false;res.className='res idle';
      res.innerHTML=`<div class="res-body" style="color:var(--muted);font-size:13.5px;font-weight:500">برای همه نفرات نام بنویسید.</div>`;
      return;
    }
    if(valid.some(p=>p.share<0)){
      res.hidden=false;res.className='res err';res.innerHTML=`<div class="res-body">وزن سهم نمی‌تواند منفی باشد.</div>`;return;
    }
    const sumW=valid.reduce((a,p)=>a+p.share,0);
    if(sumW<=0){res.hidden=false;res.className='res err';res.innerHTML=`<div class="res-body">مجموع وزن سهم‌ها باید بیشتر از صفر باشد.</div>`;return}
    if(total<=0){
      res.hidden=false;res.className='res idle';
      res.innerHTML=`<div class="res-body" style="color:var(--muted);font-size:13.5px;font-weight:500">مبلغ پرداختی هر نفر را وارد کنید.</div>`;
      return;
    }
    const fair=valid.map(p=>total*p.share/sumW);
    const bal=valid.map((p,i)=>p.paid-fair[i]);
    const cred=[],debt=[];
    bal.forEach((b,i)=>{if(b>0.5)cred.push({i,a:b});else if(b<-0.5)debt.push({i,a:-b})});
    cred.sort((x,y)=>y.a-x.a);debt.sort((x,y)=>y.a-x.a);
    const tx=[];let ci=0,di=0;
    while(ci<cred.length&&di<debt.length){
      const m=Math.min(cred[ci].a,debt[di].a);
      if(Math.round(m)>=1)tx.push([debt[di].i,cred[ci].i,m]);
      cred[ci].a-=m;debt[di].a-=m;
      if(cred[ci].a<0.5)ci++;if(debt[di].a<0.5)di++;
    }
    const perUnit=(()=>{
      const u=total/sumW;
      return valid.every(p=>p.share===1)?`سهم هر نفر: ${fmt(u,0)} تومان`:`هر واحد وزن سهم: ${fmt(u,0)} تومان`;
    })();
    const lines=[`جمع هزینه: ${total} تومان`,...tx.map(([d,c,a])=>`${valid[d].name} ← ${valid[c].name}: ${Math.round(a)} تومان`)];
    res.hidden=false;res.className='res ok';
    res.innerHTML=`<div class="res-head"><span>نتیجه</span><div class="res-actions"><button type="button" class="btn sm ghost" data-copy>${ic('copy')} کپی</button></div></div>
      <div class="res-body">جمع کل: ${fmt(total,0)} <span style="font-size:13px;color:var(--muted);font-weight:500">تومان</span></div>
      <div class="sub">${perUnit} · سرانه: ${fmt(total/valid.length,0)} تومان</div>
      <table class="tbl"><thead><tr><th>نام</th><th>پرداخت‌شده</th><th>سهم او</th><th>تراز</th></tr></thead><tbody>${valid.map((p,i)=>`<tr><td>${esc(p.name)}</td><td>${fmt(p.paid,0)}</td><td>${fmt(fair[i],0)}</td><td style="color:${bal[i]>=0.5?'var(--acc)':bal[i]<=-0.5?'var(--err)':'inherit'}">${bal[i]>=0.5?'طلبکار '+fmt(bal[i],0):bal[i]<=-0.5?'بدهکار '+fmt(-bal[i],0):'تسویه'}</td></tr>`).join('')}</tbody></table>
      <div class="sub" style="margin-top:12px;font-weight:700">${tx.length?'برای تسویه:':'همه تسویه‌اند؛ پرداختی لازم نیست.'}</div>
      ${tx.length?`<ul class="dg-tx">${tx.map(([d,c,a])=>`<li><b>${esc(valid[d].name)}</b> باید <b>${fmt(a,0)}</b> تومان به <b>${esc(valid[c].name)}</b> بدهد</li>`).join('')}</ul>`:''}`;
    $('[data-copy]',res).addEventListener('click',()=>copyText(lines.join('\n')));
    refreshIcons();
  }

  $('[data-add]',root).addEventListener('click',()=>{
    people.push({name:'',paid:'',share:'1'});build();calc();
    const inputs=$$('[data-f="name"]',box);if(inputs.length)inputs[inputs.length-1].focus();
  });
  $('[data-reset]',root).addEventListener('click',()=>{
    people=[{name:'',paid:'',share:'1'},{name:'',paid:'',share:'1'}];build();res.hidden=true;
  });
  build();res.hidden=true;
},{g:'برای هر نفر یک ردیف بسازید و مبلغی که پرداخت کرده را بنویسید؛ سهم مساوی بین همه تقسیم می‌شود و در پایین می‌بینید چه کسی به چه کسی چقدر بدهکار است. اگر سهم کسی برابر نیست (مثلاً یک زوج)، وزن سهمش را عوض کنید؛ پیش‌فرض ۱ است و وزن ۲ یعنی دو برابر سهم.',x:'علی ۹۰۰ هزار و رضا ۳۰۰ هزار خرج می‌کند و مریم صفر ← هر نفر ۴۰۰ هزار؛ مریم ۴۰۰ و رضا ۱۰۰ هزار به علی می‌دهد'});


T('fuel-consumption','محاسبه مصرف و هزینه بنزین','Fuel Consumption','از لیتر و کیلومتر، مصرف خودرو (لیتر در ۱۰۰km) و هزینه هر کیلومتر را حساب کنید','util','fuel',['بنزین','سوخت','مصرف سوخت','fuel','مصرف خودرو','لیتر در صد کیلومتر','هزینه بنزین'],formTool({live:true,
  fields:[
    {k:'l',label:'بنزین زده‌شده',v:'',num:true,ph:'مثلاً ۴۰',unit:'لیتر'},
    {k:'d',label:'مسافت طی‌شده با آن',v:'',num:true,ph:'مثلاً ۱۵۶',unit:'کیلومتر'},
    {k:'p',label:'قیمت هر لیتر',v:'',num:true,ph:'اختیاری',unit:'تومان'},
    {k:'tot',label:'یا مبلغ کل پرداختی',v:'',num:true,ph:'اختیاری',unit:'تومان',hint:'اگر مبلغ کل را وارد کنید، قیمت هر لیتر خودکار به‌دست می‌آید.'},
    {k:'trip',label:'می‌خواهم مسافتی را برآورد کنم',v:'',num:true,ph:'اختیاری',unit:'کیلومتر',full:true}
  ],
  compute(v){
    if(v.l===null||v.d===null)return null;
    if(v.l<=0||v.d<=0)throw new Error('مقدار بنزین و مسافت باید بیشتر از صفر باشند.');
    const per100=v.l/v.d*100,kmpl=v.d/v.l;
    let price=null,total=null;
    if(v.tot!==null&&v.tot>0){total=v.tot;price=v.tot/v.l}
    else if(v.p!==null&&v.p>0){price=v.p;total=v.p*v.l}
    const rows=[['مصرف',`${fmt(per100,2)} لیتر در ۱۰۰ کیلومتر`],['بازده',`${fmt(kmpl,2)} کیلومتر با هر لیتر`]];
    if(price!==null){
      rows.push(['قیمت هر لیتر',`${fmt(price,0)} تومان`],['هزینهٔ این سفر',`${fmt(total,0)} تومان`],['هزینهٔ هر کیلومتر',`${fmt(total/v.d,0)} تومان`],['هزینه هر ۱۰۰ کیلومتر',`${fmt(total/v.d*100,0)} تومان`]);
    }
    if(v.trip!==null&&v.trip>0){
      const tl=v.trip*per100/100;
      rows.push([`برآورد ${fmt(v.trip,0)} کیلومتر`,`${fmt(tl,1)} لیتر`+(price!==null?` ≈ ${fmt(tl*price,0)} تومان`:'')]);
    }
    return{
      html:`${fmt(per100,2)} <span style="font-size:13px;color:var(--muted);font-weight:500">لیتر در ۱۰۰ کیلومتر</span>`,
      copy:`مصرف: ${fmt(per100,2)} لیتر در ۱۰۰ کیلومتر`,
      sub:`یعنی هر لیتر بنزین ${fmt(kmpl,2)} کیلومتر می‌رود`,
      table:[['شاخص','مقدار'],...rows],
      hist:`${v.l}L / ${v.d}km ← ${+per100.toFixed(2)} L/100km`
    };
  }
}),{g:'مقدار بنزینی که زده‌اید و مسافتی که با همان مقدار رانده‌اید را وارد کنید (ترجیحاً از باک پر تا باک پر). مصرف واقعی خودرو به لیتر در ۱۰۰ کیلومتر محاسبه می‌شود. با وارد کردن قیمت هر لیتر یا مبلغ کل، هزینهٔ هر کیلومتر هم به‌دست می‌آید.',x:'۴۰ لیتر بنزین و ۱۵۶ کیلومتر ← حدود ۲۵٫۶ لیتر در ۱۰۰ کیلومتر (۳٫۹ کیلومتر بر لیتر)'});

T('discount-calculator','ماشین حساب تخفیف','Discount Calculator','محاسبه قیمت نهایی پس از یک یا دو تخفیف پلکانی','util','tag',['تخفیف','discount','حراج','قیمت'],formTool({live:true,
  fields:[
    {k:'p',label:'قیمت اصلی',v:'',num:true,unit:'تومان'},
    {k:'d',label:'درصد تخفیف',v:'',num:true,unit:'٪'},
    {k:'extra',label:'تخفیف دوم (پلکانی)',v:'',num:true,unit:'٪',ph:'اختیاری',hint:'روی قیمت پس از تخفیف اول اعمال می‌شود'}
  ],
  compute(v){
    if(v.p===null||v.d===null)return null;
    if(v.d<0||v.d>100)throw new Error('درصد تخفیف باید بین ۰ تا ۱۰۰ باشد.');
    let price=v.p*(1-v.d/100);
    if(v.extra!==null&&v.extra>0)price*=(1-v.extra/100);
    const saved=v.p-price;
    return{
      html:`قیمت نهایی: ${fmt(price,0)} <span style="font-size:13px;color:var(--muted);font-weight:500">تومان</span>`,
      copy:String(Math.round(price)),
      sub:`سود شما: ${fmt(saved,0)} تومان (${fmt(saved/v.p*100,1)}٪)`,
      table:[['قیمت اصلی',fmt(v.p,0)],['تخفیف',fmt(v.d,1)+'٪'+(v.extra!==null&&v.extra>0?' + '+fmt(v.extra,1)+'٪':'')],['صرفه‌جویی',fmt(saved,0)],['قیمت نهایی',fmt(price,0)]],
      hist:`${v.p} با ${v.d}٪ ← ${Math.round(price)}`
    };
  }
}),{g:'قیمت و درصد تخفیف را وارد کنید؛ تخفیف دوم پلکانی اختیاری است.',x:'۲٬۰۰۰٬۰۰۰ با ۲۵٪ + ۱۰٪ ← ۱٬۳۵۰٬۰۰۰ تومان'});

T('tax-calculator','محاسبه مالیات','Tax Calculator','افزودن یا استخراج مالیات بر ارزش افزوده','util','receipt',['مالیات','ارزش افزوده','vat','tax'],formTool({live:true,
  fields:[
    {k:'amt',label:'مبلغ',v:'',num:true,unit:'تومان'},
    {k:'r',label:'نرخ مالیات',v:'10',num:true,unit:'٪'},
    {k:'mode',label:'حالت',opts:[['add','افزودن مالیات'],['rem','استخراج مالیات از مبلغ کل']],full:true}
  ],
  compute(v){
    if(v.amt===null)return null;
    const r=v.r/100;
    if(v.mode==='add'){
      const tax=v.amt*r,total=v.amt+tax;
      return{
        html:`جمع با مالیات: ${fmt(total,0)} <span style="font-size:13px;color:var(--muted);font-weight:500">تومان</span>`,
        copy:String(Math.round(total)),
        table:[['مبلغ خالص',fmt(v.amt,0)],['مالیات و عوارض',fmt(tax,0)],['جمع کل',fmt(total,0)]],
        hist:`مالیات ${v.amt} → ${Math.round(total)}`
      };
    }
    const net=v.amt/(1+r),tax=v.amt-net;
    return{
      html:`مبلغ خالص: ${fmt(net,0)} <span style="font-size:13px;color:var(--muted);font-weight:500">تومان</span>`,
      copy:String(Math.round(net)),
      table:[['مبلغ کل',fmt(v.amt,0)],['مالیات و عوارض',fmt(tax,0)],['خالص',fmt(net,0)]],
      hist:`کسر مالیات ${v.amt} → ${Math.round(net)}`
    };
  }
}),{g:'نرخ پیش‌فرض ۱۰٪ مطابق مالیات بر ارزش افزوده است؛ در حالت استخراج، مالیات از داخل مبلغ کل جدا می‌شود.',x:'فاکتور ۱٬۱۰۰٬۰۰۰ ← خالص ۱٬۰۰۰٬۰۰۰ + ۱۰۰٬۰۰۰ مالیات'});

T('installment-calculator','محاسبه قسط وام','Loan Calculator','محاسبه قسط ماهانه وام با جدول کامل اقساط','util','wallet',['قسط','وام','loan','اقساط','بازپرداخت'],formTool({live:true,
  fields:[
    {k:'p',label:'مبلغ وام',v:'',num:true,unit:'تومان'},
    {k:'r',label:'نرخ سود سالانه',v:'23',num:true,unit:'٪'},
    {k:'n',label:'مدت بازپرداخت',v:'36',num:true,unit:'ماه'}
  ],
  compute(v){
    if(v.p===null||v.r===null||v.n===null)return null;
    if(v.p<=0||v.n<1||v.n>600||v.r<0)throw new Error('مقادیر واردشده معتبر نیستند.');
    const i=v.r/100/12;
    const pay=i===0?v.p/v.n:v.p*i*Math.pow(1+i,v.n)/(Math.pow(1+i,v.n)-1);
    const total=pay*v.n,profit=total-v.p;
    const rows=[];
    let bal=v.p;
    for(let m=1;m<=Math.min(v.n,120);m++){
      const int_=bal*i,pr=pay-int_;
      bal=Math.max(0,bal-pr);
      rows.push([faD(m),fmt(pay,0),fmt(int_,0),fmt(pr,0),fmt(bal,0)]);
    }
    return{
      html:`قسط ماهانه: ${fmt(pay,0)} <span style="font-size:13px;color:var(--muted);font-weight:500">تومان</span>`,
      copy:String(Math.round(pay)),
      sub:`کل بازپرداخت: ${fmt(total,0)} تومان — کل سود: ${fmt(profit,0)} تومان`,
      table:[['ماه','قسط','سود','اصل','مانده'],...rows,...(v.n>120?[['…','جدول فقط ۱۲۰ ماه اول را نشان می‌دهد','','','']]:[])],
      hist:`وام ${v.p} ${v.n}ماهه ← قسط ${Math.round(pay)}`
    };
  }
}),{g:'مبلغ، نرخ سود سالانه و مدت را وارد کنید؛ جدول اقساط (سود و اصل هر ماه) محاسبه می‌شود.',x:'وام ۳۰۰ میلیونی ۳۶ ماهه با ۲۳٪ ← قسط ماهانه محاسبه می‌شود'});

T('time-calculator','محاسبه زمان','Time Calculator','جمع و تفریق زمان‌ها با قالب ساعت:دقیقه:ثانیه','util','timer',['زمان','ساعت','جمع ساعت','مدت','time'],formTool({live:true,
  fields:[
    {k:'t1',label:'زمان اول',v:'',ph:'02:45:30',hint:'ساعت:دقیقه:ثانیه (ثانیه اختیاری)'},
    {k:'op',label:'عملگر',opts:[['+','جمع'],['-','تفریق']]},
    {k:'t2',label:'زمان دوم',v:'',ph:'01:20:15'}
  ],
  compute(v){
    const par=s=>{
      const p=enD(s||'').trim().split(':').map(Number);
      if(p.length<2||p.length>3||!p.every(x=>isFinite(x)))return null;
      return p[0]*3600+p[1]*60+(p[2]||0);
    };
    const a=par(v.t1),b=par(v.t2);
    if(a===null||b===null)return null;
    const raw=v.op==='+'?a+b:a-b,r=Math.abs(raw),sg=raw<0?'-':'';
    const F=s=>`${sg}${pad2(Math.floor(s/3600))}:${pad2(Math.floor(s%3600/60))}:${pad2(Math.round(s%60))}`;
    return{
      html:`<span style="font-family:var(--mono);direction:ltr;unicode-bidi:embed">${F(r)}</span>`,
      copy:F(r),
      table:[['نتیجه',F(r)],['کل ثانیه',(sg?'−':'')+fmt(r,0)],['کل دقیقه',(sg?'−':'')+fmt(r/60,2)],['کل ساعت',(sg?'−':'')+fmt(r/3600,2)]],
      hist:`${v.t1} ${v.op} ${v.t2} = ${F(r)}`
    };
  }
}),{g:'دو زمان را وارد کنید؛ جمع یا تفریق آن‌ها محاسبه و به ثانیه/دقیقه تبدیل می‌شود.',x:'02:45:30 + 01:20:15 ← 04:05:45'});

T('file-size-calculator','محاسبه حجم فایل','File Size Converter','تبدیل حجم فایل بین واحدها با برآورد زمان دانلود','util','hard-drive',['حجم فایل','file size','گیگابایت','مگابایت','دانلود'],formTool({live:true,
  fields:[
    {k:'size',label:'اندازه',v:'500',num:true},
    {k:'unit',label:'واحد',opts:[['MB','مگابایت (MB)'],['KB','کیلوبایت (KB)'],['GB','گیگابایت (GB)'],['TB','ترابایت (TB)'],['B','بایت (B)']]},
    {k:'speed',label:'سرعت اینترنت',v:'',num:true,unit:'Mbps',ph:'اختیاری — برای برآورد زمان دانلود'}
  ],
  compute(v){
    if(v.size===null)return null;
    const B={B:1,KB:1e3,MB:1e6,GB:1e9,TB:1e12}[v.unit]*v.size;
    const bi={B:1,KB:1024,MB:1048576,GB:1073741824,TB:1099511627776}[v.unit]*v.size;
    const rows=[['بایت',fmt(B,0)],['کیلوبایت',fmt(B/1e3,2)],['مگابایت',fmt(B/1e6,2)],['گیگابایت',fmt(B/1e9,4)],['کیبی‌بایت',fmt(bi/1024,2)],['مبی‌بایت',fmt(bi/1048576,2)],['گیبی‌بایت',fmt(bi/1073741824,4)]];
    let sub='';
    if(v.speed!==null&&v.speed>0){
      const sec=B*8/(v.speed*1e6);
      const t=sec<60?`${fmt(sec,1)} ثانیه`:(sec<3600?`${fmt(sec/60,1)} دقیقه`:`${fmt(sec/3600,1)} ساعت`);
      rows.push(['زمان دانلود تقریبی',t]);
      sub=`با سرعت ${fmt(v.speed,0)} مگابیت بر ثانیه`;
    }
    return{html:`${fmt(B/1e6,2)} <span style="font-size:13px;color:var(--muted);font-weight:500">مگابایت</span>`,copy:String(Math.round(B)),sub,table:[['واحد','مقدار'],...rows],hist:`${v.size}${v.unit} = ${fmt(B/1e6,1)}MB`};
  }
}),{g:'اندازه فایل و واحد را وارد کنید؛ تبدیل به همه واحدها (دهدهی و دودویی) انجام می‌شود.',x:'فایل ۲ گیگی با اینترنت ۵۰ مگابیتی ← حدود ۵٫۵ دقیقه'});

T('qr-code-generator','تولید و اسکن QR Code','QR Code Generator & Scanner','ساخت بارکد QR از متن و لینک، و اسکن QR با دوربین یا تصویر — کاملاً در مرورگر','util','qr-code',['qr','بارکد','کیوآر','qrcode','اسکن qr','qr scanner','خواندن بارکد'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="seg" role="tablist">
      <button type="button" data-tab="gen" class="on">تولید QR</button>
      <button type="button" data-tab="scan">اسکن QR</button>
    </div>
    <div data-genwrap style="margin-top:14px">
      <div class="field full"><label for="qrIn">متن یا لینک</label><div class="iwrap"><input id="qrIn" value="https://example.com" style="direction:ltr;font-family:var(--mono)" placeholder="https://…"></div></div>
      <div class="fgrid" style="margin-top:14px">
        <div class="field"><label for="qrS">اندازه</label><div class="iwrap"><select id="qrS"><option value="5">کوچک</option><option value="7" selected>متوسط</option><option value="10">بزرگ</option></select></div></div>
        <div class="field"><label for="qrE">تصحیح خطا</label><div class="iwrap"><select id="qrE"><option value="L">کم (L)</option><option value="M" selected>متوسط (M)</option><option value="Q">زیاد (Q)</option><option value="H">بیشترین (H)</option></select></div></div>
      </div>
      <div class="pactions" style="justify-content:center"><button class="btn pri" data-run>${ic('qr-code')} تولید QR</button></div>
      <div class="qrwrap" data-qr style="margin-top:16px"></div>
      <div class="pactions" style="justify-content:center"><button class="btn ghost" data-dl hidden>${ic('download')} دانلود تصویر</button></div>
    </div>
    <div data-scanwrap hidden style="margin-top:14px">
      <div class="seg" role="tablist">
        <button type="button" data-smode="cam" class="on">دوربین</button>
        <button type="button" data-smode="file">انتخاب تصویر</button>
      </div>
      <div data-camwrap style="margin-top:14px;text-align:center">
        <div style="position:relative;max-width:360px;margin:0 auto;border-radius:var(--r);overflow:hidden;background:#000">
          <video data-video playsinline muted style="width:100%;display:block"></video>
          <div data-camframe style="position:absolute;inset:14%;border:3px solid rgba(255,255,255,.75);border-radius:14px;pointer-events:none"></div>
        </div>
        <div class="pactions" style="justify-content:center;margin-top:12px">
          <button type="button" class="btn pri" data-camstart>${ic('scan-line')} روشن‌کردن دوربین</button>
          <button type="button" class="btn ghost" data-camstop hidden>توقف دوربین</button>
        </div>
        <p class="fhint" data-camhint style="margin-top:8px">برای اسکن با دوربین، سایت باید روی HTTPS باز باشد و اجازهٔ دسترسی به دوربین را بدهید.</p>
      </div>
      <div data-filewrap hidden>${dzHTML('عکسی که داخلش QR هست را انتخاب کنید')}</div>
      <div data-scanres hidden style="margin-top:16px;border-top:1px solid var(--line);padding-top:16px">
        <div class="res ok"><div class="res-head"><span>نتیجه اسکن</span><div class="res-actions"><button type="button" class="btn sm ghost" data-copyscan>${ic('copy')} کپی</button></div></div>
        <div class="res-body" data-scantext style="word-break:break-all;font-size:15px"></div>
        <div class="pactions" style="justify-content:center;margin-top:10px"><a class="btn pri" data-openlink target="_blank" rel="noopener" hidden>${ic('globe')} باز کردن لینک</a>
        <button type="button" class="btn ghost" data-scanagain>${ic('rotate-ccw')} اسکن دوباره</button></div>
      </div>
    </div>
  </div></div>`;
  const inp=$('#qrIn',root),wrap=$('[data-qr]',root),dl=$('[data-dl]',root);
  // کتابخانه QR فقط وقتی این ابزار باز شود بارگذاری می‌شود (۵۶ کیلوبایت کمتر در بار اول)
  let qrLoading=null;
  function ensureQr(){
    if(typeof qrcode==='function')return Promise.resolve(true);
    if(!qrLoading){
      qrLoading=new Promise(resolve=>{
        const script=document.createElement('script');
        script.src='assets/js/qrcode.js';script.async=true;
        script.onload=()=>resolve(true);
        script.onerror=()=>{qrLoading=null;resolve(false)};
        document.head.appendChild(script);
      });
    }
    return qrLoading;
  }
  async function run(){
    const s=inp.value.trim();
    if(!s){wrap.innerHTML='<p style="color:var(--muted);font-size:13px">متنی وارد کنید.</p>';dl.hidden=true;return}
    wrap.innerHTML='<p style="color:var(--muted);font-size:13px">در حال ساخت QR…</p>';
    if(!await ensureQr()){
      wrap.innerHTML='<p style="color:var(--err);font-size:13px">کتابخانه QR بارگذاری نشد؛ اتصال اینترنت را بررسی و دوباره تلاش کنید.</p>';
      dl.hidden=true;return;
    }
    try{
      const bytes=new TextEncoder().encode(s);
      let latin='';
      for(let i=0;i<bytes.length;i+=0x8000)latin+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));
      const qr=qrcode(0,$('#qrE',root).value);
      qr.addData(latin,'Byte');
      qr.make();
      const n=qr.getModuleCount(),sc=+$('#qrS',root).value,qz=4,W=(n+qz*2)*sc;
      const c=document.createElement('canvas');
      c.width=W;c.height=W;
      const ctx=c.getContext('2d');
      ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,W);
      ctx.fillStyle='#1c1c1c';
      for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))ctx.fillRect((x+qz)*sc,(y+qz)*sc,sc,sc);
      wrap.innerHTML='';wrap.append(c);dl.hidden=false;
    }catch(e){
      wrap.innerHTML='<p style="color:var(--err);font-size:13px">متن بیش از حد طولانی است یا قابل کدگذاری نیست.</p>';
      dl.hidden=true;
    }
  }
  dl.addEventListener('click',()=>{
    const c=$('canvas',wrap);if(!c)return;
    const a=document.createElement('a');
    a.href=c.toDataURL('image/png');a.download='qr-code.png';a.click();
    toast('تصویر دانلود شد');
  });
  let deb;
  inp.addEventListener('input',()=>{clearTimeout(deb);deb=setTimeout(run,250)});
  $('#qrS',root).addEventListener('change',run);
  $('#qrE',root).addEventListener('change',run);
  $('[data-run]',root).addEventListener('click',run);
  run();

  /* ---------- اسکن QR ---------- */
  const genwrap=$('[data-genwrap]',root),scanwrap=$('[data-scanwrap]',root);
  const camwrap=$('[data-camwrap]',root),filewrap=$('[data-filewrap]',root);
  const video=$('[data-video]',root),scanres=$('[data-scanres]',root),scantext=$('[data-scantext]',root),openlink=$('[data-openlink]',root);
  let stream=null,rafId=null,jsqrLoaded=typeof jsQR==='function';
  function ensureJsQR(){
    if(jsqrLoaded)return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.src='assets/js/jsqr.min.js';
      s.onload=()=>{jsqrLoaded=true;resolve()};
      s.onerror=()=>reject(new Error('بارگذاری ماژول اسکن ناموفق بود؛ اتصال اینترنت را بررسی کنید.'));
      document.head.append(s);
    });
  }
  function showScanResult(text){
    stopCamera();
    camwrap.hidden=true;filewrap.hidden=true;scanres.hidden=false;
    scantext.textContent=text;
    if(/^https?:\/\//i.test(text.trim())){openlink.href=text.trim();openlink.hidden=false}
    else openlink.hidden=true;
    refreshIcons();
    if(navigator.vibrate)try{navigator.vibrate(60)}catch(_e){}
  }
  $('[data-copyscan]',root).addEventListener('click',()=>copyText(scantext.textContent));
  $('[data-scanagain]',root).addEventListener('click',()=>{
    scanres.hidden=true;
    const mode=$('.seg [data-smode].on',root)?.dataset.smode||'cam';
    if(mode==='cam')camwrap.hidden=false;else filewrap.hidden=false;
  });
  function stopCamera(){
    if(rafId)cancelAnimationFrame(rafId);rafId=null;
    if(stream){stream.getTracks().forEach(tr=>tr.stop());stream=null}
    video.srcObject=null;
    $('[data-camstart]',root).hidden=false;$('[data-camstop]',root).hidden=true;
  }
  async function startCamera(){
    try{
      await ensureJsQR();
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
        $('[data-camhint]',root).textContent='مرورگر شما از دسترسی به دوربین پشتیبانی نمی‌کند.';return;
      }
      stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
      video.srcObject=stream;await video.play();
      $('[data-camstart]',root).hidden=true;$('[data-camstop]',root).hidden=false;
      const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
      const tick=()=>{
        if(!stream)return;
        if(video.readyState===video.HAVE_ENOUGH_DATA){
          cv.width=video.videoWidth;cv.height=video.videoHeight;
          cx.drawImage(video,0,0,cv.width,cv.height);
          const im=cx.getImageData(0,0,cv.width,cv.height);
          const code=jsQR(im.data,im.width,im.height,{inversionAttempts:'dontInvert'});
          if(code&&code.data){showScanResult(code.data);return}
        }
        rafId=requestAnimationFrame(tick);
      };
      rafId=requestAnimationFrame(tick);
    }catch(e){
      $('[data-camhint]',root).textContent=e.name==='NotAllowedError'?'اجازهٔ دسترسی به دوربین داده نشد.':(e.message||'خطا در دسترسی به دوربین.');
    }
  }
  $('[data-camstart]',root).addEventListener('click',startCamera);
  $('[data-camstop]',root).addEventListener('click',stopCamera);
  async function decodeFile(file){
    try{
      await ensureJsQR();
      const {img}=await loadImageFromFile(file);
      const cv=document.createElement('canvas');cv.width=img.naturalWidth;cv.height=img.naturalHeight;
      const cx=cv.getContext('2d');cx.drawImage(img,0,0);
      const im=cx.getImageData(0,0,cv.width,cv.height);
      const code=jsQR(im.data,im.width,im.height);
      if(code&&code.data)showScanResult(code.data);
      else toast('QR در این تصویر پیدا نشد.');
    }catch(e){toast(e.message)}
  }
  wireDropzone($('.dz',filewrap),decodeFile);
  $$('[data-smode]',root).forEach(b=>b.addEventListener('click',()=>{
    $$('[data-smode]',root).forEach(x=>x.classList.toggle('on',x===b));
    const cam=b.dataset.smode==='cam';
    camwrap.hidden=!cam;filewrap.hidden=cam;
    if(!cam)stopCamera();
  }));
  $$('[data-tab]',root).forEach(b=>b.addEventListener('click',()=>{
    $$('[data-tab]',root).forEach(x=>x.classList.toggle('on',x===b));
    const scan=b.dataset.tab==='scan';
    genwrap.hidden=scan;scanwrap.hidden=!scan;
    if(!scan)stopCamera();
  }));
},{g:'برای تولید QR، متن یا لینک را بنویسید. برای اسکن، تب «اسکن QR» را بزنید و دوربین را روشن کنید یا عکسی که داخلش QR هست را انتخاب کنید — هر دو کاملاً در مرورگر شما پردازش می‌شوند، چیزی به سرور فرستاده نمی‌شود.',x:'لینک منوی رستوران ← QR روی میز؛ یا اسکن یک QR روی بسته‌بندی برای دیدن متن داخلش',faq:[['QR تا چه حجمی کار می‌کند؟','در سطح تصحیح M تا حدود ۲٬۳۰۰ کاراکتر باینری؛ برای لینک‌ها و متن‌های عادی به‌راحتی کافی است.'],['چرا متن فارسی حالا کار می‌کند؟','متن قبل از کدگذاری به بایت‌های UTF-8 تبدیل می‌شود تا حروف فارسی بدون خرابی در QR ذخیره شوند.'],['اسکن دوربین کار نمی‌کند؟','دسترسی به دوربین فقط روی HTTPS مجاز است (نه روی فایل محلی) و نیاز به اجازه صریح شما دارد؛ اگر کار نکرد، از گزینه «انتخاب تصویر» استفاده کنید.']]});
T('stopwatch','کرنومتر','Stopwatch','کرنومتر دقیق با ثبت دورها — کاملاً محلی','util','timer',['کرنومتر','استاپ واچ','تایمر','زمان‌سنج'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel" style="text-align:center">
    <div class="stopwatch" data-clock>00:00<span style="color:var(--muted)">.00</span></div>
    <div class="pactions" style="justify-content:center;margin-top:18px">
      <button class="btn pri" data-start>${ic('zap')} شروع</button>
      <button class="btn ghost" data-lap disabled>${ic('list')} ثبت دور</button>
      <button class="btn ghost" data-reset>${ic('rotate-ccw')} صفر</button></div>
    <div data-laps style="margin-top:16px"></div>
  </div></div>`;
  let t0=0,acc=0,raf=null,running=false,laps=[];
  const clock=$('[data-clock]',root),lapBtn=$('[data-lap]',root),startBtn=$('[data-start]',root);
  const F=ms=>`${pad2(Math.floor(ms/60000))}:${pad2(Math.floor(ms%60000/1000))}<span style="color:var(--muted)">.${pad2(Math.floor(ms%1000/10))}</span>`;
  function tick(){clock.innerHTML=F(acc+(performance.now()-t0));raf=requestAnimationFrame(tick)}
  startBtn.addEventListener('click',()=>{
    if(!running){
      running=true;t0=performance.now();
      startBtn.innerHTML=ic('pause')+' توقف';startBtn.classList.replace('pri','ghost');
      lapBtn.disabled=false;tick();
    }else{
      running=false;acc+=performance.now()-t0;cancelAnimationFrame(raf);
      startBtn.innerHTML=ic('zap')+' ادامه';startBtn.classList.replace('ghost','pri');
    }
    refreshIcons();
  });
  lapBtn.addEventListener('click',()=>{
    const cur=acc+(running?performance.now()-t0:0);
    laps.unshift({total:cur,delta:cur-(laps[0]?laps[0].total:0)});
    $('[data-laps]',root).innerHTML=`<table class="tbl"><thead><tr><th>دور</th><th>زمان دور</th><th>کل</th></tr></thead><tbody>${laps.map((l,i)=>`<tr><td>دور ${faD(laps.length-i)}</td><td style="font-family:var(--mono);direction:ltr">${F(l.delta)}</td><td style="font-family:var(--mono);direction:ltr">${F(l.total)}</td></tr>`).join('')}</tbody></table>`;
    refreshIcons();
  });
  $('[data-reset]',root).addEventListener('click',()=>{
    running=false;cancelAnimationFrame(raf);acc=0;laps=[];
    clock.innerHTML='00:00<span style="color:var(--muted)">.00</span>';
    startBtn.innerHTML=ic('zap')+' شروع';startBtn.classList.replace('ghost','pri');
    lapBtn.disabled=true;
    $('[data-laps]',root).innerHTML='';
    refreshIcons();
  });
},{g:'دکمه شروع/توقف را بزنید و دورها را ثبت کنید؛ همه‌چیز محلی و بدون تاخیر است.',x:'زمان‌گیری تمرین ورزشی با ثبت هر دور'});

T('random-picker','قرعه‌کشی و انتخاب تصادفی','Random Picker','انتخاب تصادفی یک گزینه از بین گزینه‌ها','util','dices',['قرعه','تصادفی','انتخاب','شانس','random'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="field full"><label for="rpIn">گزینه‌ها (هر خط یک مورد)</label><div class="iwrap"><textarea id="rpIn" rows="5">علی
سارا
رضا
مریم</textarea></div></div>
    <div class="pactions"><button class="btn pri" data-run>${ic('dices')} قرعه بکش</button></div>
    <div class="res ok" data-res hidden></div>
  </div></div>`;
  const res=$('[data-res]',root);
  $('[data-run]',root).addEventListener('click',()=>{
    const items=$('#rpIn',root).value.split('\n').map(x=>x.trim()).filter(Boolean);
    if(items.length<2){res.hidden=false;res.className='res err';res.innerHTML='<div class="res-body">حداقل دو گزینه لازم است.</div>';return}
    const win=items[secureInt(items.length)];
    res.hidden=false;res.className='res ok';
    res.innerHTML=`<div class="res-head"><span>برنده</span><div class="res-actions"><button class="btn sm ghost" data-copy>${ic('copy')} کپی</button></div></div><div class="res-body" style="font-size:30px">${esc(win)}</div><div class="sub">از بین ${faD(items.length)} گزینه</div>`;
    $('[data-copy]',res).addEventListener('click',()=>copyText(win));
    refreshIcons();
  });
},{g:'گزینه‌ها را در خطوط جدا بنویسید و قرعه بکشید.',x:'تعیین نفر مسئول میان‌وعده بین همکاران'});
