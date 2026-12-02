/* ============================================================
   توسعه‌دهندگان
============================================================ */
T('json-formatter','JSON Formatter','JSON Formatter','زیباسازی و فشرده‌سازی JSON با اعتبارسنجی و شمارش کلیدها','dev','braces',['json','formatter','زیباسازی','beautify','جیسون'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="field full"><label for="jin">ورودی JSON</label><div class="iwrap"><textarea id="jin" rows="7" style="direction:ltr;font-family:var(--mono);font-size:13px" placeholder='{"name":"Abzarak","tools":63}'></textarea></div></div>
    <div class="pactions">
      <button class="btn pri" data-beau>${ic('braces')} زیباسازی</button>
      <button class="btn ghost" data-min>فشرده‌سازی</button>
      <div class="iwrap" style="width:140px"><select id="jind"><option value="2">تورفتگی ۲</option><option value="4">تورفتگی ۴</option><option value="t">Tab</option></select></div>
    </div>
    <div class="res ok" data-res hidden></div>
  </div></div>`;
  const inp=$('#jin',root),res=$('[data-res]',root);
  function run(beautify){
    const s=inp.value.trim();
    if(!s){res.hidden=true;return}
    let obj;
    try{obj=JSON.parse(s)}
    catch(e){
      res.hidden=false;res.className='res err';
      res.innerHTML=`<div class="res-head"><span style="color:var(--err)">${ic('alert-triangle')} JSON نامعتبر</span></div><div class="res-body" style="font-size:13.5px">${esc(e.message)}</div>`;
      refreshIcons();return;
    }
    const indSel=$('#jind',root).value;
    const out=beautify?JSON.stringify(obj,null,indSel==='t'?'\t':+indSel):JSON.stringify(obj);
    let keys=0,depth=0;
    (function walk(o,d){if(Array.isArray(o)){depth=Math.max(depth,d);o.forEach(x=>walk(x,d+1))}else if(o&&typeof o==='object'){depth=Math.max(depth,d);for(const k in o){keys++;walk(o[k],d+1)}}})(obj,1);
    res.hidden=false;res.className='res ok';
    res.innerHTML=`<div class="res-head"><span>JSON معتبر — ${faD(keys)} کلید، عمق ${faD(depth)}</span><div class="res-actions">
      <button class="btn sm ghost" data-copy>${ic('copy')} کپی</button><button class="btn sm ghost" data-dl>${ic('download')} دانلود</button></div></div><pre>${esc(out)}</pre>`;
    $('[data-copy]',res).addEventListener('click',()=>copyText(out));
    $('[data-dl]',res).addEventListener('click',()=>{
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([out],{type:'application/json'}));
      a.download='formatted.json';a.click();URL.revokeObjectURL(a.href);
      toast('فایل دانلود شد');
    });
    refreshIcons();
  }
  $('[data-beau]',root).addEventListener('click',()=>run(true));
  $('[data-min]',root).addEventListener('click',()=>run(false));
},{g:'JSON را وارد و «زیباسازی» یا «فشرده‌سازی» را بزنید؛ خطاهای سینتکس با پیام دقیق نمایش داده می‌شود.',x:'{"a":1} ← زیباسازی با تورفتگی خوانا',faq:[['اگر JSON نامعتبر باشد چه می‌شود؟','پیام خطای دقیق پارسر نمایش داده می‌شود تا محل مشکل را پیدا کنید.'],['داده‌ها به سروری فرستاده می‌شود؟','خیر؛ پردازش کامل در مرورگر شما انجام می‌شود.']]});

T('json-validator','JSON Validator','JSON Validator','اعتبارسنجی JSON با گزارش ساختار، عمق و تعداد کلیدها','dev','check',['json','validator','اعتبارسنجی','جیسون'],formTool({
  fields:[{k:'txt',label:'JSON برای اعتبارسنجی',type:'textarea',rows:7,ph:'{"name":"..."}',v:'',full:true}],
  live:false,btn:'اعتبارسنجی',btnIcon:'check',
  compute(v){
    if(!v.txt||!v.txt.trim())return null;
    let obj;
    try{obj=JSON.parse(v.txt)}catch(e){throw new Error('JSON نامعتبر: '+e.message)}
    let keys=0,arrs=0,depth=0;
    (function walk(o,d){
      if(Array.isArray(o)){arrs++;depth=Math.max(depth,d);o.forEach(x=>walk(x,d+1))}
      else if(o&&typeof o==='object'){depth=Math.max(depth,d);for(const k in o){keys++;walk(o[k],d+1)}}
    })(obj,1);
    return{
      html:`<span style="font-size:17px">JSON معتبر است</span>`,
      table:[['وضعیت','معتبر'],['تعداد کلیدها',faD(keys)],['تعداد آرایه‌ها',faD(arrs)],['بیشترین عمق',faD(depth)]],
      copy:'valid',hist:'اعتبارسنجی JSON: معتبر'
    };
  }
}),{g:'متن JSON را وارد و دکمه اعتبارسنجی را بزنید؛ ساختار داده گزارش می‌شود.',x:'بررسی فایل پیکربندی قبل از استفاده در پروژه'});

T('regex-tester','Regex Tester','Regex Tester','آزمودن عبارات باقاعده با هایلایت تطبیق‌ها و گروه‌های ثبت‌شده','dev','regex',['regex','عبارت باقاعده','regexp','تست'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="fgrid">
      <div class="field"><label for="rxP">الگو (بدون /…/)</label><div class="iwrap"><input id="rxP" value="\\d+" style="direction:ltr;font-family:var(--mono)"></div></div>
      <div class="field"><label>پرچم‌ها</label><div class="checkrow" style="margin-top:6px">
        <label><input type="checkbox" data-f="g" checked>g</label>
        <label><input type="checkbox" data-f="i">i</label>
        <label><input type="checkbox" data-f="m">m</label>
        <label><input type="checkbox" data-f="s">s</label>
        <label><input type="checkbox" data-f="u">u</label></div></div>
    </div>
    <div class="field full" style="margin-top:14px"><label for="rxT">متن آزمون</label><div class="iwrap"><textarea id="rxT" rows="5">سفارش ۱۲۳ در تاریخ 2024-05-01 ثبت شد، کد 4567.</textarea></div></div>
    <div class="res ok" data-res hidden></div>
  </div></div>`;
  const p=$('#rxP',root),tx=$('#rxT',root),res=$('[data-res]',root);
  function run(){
    const pat=p.value,txt=tx.value;
    if(!pat||!txt){res.hidden=true;return}
    const flags=$$('[data-f]',root).filter(c=>c.checked).map(c=>c.dataset.f).join('');
    let rx;
    try{rx=new RegExp(pat,flags.includes('g')?flags:flags+'g')}
    catch(e){
      res.hidden=false;res.className='res err';
      res.innerHTML=`<div class="res-body">الگوی نامعتبر: ${esc(e.message)}</div>`;
      return;
    }
    const matches=[...txt.matchAll(rx)].filter(m=>m[0]!=='').slice(0,200);
    let html='',lastI=0;
    matches.forEach(m=>{html+=esc(txt.slice(lastI,m.index))+'<mark>'+esc(m[0])+'</mark>';lastI=m.index+m[0].length});
    html+=esc(txt.slice(lastI));
    res.hidden=false;res.className='res ok';
    let table='';
    const withGroups=matches.filter(m=>m.length>1);
    if(withGroups.length){
      table=`<table class="tbl"><thead><tr><th>#</th>${withGroups[0].slice(1).map((_,i)=>`<th>گروه ${faD(i+1)}</th>`).join('')}</tr></thead><tbody>`+
        withGroups.slice(0,15).map((m,i)=>`<tr><td>${faD(i+1)}</td>${m.slice(1).map(g=>`<td><code>${esc(g??'—')}</code></td>`).join('')}</tr>`).join('')+'</tbody></table>';
    }
    res.innerHTML=`<div class="res-head"><span>${faD(matches.length)} تطبیق یافت</span><div class="res-actions"><button class="btn sm ghost" data-copy>${ic('copy')} کپی تطبیق‌ها</button></div></div>
      <pre style="font-family:Vazirmatn;line-height:2.2">${html||'تطبیقی یافت نشد.'}</pre>${table}`;
    $('[data-copy]',res).addEventListener('click',()=>copyText(matches.map(m=>m[0]).join('\n')));
    refreshIcons();
  }
  [p,tx].forEach(el=>el.addEventListener('input',run));
  $$('[data-f]',root).forEach(c=>c.addEventListener('change',run));
  run();
},{g:'الگو و متن آزمون را وارد کنید؛ تطبیق‌ها هایلایت و گروه‌های ثبت جدول می‌شوند.',x:'\\d{4} ← همه اعداد چهاررقمی متن را پیدا می‌کند'});

T('hash-generator','Hash Generator','Hash Generator','تولید MD5، SHA-1، SHA-256، SHA-512 و CRC32 از متن یا فایل','dev','fingerprint',['hash','هش','md5','sha256','checksum'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="field full"><label for="hIn">متن</label><div class="iwrap"><textarea id="hIn" rows="4" placeholder="متن برای هش…"></textarea></div></div>
    <div class="pactions"><label class="btn ghost" style="cursor:pointer">${ic('file')} انتخاب فایل<input type="file" id="hFile" hidden></label><span class="fhint" style="align-self:center">یا متن بالا را وارد کنید</span></div>
    <div class="kv" data-out><div style="grid-column:1/-1;padding:14px;color:var(--muted)">متن یا فایلی انتخاب نشده است.</div></div>
  </div></div>`;
  const inp=$('#hIn',root),out=$('[data-out]',root);
  async function hashBytes(bytes){
    const rows=[
      ['MD5',md5hex(bytes)],
      ['SHA-1',await subtleHash('SHA-1',bytes)],
      ['SHA-256',await subtleHash('SHA-256',bytes)],
      ['SHA-384',await subtleHash('SHA-384',bytes)],
      ['SHA-512',await subtleHash('SHA-512',bytes)],
      ['CRC32',crc32(bytes)]
    ];
    out.innerHTML=rows.map(r=>`<div>${r[0]}</div><div style="cursor:pointer" title="کلیک = کپی" data-h="${r[1]}"><code>${r[1]}</code></div>`).join('');
    $$('[data-h]',out).forEach(d=>d.addEventListener('click',()=>copyText(d.dataset.h)));
    refreshIcons();
  }
  const emptyMsg=()=>{out.innerHTML='<div style="grid-column:1/-1;padding:14px;color:var(--muted)">متن یا فایلی انتخاب نشده است.</div>'};
  inp.addEventListener('input',()=>{
    if(!inp.value){emptyMsg();return}
    hashBytes(new TextEncoder().encode(inp.value));
  });
  $('#hFile',root).addEventListener('change',async e=>{
    const f=e.target.files[0];if(!f)return;
    toast('در حال محاسبه هش فایل…');
    const bytes=new Uint8Array(await f.arrayBuffer());
    hashBytes(bytes);
  });
},{g:'متن را بنویسید یا فایل انتخاب کنید تا همه هش‌ها همزمان تولید شوند؛ با کلیک روی هر مقدار کپی می‌شود.',x:'هش SHA-256 متن «سلام» برای بررسی یکپارچگی',faq:[['هش برای چیست؟','برای بررسی یکپارچگی فایل، ذخیره امن رمز عبور و امضای دیجیتال. محاسبه کاملاً در مرورگر انجام می‌شود.'],['فایل به سرور می‌رود؟','خیر؛ فایل در مرورگر خوانده و هش می‌شود.']]});

T('uuid-generator','UUID Generator','UUID Generator','تولید UUID نسخه ۴ با رمزنگاری امن مرورگر','dev','fingerprint',['uuid','guid','شناسه یکتا','uuidv4'],formTool({
  fields:[
    {k:'n',label:'تعداد',v:'5',num:true},
    {k:'up',label:'حروف بزرگ',opts:[['0','خیر'],['1','بله']],v:'0'}
  ],
  live:false,btn:'تولید UUID',btnIcon:'sparkles',
  compute(v){
    const n=Math.max(1,Math.min(100,v.n??1));
    const list=[];
    for(let i=0;i<n;i++){
      let u;
      if(crypto.randomUUID)u=crypto.randomUUID();
      else{
        const b=crypto.getRandomValues(new Uint8Array(16));
        b[6]=b[6]&0x0f|0x40;b[8]=b[8]&0x3f|0x80;
        const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');
        u=`${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
      }
      if(v.up==='1')u=u.toUpperCase();
      list.push(u);
    }
    return{html:`${faD(n)} شناسه تولید شد`,pre:list.join('\n'),copy:list.join('\n'),hist:`تولید ${n} UUID`};
  }
}),{g:'تعداد را مشخص و دکمه تولید را بزنید؛ شناسه‌ها با crypto API مرورگر ساخته می‌شوند.',x:'۵ شناسه برای رکوردهای دیتابیس',faq:[['UUID نسخه ۴ چیست؟','شناسه‌ای تصادفی و ۱۲۲ بیتی که احتمال تکرار آن عملاً صفر است — مناسب کلید یکتا.']]});

T('base64','Base64 Encode/Decode','Base64','کدگذاری و کدگشایی Base64 با پشتیبانی کامل فارسی/UTF-8','dev','code',['base64','کدگذاری','encode','decode','بس۶۴'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="tabs"><button class="on" data-m="e">کدگذاری (Encode)</button><button data-m="d">کدگشایی (Decode)</button></div>
    <div class="field full"><label for="b64in">ورودی</label><div class="iwrap"><textarea id="b64in" rows="5" placeholder="متن…"></textarea></div></div>
    <div class="res ok" data-res hidden></div>
  </div></div>`;
  let mode='e';
  const inp=$('#b64in',root),res=$('[data-res]',root);
  $$('[data-m]',root).forEach(b=>b.addEventListener('click',()=>{
    mode=b.dataset.m;
    $$('[data-m]',root).forEach(x=>x.classList.toggle('on',x===b));
    inp.placeholder=mode==='e'?'متن…':'Base64…';
    run();
  }));
  function run(){
    const s=inp.value;
    if(!s){res.hidden=true;return}
    try{
      let out;
      if(mode==='e')out=b64e(new TextEncoder().encode(s));
      else out=new TextDecoder().decode(b64d(s.replace(/\s/g,'')));
      res.hidden=false;res.className='res ok';
      res.innerHTML=`<div class="res-head"><span>خروجی</span><div class="res-actions"><button class="btn sm ghost" data-copy>${ic('copy')} کپی</button></div></div><pre>${esc(out)}</pre>`;
      $('[data-copy]',res).addEventListener('click',()=>copyText(out));
    }catch(e){
      res.hidden=false;res.className='res err';
      res.innerHTML=`<div class="res-body">ورودی Base64 معتبر نیست.</div>`;
    }
    refreshIcons();
  }
  inp.addEventListener('input',run);
},{g:'حالت Encode یا Decode را انتخاب و ورودی را بنویسید؛ تبدیل زنده انجام می‌شود.',x:'«سلام» ← رشته Base64 معادل'});

T('meta-tag-generator','تولید Meta Tag','Meta Tag Generator','ساخت تگ‌های SEO و Open Graph با پیش‌نمایش نتیجه در گوگل','dev','code',['meta tag','سئو','seo','open graph','تگ'],formTool({
  fields:[
    {k:'title',label:'عنوان صفحه',v:'',ph:'مثلاً: فروشگاه اینترنتی نمونه',full:true},
    {k:'desc',label:'توضیحات متا (۱۵۰-۱۶۰ کاراکتر)',type:'textarea',rows:2,ph:'توضیح کوتاه صفحه…',full:true},
    {k:'kw',label:'کلمات کلیدی (با ویرگول)',v:'',full:true},
    {k:'url',label:'نشانی صفحه',v:'',ph:'https://example.com/page',full:true},
    {k:'img',label:'تصویر Open Graph',v:'',ph:'https://example.com/og.jpg',full:true},
    {k:'robots',label:'Robots',opts:[['index, follow','index, follow'],['noindex, follow','noindex, follow'],['index, nofollow','index, nofollow'],['noindex, nofollow','noindex, nofollow']]}
  ],
  live:false,btn:'تولید تگ‌ها',btnIcon:'code',
  compute(v,root){
    if(!v.title&&!v.desc)return null;
    const ea=x=>String(x).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const et=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const m=(n,c)=>c?`  <meta name="${n}" content="${ea(c)}">\n`:'';
    const og=(p,c)=>c?`  <meta property="og:${p}" content="${ea(c)}">\n`:'';
    let code='';
    if(v.title){code+=`  <title>${et(v.title)}</title>\n`;code+=og('title',v.title)}
    if(v.desc)code+=m('description',v.desc)+og('description',v.desc);
    if(v.kw)code+=m('keywords',v.kw);
    code+=m('robots',v.robots);
    if(v.url){code+=`  <link rel="canonical" href="${ea(v.url)}">\n`;code+=og('url',v.url)}
    if(v.img)code+=og('image',v.img);
    code+='  <meta property="og:type" content="website">\n  <meta name="twitter:card" content="summary_large_image">\n';
    setTimeout(()=>{
      const res=$('[data-res]',root);
      if(!res||res.hidden||!res.classList.contains('ok'))return;
      const old=res.querySelector('.serp');if(old)old.remove();
      const box=document.createElement('div');
      box.className='serp';
      box.innerHTML=`<span class="u">${esc(v.url||'https://example.com')}</span><div class="t">${esc(v.title||'عنوان صفحه')}</div><div class="d">${esc(v.desc||'توضیحات صفحه اینجا نمایش داده می‌شود…')}</div>`;
      res.append(box);
    },0);
    return{
      html:'کد آماده درج در head',pre:code,copy:code,
      sub:`طول عنوان: ${faD((v.title||'').length)} — طول توضیح: ${faD((v.desc||'').length)} کاراکتر`,
      hist:'تولید متاتگ'
    };
  }
}),{g:'اطلاعات صفحه را وارد کنید؛ کد تگ‌ها به‌همراه پیش‌نمایش نتیجه در نتایج گوگل تولید می‌شود.',x:'عنوان کمتر از ۶۰ و توضیح بین ۱۵۰ تا ۱۶۰ کاراکتر ایده‌آل است'});
