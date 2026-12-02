T('invoice-generator','صدور فاکتور','Invoice Generator','ساخت فاکتور فروش حرفه‌ای با محاسبه خودکار مالیات و ارزش‌افزوده، آماده چاپ یا PDF','acc','stamp',['فاکتور','صدور فاکتور','invoice','فاکتور فروش','صورتحساب','پیش فاکتور'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div data-form>
      <div class="dsec">اطلاعات فروشنده (صادرکننده فاکتور)</div>
      <div class="fgrid">
        <div class="field full"><label for="ivIssuerName">نام شرکت یا شخص</label><div class="iwrap"><input id="ivIssuerName" placeholder="مثلاً فروشگاه نمونه"></div></div>
        <div class="field"><label for="ivIssuerPhone">شماره تماس</label><div class="iwrap"><input id="ivIssuerPhone" inputmode="tel" placeholder="۰۲۱-۱۲۳۴۵۶۷۸"></div></div>
        <div class="field full"><label for="ivIssuerAddr">آدرس</label><div class="iwrap"><input id="ivIssuerAddr" placeholder="آدرس کامل فروشنده"></div></div>
      </div>
      <div class="dsec">اطلاعات خریدار</div>
      <div class="fgrid">
        <div class="field full"><label for="ivClientName">نام شرکت یا شخص</label><div class="iwrap"><input id="ivClientName" placeholder="نام مشتری"></div></div>
        <div class="field"><label for="ivClientPhone">شماره تماس</label><div class="iwrap"><input id="ivClientPhone" inputmode="tel" placeholder="۰۹۱۲۱۲۳۴۵۶۷"></div></div>
        <div class="field full"><label for="ivClientAddr">آدرس</label><div class="iwrap"><input id="ivClientAddr" placeholder="آدرس کامل خریدار"></div></div>
      </div>
      <div class="dsec">اطلاعات فاکتور</div>
      <div class="fgrid">
        <div class="field"><label for="ivNum">شماره فاکتور</label><div class="iwrap"><input id="ivNum" placeholder="مثلاً ۱۰۰۱"></div></div>
        <div class="field"><label for="ivDate">تاریخ (شمسی)</label><div class="iwrap"><input id="ivDate" placeholder="۱۴۰۵/۰۷/۰۱"></div></div>
      </div>
      <div class="dsec">اقلام فاکتور</div>
      <div data-rows></div>
      <div class="pactions"><button type="button" class="btn ghost sm" data-addrow>${ic('plus')} افزودن ردیف</button></div>
      <div class="dsec">توضیحات و مالیات</div>
      <div class="fgrid">
        <div class="field full"><label for="ivNotes">توضیحات (اختیاری)</label><div class="iwrap"><textarea id="ivNotes" rows="2" placeholder="توضیحات تکمیلی، شرایط پرداخت و..."></textarea></div></div>
        <div class="field"><label for="ivVat">درصد مالیات بر ارزش‌افزوده</label><div class="iwrap"><input id="ivVat" inputmode="decimal" value="10"><span class="funit">٪</span></div></div>
      </div>
    </div>
    <div class="pactions" style="justify-content:center">
      <button type="button" class="btn pri" data-print>${ic('printer')} چاپ / ذخیره PDF</button>
    </div>

    <div data-invoice class="inv-sheet">
      <div class="inv-head">
        <div class="inv-title">فاکتور فروش</div>
        <div class="inv-meta"><span>شماره: <b data-outnum>—</b></span><span>تاریخ: <b data-outdate>—</b></span></div>
      </div>
      <div class="inv-parties">
        <div class="inv-party"><h4>فروشنده</h4>
          <p data-outissuername>—</p><p data-outissueraddr></p><p data-outissuerphone></p></div>
        <div class="inv-party"><h4>خریدار</h4>
          <p data-outclientname>—</p><p data-outclientaddr></p><p data-outclientphone></p></div>
      </div>
      <table class="inv-table"><thead><tr><th>#</th><th>شرح کالا / خدمات</th><th>تعداد</th><th>قیمت واحد (تومان)</th><th>جمع (تومان)</th></tr></thead>
        <tbody data-outrows></tbody>
      </table>
      <div class="inv-totals">
        <div><span>جمع کل اقلام</span><b data-outsub>۰</b></div>
        <div><span data-outvatlabel>مالیات بر ارزش‌افزوده (۱۰٪)</span><b data-outvat>۰</b></div>
        <div class="inv-grand"><span>مبلغ نهایی قابل‌پرداخت</span><b data-outgrand>۰</b></div>
      </div>
      <p class="inv-notes" data-outnotes hidden></p>
      <div class="inv-sign"><div><div class="inv-sign-line"></div><span>امضای فروشنده</span></div><div><div class="inv-sign-line"></div><span>مهر</span></div><div><div class="inv-sign-line"></div><span>امضای خریدار</span></div></div>
      <p class="inv-footer">صدور فاکتور ابزاردان — <span data-outts></span></p>
    </div>
  </div></div>`;
  const rowsBox=$('[data-rows]',root);
  let rows=[{name:'',qty:'1',price:''},{name:'',qty:'1',price:''}];
  const ids=['ivIssuerName','ivIssuerPhone','ivIssuerAddr','ivClientName','ivClientPhone','ivClientAddr','ivNum','ivDate','ivNotes','ivVat'];
  $('#ivDate',root).value=fmtJ(todayJ());

  function buildRows(){
    rowsBox.innerHTML=rows.map((r,i)=>`<div class="inv-row" data-row="${i}">
      <div class="field full"><label>شرح کالا/خدمت ${faD(i+1)}</label><div class="iwrap"><input data-f="name" data-i="${i}" value="${esc(r.name)}" placeholder="مثلاً طراحی وب‌سایت"></div></div>
      <div class="field"><label>تعداد</label><div class="iwrap"><input data-f="qty" data-i="${i}" inputmode="decimal" value="${esc(r.qty)}"></div></div>
      <div class="field"><label>قیمت واحد</label><div class="iwrap"><input data-f="price" data-i="${i}" inputmode="decimal" value="${esc(r.price)}" placeholder="تومان"></div></div>
      ${rows.length>1?`<button type="button" class="btn ghost sm inv-rm" data-rm="${i}">${ic('trash-2')}</button>`:''}
    </div>`).join('');
    $$('[data-f]',rowsBox).forEach(el=>el.addEventListener('input',()=>{
      rows[+el.dataset.i][el.dataset.f]=el.value;renderInvoice();
    }));
    $$('[data-rm]',rowsBox).forEach(b=>b.addEventListener('click',()=>{
      rows.splice(+b.dataset.rm,1);buildRows();renderInvoice();
    }));
    refreshIcons();
  }
  function renderInvoice(){
    const v={};ids.forEach(id=>v[id]=$('#'+id,root).value);
    const nowJ=todayJ(),nowD=new Date();
    $('[data-outts]',root).textContent=`${fmtJ(nowJ)} — ساعت ${faD(pad2(nowD.getHours()))}:${faD(pad2(nowD.getMinutes()))}`;
    $('[data-outnum]',root).textContent=v.ivNum?faD(v.ivNum):'—';
    $('[data-outdate]',root).textContent=v.ivDate?faD(v.ivDate):'—';
    $('[data-outissuername]',root).textContent=v.ivIssuerName||'—';
    $('[data-outissueraddr]',root).textContent=v.ivIssuerAddr||'';
    $('[data-outissuerphone]',root).textContent=v.ivIssuerPhone?'تلفن: '+faD(v.ivIssuerPhone):'';
    $('[data-outclientname]',root).textContent=v.ivClientName||'—';
    $('[data-outclientaddr]',root).textContent=v.ivClientAddr||'';
    $('[data-outclientphone]',root).textContent=v.ivClientPhone?'تلفن: '+faD(v.ivClientPhone):'';
    let sub=0;
    const rowsHtml=rows.map((r,i)=>{
      const qty=pnum(r.qty)||0,price=pnum(r.price)||0,line=qty*price;
      sub+=line;
      return `<tr><td>${faD(i+1)}</td><td>${esc(r.name)||'—'}</td><td>${fmt(qty,2)}</td><td>${fmt(price,0)}</td><td>${fmt(line,0)}</td></tr>`;
    }).join('');
    $('[data-outrows]',root).innerHTML=rowsHtml;
    const vat=Math.max(0,pnum(v.ivVat)??0);
    const vatAmt=sub*vat/100,grand=sub+vatAmt;
    $('[data-outsub]',root).textContent=fmt(sub,0)+' تومان';
    $('[data-outvatlabel]',root).textContent=`مالیات بر ارزش‌افزوده (${fmt(vat,2)}٪)`;
    $('[data-outvat]',root).textContent=fmt(vatAmt,0)+' تومان';
    $('[data-outgrand]',root).textContent=fmt(grand,0)+' تومان';
    const notesEl=$('[data-outnotes]',root);
    if(v.ivNotes){notesEl.hidden=false;notesEl.textContent='توضیحات: '+v.ivNotes}else notesEl.hidden=true;
  }
  ids.forEach(id=>$('#'+id,root).addEventListener('input',renderInvoice));
  $('[data-addrow]',root).addEventListener('click',()=>{rows.push({name:'',qty:'1',price:''});buildRows();renderInvoice()});
  $('[data-print]',root).addEventListener('click',()=>window.print());
  buildRows();renderInvoice();
},{g:'اطلاعات فروشنده، خریدار و ردیف‌های کالا یا خدمات را وارد کنید؛ جمع هر ردیف و جمع کل به‌صورت زنده محاسبه می‌شود. درصد مالیات بر ارزش‌افزوده را وارد کنید تا مبلغ آن جدا از جمع کل نشان داده شود. با دکمه «چاپ / ذخیره PDF» می‌توانید فاکتور را مستقیماً چاپ کنید یا با گزینه «ذخیره به‌صورت PDF» در پنجره چاپ مرورگر، فایل PDF بگیرید.',x:'۳ ردیف کالا به جمع ۲٬۰۰۰٬۰۰۰ تومان با مالیات ۱۰٪ ← مبلغ نهایی ۲٬۲۰۰٬۰۰۰ تومان',faq:[['چطور فاکتور را PDF کنم؟','روی «چاپ / ذخیره PDF» بزنید؛ در پنجره چاپ مرورگر، مقصد چاپگر را روی «Save as PDF» یا «ذخیره به‌صورت PDF» بگذارید.'],['اطلاعات فاکتور جایی ذخیره می‌شود؟','خیر؛ همه‌چیز فقط در همین صفحه و در مرورگر شماست و به هیچ سروری ارسال نمی‌شود.']]});



function cmdMount(DATA){
  return function(root,t){
    const allItems=[];
    DATA.sections.forEach(sec=>sec.items.forEach(it=>allItems.push({sec:sec.name,cmd:it[0],desc:it[1],warn:it[2]||false})));
    root.innerHTML=`<div class="fade"><div class="panel">
      <div class="field full"><div class="iwrap"><input id="cmdSearch" placeholder="جست‌وجو در دستورات یا توضیحات…">${ic('search')}</div></div>
      <div class="cmd-chips" data-chips>
        <button type="button" class="cmd-chip on" data-sec="">همه</button>
        ${DATA.sections.map(s=>`<button type="button" class="cmd-chip" data-sec="${esc(s.name)}">${esc(s.name)} <span class="cmd-count">${faD(s.items.length)}</span></button>`).join('')}
      </div>
      <p class="fhint" data-count style="margin-top:4px"></p>
      <div data-list></div>
    </div></div>`;
    const searchEl=$('#cmdSearch',root),listEl=$('[data-list]',root),countEl=$('[data-count]',root);
    let activeSec='';
    function norm(s){return String(s).toLowerCase().replace(/[\u200c\s]+/g,' ').trim()}
    function render(){
      const q=norm(searchEl.value);
      const filtered=allItems.filter(it=>{
        if(activeSec&&it.sec!==activeSec)return false;
        if(!q)return true;
        return norm(it.cmd).includes(q)||norm(it.desc).includes(q);
      });
      countEl.textContent=`${faD(filtered.length)} دستور`;
      listEl.innerHTML=filtered.map(it=>`<div class="cmd-item">
        <div class="cmd-top">
          <code class="cmd-code">${esc(it.cmd)}</code>
          <button type="button" class="btn ghost sm cmd-copy" data-cmd="${esc(it.cmd)}">${ic('copy')}</button>
        </div>
        <p class="cmd-desc">${it.warn?'<span class="cmd-warn">⚠ احتیاط</span> ':''}${esc(it.desc)}</p>
      </div>`).join('')||'<p class="snone">دستوری با این عبارت پیدا نشد.</p>';
      $$('.cmd-copy',listEl).forEach(b=>b.addEventListener('click',()=>copyText(b.dataset.cmd)));
      refreshIcons();
    }
    searchEl.addEventListener('input',render);
    $$('[data-sec]',root).forEach(b=>b.addEventListener('click',()=>{
      $$('[data-sec]',root).forEach(x=>x.classList.toggle('on',x===b));
      activeSec=b.dataset.sec;render();
    }));
    render();
  };
}

const WIN_CMDS={sections:[
  {name:'شبکه',items:[
    ['ping 8.8.8.8 -t','بررسی پیوسته اتصال به اینترنت؛ تا توقف دستی با Ctrl+C ادامه می‌دهد'],
    ['ipconfig /all','نمایش کامل تنظیمات IP، گیت‌وی و DNS همهٔ کارت‌های شبکه'],
    ['ipconfig /flushdns','پاک‌کردن کش DNS سیستم؛ رفع مشکلات رایج بازنشدن سایت‌ها'],
    ['ipconfig /release','آزادسازی آدرس IP دریافتی از DHCP'],
    ['ipconfig /renew','درخواست مجدد IP از سرور DHCP'],
    ['tracert google.com','نمایش مسیر عبور بسته‌ها تا رسیدن به مقصد'],
    ['pathping google.com','ترکیب ping و tracert برای پیدا کردن نقطهٔ افت بسته در مسیر'],
    ['nslookup google.com','استعلام رکورد DNS یک دامنه'],
    ['netstat -ano','نمایش تمام اتصالات شبکه، پورت‌های باز و شناسهٔ پردازش (PID) مرتبط'],
    ['arp -a','نمایش جدول ARP (نگاشت IP به MAC در شبکهٔ محلی)'],
    ['route print','نمایش جدول مسیریابی سیستم'],
    ['netsh wlan show profiles','نمایش لیست پروفایل‌های Wi-Fi ذخیره‌شده روی سیستم'],
    ['netsh int ip reset','ریست کامل تنظیمات TCP/IP؛ برای رفع مشکلات شبکه که راه دیگری جواب نداده',true],
    ['getmac','نمایش آدرس MAC کارت‌های شبکه']
  ]},
  {name:'سیستم و اطلاعات',items:[
    ['systeminfo','نمایش اطلاعات کامل سیستم‌عامل، سخت‌افزار و وصله‌های نصب‌شده'],
    ['hostname','نمایش نام کامپیوتر در شبکه'],
    ['whoami','نمایش نام کاربر فعلی وارد‌شده به سیستم'],
    ['whoami /priv','نمایش سطح دسترسی‌ها و امتیازات کاربر فعلی'],
    ['ver','نمایش نسخهٔ دقیق ویندوز'],
    ['tasklist','نمایش لیست همهٔ پردازش‌های در حال اجرا'],
    ['taskkill /PID 1234 /F','بستن اجباری یک پردازش بر اساس شناسهٔ (PID) آن',true],
    ['taskkill /IM notepad.exe /F','بستن اجباری یک برنامه بر اساس نام فایل اجرایی آن',true],
    ['shutdown /r /t 0','ری‌استارت فوری سیستم',true],
    ['sfc /scannow','بررسی و ترمیم خودکار فایل‌های سیستمی خراب ویندوز']
  ]},
  {name:'فایل و دیسک',items:[
    ['dir','نمایش لیست فایل‌ها و پوشه‌های مسیر جاری'],
    ['cd \\path\\to\\folder','تغییر مسیر (دایرکتوری) جاری'],
    ['copy src.txt dst.txt','کپی یک فایل'],
    ['xcopy src dst /E /I','کپی یک پوشه به‌همراه تمام زیرپوشه‌ها'],
    ['robocopy src dst /MIR','همگام‌سازی کامل دو پوشه (ابزار پیشرفتهٔ کپی مایکروسافت)'],
    ['del filename','حذف یک فایل',true],
    ['mkdir foldername','ساخت یک پوشهٔ جدید'],
    ['rmdir /S /Q foldername','حذف یک پوشه به‌همراه تمام محتویات آن بدون تأیید',true],
    ['chkdsk C: /f','بررسی و رفع خطاهای منطقی دیسک C'],
    ['diskpart','ورود به ابزار خط‌فرمانی مدیریت پارتیشن‌های دیسک'],
    ['attrib +h filename','مخفی‌کردن یک فایل یا پوشه'],
    ['tree','نمایش ساختار درختی پوشه‌ها']
  ]},
  {name:'کاربران و دسترسی',items:[
    ['net user','نمایش لیست حساب‌های کاربری سیستم'],
    ['net user username *','تغییر رمز عبور یک کاربر (رمز جدید به‌صورت پنهان پرسیده می‌شود)'],
    ['net localgroup administrators','نمایش اعضای گروه مدیران سیستم'],
    ['icacls filename','نمایش و تغییر مجوزهای NTFS یک فایل یا پوشه']
  ]},
  {name:'پاورشل (PowerShell)',items:[
    ['Get-Process','نمایش پردازش‌های در حال اجرا؛ معادل پاورشلی tasklist'],
    ['Get-Service','نمایش لیست سرویس‌های ویندوز و وضعیت آن‌ها'],
    ['Test-Connection google.com','تست اتصال شبکه؛ معادل پاورشلی ping'],
    ['Get-NetIPConfiguration','نمایش تنظیمات IP؛ معادل پاورشلی ipconfig'],
    ['Get-ChildItem','نمایش محتویات یک پوشه؛ معادل پاورشلی dir'],
    ['Restart-Service نام‌سرویس','ری‌استارت یک سرویس ویندوز'],
    ['Get-EventLog -LogName System -Newest 20','نمایش ۲۰ رخداد اخیر لاگ سیستم']
  ]}
]};

const LINUX_CMDS={sections:[
  {name:'شبکه',items:[
    ['ping -c 4 8.8.8.8','ارسال ۴ بسته پینگ به آدرس مشخص و توقف خودکار'],
    ['ip addr show','نمایش آدرس‌های IP تمام رابط‌های شبکه (دستور مدرن)'],
    ['ifconfig','نمایش و تنظیم رابط‌های شبکه (دستور قدیمی‌تر، نیاز به نصب net-tools)'],
    ['traceroute google.com','نمایش مسیر عبور بسته‌ها تا مقصد'],
    ['dig google.com','استعلام کامل و فنی رکورد DNS یک دامنه'],
    ['nslookup google.com','استعلام سادهٔ DNS یک دامنه'],
    ['ss -tulpn','نمایش پورت‌های باز و برنامهٔ مرتبط با هرکدام (دستور مدرن)'],
    ['netstat -tulpn','مشابه بالا؛ در توزیع‌های قدیمی‌تر یا با نصب net-tools'],
    ['curl -I https://example.com','دریافت فقط هدرهای HTTP یک آدرس، بدون محتوا'],
    ['wget https://example.com/file.zip','دانلود یک فایل از اینترنت'],
    ['ssh user@host','اتصال امن به یک سرور از راه دور'],
    ['scp file.txt user@host:/path/','کپی فایل به سرور دیگر از طریق SSH'],
    ['hostname -I','نمایش سریع آدرس‌های IP سیستم'],
    ['nmcli device status','نمایش وضعیت اتصال شبکه (در سیستم‌های با NetworkManager)']
  ]},
  {name:'سیستم',items:[
    ['uname -a','نمایش اطلاعات کامل کرنل، معماری و نسخهٔ سیستم'],
    ['top','نمایش زندهٔ مصرف CPU و رم توسط پردازش‌ها'],
    ['htop','نسخهٔ رنگی و تعاملی‌تر top (نیاز به نصب جداگانه)'],
    ['free -h','نمایش میزان رم آزاد، استفاده‌شده و swap به شکل خوانا'],
    ['df -h','نمایش فضای اشغال‌شده و آزاد پارتیشن‌های دیسک'],
    ['du -sh foldername','نمایش حجم کل یک پوشه یا فایل'],
    ['uptime','نمایش مدت‌زمان روشن‌بودن سیستم و میانگین بار آن'],
    ['whoami','نمایش نام کاربر فعلی'],
    ['id','نمایش شناسهٔ کاربر (UID) و گروه‌های عضو آن'],
    ['lscpu','نمایش مشخصات کامل پردازنده'],
    ['dmesg | tail','نمایش آخرین پیام‌های لاگ کرنل سیستم']
  ]},
  {name:'فایل و دایرکتوری',items:[
    ['ls -la','نمایش کامل فایل‌ها به‌همراه فایل‌های مخفی و جزئیات دسترسی‌ها'],
    ['cd /path/to/folder','تغییر مسیر جاری'],
    ['pwd','نمایش مسیر کامل دایرکتوری جاری'],
    ['cp -r src dst','کپی یک پوشه به‌همراه تمام محتویات آن'],
    ['mv old new','جابه‌جایی فایل یا تغییر نام آن'],
    ['rm -rf foldername','حذف اجباری و بازگشتی یک پوشه؛ قابل بازگشت نیست',true],
    ['mkdir -p a/b/c','ساخت پوشه به‌همراه مسیرهای تودرتوی لازم'],
    ['find / -name "file.txt"','جست‌وجوی یک فایل با نام مشخص در کل سیستم'],
    ['grep -r "text" .','جست‌وجوی یک عبارت متنی در تمام فایل‌های مسیر جاری'],
    ['chmod 755 file','تغییر سطح دسترسی یک فایل (مالک/گروه/دیگران)'],
    ['chown user:group file','تغییر مالکیت فایل یا پوشه'],
    ['tar -xzvf file.tar.gz','استخراج فایل فشردهٔ tar.gz'],
    ['tar -czvf out.tar.gz folder/','ساخت فایل فشردهٔ tar.gz از یک پوشه'],
    ['ln -s target linkname','ساخت لینک نمادین (symbolic link) به یک فایل یا پوشه'],
    ['cat file.txt','نمایش کامل محتوای یک فایل متنی'],
    ['tail -f log.txt','نمایش زندهٔ خطوط جدید اضافه‌شده به یک فایل لاگ']
  ]},
  {name:'پردازش و سرویس',items:[
    ['ps aux','نمایش تمام پردازش‌های در حال اجرا با جزئیات کامل'],
    ['kill -9 1234','بستن اجباری پردازش با شناسهٔ (PID) مشخص',true],
    ['killall processname','بستن تمام پردازش‌های با یک نام مشخص',true],
    ['systemctl status nginx','نمایش وضعیت فعلی یک سرویس'],
    ['systemctl restart nginx','ری‌استارت یک سرویس'],
    ['systemctl enable nginx','فعال‌کردن اجرای خودکار سرویس هنگام بوت سیستم'],
    ['journalctl -xe','نمایش آخرین لاگ‌های سیستم به‌همراه جزئیات خطا'],
    ['jobs','نمایش پردازش‌های پس‌زمینهٔ ترمینال فعلی'],
    ['nohup command &','اجرای یک دستور در پس‌زمینه که با بستن ترمینال متوقف نشود']
  ]},
  {name:'کاربران و دسترسی',items:[
    ['sudo command','اجرای یک دستور با سطح دسترسی مدیر سیستم'],
    ['su - username','تغییر به حساب کاربری دیگر (پیش‌فرض: root)'],
    ['useradd newuser','ساخت یک حساب کاربری جدید'],
    ['passwd username','تغییر رمز عبور یک کاربر'],
    ['usermod -aG groupname user','افزودن یک کاربر به یک گروه']
  ]},
  {name:'مدیریت بسته‌ها',items:[
    ['apt update && apt upgrade -y','به‌روزرسانی لیست بسته‌ها و نصب به‌روزرسانی‌ها (دبیان/اوبونتو)'],
    ['apt install packagename','نصب یک بستهٔ نرم‌افزاری (دبیان/اوبونتو)'],
    ['yum install packagename','نصب یک بسته در CentOS و RHEL نسخه‌های قدیمی‌تر'],
    ['dnf install packagename','نصب یک بسته در Fedora و RHEL نسخه‌های جدیدتر']
  ]}
]};

const CISCO_CMDS={sections:[
  {name:'پایه و پیکربندی',items:[
    ['enable','ورود به حالت ممتاز (Privileged EXEC) برای دسترسی به دستورات مدیریتی'],
    ['configure terminal','ورود به حالت پیکربندی کلی دستگاه (Global Configuration)'],
    ['show running-config','نمایش پیکربندی فعلی در حال اجرا روی دستگاه'],
    ['show startup-config','نمایش پیکربندی ذخیره‌شده که هنگام روشن‌شدن بارگذاری می‌شود'],
    ['copy running-config startup-config','ذخیرهٔ پیکربندی فعلی تا با ری‌استارت از بین نرود'],
    ['write memory','معادل سریع‌تر دستور بالا برای ذخیرهٔ پیکربندی'],
    ['erase startup-config','پاک‌کردن کامل پیکربندی ذخیره‌شده',true],
    ['reload','ری‌استارت دستگاه',true],
    ['hostname R1','تغییر نام نمایشی دستگاه'],
    ['enable secret MyPass123','تنظیم رمز عبور رمزنگاری‌شده برای ورود به حالت ممتاز'],
    ['exit','خروج یک سطح از حالت پیکربندی فعلی'],
    ['end','خروج کامل به حالت ممتاز از هر سطحی از پیکربندی']
  ]},
  {name:'رابط‌ها (Interfaces)',items:[
    ['interface gigabitEthernet 0/1','ورود به حالت پیکربندی یک رابط مشخص'],
    ['ip address 192.168.1.1 255.255.255.0','تنظیم آدرس IP و سابنت‌ماسک روی رابط جاری'],
    ['no shutdown','فعال‌کردن رابط (رابط‌ها به‌صورت پیش‌فرض خاموش‌اند)'],
    ['shutdown','غیرفعال‌کردن رابط جاری'],
    ['description LINK-TO-SW1','افزودن یک توضیح شناسایی به رابط'],
    ['show ip interface brief','نمایش خلاصهٔ وضعیت و آدرس IP تمام رابط‌ها'],
    ['show interfaces','نمایش جزئیات کامل آماری تمام رابط‌ها']
  ]},
  {name:'مسیریابی',items:[
    ['ip route 0.0.0.0 0.0.0.0 192.168.1.1','تعریف مسیر پیش‌فرض استاتیک به‌سمت یک گیت‌وی'],
    ['show ip route','نمایش جدول مسیریابی فعلی دستگاه'],
    ['router ospf 1','فعال‌سازی و ورود به پیکربندی پروتکل مسیریابی OSPF'],
    ['router eigrp 100','فعال‌سازی و ورود به پیکربندی پروتکل مسیریابی EIGRP'],
    ['network 192.168.1.0 0.0.0.255 area 0','معرفی یک شبکه به فرایند OSPF با ماسک معکوس (wildcard)'],
    ['show ip protocols','نمایش پروتکل‌های مسیریابی فعال و تنظیمات آن‌ها']
  ]},
  {name:'VLAN و سوییچینگ',items:[
    ['vlan 10','ساخت یک VLAN جدید با شناسهٔ مشخص'],
    ['name SALES','نام‌گذاری VLAN در حال پیکربندی'],
    ['switchport mode access','تنظیم پورت سوییچ به حالت Access (برای اتصال یک دستگاه کاربر)'],
    ['switchport access vlan 10','عضو‌کردن پورت در یک VLAN مشخص'],
    ['switchport mode trunk','تنظیم پورت به حالت Trunk (عبور چند VLAN از یک لینک)'],
    ['show vlan brief','نمایش خلاصهٔ تمام VLANها و پورت‌های عضو هرکدام'],
    ['show mac address-table','نمایش جدول آدرس‌های MAC یادگرفته‌شده روی سوییچ']
  ]},
  {name:'عیب‌یابی',items:[
    ['ping 192.168.1.1','تست اتصال به یک آدرس IP مشخص'],
    ['traceroute 192.168.1.1','ردیابی مسیر عبور بسته تا رسیدن به مقصد'],
    ['show version','نمایش نسخهٔ IOS، مدل دستگاه و مدت زمان روشن‌بودن'],
    ['show cdp neighbors','نمایش دستگاه‌های سیسکوی همسایهٔ متصل (پروتکل CDP)'],
    ['show ip protocols','نمایش خلاصهٔ پروتکل‌های مسیریابی در حال اجرا'],
    ['debug ip packet','ردیابی لحظه‌ای بسته‌های عبوری؛ فقط در شبکهٔ آزمایشی استفاده شود',true],
    ['show logging','نمایش لاگ‌های ثبت‌شدهٔ دستگاه']
  ]},
  {name:'امنیت و دسترسی',items:[
    ['line console 0','ورود به تنظیمات پورت کنسول دستگاه'],
    ['password MyPass123','تنظیم رمز عبور برای خط (line) در حال پیکربندی'],
    ['login','فعال‌کردن درخواست رمز عبور هنگام اتصال به آن خط'],
    ['line vty 0 4','ورود به تنظیمات خطوط دسترسی از راه دور (Telnet/SSH)'],
    ['access-list 10 permit 192.168.1.0 0.0.0.255','ساخت یک لیست دسترسی استاندارد برای مجاز‌کردن یک شبکه'],
    ['service password-encryption','رمزنگاری تمام رمزهای عبور ذخیره‌شده در پیکربندی']
  ]}
]};
