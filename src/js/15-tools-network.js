/* ============================================================
   شبکه
============================================================ */
async function fetchJSON(url,errMsg,timeoutMs=12000){
  const ctrl=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(),timeoutMs);
  try{
    const r=await fetch(url,{signal:ctrl.signal});
    if(!r.ok)throw new Error('http '+r.status);
    return await r.json();
  }catch(e){
    throw new Error(e&&e.name==='AbortError'?'پاسخی نیامد؛ اتصال کند است یا سرویس جواب نمی‌دهد. دوباره تلاش کنید.':errMsg);
  }finally{
    clearTimeout(timer);
  }
}
const kvHTML=rows=>`<div class="kv">${rows.map(r=>`<div>${r[0]}</div><div>${r[1]}</div>`).join('')}</div>`;

T('ip-lookup','اطلاعات شبکه IP','IP Lookup','استعلام جزئیات هر IP عمومی در جهان','net','server',['ip lookup','استعلام ip','whois','موقعیت ip'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="field full"><label for="iplIn">نشانی IP (خالی = IP خودتان)</label><div class="iwrap"><input id="iplIn" placeholder="8.8.8.8" style="direction:ltr;font-family:var(--mono)"></div></div>
    <div class="pactions"><button class="btn pri" data-run>${ic('search')} استعلام</button></div>
    <div data-out style="margin-top:14px"></div>
    <p style="margin:12px 2px 0;color:var(--muted);font-size:12.5px">استعلام مستقیم از سرویس <span class="host">ipwho.is</span> انجام می‌شود؛ نشانی IP شما برای آن سرویس دیده می‌شود.</p>
  </div></div>`;
  const out=$('[data-out]',root);
  async function run(){
    const ip=$('#iplIn',root).value.trim();
    if(ip&&!/^[\d.]+$/.test(ip)){out.innerHTML=`<div class="res err"><div class="res-body">نشانی IP معتبر نیست.</div></div>`;return}
    out.innerHTML=`<div class="spin"></div>`;
    try{
      const d=await fetchJSON('https://ipwho.is/'+(ip?ip:''),'استعلام ناموفق بود.');
      if(!d.ip)throw new Error();
      out.innerHTML=`<div class="res ok"><div class="res-body" style="direction:ltr;font-family:var(--mono);cursor:pointer" data-c="${esc(d.ip)}">${esc(d.ip)}</div></div>`+
        kvHTML([['کشور',esc(d.country||'—')],['استان',esc(d.region||'—')],['شهر',esc(d.city||'—')],['ISP',esc((d.connection&&d.connection.isp)||'—')],['ASN','AS'+((d.connection&&d.connection.asn)||'—')],['منطقه زمانی',esc((d.timezone&&d.timezone.id)||'—')]]);
      $('[data-c]',out).addEventListener('click',()=>copyText(d.ip));
    }catch(e){
      out.innerHTML=`<div class="res err"><div class="res-body">استعلام ناموفق بود؛ IP را بررسی کنید یا اتصال را چک کنید.</div></div>`;
    }
    refreshIcons();
  }
  $('[data-run]',root).addEventListener('click',run);
  $('#iplIn',root).addEventListener('keydown',e=>{if(e.key==='Enter')run()});
},{g:'نشانی IP دلخواه را وارد کنید؛ کشور، شهر، ISP و ASN نمایش داده می‌شود.',x:'استعلام 8.8.8.8 ← Google DNS'});

T('dns-lookup','DNS Lookup','DNS Lookup','استعلام رکوردهای DNS هر دامنه (A، AAAA، MX، TXT و…)','net','network',['dns','دی ان اس','dns lookup','رکورد'],function(root,t){
  const TYPES=[['A','A (نشانی IPv4)'],['AAAA','AAAA (IPv6)'],['CNAME','CNAME'],['MX','MX (ایمیل)'],['TXT','TXT'],['NS','NS (نیم‌سرور)'],['SOA','SOA']];
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="fgrid">
      <div class="field"><label for="dnsD">دامنه</label><div class="iwrap"><input id="dnsD" placeholder="example.com" style="direction:ltr;font-family:var(--mono)"></div></div>
      <div class="field"><label for="dnsT">نوع رکورد</label><div class="iwrap"><select id="dnsT">${TYPES.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select></div></div>
    </div>
    <div class="pactions"><button class="btn pri" data-run>${ic('search')} استعلام</button></div>
    <div data-out style="margin-top:14px"></div>
    <p style="margin:12px 2px 0;color:var(--muted);font-size:12.5px">پرس‌وجو از طریق <span class="host">dns.google</span> انجام می‌شود و نام دامنه‌ای که می‌پرسید برای آن سرویس ثبت می‌شود.</p>
  </div></div>`;
  const out=$('[data-out]',root);
  const TN={1:'A',28:'AAAA',5:'CNAME',15:'MX',16:'TXT',2:'NS',6:'SOA',257:'CAA'};
  async function run(){
    const d=$('#dnsD',root).value.trim().replace(/^https?:\/\//,'').split('/')[0];
    const ty=$('#dnsT',root).value;
    if(!d){out.innerHTML=`<div class="res err"><div class="res-body">نام دامنه را وارد کنید.</div></div>`;return}
    out.innerHTML=`<div class="spin"></div><p style="color:var(--muted);font-size:13px;margin-top:8px">در حال پرس‌وجو…</p>`;
    try{
      const r=await fetchJSON(`https://dns.google/resolve?name=${encodeURIComponent(d)}&type=${ty}`,'پرس‌وجو ناموفق بود.');
      if(r.Status!==0||!r.Answer){
        out.innerHTML=`<div class="res err"><div class="res-body">رکورد ${ty} برای «${esc(d)}» یافت نشد.</div></div>`;
      }else{
        out.innerHTML=`<div class="res ok"><div class="res-body" style="font-size:15px">${faD(r.Answer.length)} رکورد یافت شد</div></div>
        <table class="tbl"><thead><tr><th>نام</th><th>نوع</th><th>TTL</th><th>مقدار</th></tr></thead><tbody>${r.Answer.map(a=>`<tr><td style="direction:ltr;font-family:var(--mono);font-size:12px">${esc(a.name)}</td><td>${TN[a.type]||a.type}</td><td>${faD(a.TTL)}</td><td style="direction:ltr;font-family:var(--mono);font-size:12px;word-break:break-all">${esc(a.data)}</td></tr>`).join('')}</tbody></table>`;
      }
    }catch(e){
      out.innerHTML=`<div class="res err"><div class="res-body">پرس‌وجو ناموفق بود؛ اتصال اینترنت را بررسی کنید.</div></div>`;
    }
    refreshIcons();
  }
  $('[data-run]',root).addEventListener('click',run);
  $('#dnsD',root).addEventListener('keydown',e=>{if(e.key==='Enter')run()});
},{g:'دامنه و نوع رکورد را انتخاب کنید؛ پرس‌وجو از طریق Google DNS (DoH) انجام می‌شود.',x:'MX گوگل ← smtp.google.com',faq:[['از چه سرویسی استفاده می‌شود؟','DNS over HTTPS عمومی گوگل (dns.google) که نیازی به کلید ندارد.']]});

T('subnet-calculator','Subnet Calculator','Subnet Calculator','محاسبه کامل زیرشبکه: Network، Broadcast، بازه هاست و ماسک','net','binary',['subnet','ساب نت','سابنت','زیرشبکه','netmask','شبکه'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="fgrid">
      <div class="field"><label for="scIp">نشانی IP</label><div class="iwrap"><input id="scIp" value="192.168.1.10" style="direction:ltr;font-family:var(--mono)"></div></div>
      <div class="field"><label for="scPf">پیشوند CIDR</label><div class="iwrap"><input id="scPf" value="24" inputmode="numeric"></div></div>
    </div>
    <div data-out style="margin-top:14px"></div>
  </div></div>`;
  const out=$('[data-out]',root);
  function run(){
    const ip=ipToInt($('#scIp',root).value);
    const pf=pnum($('#scPf',root).value);
    if(ip===null){out.innerHTML=`<div class="res err"><div class="res-body">نشانی IP معتبر نیست. مثال: 192.168.1.10</div></div>`;return}
    if(pf===null||pf<0||pf>32){out.innerHTML=`<div class="res err"><div class="res-body">پیشوند باید عددی بین ۰ تا ۳۲ باشد.</div></div>`;return}
    const mask=maskOf(pf),net=(ip&mask)>>>0,bc=(net|(~mask>>>0))>>>0;
    const hosts=pf>=31?(pf===31?2:1):Math.pow(2,32-pf)-2;
    out.innerHTML=`<div class="res ok"><div class="res-body" style="direction:ltr;font-family:var(--mono);font-size:20px">${intToIp(net)}/${pf}</div><div class="sub">شبکه ${isPrivate(ip)?'خصوصی':'عمومی'} — کلاس ${ipClass(ip)}</div></div>`+
      kvHTML([['نشانی شبکه',`<code>${intToIp(net)}</code>`],['ماسک زیرشبکه',`<code>${intToIp(mask)}</code>`],['وایلدکارد',`<code>${intToIp(~mask>>>0)}</code>`],['Broadcast',`<code>${intToIp(bc)}</code>`],['اولین هاست',`<code>${pf>=31?intToIp(net):intToIp(net+1)}</code>`],['آخرین هاست',`<code>${pf>=31?intToIp(bc):intToIp(bc-1)}</code>`],['تعداد هاست',fmt(hosts,0)],['دودویی شبکه',`<code style="font-size:11px">${bin32(net)}</code>`]]);
  }
  $('#scIp',root).addEventListener('input',run);
  $('#scPf',root).addEventListener('input',run);
  run();
},{g:'IP و پیشوند (/۲۴ مثل ۲۵۵.۲۵۵.۲۵۵.۰) را وارد کنید؛ همه مشخصات زیرشبکه زنده محاسبه می‌شود.',x:'192.168.1.10/24 ← شبکه 192.168.1.0، ۲۵۴ هاست',faq:[['CIDR چیست؟','روش نوشتن ماسک با تعداد بیت‌های شبکه؛ /24 معادل ماسک 255.255.255.0 است.']]});

T('cidr-calculator','CIDR Calculator','CIDR Calculator','جدول مرجع CIDR و محاسبه تقسیم شبکه','net','layers',['cidr','تقسیم شبکه','supernet','جدول cidر'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <h3 style="font-size:14px;font-weight:700;margin-bottom:10px">تقسیم شبکه</h3>
    <div class="fgrid">
      <div class="field"><label for="cdP1">پیشوند فعلی</label><div class="iwrap"><input id="cdP1" value="16" inputmode="numeric"></div></div>
      <div class="field"><label for="cdP2">پیشوند جدید (بزرگ‌تر)</label><div class="iwrap"><input id="cdP2" value="24" inputmode="numeric"></div></div>
    </div>
    <div data-split style="margin-top:12px"></div>
    <h3 style="font-size:14px;font-weight:700;margin:20px 0 10px">جدول مرجع CIDR</h3>
    <div style="max-height:340px;overflow:auto;border:1px solid var(--line);border-radius:var(--r-sm)">
    <table class="tbl" style="margin-top:0"><thead><tr><th>پیشوند</th><th>ماسک</th><th>تعداد هاست</th></tr></thead><tbody>
    ${Array.from({length:33},(_,p)=>{const m=maskOf(p);return `<tr><td><code>/${p}</code></td><td><code>${intToIp(m)}</code></td><td>${faD((p>=31?(p===31?2:1):Math.pow(2,32-p)-2).toLocaleString('en-US'))}</td></tr>`}).join('')}
    </tbody></table></div>
  </div></div>`;
  const box=$('[data-split]',root);
  function run(){
    const a=pnum($('#cdP1',root).value),b=pnum($('#cdP2',root).value);
    if(a===null||b===null||a<0||a>32||b<0||b>32){box.innerHTML='';return}
    if(b<=a){box.innerHTML=`<div class="res err"><div class="res-body">پیشوند جدید باید از پیشوند فعلی بزرگ‌تر باشد (تقسیم).</div></div>`;return}
    const n=Math.pow(2,b-a),hosts=b>=31?(b===31?2:1):Math.pow(2,32-b)-2;
    box.innerHTML=`<div class="res ok"><div class="res-body">${fmt(n,0)} زیرشبکه</div><div class="sub">هر زیرشبکه ${fmt(hosts,0)} هاست دارد — هر /${faD(b)} یک /${faD(a)} را به ${fmt(n,0)} بخش تقسیم می‌کند.</div></div>`;
  }
  $('#cdP1',root).addEventListener('input',run);
  $('#cdP2',root).addEventListener('input',run);
  run();
},{g:'برای تقسیم، پیشوند فعلی و هدف را وارد کنید؛ جدول پایین مرجع کامل ماسک‌هاست.',x:'/16 → /24 یعنی ۲۵۶ زیرشبکه با ۲۵۴ هاست'});

T('ip-to-binary','تبدیل IP به Binary','IP to Binary','نمایش دودویی و شانزده‌هشتی نشانی IPv4','net','binary',['ip به binary','دودویی','باینری','تبدیل ip'],formTool({live:true,
  fields:[{k:'ip',label:'نشانی IPv4',v:'192.168.1.1',ph:'192.168.1.1',full:true}],
  compute(v){
    const ip=ipToInt(v.ip);
    if(ip===null)return null;
    const rows=[];
    for(let i=3;i>=0;i--){
      const oct=(ip>>>(i*8))&255;
      rows.push([`<code>${oct}</code>`,`<code>${oct.toString(2).padStart(8,'0')}</code>`,`<code>${oct.toString(16).padStart(2,'0').toUpperCase()}</code>`]);
    }
    return{
      html:`<code style="font-size:14px;direction:ltr;unicode-bidi:embed">${bin32(ip)}</code>`,copy:bin32(ip),
      sub:`دهدهی: ${ip} — شانزده‌هشتی: 0x${ip.toString(16).toUpperCase().padStart(8,'0')}`,
      table:[['اکتت','دودویی','شانزده‌هشتی'],...rows],
      hist:`${v.ip} → ${bin32(ip)}`
    };
  }
}),{g:'نشانی IPv4 را وارد کنید تا نمای دودویی و شانزده‌هشتی هر اکتت نمایش داده شود.',x:'192.168.1.1 ← 11000000.10101000.00000001.00000001'});

T('speed-test','تست سرعت اینترنت','Speed Test','اندازه‌گیری سرعت دانلود و تاخیر با چند سرور جایگزین (سازگار با شبکه ایران)','net','gauge',['تست سرعت','سرعت اینترنت','speed test','پینگ'],function(root,t){
  const SOURCES=[
    {name:'jsDelivr',ping:'https://cdn.jsdelivr.net/npm/jquery@3.7.1/LICENSE.txt',down:'https://cdn.jsdelivr.net/npm/typescript@5.3.3/lib/typescript.js'},
    {name:'ویکی‌مدیا',ping:'https://upload.wikimedia.org/wikipedia/commons/c/c8/Example.jpg',down:'https://upload.wikimedia.org/wikipedia/commons/3/3f/Fronalpstock_big.jpg'},
    {name:'unpkg',ping:'https://unpkg.com/jquery@3.7.1/LICENSE.txt',down:'https://unpkg.com/typescript@5.3.3/lib/typescript.js'}
  ];
  root.innerHTML=`<div class="fade"><div class="panel" style="text-align:center">
    <button class="btn pri" data-run>${ic('gauge')} شروع تست</button>
    <div data-out style="margin-top:16px"></div>
  </div></div>`;
  const out=$('[data-out]',root),btn=$('[data-run]',root);
  const url4=u=>u+(u.includes('?')?'&':'?')+'r='+Math.random();
  async function pingOnce(url){
    const c=new AbortController();
    const kill=setTimeout(()=>c.abort(),6000);
    try{
      const t0=performance.now();
      const r=await fetch(url4(url),{cache:'no-store',signal:c.signal});
      if(!r.ok)return null;
      await r.arrayBuffer();
      return performance.now()-t0;
    }catch(e){return null}
    finally{clearTimeout(kill)}
  }
  async function measure(url,sampleMs,onTick){
    const c=new AbortController();
    const kill=setTimeout(()=>c.abort(),25000);
    try{
      const t0=performance.now();
      const res=await fetch(url4(url),{cache:'no-store',signal:c.signal});
      if(!res.ok)throw new Error('http '+res.status);
      if(!res.body){
        const buf=await res.arrayBuffer();
        return{bytes:buf.byteLength,sec:Math.max((performance.now()-t0)/1000,0.001),complete:true};
      }
      const rd=res.body.getReader();
      let bytes=0,decided=null;
      for(;;){
        const{done,value}=await rd.read();
        if(done)break;
        bytes+=value.length;
        const sec=(performance.now()-t0)/1000;
        if(sec>0.15)onTick(bytes,sec);
        if(sec>=sampleMs){decided={bytes,sec};try{await rd.cancel()}catch(e){}break}
      }
      if(decided)return{bytes:decided.bytes,sec:decided.sec,complete:false};
      return{bytes,sec:Math.max((performance.now()-t0)/1000,0.001),complete:true};
    }finally{clearTimeout(kill)}
  }
  function imgMs(url,maxMs){
    return new Promise((ok,no)=>{
      const im=new Image();
      const t0=performance.now();
      const to=setTimeout(()=>{im.src='';no(new Error('timeout'))},maxMs);
      im.onload=()=>{clearTimeout(to);ok(performance.now()-t0)};
      im.onerror=()=>{clearTimeout(to);no(new Error('fail'))};
      im.src=url4(url);
    });
  }
  btn.addEventListener('click',async()=>{
    btn.disabled=true;
    try{
      out.innerHTML=`<p style="color:var(--muted);font-size:13px">اندازه‌گیری تاخیر…</p>`;
      let ping=null;
      for(const s of SOURCES){
        const v=await pingOnce(s.ping);
        if(v!==null&&(ping===null||v<ping))ping=v;
        if(ping!==null&&ping<300)break;
      }
      let mbps=0,used=null;
      for(const s of SOURCES){
        out.innerHTML=`<p style="color:var(--muted);font-size:13px">اندازه‌گیری از سرور ${esc(s.name)}…</p><div class="progress"><div></div></div><p data-live style="font-size:30px;font-weight:800;color:var(--acc);margin-top:8px">—</p>`;
        const live=$('[data-live]',out),bar=$('.progress>div',out);
        try{
          const r=await measure(s.down,6000,(b,sec)=>{
            live.textContent=fmt(b*8/1e6/sec,1)+' Mbps';
            bar.style.width=Math.min(95,sec/6*100)+'%';
          });
          if(r.bytes>200000){
            mbps=r.bytes*8/1e6/r.sec;
            used=s.name+(r.complete?'':' (نمونه‌گیری ۶ ثانیه‌ای)');
            break;
          }
        }catch(e){}
      }
      if(!used){
        out.innerHTML=`<p style="color:var(--muted);font-size:13px">تلاش با روش جایگزین…</p>`;
        try{
          const ms=await imgMs(SOURCES[1].down,25000);
          mbps=4.9e6*8/1e6/(ms/1000);
          used='تصویر (تقریبی)';
        }catch(e){}
      }
      if(!used)throw new Error('none');
      out.innerHTML=`<div class="res ok" style="margin-top:0"><div class="res-body">${fmt(mbps,1)} <span style="font-size:14px;color:var(--muted);font-weight:500">مگابیت بر ثانیه</span></div><div class="sub">سرعت دانلود — منبع: ${esc(used)}</div></div>`+
        kvHTML([['تاخیر (Ping)',ping!==null?faD(Math.round(ping))+' میلی‌ثانیه':'قابل اندازه‌گیری نبود'],['سرعت دانلود',fmt(mbps,1)+' Mbps'],['سرور تست',esc(used)]]);
      toast('تست سرعت کامل شد');
    }catch(e){
      out.innerHTML=`<div class="res err"><div class="res-body">هیچ‌کدام از سرورها پاسخ ندادند؛ اتصال را بررسی کنید یا بعداً دوباره امتحان کنید.</div></div>`;
    }
    btn.disabled=false;refreshIcons();
  });
},{g:'سرعت دانلود و تاخیر از چند سرور (jsDelivr، ویکی‌مدیا، unpkg) اندازه‌گیری می‌شود؛ اگر سروری از شبکه شما در دسترس نباشد، سرور بعدی خودکار امتحان می‌شود. حجم مبنای محاسبه، داده واقعی دریافتی است و برای اتصال‌های کند پس از ۶ ثانیه نتیجه‌گیری می‌شود.',x:'مقایسه سرعت Wi-Fi و داده همراه',faq:[['چرا چند سرور؟','برخی سرویس‌های خارجی از ایران در دسترس نیستند (مثل تست قبلی روی Cloudflare)؛ ابزار از اولین سرور پاسخ‌دهنده استفاده می‌کند تا همیشه نتیجه بگیرید.'],['چرا عدد کمی با اپ‌های دیگر فرق دارد؟','سرعت به سرور انتخابی، فاصله و بار شبکه بستگی دارد؛ اختلاف چند درصد طبیعی است.']]});
