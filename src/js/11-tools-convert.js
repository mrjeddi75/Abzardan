/* ============================================================
   تبدیل‌ها
============================================================ */
function mkUnit(id,title,en,desc,icon,kw,units,toB,fromB,g,x){
  T(id,title,en,desc,'conv',icon,kw,unitMount(units,toB,fromB),{g,x});
}
mkUnit('unit-length','تبدیل طول','Length Converter','تبدیل طول بین متر، کیلومتر، اینچ، فوت، مایل و…','ruler',['طول','length','کیلومتر','km','متر','mile','اینچ'],
  [{k:'mm',n:'میلی‌متر'},{k:'cm',n:'سانتی‌متر'},{k:'m',n:'متر'},{k:'km',n:'کیلومتر'},{k:'in',n:'اینچ'},{k:'ft',n:'فوت'},{k:'mi',n:'مایل'}],
  (v,u)=>v*({mm:0.001,cm:0.01,m:1,km:1000,in:0.0254,ft:0.3048,mi:1609.344}[u]),
  (v,u)=>v/{mm:0.001,cm:0.01,m:1,km:1000,in:0.0254,ft:0.3048,mi:1609.344}[u],
  'مقدار و دو واحد مبدا/مقصد را انتخاب کنید؛ جدول تبدیل به همه واحدها هم نمایش داده می‌شود.','۵ کیلومتر = ۵٬۰۰۰ متر = ۳٫۱۰۷ مایل');
mkUnit('unit-weight','تبدیل وزن','Weight Converter','تبدیل وزن بین گرم، کیلوگرم، تن، اونس و پوند','scale',['وزن','weight','کیلوگرم','kg','گرم','پوند'],
  [{k:'mg',n:'میلی‌گرم'},{k:'g',n:'گرم'},{k:'kg',n:'کیلوگرم'},{k:'t',n:'تن'},{k:'mesq',n:'مثقال'},{k:'oz',n:'اونس'},{k:'lb',n:'پوند'}],
  (v,u)=>v*({mg:1e-6,g:0.001,kg:1,t:1000,mesq:0.004608,oz:0.028349523,lb:0.45359237}[u]),
  (v,u)=>v/{mg:1e-6,g:0.001,kg:1,t:1000,mesq:0.004608,oz:0.028349523,lb:0.45359237}[u],
  'وزن را وارد و واحدها را انتخاب کنید.','۷۵ کیلوگرم = ۱۶۵٫۳۵ پوند');
mkUnit('unit-volume','تبدیل حجم','Volume Converter','تبدیل حجم بین لیتر، متر مکعب، گالن و فنجان','beaker',['حجم','volume','لیتر','litre','گالن'],
  [{k:'ml',n:'میلی‌لیتر'},{k:'l',n:'لیتر'},{k:'m3',n:'متر مکعب'},{k:'cm3',n:'سانتی‌متر مکعب'},{k:'gal',n:'گالن آمریکا'},{k:'cup',n:'فنجان (۲۴۰ml)'}],
  (v,u)=>v*({ml:0.001,l:1,m3:1000,cm3:0.001,gal:3.785411784,cup:0.24}[u]),
  (v,u)=>v/{ml:0.001,l:1,m3:1000,cm3:0.001,gal:3.785411784,cup:0.24}[u],
  'حجم را وارد و واحدها را انتخاب کنید.','۲ گالن ≈ ۷٫۵۷ لیتر');
mkUnit('unit-area','تبدیل مساحت','Area Converter','تبدیل مساحت بین متر مربع، هکتار، فوت مربع و ایکر','square',['مساحت','area','متر مربع','هکتار','ایکر','acre'],
  [{k:'m2',n:'متر مربع'},{k:'km2',n:'کیلومتر مربع'},{k:'ha',n:'هکتار'},{k:'ft2',n:'فوت مربع'},{k:'acre',n:'ایکر (Acre)'}],
  (v,u)=>v*({m2:1,km2:1e6,ha:10000,ft2:0.09290304,acre:4046.8564224}[u]),
  (v,u)=>v/{m2:1,km2:1e6,ha:10000,ft2:0.09290304,acre:4046.8564224}[u],
  'مساحت را وارد کنید (مثلاً زمین یا ملک).','۲ هکتار = ۲۰٬۰۰۰ متر مربع');
mkUnit('unit-speed','تبدیل سرعت','Speed Converter','تبدیل سرعت بین متر/کیلومتر/مایل بر ساعت و گره','gauge',['سرعت','speed','کیلومتر بر ساعت','kmh','mph','گره'],
  [{k:'ms',n:'متر بر ثانیه'},{k:'kmh',n:'کیلومتر بر ساعت'},{k:'mph',n:'مایل بر ساعت'},{k:'kn',n:'گره (ناوتی)'}],
  (v,u)=>v*({ms:1,kmh:1/3.6,mph:0.44704,kn:1852/3600}[u]),
  (v,u)=>v/{ms:1,kmh:1/3.6,mph:0.44704,kn:1852/3600}[u],
  'سرعت را وارد کنید.','۱۰۰ km/h ≈ ۲۷٫۷۸ m/s');
T('unit-temperature','تبدیل دما','Temperature Converter','تبدیل دما بین سلسیوس، فارنهایت و کلوین','conv','thermometer',['دما','temperature','celsius','fahrenheit','kelvin','سلسیوس','فارنهایت','کلوین'],
  unitMount([{k:'c',n:'سلسیوس (°C)'},{k:'f',n:'فارنهایت (°F)'},{k:'k',n:'کلوین (K)'}],
    (v,u)=>u==='c'?v:(u==='f'?(v-32)*5/9:v-273.15),
    (v,u)=>u==='c'?v:(u==='f'?v*9/5+32:v+273.15)),
  {g:'دما را وارد و واحد مبدا را انتخاب کنید (مقدار منفی هم مجاز است).',x:'۳۷°C = ۹۸٫۶°F'});

T('date-converter','تبدیل تاریخ شمسی/میلادی','Date Converter','تبدیل دقیق تاریخ شمسی به میلادی و میلادی به شمسی، با نام روز هفته','conv','calendar',['تبدیل تاریخ','date converter','تاریخ','jalali','gregorian','شمسی به میلادی','میلادی به شمسی'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="seg" role="tablist" aria-label="جهت تبدیل">
      <button type="button" role="tab" data-mode="j2g" class="on" aria-selected="true">شمسی ← میلادی</button>
      <button type="button" role="tab" data-mode="g2j" aria-selected="false">میلادی ← شمسی</button>
    </div>
    <div class="fgrid">
      <div class="field full"><label for="dcin" data-lbl>تاریخ شمسی</label>
        <div class="iwrap"><input id="dcin" inputmode="numeric" autocomplete="off" placeholder="۱۴۰۵/۰۷/۰۶"></div>
        <span class="fhint" data-hint>قالب‌های ۱۴۰۵/۷/۶ و ۱۴۰۵-۰۷-۰۶ پذیرفته می‌شود.</span></div>
    </div>
    <div class="pactions"><button type="button" class="btn ghost sm" data-today>${ic('calendar')} تاریخ امروز</button></div>
    <div class="res idle" data-res hidden></div></div></div>`;
  const inp=$('#dcin',root),res=$('[data-res]',root),lbl=$('[data-lbl]',root),hint=$('[data-hint]',root);
  let mode='j2g';
  const todayG=()=>{const d=new Date();return{gy:d.getFullYear(),gm:d.getMonth()+1,gd:d.getDate()}};
  function setMode(m){
    mode=m;
    $$('[data-mode]',root).forEach(b=>{const on=b.dataset.mode===m;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
    if(m==='j2g'){lbl.textContent='تاریخ شمسی';inp.placeholder='۱۴۰۵/۰۷/۰۶';inp.style.direction='';hint.textContent='قالب‌های ۱۴۰۵/۷/۶ و ۱۴۰۵-۰۷-۰۶ پذیرفته می‌شود.'}
    else{lbl.textContent='تاریخ میلادی';inp.placeholder='2026/09/28';inp.style.direction='ltr';hint.textContent='قالب‌های 2026/9/28 و 2026-09-28 پذیرفته می‌شود.'}
    inp.value='';res.hidden=true;inp.focus();
  }
  function showErr(msg){res.hidden=false;res.className='res err';res.innerHTML=`<div class="res-body">${esc(msg)}</div>`}
  function run(){
    const raw=inp.value.trim();
    if(!raw){res.hidden=true;return}
    let j,g;
    if(mode==='j2g'){
      j=parseJ(raw);
      if(!j){showErr('تاریخ شمسی نامعتبر است (مثلاً ماه ۷ حداکثر ۳۰ روز دارد و اسفند فقط در سال کبیسه ۳۰ روز است).');return}
      g=toG(j.jy,j.jm,j.jd);
    }else{
      g=parseG(raw);
      if(!g){showErr('تاریخ میلادی نامعتبر است. نمونه: 2026/09/28');return}
      j=toJ(g.gy,g.gm,g.gd);
    }
    const jt=`${j.jy}/${pad2(j.jm)}/${pad2(j.jd)}`,gt=`${g.gy}/${pad2(g.gm)}/${pad2(g.gd)}`;
    const wd=WDAYS[new Date(g.gy,g.gm-1,g.gd).getDay()];
    res.hidden=false;res.className='res ok';
    res.innerHTML=`<div class="res-head"><span>${wd}</span><div class="res-actions"><button type="button" class="btn sm ghost" data-copy>${ic('copy')} کپی</button></div></div>
      <div class="res-body" style="font-size:18px">${mode==='j2g'?`${faD(gt)} <span style="font-size:13px;color:var(--muted);font-weight:500">میلادی</span>`:`${faD(jt)} <span style="font-size:13px;color:var(--muted);font-weight:500">شمسی</span>`}</div>
      <div class="sub">${faD(j.jd)} ${JMONTHS[j.jm-1]} ${faD(j.jy)} — ${faD(g.gd)} ${GMONTHS[g.gm-1]} ${faD(g.gy)}</div>
      <table class="tbl"><tbody><tr><td>شمسی</td><td>${faD(jt)}</td></tr><tr><td>میلادی</td><td>${faD(gt)}</td></tr><tr><td>روز هفته</td><td>${wd}</td></tr></tbody></table>`;
    $('[data-copy]',res).addEventListener('click',()=>copyText(`${jt} | ${gt}`));
    refreshIcons();
  }
  $$('[data-mode]',root).forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
  inp.addEventListener('input',run);
  $('[data-today]',root).addEventListener('click',()=>{
    if(mode==='j2g'){const j=todayJ();inp.value=fmtJ(j)}
    else{const g=todayG();inp.value=`${g.gy}/${pad2(g.gm)}/${pad2(g.gd)}`}
    run();
  });
},{g:'جهت تبدیل را انتخاب کنید (شمسی به میلادی یا برعکس)، تاریخ را بنویسید و نتیجه همان لحظه نمایش داده می‌شود. دکمهٔ «تاریخ امروز» تاریخ همین روز را وارد می‌کند.',x:'۱۴۰۵/۰۷/۰۶ ← 2026/09/28 (دوشنبه)',faq:[['الگوریتم تبدیل چیست؟','تبدیل بر اساس الگوریتم استاندارد تقویم جلالی (۳۳ ساله) انجام می‌شود و برای سال‌های ۱۳۰۰ تا ۱۵۰۰ با کتابخانه‌های مرجع تطبیق داده شده است.'],['سال کبیسه پشتیبانی می‌شود؟','بله؛ سال‌های کبیسه شمسی با اسفند ۳۰ روزه به‌درستی محاسبه می‌شوند.'],['چرا روز هفته نمایش داده می‌شود؟','چون برای اسناد و قرارها لازم است؛ روز هفته از تاریخ میلادی همان روز محاسبه می‌شود.']]});

T('color-converter','تبدیل رنگ','Color Converter','تبدیل رنگ بین HEX، RGB و HSL با پیش‌نمایش زنده','conv','palette',['رنگ','color','hex','rgb','hsl','کد رنگ'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="fgrid">
      <div class="field"><label for="cin">کد رنگ (HEX / RGB / HSL)</label><div class="iwrap"><input id="cin" value="#0c7a5b" style="direction:ltr;font-family:var(--mono)"></div></div>
      <div class="field"><label for="cpick">انتخاب رنگ</label><div class="iwrap"><input id="cpick" type="color" value="#0c7a5b" style="padding:4px;height:46px;cursor:pointer"></div></div>
    </div>
    <div data-prev style="height:90px;border-radius:var(--r-sm);border:1px solid var(--line);margin-top:14px"></div>
    <div class="kv" data-out></div>
  </div></div>`;
  const inp=$('#cin',root),pick=$('#cpick',root),prev=$('[data-prev]',root),out=$('[data-out]',root);
  function run(){
    const c=parseColor(inp.value);
    if(!c){out.innerHTML=`<div style="padding:14px;color:var(--err);grid-column:1/-1">کد رنگ معتبر نیست. مثال: #34a1ff یا rgb(52,161,255) یا hsl(240,80%,60%)</div>`;return}
    const hsl=rgbToHsl(c.r,c.g,c.b),hex=rgbToHex(c.r,c.g,c.b);
    prev.style.background=hex;pick.value=hex;
    const rows=[
      ['HEX',hex,'#'+hex.slice(1)],
      ['RGB',`rgb(${c.r}, ${c.g}, ${c.b})`,`rgb(${c.r}, ${c.g}, ${c.b})`],
      ['HSL',`hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%)`,`hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%)`]
    ];
    out.innerHTML=rows.map(r=>`<div>${r[0]}</div><div style="cursor:pointer" data-c="${esc(r[2])}" title="برای کپی کلیک کنید"><code>${esc(r[1])}</code></div>`).join('');
    $$('[data-c]',out).forEach(d=>d.addEventListener('click',()=>copyText(d.dataset.c)));
  }
  inp.addEventListener('input',run);
  pick.addEventListener('input',()=>{inp.value=pick.value;run()});
  run();
},{g:'کد رنگ را به هر یک از فرمت‌های HEX، RGB یا HSL وارد کنید؛ بقیه فرمت‌ها نمایش و با کلیک کپی می‌شوند.',x:'#0c7a5b → rgb(12, 122, 91) → hsl(164, 82%, 26%)'});

T('number-converter','تبدیل اعداد','Number Converter','تبدیل ارقام فارسی/انگلیسی/عربی و تبدیل مبنا (دودویی، هشت، شانزده)','conv','binary',['تبدیل عدد','ارقام','binary','hex','مبنا','number'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="tabs"><button class="on" data-tab="d">تبدیل ارقام</button><button data-tab="b">تبدیل مبنا</button></div>
    <div data-pane="d">
      <div class="field full"><label for="numin">متن یا عدد</label><div class="iwrap"><textarea id="numin" rows="3" placeholder="۱۲۳ یا 456"></textarea></div></div>
      <div class="kv" id="numout"></div></div>
    <div data-pane="b" hidden>
      <div class="fgrid">
        <div class="field"><label for="binv">عدد</label><div class="iwrap"><input id="binv" value="255" style="direction:ltr;font-family:var(--mono)"></div></div>
        <div class="field"><label for="binb">مبنا</label><div class="iwrap"><select id="binb"><option value="10">دهدهی</option><option value="2">دودویی</option><option value="8">هشت‌هشتی</option><option value="16">شانزده‌هشتی</option></select></div></div>
      </div><div class="kv" id="binout"></div></div>
  </div></div>`;
  $$('[data-tab]',root).forEach(b=>b.addEventListener('click',()=>{
    $$('[data-tab]',root).forEach(x=>x.classList.toggle('on',x===b));
    $$('[data-pane]',root).forEach(p=>p.hidden=p.dataset.pane!==b.dataset.tab);
  }));
  const ni=$('#numin',root),no=$('#numout',root);
  ni.addEventListener('input',()=>{
    const s=ni.value;
    if(!s){no.innerHTML='';return}
    const fa=s.replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
    const en=enD(s);
    const ar=en.replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
    no.innerHTML=[['فارسی',fa],['انگلیسی',en],['عربی',ar]].map(r=>`<div>${r[0]}</div><div style="font-weight:700;cursor:pointer" data-c="${esc(r[1])}" title="کلیک = کپی">${esc(r[1])}</div>`).join('');
    $$('[data-c]',no).forEach(d=>d.addEventListener('click',()=>copyText(d.dataset.c)));
  });
  const bv=$('#binv',root),bb=$('#binb',root),bo=$('#binout',root);
  function runB(){
    const v=bv.value.trim(),b=+bb.value;
    if(!v){bo.innerHTML='';return}
    const m={2:/^[01]+$/,8:/^[0-7]+$/,10:/^\d+$/,16:/^[0-9a-f]+$/i};
    if(!m[b].test(v)){bo.innerHTML=`<div style="padding:12px;color:var(--err);grid-column:1/-1">عدد با مبنای انتخابی سازگار نیست.</div>`;return}
    const n=parseInt(v,b);
    if(isNaN(n)||n>Number.MAX_SAFE_INTEGER){bo.innerHTML='';return}
    const rows=[['دهدهی (10)',String(n)],['دودویی (2)',n.toString(2)],['هشت‌هشتی (8)',n.toString(8)],['شانزده‌هشتی (16)',n.toString(16).toUpperCase()]];
    bo.innerHTML=rows.map(r=>`<div>${r[0]}</div><div style="font-family:var(--mono);direction:ltr;text-align:start;cursor:pointer" data-c="${r[1]}" title="کلیک = کپی">${r[1]}</div>`).join('');
    $$('[data-c]',bo).forEach(d=>d.addEventListener('click',()=>copyText(d.dataset.c)));
  }
  bv.addEventListener('input',runB);bb.addEventListener('change',runB);runB();
},{g:'زبان ارقام را تبدیل کنید یا عددی را بین مبناهای ۲، ۸، ۱۰ و ۱۶ جابه‌جا کنید.',x:'FF (مبنا ۱۶) = ۲۵۵ = ۱۱۱۱۱۱۱۱'});

T('number-to-words','عدد به حروف فارسی','Number to Words','تبدیل عدد به معادل حروفی فارسی برای نوشتن مبلغ در چک و اسناد','conv','languages',['عدد به حروف','حروف فارسی','number to words','چک','مبلغ به حروف','ریال','تومان'],formTool({live:true,
  fields:[
    {k:'n',label:'عدد',v:'',num:true,ph:'مثلاً ۱٬۲۵۰٬۰۰۰',hint:'عدد صحیح تا کمتر از ۱۰ به توان ۱۵؛ اعشار نادیده گرفته می‌شود'},
    {k:'u',label:'واحد پول',opts:[['','بدون واحد'],['تومان','تومان'],['ریال','ریال']]}
  ],
  compute(v){
    if(v.n===null)return null;
    if(Math.abs(v.n)>=1e15)throw new Error('عدد بزرگ‌تر از بازه پشتیبانی‌شده است.');
    const whole=Math.trunc(v.n);
    const words=(whole<0?'منفی ':'')+numToWords(Math.abs(whole))+(v.u?' '+v.u:'');
    return{html:`<span style="font-size:17px">${words}</span>`,copy:words,sub:fmt(whole,0)+(v.u?' '+v.u:'')+(Number.isInteger(v.n)?'':' (قسمت اعشاری حذف شد)'),hist:`${whole} → ${words}`};
  }
}),{g:'عدد را وارد کنید تا معادل حروفی آن ساخته شود؛ برای نوشتن مبلغ در چک، سفته و قرارداد، واحد «تومان» یا «ریال» را هم انتخاب کنید.',x:'۱٬۲۵۰٬۰۰۰ تومان ← «یک میلیون و دویست و پنجاه هزار تومان»'});


const humanBytes=n=>{
  if(n<1024)return faD(Math.round(n))+' بایت';
  const u=['کیلوبایت','مگابایت','گیگابایت'];let i=-1;
  do{n/=1024;i++}while(n>=1024&&i<u.length-1);
  return fmt(n,2)+' '+u[i];
};
function loadImageFromFile(file){
  return new Promise((resolve,reject)=>{
    if(!file||!file.type||!file.type.startsWith('image/')){reject(new Error('فایل انتخاب‌شده تصویر نیست.'));return}
    const url=URL.createObjectURL(file);
    const img=new Image();
    img.onload=()=>resolve({img,url,file});
    img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('خواندن تصویر ناموفق بود؛ فایل ممکن است خراب باشد.'))};
    img.src=url;
  });
}
function dzHTML(hint){
  return `<div class="dz" tabindex="0" role="button" aria-label="انتخاب تصویر">
    <svg class="icon" style="width:30px;height:30px;color:var(--muted)"><use href="#i-image"></use></svg>
    <div style="margin-top:8px"><b>برای انتخاب تصویر کلیک کنید</b> یا فایل را اینجا رها کنید</div>
    <div class="fhint">${hint||'فرمت‌های JPG، PNG، WebP و GIF پشتیبانی می‌شود — کاملاً در مرورگر شما، بدون آپلود'}</div>
    <input type="file" accept="image/*" hidden>
  </div>`;
}
function wireDropzone(dz,onFile){
  const inp=$('input[type=file]',dz);
  dz.addEventListener('click',()=>inp.click());
  dz.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inp.click()}});
  inp.addEventListener('change',()=>{if(inp.files[0])onFile(inp.files[0]);inp.value=''});
  ['dragenter','dragover'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();dz.classList.add('drag')}));
  ['dragleave','drop'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation();dz.classList.remove('drag')}));
  dz.addEventListener('drop',e=>{const f=e.dataTransfer.files&&e.dataTransfer.files[0];if(f)onFile(f)});
  dz.addEventListener('paste',e=>{const it=[...(e.clipboardData?.items||[])].find(x=>x.type.startsWith('image/'));if(it)onFile(it.getAsFile())});
}
function downloadCanvas(canvas,filename,type,quality){
  canvas.toBlob(blob=>{
    if(!blob){toast('خروجی‌گرفتن از تصویر ناموفق بود.');return}
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download=filename;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  },type,quality);
}
function canvasSize(canvas,type,quality){
  return new Promise(res=>canvas.toBlob(b=>res(b?b.size:0),type,quality));
}

function counterMount(mode){
  return function(root,t){
    root.innerHTML=`<div class="fade"><div class="panel">
      <div class="field full"><label for="cnIn">متن</label>
        <div class="iwrap"><textarea id="cnIn" rows="8" placeholder="متن خود را اینجا بنویسید یا بچسبانید…"></textarea></div></div>
      <div class="res idle" data-res hidden></div></div></div>`;
    const ta=$('#cnIn',root),res=$('[data-res]',root);
    function run(){
      const txt=ta.value;
      if(!txt){res.hidden=true;return}
      const words=(txt.match(/[\p{L}\p{N}_]+/gu)||[]).length;
      const charsAll=[...txt].length;
      const charsNoSpace=[...txt.replace(/\s/g,'')].length;
      const lines=txt.length?txt.split('\n').length:0;
      const emptyLines=txt.length?txt.split('\n').filter(l=>l.trim()==='').length:0;
      const readMin=Math.max(1,Math.round(words/200));
      const main=mode==='w'?[faD(words),'کلمه']:mode==='c'?[faD(charsAll),'کاراکتر']:[faD(lines),'خط'];
      res.hidden=false;res.className='res ok';
      res.innerHTML=`<div class="res-head"><span>نتیجه</span><div class="res-actions"><button type="button" class="btn sm ghost" data-copy>${ic('copy')} کپی آمار</button></div></div>
        <div class="res-body">${main[0]} <span style="font-size:13px;color:var(--muted);font-weight:500">${main[1]}</span></div>
        <table class="tbl"><tbody>
          <tr><td>تعداد کلمات</td><td>${faD(words)}</td></tr>
          <tr><td>کاراکتر (با فاصله)</td><td>${faD(charsAll)}</td></tr>
          <tr><td>کاراکتر (بدون فاصله)</td><td>${faD(charsNoSpace)}</td></tr>
          <tr><td>تعداد خطوط</td><td>${faD(lines)}</td></tr>
          <tr><td>خطوط خالی</td><td>${faD(emptyLines)}</td></tr>
          <tr><td>زمان تقریبی خواندن</td><td>${faD(readMin)} دقیقه</td></tr>
        </tbody></table>`;
      $('[data-copy]',res).addEventListener('click',()=>copyText(`کلمات: ${words} — کاراکتر: ${charsAll} — خطوط: ${lines}`));
      refreshIcons();
    }
    ta.addEventListener('input',run);
    res.hidden=true;
  };
}

T('word-counter','شمارنده کلمات','Word Counter','شمارش زنده کلمات متن با آمار کاراکتر و زمان خواندن','text','type',['شمارنده کلمات','word count','کلمه'],counterMount('w'),{g:'متن را وارد کنید؛ تعداد کلمات و آمار تکمیلی زنده نمایش داده می‌شود.',x:'یک پاراگراف ۲۰۰ کلمه‌ای ← زمان خواندن حدود ۱ دقیقه'});
T('char-counter','شمارنده حروف','Character Counter','شمارش دقیق کاراکترها با و بدون فاصله — مناسب توییت و پیامک','text','hash',['شمارنده حروف','character count','کاراکتر','توییت'],counterMount('c'),{g:'متن را وارد کنید؛ تعداد کاراکتر با فاصله و بدون فاصله نمایش داده می‌شود.',x:'متن پیامک ← سقف ۷۰ کاراکتر فارسی'});
T('line-counter','شمارنده خطوط','Line Counter','شمارش خطوط متن با تشخیص خطوط خالی','text','list',['شمارنده خطوط','line count','خط','سطر'],counterMount('l'),{g:'متن یا لیست را وارد کنید؛ تعداد کل خطوط و خطوط خالی مشخص می‌شود.',x:'لیست ۵۰ نفره ← ۵۰ خط، ۳ خط خالی'});

T('replace-text','جایگزینی متن','Find & Replace','جستجو و جایگزینی متن به‌صورت ساده یا با Regex','text','repeat',['جایگزینی','replace','find and replace','جستجو و جایگزین'],formTool({live:true,
  fields:[
    {k:'txt',label:'متن اصلی',type:'textarea',rows:6,ph:'متن…'},
    {k:'find',label:'جستجو',v:'',ph:'عبارت مورد جستجو'},
    {k:'rep',label:'جایگزینی با',v:'',ph:'عبارت جدید'},
    {k:'flags',label:'حالت',opts:[['plain','متن ساده'],['regex','عبارت باقاعده (Regex)']],hint:'در حالت Regex از الگوهایی مثل \\d+ و برای بازیابی گروه‌ها از $1 استفاده کنید',full:true},
    {k:'ci',label:'حساس به بزرگی/کوچکی؟',opts:[['0','خیر'],['1','بله']],full:true}
  ],
  compute(v){
    if(!v.txt||!v.find)return null;
    try{
      let rx;
      if(v.flags==='regex')rx=new RegExp(v.find,'g'+(v.ci==='1'?'':'i'));
      else rx=new RegExp(v.find.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'+(v.ci==='1'?'':'i'));
      const count=(v.txt.match(rx)||[]).length;
      const out=v.txt.replace(rx,v.flags==='regex'?v.rep:()=>v.rep);
      return{html:`<span style="font-size:15px">${faD(count)} جایگزینی انجام شد</span>`,sub:'خروجی در کادر زیر قابل کپی است',pre:out,copy:out,hist:`${count} جایگزینی «${v.find}»`};
    }catch(e){throw new Error('الگوی Regex نامعتبر است: '+e.message)}
  }
}),{g:'متن، عبارت جستجو و عبارت جایگزین را وارد کنید؛ نتیجه زنده تولید می‌شود.',x:'جستجوی «تهران» و جایگزینی با «پایتخت»'});

T('case-convert','تغییر حروف بزرگ/کوچک','Case Converter','تبدیل متن انگلیسی به UPPER، camelCase، snake_case و…','text','case-sensitive',['بزرگ کوچک','upper','lower','camel','snake','case'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="field full"><label for="ccIn">متن (انگلیسی)</label><div class="iwrap"><textarea id="ccIn" rows="4" placeholder="hello world example" style="direction:ltr;font-family:var(--mono)"></textarea></div></div>
    <div class="pactions">${['UPPER CASE','lower case','Sentence case','Title Case','camelCase','PascalCase','snake_case','kebab-case'].map(x=>`<button class="btn ghost sm" data-c="${x}">${x}</button>`).join('')}</div>
    <div class="res ok" data-res hidden></div>
  </div></div>`;
  const inp=$('#ccIn',root),res=$('[data-res]',root);
  const words=s=>s.replace(/[_-]+/g,' ').replace(/([a-z0-9])([A-Z])/g,'$1 $2').split(/\s+/).filter(Boolean);
  const F={
    'UPPER CASE':s=>s.toUpperCase(),
    'lower case':s=>s.toLowerCase(),
    'Sentence case':s=>s.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g,c=>c.toUpperCase()),
    'Title Case':s=>s.toLowerCase().replace(/(^|[\s\-_(\/])([a-z])/g,(m,p1,c)=>p1+c.toUpperCase()),
    'camelCase':s=>words(s).map((w,i)=>i?w[0].toUpperCase()+w.slice(1).toLowerCase():w.toLowerCase()).join(''),
    'PascalCase':s=>words(s).map(w=>w[0].toUpperCase()+w.slice(1).toLowerCase()).join(''),
    'snake_case':s=>words(s).map(w=>w.toLowerCase()).join('_'),
    'kebab-case':s=>words(s).map(w=>w.toLowerCase()).join('-')
  };
  function run(mode){
    const s=inp.value;
    if(!s.trim()){res.hidden=true;return}
    const out=F[mode](s);
    res.hidden=false;
    res.innerHTML=`<div class="res-head"><span>${mode}</span><div class="res-actions"><button class="btn sm ghost" data-copy>${ic('copy')} کپی</button></div></div><pre style="margin-top:0">${esc(out)}</pre>`;
    $('[data-copy]',res).addEventListener('click',()=>copyText(out));
    refreshIcons();
  }
  $$('[data-c]',root).forEach(b=>b.addEventListener('click',()=>run(b.dataset.c)));
},{g:'متن انگلیسی را وارد و قالب دلخواه را بزنید؛ مناسب نام‌گذاری متغیرها.',x:'hello world example ← camelCase: helloWorldExample'});

T('text-cleaner','ابزار پردازش متن','Text Cleaner','پاکسازی متن: فاصله‌ها، نیم‌فاصله، ارقام فارسی و علائم','text','wand-2',['پاکسازی متن','ویرایش','نیم‌فاصله','فاصله','پردازش متن','clean'],formTool({live:true,
  fields:[{k:'txt',label:'متن خام',type:'textarea',rows:6,ph:'متن را بچسبانید…'}],
  extraHTML:`<div class="checkrow">
    <label><input type="checkbox" data-op="sp" checked> حذف فاصله‌های تکراری</label>
    <label><input type="checkbox" data-op="lines" checked> حذف خطوط خالی اضافه</label>
    <label><input type="checkbox" data-op="nzm" checked> اصلاح نیم‌فاصله (می‌، نمی‌، ها)</label>
    <label><input type="checkbox" data-op="num" checked> ارقام فارسی</label>
    <label><input type="checkbox" data-op="pct"> اصلاح علائم (، . ؛)</label></div>`,
  extraVals(v,root){v.ops={};$$('[data-op]',root).forEach(c=>v.ops[c.dataset.op]=c.checked)},
  compute(v){
    const s=v.txt||'';
    if(!s.trim())return null;
    let o=s;
    if(v.ops.sp)o=o.replace(/[ \t]{2,}/g,' ').replace(/ +\n/g,'\n');
    if(v.ops.lines)o=o.replace(/\n{3,}/g,'\n\n').trim();
    if(v.ops.nzm)o=o.replace(/(^|[\s(«"'،؛:])(نمی|می) +(?=[\u0600-\u06FF])/g,'$1$2\u200c').replace(/([\u0600-\u06FF]) +(هایی|های|ها|ترین|تر)(?=[\s،؛:.!؟)»"']|$)/g,'$1\u200c$2');
    if(v.ops.num)o=o.replace(/[0-9٠-٩]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[enD(d)]);
    if(v.ops.pct)o=o.replace(/ +([،؛:.!؟])/g,'$1').replace(/([،؛:.!؟])(?=[\u0600-\u06FF])/g,'$1 ');
    const diff=s.length-o.length;
    return{html:'متن پاکسازی شد',sub:`تغییر طول: ${diff>=0?'−':'+'}${faD(Math.abs(diff))} کاراکتر`,pre:o,copy:o,hist:'پاکسازی متن'};
  }
}),{g:'متن را بچسبانید و عملیات دلخواه را فعال کنید؛ خروجی زنده تولید می‌شود.',x:'اصلاح «می روم» به «می‌روم» و ارقام انگلیسی به فارسی'});

T('reverse-text','متن معکوس','Reverse Text','معکوس‌کردن کاراکترها، کلمات یا خطوط متن','text','shuffle',['معکوس','برعکس','reverse','آینه'],formTool({live:true,
  fields:[
    {k:'txt',label:'متن',type:'textarea',rows:4,ph:'متن…',full:true},
    {k:'mode',label:'نوع معکوس‌سازی',opts:[['c','معکوس کاراکترها'],['w','معکوس ترتیب کلمات'],['l','معکوس ترتیب خطوط']],full:true}
  ],
  compute(v){
    if(!v.txt)return null;
    let o;
    if(v.mode==='c')o=[...v.txt].reverse().join('');
    else if(v.mode==='w')o=v.txt.split(/(\s+)/).reverse().join('');
    else o=v.txt.split('\n').reverse().join('\n');
    return{html:'متن معکوس شد',pre:o,copy:o,hist:'معکوس‌سازی متن'};
  }
}),{g:'متن را وارد و نوع معکوس‌سازی را انتخاب کنید.',x:'«سلام دنیا» ← معکوس کلمات: «دنیا سلام»'});

T('duplicate-remover','حذف خطوط تکراری','Duplicate Remover','حذف خطوط تکراری لیست با حفظ ترتیب','text','list-ordered',['حذف تکراری','duplicate','unique','لیست'],formTool({live:true,
  fields:[
    {k:'txt',label:'لیست (هر خط یک مورد)',type:'textarea',rows:7,ph:'آیتم‌ها…',full:true},
    {k:'ci',label:'حساس به بزرگی/کوچکی؟',opts:[['0','خیر'],['1','بله']],full:true}
  ],
  compute(v){
    if(!v.txt.trim())return null;
    const lines=v.txt.split('\n').map(l=>l.replace(/\s+$/,'')).filter(l=>l.trim()!=='');
    const seen=new Set(),out=[];
    lines.forEach(l=>{const k=v.ci==='1'?l:l.toLowerCase();if(!seen.has(k)){seen.add(k);out.push(l)}});
    return{html:`<span style="font-size:15px">${faD(lines.length-out.length)} خط تکراری حذف شد</span>`,sub:`از ${faD(lines.length)} خط، ${faD(out.length)} خط یکتا باقی ماند`,pre:out.join('\n'),copy:out.join('\n'),hist:`حذف ${lines.length-out.length} تکراری`};
  }
}),{g:'لیست را بچسبانید؛ خطوط تکراری حذف و ترتیب حفظ می‌شود.',x:'لیست ایمیل‌ها ← حذف موارد تکراری'});

T('lorem-fa','متن نمونه فارسی','Persian Placeholder Text','تولید متن نمونه فارسی برای طرح‌های اولیه','text','quote',['لورم ایپسوم فارسی','متن نمونه','placeholder','lorem'],function(root,t){
  const SENT=["ابزارهای آنلاین به ما کمک می‌کنند کارهای روزمره را سریع‌تر انجام دهیم.","طراحی رابط کاربری خوب باید ساده، سریع و قابل فهم باشد.","توسعه‌دهندگان برای کارهای تکراری به ابزارهای مناسب نیاز دارند.","سرعت بارگذاری صفحه یکی از مهم‌ترین عوامل تجربه کاربری است.","متن نمونه برای پر کردن جایگاه محتوا در طراحی‌ها استفاده می‌شود.","آزمودن نسخه‌های مختلف یک صفحه به بهتر شدن محصول کمک می‌کند.","دسترسی‌پذیری وب برای همه کاربران اهمیت دارد.","ذخیره‌سازی محلی داده‌ها باعث کارکرد بهتر برنامه‌های وب می‌شود.","خوانایی تایپوگرافی فارسی در وب اهمیت زیادی دارد.","کاربر باید بتواند در چند ثانیه به هدف خود برسد.","ابزارهای سبک مرورگری جای نرم‌افزارهای سنگین را می‌گیرند.","سادگی در طراحی همیشه زیبایی و کارایی به همراه دارد."];
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="fgrid">
      <div class="field"><label for="lfP">تعداد پاراگراف</label><div class="iwrap"><input id="lfP" value="3" inputmode="numeric"></div></div>
      <div class="field"><label for="lfL">جملات در هر پاراگراف</label><div class="iwrap"><input id="lfL" value="4" inputmode="numeric"></div></div>
    </div>
    <div class="pactions"><button class="btn pri" data-run>${ic('sparkles')} تولید متن</button></div>
    <div class="res ok" data-res hidden></div>
  </div></div>`;
  const res=$('[data-res]',root);
  $('[data-run]',root).addEventListener('click',()=>{
    const p=Math.max(1,Math.min(10,pnum($('#lfP',root).value)||3));
    const l=Math.max(1,Math.min(15,pnum($('#lfL',root).value)||4));
    const paras=[];
    for(let i=0;i<p;i++){
      const pool=[...SENT].sort(()=>Math.random()-0.5);
      paras.push(pool.slice(0,l).join(' '));
    }
    const txt=paras.join('\n\n');
    res.hidden=false;
    res.innerHTML=`<div class="res-head"><span>متن نمونه</span><div class="res-actions"><button class="btn sm ghost" data-copy>${ic('copy')} کپی</button></div></div><pre style="font-family:Vazirmatn;line-height:2.1">${esc(txt)}</pre>`;
    $('[data-copy]',res).addEventListener('click',()=>copyText(txt));
    refreshIcons();
  });
},{g:'تعداد پاراگراف و جمله را انتخاب و دکمه تولید را بزنید.',x:'۳ پاراگراف ۴ جمله‌ای برای پر کردن طرح اولیه سایت'});
