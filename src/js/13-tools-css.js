/* ============================================================
   CSS و طراحی
============================================================ */
T('box-shadow-generator','CSS Box Shadow','Box Shadow Generator','ساخت سایه جعبه با کنترل کامل و پیش‌نمایش زنده','css','box',['box shadow','سایه','css shadow','باکس سایه'],function(root,t){
  const P=[['X','bsx','0',-50,50],['Y','bsy','10',-50,50],['محو (Blur)','bsb','25',0,100],['گسترش (Spread)','bss','0',-50,50]];
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="fgrid">
      ${P.map(p=>`<div class="field"><label for="${p[1]}">${p[0]}</label><input type="range" class="range" id="${p[1]}" min="${p[3]}" max="${p[4]}" value="${p[2]}"></div>`).join('')}
      <div class="field"><label for="bsCol">رنگ سایه</label><div class="iwrap"><input type="color" id="bsCol" value="#000000" style="padding:4px;height:46px;cursor:pointer"></div></div>
      <div class="field"><label for="bsOp">شفافیت</label><input type="range" class="range" id="bsOp" min="0" max="100" value="25"></div>
      <div class="field full"><label style="display:flex;align-items:center;gap:7px;font-size:13px;color:var(--muted)"><input type="checkbox" id="bsIn" style="accent-color:var(--acc)"> سایه داخلی (inset)</label></div>
    </div>
    <div style="height:170px;display:grid;place-items:center;background:var(--bg);border:1px solid var(--line);border-radius:var(--r-sm);margin-top:14px">
      <div data-demo style="width:110px;height:110px;border-radius:18px;background:var(--card);border:1px solid var(--line)"></div></div>
    <div class="res ok" data-res></div>
  </div></div>`;
  function run(){
    const x=$('#bsx',root).value,y=$('#bsy',root).value,bl=$('#bsb',root).value,sp=$('#bss',root).value;
    const c=$('#bsCol',root).value,o=($('#bsOp',root).value/100).toFixed(2),ins=$('#bsIn',root).checked?'inset ':'';
    const rgb=hexToRgb(c);
    const code=`box-shadow: ${ins}${x}px ${y}px ${bl}px ${sp}px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${o});`;
    $('[data-demo]',root).style.boxShadow=code.replace('box-shadow: ','');
    $('[data-res]',root).innerHTML=`<div class="res-head"><span>کد CSS</span><div class="res-actions"><button class="btn sm ghost" data-copy>${ic('copy')} کپی</button></div></div><pre style="margin-top:0">.class {\n  ${esc(code)}\n}</pre>`;
    $('[data-copy]',root).addEventListener('click',()=>copyText(code));
    refreshIcons();
  }
  $$('input',root).forEach(i=>i.addEventListener('input',run));
  run();
},{g:'اسلایدرها را تنظیم کنید؛ کد CSS و پیش‌نمایش زنده همزمان به‌روز می‌شوند.',x:'سایه نرم: y=10، blur=25، شفافیت ۲۵٪'});

T('css-gradient-generator','CSS Gradient','Gradient Generator','ساخت گرادیان خطی و شعاعی با کد CSS و پیش‌نمایش','css','droplet',['gradient','گرادیان','css gradient','تدریجی'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="fgrid">
      <div class="field"><label for="grT">نوع</label><div class="iwrap"><select id="grT"><option value="linear">خطی (Linear)</option><option value="radial">شعاعی (Radial)</option></select></div></div>
      <div class="field"><label for="grA">زاویه</label><input type="range" class="range" id="grA" min="0" max="360" value="135"></div>
      <div class="field"><label for="grC1">رنگ اول</label><div class="iwrap"><input type="color" id="grC1" value="#0c7a5b" style="padding:4px;height:46px;cursor:pointer"></div></div>
      <div class="field"><label for="grC2">رنگ دوم</label><div class="iwrap"><input type="color" id="grC2" value="#0f3d33" style="padding:4px;height:46px;cursor:pointer"></div></div>
    </div>
    <div data-prev style="height:170px;border:1px solid var(--line);border-radius:var(--r-sm);margin-top:14px"></div>
    <div class="res ok" data-res></div>
  </div></div>`;
  function run(){
    const ty=$('#grT',root).value,a=$('#grA',root).value,c1=$('#grC1',root).value,c2=$('#grC2',root).value;
    const code=ty==='linear'?`linear-gradient(${a}deg, ${c1}, ${c2})`:`radial-gradient(circle at center, ${c1}, ${c2})`;
    $('[data-prev]',root).style.background=code;
    $('[data-res]',root).innerHTML=`<div class="res-head"><span>کد CSS</span><div class="res-actions"><button class="btn sm ghost" data-copy>${ic('copy')} کپی</button></div></div><pre style="margin-top:0">background: ${esc(code)};</pre>`;
    $('[data-copy]',root).addEventListener('click',()=>copyText(`background: ${code};`));
    refreshIcons();
  }
  $$('input,select',root).forEach(i=>i.addEventListener('input',run));
  run();
},{g:'نوع، زاویه و دو رنگ را انتخاب کنید؛ کد آماده استفاده تولید می‌شود.',x:'گرادیان ۱۳۵ درجه از زمردی به سبز تیره برای هدر'});

T('border-radius-generator','Border Radius','Border Radius Generator','گردکردن گوشه‌ها با کنترل جداگانه هر گوشه و پیش‌نمایش','css','frame',['border radius','گردی','گوشه','css radius'],function(root,t){
  const C=[['tl','بالا-راست'],['tr','بالا-چپ'],['br','پایین-چپ'],['bl','پایین-راست']];
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="checkrow" style="margin-bottom:12px"><label><input type="checkbox" id="brLink" checked style="accent-color:var(--acc)"> همه گوشه‌ها یکسان</label></div>
    <div class="fgrid">${C.map(c=>`<div class="field"><label for="br${c[0]}">${c[1]}</label><input type="range" class="range" data-br="${c[0]}" id="br${c[0]}" min="0" max="100" value="16"></div>`).join('')}</div>
    <div style="height:170px;display:grid;place-items:center;background:var(--bg);border:1px solid var(--line);border-radius:var(--r-sm);margin-top:14px">
      <div data-demo style="width:120px;height:120px;background:var(--acc);opacity:.9"></div></div>
    <div class="res ok" data-res></div>
  </div></div>`;
  function run(e){
    const link=$('#brLink',root).checked;
    const v={};C.forEach(c=>v[c[0]]=+$('#br'+c[0],root).value);
    if(link){const val=(e&&e.target&&e.target.dataset&&e.target.dataset.br)?+e.target.value:v.tl;$$('[data-br]',root).forEach(r=>r.value=val);C.forEach(c=>v[c[0]]=val)}
    /* ترتیب CSS: بالا-چپ، بالا-راست، پایین-راست، پایین-چپ */
    const css=`${v.tr}px ${v.tl}px ${v.bl}px ${v.br}px`;
    $('[data-demo]',root).style.borderRadius=css;
    const code=`border-radius: ${css};`;
    $('[data-res]',root).innerHTML=`<div class="res-head"><span>کد CSS</span><div class="res-actions"><button class="btn sm ghost" data-copy>${ic('copy')} کپی</button></div></div><pre style="margin-top:0">.class {\n  ${esc(code)}\n}</pre>`;
    $('[data-copy]',root).addEventListener('click',()=>copyText(code));
    refreshIcons();
  }
  $$('input',root).forEach(i=>i.addEventListener('input',run));
  run();
},{g:'مقدار گردی هر گوشه را جداگانه یا یکجا تنظیم کنید.',x:'۴ گوشه ۱۶ پیکسلی برای کارت‌های مدرن'});

T('css-color-generator','CSS Color Generator','Color Palette Generator','تولید پالت و سایه‌های رنگ از یک رنگ پایه','css','pipette',['پالت رنگ','color palette','سایه رنگ','رنگ‌بندی'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="fgrid">
      <div class="field"><label for="cgC">رنگ پایه</label><div class="iwrap"><input type="color" id="cgC" value="#0c7a5b" style="padding:4px;height:46px;cursor:pointer"></div></div>
      <div class="field"><label>&nbsp;</label><button class="btn ghost" data-rand>${ic('shuffle')} رنگ تصادفی هارمونیک</button></div>
    </div>
    <h3 style="font-size:14px;font-weight:700;margin-top:16px">سایه‌های روشن و تیره</h3>
    <div class="swatchrow" data-shades></div>
    <h3 style="font-size:14px;font-weight:700;margin-top:16px">هارمونی رنگی</h3>
    <div class="swatchrow" data-harm></div>
  </div></div>`;
  function render(){
    const hex=$('#cgC',root).value,c=hexToRgb(hex),hsl=rgbToHsl(c.r,c.g,c.b);
    const mk=(l,h)=>{const rgb=hslToRgb(((h%360)+360)%360,hsl.s,Math.max(0,Math.min(100,l)));return rgbToHex(rgb.r,rgb.g,rgb.b)};
    const shades=[95,85,70,55,40,30,20,12].map(l=>mk(l,hsl.h));
    const harm=[mk(hsl.l,hsl.h),mk(hsl.l,hsl.h+30),mk(hsl.l,hsl.h-30),mk(hsl.l,hsl.h+180),mk(hsl.l,hsl.h+150)];
    const row=(sel,cols)=>{
      const el=$(sel,root);
      el.innerHTML=cols.map(x=>`<div class="cswatch" data-c="${x}" title="کلیک = کپی"><div class="cc" style="background:${x}"></div><span>${x}</span></div>`).join('');
      $$('[data-c]',el).forEach(d=>d.addEventListener('click',()=>copyText(d.dataset.c)));
    };
    row('[data-shades]',shades);
    row('[data-harm]',harm);
  }
  $('#cgC',root).addEventListener('input',render);
  $('[data-rand]',root).addEventListener('click',()=>{
    const h=Math.floor(Math.random()*360),c=hslToRgb(h,55+Math.random()*25,35+Math.random()*20);
    $('#cgC',root).value=rgbToHex(c.r,c.g,c.b);
    render();
  });
  render();
},{g:'یک رنگ پایه انتخاب کنید؛ تینت‌ها/شیدها و رنگ‌های مکمل و آنالوگ تولید می‌شوند. کلیک روی هر رنگ آن را کپی می‌کند.',x:'ساخت طیف رنگی یکپارچه برای دکمه‌های یک رابط'});

T('aspect-ratio-calculator','محاسبه نسبت تصویر','Aspect Ratio','محاسبه ابعاد متناسب با حفظ نسبت تصویر','css','crop',['نسبت تصویر','aspect ratio','ابعاد','ویدیو'],formTool({live:true,
  fields:[
    {k:'w1',label:'عرض اصلی',v:'1920',num:true},
    {k:'h1',label:'ارتفاع اصلی',v:'1080',num:true},
    {k:'w2',label:'عرض جدید',v:'1280',num:true,ph:'خالی = محاسبه از ارتفاع'},
    {k:'h2',label:'ارتفاع جدید',v:'',num:true,ph:'خالی = محاسبه از عرض'}
  ],
  compute(v){
    if(v.w1===null||v.h1===null||v.w1<=0||v.h1<=0)return null;
    let w2=v.w2,h2=v.h2;
    if(w2===null&&h2===null)return null;
    if(w2!==null&&h2===null)h2=Math.round(w2*v.h1/v.w1);
    else if(h2!==null&&w2===null)w2=Math.round(h2*v.w1/v.h1);
    const gcd=(a,b)=>b?gcd(b,a%b):a,d=gcd(v.w1,v.h1);
    return{
      html:`${fmt(w2,0)} × ${fmt(h2,0)}`,
      sub:`نسبت اصلی: ${faD(v.w1/d)}:${faD(v.h1/d)}`,
      table:[['ابعاد جدید',`${w2} × ${h2}`],['نسبت ساده‌شده',`${v.w1/d}:${v.h1/d}`],['درصد مقیاس',fmt(w2/v.w1*100,1)+'٪']],
      copy:`${w2}x${h2}`,hist:`${v.w1}x${v.h1} → ${w2}x${h2}`
    };
  }
}),{g:'ابعاد اصلی و یکی از ابعاد جدید را وارد کنید تا بعد دیگر محاسبه شود.',x:'۱۹۲۰×۱۰۸۰ → عرض ۱۲۸۰ ← ارتفاع ۷۲۰'});
