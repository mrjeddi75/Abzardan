T('image-resize-compress','فشرده‌سازی و تغییر اندازه عکس','Image Resize & Compress','کاهش حجم و تغییر ابعاد عکس با پیش‌نمایش زنده — کاملاً در مرورگر','img','scaling',['فشرده سازی عکس','تغییر اندازه عکس','کاهش حجم عکس','image compress','resize image','بهینه سازی عکس'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div data-dz>${dzHTML()}</div>
    <div data-work hidden>
      <canvas data-prev class="imgprev" style="max-height:360px;object-fit:contain"></canvas>
      <div class="imginfo"><span>ابعاد اصلی: <b data-odim></b></span><span>حجم اصلی: <b data-osize></b></span></div>
      <div class="fgrid" style="margin-top:16px">
        <div class="field"><label>عرض</label><div class="iwrap"><input data-w type="number" inputmode="numeric"><span class="funit">px</span></div></div>
        <div class="field"><label>ارتفاع</label><div class="iwrap"><input data-h type="number" inputmode="numeric"><span class="funit">px</span></div></div>
        <div class="field full" style="display:flex;align-items:center;gap:8px;flex-direction:row-reverse;justify-content:flex-end">
          <input type="checkbox" id="rsLock" checked style="width:17px;height:17px"><label for="rsLock" style="margin:0;cursor:pointer">حفظ نسبت ابعاد</label>
        </div>
        <div class="field"><label>فرمت خروجی</label><div class="iwrap"><select data-fmt><option value="image/jpeg">JPG</option><option value="image/webp">WebP</option><option value="image/png">PNG</option></select></div></div>
        <div class="field" data-qwrap><label>کیفیت (<span data-qval>80</span>٪)</label><div class="iwrap"><input data-q type="range" min="10" max="100" value="80"></div></div>
      </div>
      <div class="imginfo" style="margin-top:12px;font-size:13.5px"><span>حجم خروجی برآوردی: <b data-nsize style="color:var(--acc)">…</b></span><span data-ratio></span></div>
      <div class="pactions" style="justify-content:center"><button type="button" class="btn pri" data-dl>${ic('download')} دانلود عکس خروجی</button>
      <button type="button" class="btn ghost" data-reset>${ic('rotate-ccw')} عکس دیگر</button></div>
    </div>
  </div></div>`;
  const dzBox=$('[data-dz]',root),work=$('[data-work]',root),prev=$('[data-prev]',root),ctx=prev.getContext('2d');
  const wEl=$('[data-w]',root),hEl=$('[data-h]',root),fmtEl=$('[data-fmt]',root),qEl=$('[data-q]',root),qval=$('[data-qval]',root),qwrap=$('[data-qwrap]',root);
  let natW=0,natH=0,ratio=1,origBytes=0,fileBase='image';
  function toggleQ(){qwrap.style.display=fmtEl.value==='image/png'?'none':''}
  function render(){
    prev.width=natW;prev.height=natH;
    ctx.clearRect(0,0,natW,natH);
    ctx.drawImage(imgEl,0,0,natW,natH);
    updateEstimate();
  }
  let imgEl=null,debounceT=null;
  async function updateEstimate(){
    clearTimeout(debounceT);
    debounceT=setTimeout(async()=>{
      const w=Math.max(1,+wEl.value||natW),h=Math.max(1,+hEl.value||natH);
      const out=document.createElement('canvas');out.width=w;out.height=h;
      out.getContext('2d').drawImage(imgEl,0,0,w,h);
      const q=fmtEl.value==='image/png'?undefined:(+qEl.value/100);
      const sz=await canvasSize(out,fmtEl.value,q);
      $('[data-nsize]',root).textContent=humanBytes(sz);
      const pct=origBytes?Math.round((1-sz/origBytes)*100):0;
      $('[data-ratio]',root).innerHTML=pct>0?`<span style="color:var(--acc)">${faD(pct)}٪ کاهش حجم</span>`:(pct<0?`<span style="color:var(--err)">${faD(-pct)}٪ افزایش حجم</span>`:'');
    },250);
  }
  async function loadFile(file){
    try{
      const {img,url}=await loadImageFromFile(file);
      imgEl=img;natW=img.naturalWidth;natH=img.naturalHeight;ratio=natW/natH;origBytes=file.size;
      fileBase=(file.name||'image').replace(/\.[^.]+$/,'');
      wEl.value=natW;hEl.value=natH;
      $('[data-odim]',root).textContent=`${faD(natW)}×${faD(natH)}`;
      $('[data-osize]',root).textContent=humanBytes(origBytes);
      dzBox.hidden=true;work.hidden=false;
      render();
    }catch(e){toast(e.message)}
  }
  wireDropzone($('.dz',dzBox),loadFile);
  wEl.addEventListener('input',()=>{if($('#rsLock',root).checked)hEl.value=Math.round(wEl.value/ratio);updateEstimate()});
  hEl.addEventListener('input',()=>{if($('#rsLock',root).checked)wEl.value=Math.round(hEl.value*ratio);updateEstimate()});
  fmtEl.addEventListener('change',()=>{toggleQ();updateEstimate()});
  qEl.addEventListener('input',()=>{qval.textContent=qEl.value;updateEstimate()});
  $('[data-dl]',root).addEventListener('click',()=>{
    const w=Math.max(1,+wEl.value||natW),h=Math.max(1,+hEl.value||natH);
    const out=document.createElement('canvas');out.width=w;out.height=h;
    out.getContext('2d').drawImage(imgEl,0,0,w,h);
    const ext={'image/jpeg':'jpg','image/webp':'webp','image/png':'png'}[fmtEl.value];
    const q=fmtEl.value==='image/png'?undefined:(+qEl.value/100);
    downloadCanvas(out,`${fileBase}-${w}x${h}.${ext}`,fmtEl.value,q);
  });
  $('[data-reset]',root).addEventListener('click',()=>{dzBox.hidden=false;work.hidden=true;imgEl=null});
  toggleQ();
},{g:'عکس را انتخاب کنید؛ ابعاد یا کیفیت را تغییر دهید تا حجم خروجی برآوردی زنده به‌روز شود. پردازش کاملاً در مرورگر خودتان انجام می‌شود، عکس هیچ‌وقت به سروری فرستاده نمی‌شود.',x:'عکس ۴۰۰۰×۳۰۰۰ و ۸ مگابایتی ← تغییر به ۱۲۰۰ پیکسل عرض با کیفیت ۸۰٪ معمولاً به کمتر از ۳۰۰ کیلوبایت می‌رسد',faq:[['کیفیت عکس کم می‌شود؟','در فرمت JPG و WebP، کاهش عدد کیفیت حجم را کم می‌کند اما افت کیفیت بصری هم دارد؛ برای اکثر کاربردهای وب، ۷۰ تا ۸۵ درصد تعادل خوبی است.'],['فرمت PNG چرا کیفیت ندارد؟','PNG بدون افت (lossless) است؛ حجمش فقط به تعداد رنگ‌ها و فشرده‌سازی بستگی دارد، نه یک عدد کیفیت.']]});

T('image-format-convert','تبدیل فرمت عکس','Image Format Converter','تبدیل عکس بین JPG، PNG و WebP با مقایسه حجم خروجی','img','image-down',['تبدیل فرمت عکس','jpg به png','png به jpg','webp','image format converter'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div data-dz>${dzHTML()}</div>
    <div data-work hidden>
      <canvas data-prev class="imgprev" style="max-height:340px;object-fit:contain"></canvas>
      <div class="imginfo"><span>ابعاد: <b data-odim></b></span><span>فرمت اصلی: <b data-ofmt></b></span><span>حجم اصلی: <b data-osize></b></span></div>
      <div class="seg" role="tablist" style="margin-top:16px">
        <button type="button" data-f="image/jpeg" class="on">JPG</button>
        <button type="button" data-f="image/png">PNG</button>
        <button type="button" data-f="image/webp">WebP</button>
      </div>
      <div class="field" data-qwrap style="margin-top:10px"><label>کیفیت (<span data-qval>90</span>٪)</label><div class="iwrap"><input data-q type="range" min="10" max="100" value="90"></div></div>
      <div class="imginfo" style="margin-top:4px;font-size:13.5px"><span>حجم خروجی: <b data-nsize style="color:var(--acc)">…</b></span><span data-ratio></span></div>
      <div class="pactions" style="justify-content:center"><button type="button" class="btn pri" data-dl>${ic('download')} دانلود</button>
      <button type="button" class="btn ghost" data-reset>${ic('rotate-ccw')} عکس دیگر</button></div>
    </div>
  </div></div>`;
  const dzBox=$('[data-dz]',root),work=$('[data-work]',root),prev=$('[data-prev]',root),ctx=prev.getContext('2d');
  const qEl=$('[data-q]',root),qval=$('[data-qval]',root),qwrap=$('[data-qwrap]',root);
  let imgEl=null,natW=0,natH=0,origBytes=0,fileBase='image',fmt='image/jpeg',debounceT=null;
  function toggleQ(){qwrap.style.display=fmt==='image/png'?'none':''}
  async function updateEstimate(){
    clearTimeout(debounceT);
    debounceT=setTimeout(async()=>{
      const q=fmt==='image/png'?undefined:(+qEl.value/100);
      const sz=await canvasSize(prev,fmt,q);
      $('[data-nsize]',root).textContent=humanBytes(sz);
      const pct=origBytes?Math.round((1-sz/origBytes)*100):0;
      $('[data-ratio]',root).innerHTML=pct>0?`<span style="color:var(--acc)">${faD(pct)}٪ کمتر از اصلی</span>`:(pct<0?`<span style="color:var(--err)">${faD(-pct)}٪ بیشتر از اصلی</span>`:'');
    },200);
  }
  async function loadFile(file){
    try{
      const {img}=await loadImageFromFile(file);
      imgEl=img;natW=img.naturalWidth;natH=img.naturalHeight;origBytes=file.size;
      fileBase=(file.name||'image').replace(/\.[^.]+$/,'');
      prev.width=natW;prev.height=natH;ctx.clearRect(0,0,natW,natH);ctx.drawImage(img,0,0);
      $('[data-odim]',root).textContent=`${faD(natW)}×${faD(natH)}`;
      $('[data-ofmt]',root).textContent=(file.type||'نامشخص').replace('image/','').toUpperCase();
      $('[data-osize]',root).textContent=humanBytes(origBytes);
      dzBox.hidden=true;work.hidden=false;
      updateEstimate();
    }catch(e){toast(e.message)}
  }
  wireDropzone($('.dz',dzBox),loadFile);
  $$('[data-f]',root).forEach(b=>b.addEventListener('click',()=>{
    $$('[data-f]',root).forEach(x=>x.classList.toggle('on',x===b));
    fmt=b.dataset.f;toggleQ();updateEstimate();
  }));
  qEl.addEventListener('input',()=>{qval.textContent=qEl.value;updateEstimate()});
  $('[data-dl]',root).addEventListener('click',()=>{
    const ext={'image/jpeg':'jpg','image/webp':'webp','image/png':'png'}[fmt];
    const q=fmt==='image/png'?undefined:(+qEl.value/100);
    downloadCanvas(prev,`${fileBase}.${ext}`,fmt,q);
  });
  $('[data-reset]',root).addEventListener('click',()=>{dzBox.hidden=false;work.hidden=true;imgEl=null});
  toggleQ();
},{g:'عکس را انتخاب کنید و فرمت خروجی را از سه گزینه انتخاب کنید؛ حجم تخمینی هر فرمت بلافاصله نمایش داده می‌شود تا بهترین گزینه را خودتان انتخاب کنید.',x:'عکس PNG اسکرین‌شات ← تبدیل به WebP معمولاً حجم را بدون افت محسوس کیفیت به‌شدت کم می‌کند',faq:[['WebP چیست؟','فرمتی جدیدتر از گوگل که معمولاً در حجم کمتر، کیفیت مشابه JPG یا PNG می‌دهد و همه مرورگرهای امروزی از آن پشتیبانی می‌کنند.'],['کدام فرمت را انتخاب کنم؟','برای عکس با افکت‌های دوربین، JPG یا WebP؛ برای لوگو، آیکون یا تصویر با پس‌زمینه شفاف، PNG مناسب‌تر است.']]});

T('image-crop-rotate','برش و چرخش عکس','Image Crop & Rotate','برش ناحیه دلخواه، چرخش ۹۰ درجه و قرینه کردن عکس','img','crop',['برش عکس','چرخش عکس','کراپ','crop image','rotate image','قرینه عکس'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div data-dz>${dzHTML()}</div>
    <div data-work hidden>
      <div class="pactions" style="justify-content:center;margin-bottom:10px">
        <button type="button" class="btn ghost sm" data-rot="-90">${ic('rotate-ccw')} ۹۰ درجه</button>
        <button type="button" class="btn ghost sm" data-rot="90">${ic('rotate-cw')} ۹۰ درجه</button>
        <button type="button" class="btn ghost sm" data-flip="h">قرینه افقی</button>
        <button type="button" class="btn ghost sm" data-flip="v">قرینه عمودی</button>
        <button type="button" class="btn ghost sm" data-full>کل عکس</button>
      </div>
      <div class="cropwrap" data-wrap>
        <canvas data-work-canvas></canvas>
        <div class="cropbox" data-box><i class="rs"></i></div>
      </div>
      <div class="imginfo"><span data-selinfo></span></div>
      <div class="pactions" style="justify-content:center"><button type="button" class="btn pri" data-apply>${ic('crop')} اعمال برش</button></div>
      <div data-result hidden style="margin-top:18px;border-top:1px solid var(--line);padding-top:16px">
        <canvas data-outcanvas class="imgprev" style="max-height:320px;object-fit:contain"></canvas>
        <div class="imginfo"><span data-outdim></span></div>
        <div class="pactions" style="justify-content:center">
          <button type="button" class="btn pri" data-dl>${ic('download')} دانلود (PNG)</button>
          <button type="button" class="btn ghost" data-reset>${ic('rotate-ccw')} عکس دیگر</button>
        </div>
      </div>
    </div>
  </div></div>`;
  const dzBox=$('[data-dz]',root),work=$('[data-work]',root),wrap=$('[data-wrap]',root);
  const cv=$('[data-work-canvas]',root),ctx=cv.getContext('2d'),box=$('[data-box]',root);
  const resultBox=$('[data-result]',root),outcv=$('[data-outcanvas]',root);
  let baseImg=null,angle=0,flipH=false,flipV=false,fileBase='image';
  let wW=0,wH=0; // working (rotated) natural dimensions
  let sel={x:0.1,y:0.1,w:0.8,h:0.8}; // fractions of working canvas
  function buildWorking(){
    const iw=baseImg.naturalWidth,ih=baseImg.naturalHeight;
    const swapped=(angle%180!==0);
    wW=swapped?ih:iw;wH=swapped?iw:ih;
    cv.width=wW;cv.height=wH;
    ctx.save();
    ctx.translate(wW/2,wH/2);
    ctx.rotate(angle*Math.PI/180);
    ctx.scale(flipH?-1:1,flipV?-1:1);
    ctx.drawImage(baseImg,-iw/2,-ih/2,iw,ih);
    ctx.restore();
    drawBox();
  }
  function drawBox(){
    const rect=cv.getBoundingClientRect();
    box.style.left=(sel.x*rect.width)+'px';
    box.style.top=(sel.y*rect.height)+'px';
    box.style.width=(sel.w*rect.width)+'px';
    box.style.height=(sel.h*rect.height)+'px';
    $('[data-selinfo]',root).textContent=`ناحیه انتخاب: ${faD(Math.round(sel.w*wW))}×${faD(Math.round(sel.h*wH))} پیکسل`;
  }
  function clampSel(){
    sel.w=Math.min(1,Math.max(0.04,sel.w));sel.h=Math.min(1,Math.max(0.04,sel.h));
    sel.x=Math.min(1-sel.w,Math.max(0,sel.x));sel.y=Math.min(1-sel.h,Math.max(0,sel.y));
  }
  async function loadFile(file){
    try{
      const {img}=await loadImageFromFile(file);
      baseImg=img;angle=0;flipH=false;flipV=false;sel={x:0.1,y:0.1,w:0.8,h:0.8};
      fileBase=(file.name||'image').replace(/\.[^.]+$/,'');
      dzBox.hidden=true;work.hidden=false;resultBox.hidden=true;
      buildWorking();
    }catch(e){toast(e.message)}
  }
  wireDropzone($('.dz',dzBox),loadFile);
  window.addEventListener('resize',()=>{if(baseImg)drawBox()});
  $$('[data-rot]',root).forEach(b=>b.addEventListener('click',()=>{
    angle=((angle+(+b.dataset.rot))%360+360)%360;sel={x:0.1,y:0.1,w:0.8,h:0.8};buildWorking();
  }));
  $$('[data-flip]',root).forEach(b=>b.addEventListener('click',()=>{
    if(b.dataset.flip==='h')flipH=!flipH;else flipV=!flipV;buildWorking();
  }));
  $('[data-full]',root).addEventListener('click',()=>{sel={x:0,y:0,w:1,h:1};clampSel();drawBox()});
  // drag & resize
  let mode=null,start=null;
  box.addEventListener('pointerdown',e=>{
    e.preventDefault();box.setPointerCapture(e.pointerId);
    mode=e.target.classList.contains('rs')?'resize':'move';
    start={px:e.clientX,py:e.clientY,sel:{...sel}};
  });
  box.addEventListener('pointermove',e=>{
    if(!mode)return;
    const rect=cv.getBoundingClientRect();
    const dx=(e.clientX-start.px)/rect.width,dy=(e.clientY-start.py)/rect.height;
    if(mode==='move'){sel.x=start.sel.x+dx;sel.y=start.sel.y+dy}
    else{sel.w=start.sel.w+dx;sel.h=start.sel.h+dy}
    clampSel();drawBox();
  });
  box.addEventListener('pointerup',e=>{mode=null;try{box.releasePointerCapture(e.pointerId)}catch(_e){}});
  $('[data-apply]',root).addEventListener('click',()=>{
    const sx=Math.round(sel.x*wW),sy=Math.round(sel.y*wH),sw=Math.round(sel.w*wW),sh=Math.round(sel.h*wH);
    if(sw<1||sh<1){toast('ناحیه انتخاب‌شده خیلی کوچک است.');return}
    outcv.width=sw;outcv.height=sh;
    outcv.getContext('2d').drawImage(cv,sx,sy,sw,sh,0,0,sw,sh);
    $('[data-outdim]',root).textContent=`${faD(sw)}×${faD(sh)} پیکسل`;
    resultBox.hidden=false;
    resultBox.scrollIntoView({behavior:'smooth',block:'nearest'});
  });
  $('[data-dl]',root).addEventListener('click',()=>downloadCanvas(outcv,`${fileBase}-crop.png`,'image/png'));
  $('[data-reset]',root).addEventListener('click',()=>{dzBox.hidden=false;work.hidden=true;baseImg=null});
},{g:'عکس را انتخاب کنید؛ با دکمه‌های بالا بچرخانید یا قرینه کنید، سپس با کشیدن کادر سبز، ناحیه موردنظر برای برش را مشخص کنید و «اعمال برش» را بزنید.',x:'عکس افقی گرفته‌شده با گوشی ← چرخش ۹۰ درجه و برش حاشیه‌های اضافه',faq:[['کیفیت عکس بعد از برش کم می‌شود؟','خیر؛ چون همه پردازش روی پیکسل‌های اصلی عکس انجام می‌شود، نه نسخه فشرده‌شده.'],['خروجی چه فرمتی است؟','PNG، تا هیچ افت کیفیتی در برش رخ ندهد.']]});

T('image-watermark','افزودن واترمارک به عکس','Image Watermark','افزودن متن واترمارک به عکس با کنترل موقعیت، اندازه و شفافیت','img','droplet',['واترمارک','افزودن متن به عکس','watermark','لوگو روی عکس','کپی رایت عکس'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div data-dz>${dzHTML()}</div>
    <div data-work hidden>
      <canvas data-prev class="imgprev" style="max-height:360px;object-fit:contain"></canvas>
      <div class="fgrid" style="margin-top:14px">
        <div class="field full"><label>متن واترمارک</label><div class="iwrap"><input data-txt value="© نام شما" placeholder="مثلاً © سایت من"></div></div>
        <div class="field"><label>اندازه قلم</label><div class="iwrap"><input data-size type="range" min="12" max="160" value="36"></div></div>
        <div class="field"><label>شفافیت (<span data-oval>55</span>٪)</label><div class="iwrap"><input data-op type="range" min="10" max="100" value="55"></div></div>
        <div class="field"><label>رنگ</label><div class="iwrap"><input data-color type="color" value="#ffffff" style="padding:4px;height:44px;cursor:pointer"></div></div>
        <div class="field"><label>موقعیت</label><div class="iwrap"><select data-pos>
          <option value="tl">بالا-چپ</option><option value="tc">بالا-وسط</option><option value="tr">بالا-راست</option>
          <option value="cl">وسط-چپ</option><option value="cc" selected>مرکز</option><option value="cr">وسط-راست</option>
          <option value="bl">پایین-چپ</option><option value="bc">پایین-وسط</option><option value="br">پایین-راست</option>
          <option value="tile">کاشی‌کاری (تکرار)</option>
        </select></div></div>
      </div>
      <div class="pactions" style="justify-content:center"><button type="button" class="btn pri" data-dl>${ic('download')} دانلود (PNG)</button>
      <button type="button" class="btn ghost" data-reset>${ic('rotate-ccw')} عکس دیگر</button></div>
    </div>
  </div></div>`;
  const dzBox=$('[data-dz]',root),work=$('[data-work]',root),prev=$('[data-prev]',root),ctx=prev.getContext('2d');
  const txt=$('[data-txt]',root),size=$('[data-size]',root),op=$('[data-op]',root),oval=$('[data-oval]',root),color=$('[data-color]',root),pos=$('[data-pos]',root);
  let imgEl=null,natW=0,natH=0,fileBase='image';
  function render(){
    prev.width=natW;prev.height=natH;
    ctx.clearRect(0,0,natW,natH);
    ctx.drawImage(imgEl,0,0,natW,natH);
    const s=+size.value,label=txt.value||'';
    ctx.font=`700 ${s}px Vazirmatn, sans-serif`;
    ctx.fillStyle=color.value;
    ctx.globalAlpha=+op.value/100;
    ctx.textBaseline='middle';
    if(!label){ctx.globalAlpha=1;return}
    if(pos.value==='tile'){
      ctx.textAlign='center';
      const tw=ctx.measureText(label).width+s*2,th=s*3;
      ctx.save();ctx.translate(natW/2,natH/2);ctx.rotate(-0.4);ctx.translate(-natW/2,-natH/2);
      for(let y=-th;y<natH+th;y+=th)for(let x=-tw;x<natW+tw;x+=tw)ctx.fillText(label,x,y);
      ctx.restore();
    }else{
      const pad=Math.max(10,s*0.5);
      const align={tl:'left',cl:'left',bl:'left',tc:'center',cc:'center',bc:'center',tr:'right',cr:'right',br:'right'}[pos.value];
      ctx.textAlign=align;
      let x=align==='left'?pad:align==='right'?natW-pad:natW/2;
      let y=pos.value[0]==='t'?pad+s/2:pos.value[0]==='b'?natH-pad-s/2:natH/2;
      ctx.fillText(label,x,y);
    }
    ctx.globalAlpha=1;
  }
  async function loadFile(file){
    try{
      const {img}=await loadImageFromFile(file);
      imgEl=img;natW=img.naturalWidth;natH=img.naturalHeight;
      fileBase=(file.name||'image').replace(/\.[^.]+$/,'');
      dzBox.hidden=true;work.hidden=false;
      render();
    }catch(e){toast(e.message)}
  }
  wireDropzone($('.dz',dzBox),loadFile);
  [txt,size,op,color,pos].forEach(el=>el.addEventListener('input',render));
  size.addEventListener('input',()=>{});
  op.addEventListener('input',()=>oval.textContent=op.value);
  $('[data-dl]',root).addEventListener('click',()=>downloadCanvas(prev,`${fileBase}-watermark.png`,'image/png'));
  $('[data-reset]',root).addEventListener('click',()=>{dzBox.hidden=false;work.hidden=true;imgEl=null});
},{g:'عکس را انتخاب کنید، متن واترمارک را بنویسید و موقعیت، اندازه، رنگ و شفافیت آن را تنظیم کنید تا بلافاصله روی پیش‌نمایش ببینید. خروجی PNG است تا شفافیت واترمارک حفظ شود.',x:'عکس محصول فروشگاه ← واترمارک «© نام فروشگاه» در گوشه پایین با شفافیت ۵۰٪'});

T('image-to-base64','تبدیل عکس به Base64','Image to Base64','تبدیل عکس به رشته Base64 / Data URI برای استفاده در کد','img','binary',['عکس به base64','image to base64','data uri','تبدیل عکس به کد'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="seg" role="tablist">
      <button type="button" data-mode="enc" class="on">عکس ← Base64</button>
      <button type="button" data-mode="dec">Base64 ← عکس</button>
    </div>
    <div data-encwrap style="margin-top:14px">
      <div data-dz>${dzHTML()}</div>
      <div data-work hidden>
        <canvas data-prev class="imgprev" style="max-height:260px;object-fit:contain"></canvas>
        <div class="imginfo"><span>حجم اصلی: <b data-osize></b></span><span>حجم Base64: <b data-bsize></b></span><span data-pct></span></div>
        <div class="field full" style="margin-top:12px"><label>رشته Data URI</label><div class="iwrap"><textarea data-out rows="6" readonly style="font-family:var(--mono);font-size:11.5px;direction:ltr;text-align:left"></textarea></div></div>
        <div class="pactions" style="justify-content:center">
          <button type="button" class="btn pri" data-copyuri>${ic('copy')} کپی Data URI</button>
          <button type="button" class="btn ghost" data-copyraw>${ic('copy')} کپی فقط Base64</button>
          <button type="button" class="btn ghost" data-reset>${ic('rotate-ccw')} عکس دیگر</button>
        </div>
      </div>
    </div>
    <div data-decwrap hidden style="margin-top:14px">
      <div class="field full"><label>رشته Base64 یا Data URI را اینجا بچسبانید</label><div class="iwrap"><textarea data-decin rows="6" placeholder="data:image/png;base64,… یا فقط رشته base64" style="font-family:var(--mono);font-size:11.5px;direction:ltr;text-align:left"></textarea></div></div>
      <div data-decres hidden style="text-align:center">
        <canvas data-deccanvas class="imgprev" style="max-height:300px;object-fit:contain"></canvas>
        <div class="pactions" style="justify-content:center"><button type="button" class="btn pri" data-decdl>${ic('download')} دانلود عکس</button></div>
      </div>
    </div>
  </div></div>`;
  const encwrap=$('[data-encwrap]',root),decwrap=$('[data-decwrap]',root);
  const dzBox=$('[data-dz]',root),work=$('[data-work]',root),prev=$('[data-prev]',root),ctx=prev.getContext('2d'),out=$('[data-out]',root);
  let dataURI='',fileBase='image';
  async function loadFile(file){
    try{
      const {img}=await loadImageFromFile(file);
      const r=new FileReader();
      r.onload=()=>{
        dataURI=r.result;
        prev.width=img.naturalWidth;prev.height=img.naturalHeight;ctx.drawImage(img,0,0);
        fileBase=(file.name||'image').replace(/\.[^.]+$/,'');
        $('[data-osize]',root).textContent=humanBytes(file.size);
        $('[data-bsize]',root).textContent=humanBytes(dataURI.length);
        const pct=Math.round((dataURI.length/file.size-1)*100);
        $('[data-pct]',root).innerHTML=`<span style="color:var(--warn)">${faD(pct)}٪ حجیم‌تر از فایل اصلی</span>`;
        out.value=dataURI;
        dzBox.hidden=true;work.hidden=false;
      };
      r.readAsDataURL(file);
    }catch(e){toast(e.message)}
  }
  wireDropzone($('.dz',dzBox),loadFile);
  $('[data-copyuri]',root)?.addEventListener('click',()=>copyText(dataURI));
  $('[data-copyraw]',root).addEventListener('click',()=>copyText(dataURI.split(',')[1]||dataURI));
  $('[data-reset]',root).addEventListener('click',()=>{dzBox.hidden=false;work.hidden=true});
  // mode switch
  $$('[data-mode]',root).forEach(b=>b.addEventListener('click',()=>{
    $$('[data-mode]',root).forEach(x=>x.classList.toggle('on',x===b));
    const enc=b.dataset.mode==='enc';encwrap.hidden=!enc;decwrap.hidden=enc;
  }));
  // decode
  const decin=$('[data-decin]',root),decres=$('[data-decres]',root),deccv=$('[data-deccanvas]',root);
  let decBlob=null;
  decin.addEventListener('input',()=>{
    let v=decin.value.trim();
    if(!v){decres.hidden=true;return}
    if(!v.startsWith('data:'))v='data:image/png;base64,'+v.replace(/\s+/g,'');
    const img=new Image();
    img.onload=()=>{
      deccv.width=img.naturalWidth;deccv.height=img.naturalHeight;
      deccv.getContext('2d').drawImage(img,0,0);
      decres.hidden=false;
    };
    img.onerror=()=>{decres.hidden=true;toast('رشته Base64 معتبر نیست یا تصویر قابل‌خواندن نیست.')};
    img.src=v;
  });
  $('[data-decdl]',root).addEventListener('click',()=>downloadCanvas(deccv,'decoded-image.png','image/png'));
},{g:'برای تبدیل عکس به Base64، فایل را انتخاب کنید و رشته Data URI یا فقط بخش Base64 را کپی کنید — برای embed کردن عکس مستقیم در HTML/CSS یا JSON کاربرد دارد. برای مسیر برعکس، تب دوم را بزنید و رشته را بچسبانید.',x:'آیکون کوچک ۲ کیلوبایتی ← رشته Base64 برای <img src="data:image/png;base64,…">',faq:[['چرا حجم Base64 بیشتر از فایل اصلی است؟','چون Base64 داده دودویی را با حروف و اعداد متنی کدگذاری می‌کند که تقریباً ۳۳٪ حجم اضافه می‌کند؛ این یک رفتار طبیعی و همیشگی Base64 است.'],['چه زمانی از Base64 استفاده کنم؟','برای آیکون‌های خیلی کوچک که می‌خواهید در CSS/HTML بدون یک درخواست شبکه جداگانه embed شوند.']]});



const RIDDLE_BANK=[
['دو تا دارد، دو تا چشم ندارد؛ همیشه روی صورت ماست ولی مال چشم‌های ماست نه خودش.','عینک'],
['دندان دارد ولی هیچ‌وقت چیزی نمی‌جود.','شانه'],
['هرچه بیشتر از آن برداری، بزرگ‌تر می‌شود.','چاله یا گودال'],
['هرچه بیشتر خشکش کنی، خیس‌تر می‌شود.','حوله'],
['هر روز بالا می‌رود ولی هیچ‌وقت پایین نمی‌آید.','سن آدم'],
['باید بشکنیمش تا بتوانیم ازش استفاده کنیم.','تخم‌مرغ'],
['در شب می‌آید، بدون این‌که کسی صدایش کند؛ روز که می‌شود، خودش می‌رود.','ستاره'],
['هزار چشم دارد ولی یک‌بار هم چیزی ندیده.','غربال یا آبکش'],
['پا دارد ولی راه نمی‌رود، دست دارد ولی چیزی نمی‌گیرد.','صندلی'],
['هرچه بزرگ‌تر می‌شود، سبک‌تر می‌شود.','شمع'],
['اول سیاه است، بعد قرمز می‌شود، آخر سر خاکستر می‌شود.','زغال در آتش'],
['پادشاهی است بی‌تاج که هر صبح به همه سر می‌زند و هیچ‌کس نمی‌تواند مستقیم نگاهش کند.','خورشید'],
['هر روز سر هزاران خانه می‌زند ولی خودش در هیچ‌کدام زندگی نمی‌کند.','پستچی'],
['چشم دارد ولی نمی‌بیند.','سوزن'],
['زبان دارد ولی حرف نمی‌زند.','کفش'],
['گردن دارد ولی سر ندارد.','بطری'],
['دهان دارد ولی هیچ‌وقت غذا نمی‌خورد.','رودخانه'],
['دست دارد ولی انگشت ندارد.','ساعت'],
['روزها می‌خوابد و شب‌ها بیدار می‌شود.','خفاش'],
['هرچه آب بیشتری بخورد، زودتر می‌میرد.','آتش'],
['از آب می‌آید ولی اگر در آب بماند، خراب می‌شود.','نمک'],
['بی‌پا می‌دود، بی‌بال می‌پرد، بی‌دهان غرش می‌کند.','ابر و رعد'],
['هرچه بیشتر بگیری، سریع‌تر تمام می‌شود.','زمان'],
['دو برادرند که هیچ‌وقت همدیگر را نمی‌بینند، هر دو هم کنار هم زندگی می‌کنند.','چشم‌ها'],
['همیشه جلوی شماست ولی هیچ‌وقت نمی‌توانید بهش برسید.','آینده'],
['خانه‌اش از شیشه است و خودش از همان خانه هم شکننده‌تر است.','تخم‌مرغ'],
['هرچه بیشتر از آن بکاهی، بزرگ‌تر می‌شود.','سوراخ'],
['دوقلوهایی‌اند که یکی سمت راست می‌ایستد، یکی سمت چپ؛ هیچ‌وقت جایشان را عوض نمی‌کنند.','دست راست و چپ'],
['چیزی است که وقتی اسمش را به زبان بیاوری، دیگر وجود ندارد.','سکوت'],
['روی میز هزاران کلمه دارد ولی خودش یک کلمه هم نمی‌گوید.','کتاب'],
['گرم که می‌شود، آب می‌شود؛ سرد که می‌شود، سفت می‌شود.','موم'],
['اتاقی دارد با هزاران خانهٔ شش‌ضلعی که هیچ آدمی در آن زندگی نمی‌کند.','کندوی عسل'],
['از پشت‌سر صدایش را می‌شنوی ولی خودش را هیچ‌وقت نمی‌بینی.','پژواک'],
['بشکهٔ خالی، صدایش از بشکهٔ پر بلندتر است؛ دلیلش چیست؟','چون پر که باشد صدا را در خودش جذب می‌کند'],
['با یک ضربه می‌شکند ولی با هزاران ضربهٔ منظم، محکم‌تر هم ساخته می‌شود.','دیوار آجری'],
['رنگش سفید است، وقتی آب می‌شود رد پا نمی‌گذارد.','برف'],
['هرچه پیرتر می‌شود، باارزش‌تر می‌شود و جایش توی ویترین است.','عتیقه'],
['از دهان وارد می‌شود ولی غذا نیست؛ از گلو بیرون می‌آید و شنیده می‌شود.','آواز'],
['تا پیش خودت نگهش داری در امان است؛ به کسی که بگویی، دیگر مال خودت نیست.','راز'],
['نه پا دارد نه بال، ولی از این شهر به آن شهر می‌رود.','نامه'],
['روز که می‌شود کوچک می‌شود، شب که می‌شود بزرگ می‌شود.','سایه']
];
