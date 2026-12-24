/* ==================== صفحات ==================== */
const POPULAR=['bmi','qr-code-generator','speed-test','date-converter','dang-calculator','installment-calculator','fuel-consumption','random-picker','age','percentage','number-to-words','severance-eidi'];
const go=p=>{location.hash='#'+p};
function setSEO(title,desc,extra){
  document.title=title;
  const m=$('meta[name="description"]');if(m)m.content=desc;
  const og=$('meta[property="og:title"]');if(og)og.content=title;
  const od=$('meta[property="og:description"]');if(od)od.content=desc;
  const twt=$('meta[name="twitter:title"]');if(twt)twt.content=title;
  const twd=$('meta[name="twitter:description"]');if(twd)twd.content=desc;
  const old=$('#jsonld');if(old)old.remove();
  const graph=[{'@type':'WebApplication',name:title,description:desc,applicationCategory:'UtilityApplication',operatingSystem:'Web',offers:{'@type':'Offer',price:'0'},inLanguage:'fa'}];
  if(extra&&extra.crumbs&&extra.crumbs.length){
    graph.push({'@type':'BreadcrumbList',itemListElement:extra.crumbs.map((c,i)=>({'@type':'ListItem',position:i+1,name:c.name,item:location.origin+location.pathname+c.hash}))});
  }
  if(extra&&extra.faq&&extra.faq.length){
    graph.push({'@type':'FAQPage',mainEntity:extra.faq.map(f=>({'@type':'Question',name:f[0],acceptedAnswer:{'@type':'Answer',text:f[1]}}))});
  }
  const s=document.createElement('script');
  s.id='jsonld';s.type='application/ld+json';
  s.textContent=JSON.stringify({'@context':'https://schema.org','@graph':graph});
  document.head.append(s);
}
function homePage(){
  setSEO('ابزاردان | ابزارهای آنلاین رایگان',`بیش از ${REGISTRY.length} ابزار آنلاین رایگان برای محاسبه، تبدیل، برنامه‌نویسی، شبکه و کارهای روزمره — سریع و بدون نصب.`);
  const recents=getRecent().map(byId).filter(Boolean).slice(0,6);
  const favs=getFavs().map(byId).filter(Boolean).slice(0,8);
  $('#view').innerHTML=`<div class="fade">
  <section class="hero">
    <div class="wrap">
      <h1>ابزارهای آنلاین رایگان، <em>سریع</em> و کاربردی</h1>
      <div class="bigsearch">
        <div class="box"><svg class="icon"><use href="#i-search"></use></svg><input id="heroSearch" placeholder="چه ابزاری می‌خواهید؟" autocomplete="off" aria-label="جستجوی ابزار"></div>
        <div class="sresults" id="heroRes"></div>
      </div>
      <p class="pastehint">کد ملی، شبا، شماره کارت یا شماره موبایل را اینجا پیست کنید تا ابزارش خودکار باز شود.</p>
      <div class="chips">${['ماشین حساب','تبدیل تاریخ','subnet','regex','رمز عبور','رنگ'].map(q=>`<button class="chip" data-q="${q}">${q}</button>`).join('')}</div>
    </div>
  </section>
  <div class="wrap">
    <section style="padding-top:26px">
      <div class="clockbar" data-clockbar>
        <div class="clockbar-time" data-t>--:--<small>:--</small></div>
        <div class="clockbar-dates">
          <b data-jdate>…</b>
          <span data-gdate>…</span>
        </div>
      </div>
    </section>
    <section style="padding-top:6px">
      <div class="sec-head"><h2>دسته‌بندی‌ها</h2><a class="lnk" href="#/c/conv">همه تبدیل‌ها ${ic('chevron-left')}</a></div>
      <div class="catgrid">${CATS.map(c=>`<a class="catcard" href="#/c/${c.id}"><span class="ticon">${ic(c.icon)}</span><div><b>${c.name}</b><small>${c.desc}</small></div><span class="cnt">${faD(REGISTRY.filter(t=>t.cat===c.id).length)}</span></a>`).join('')}</div>
    </section>
    <section>
      <div class="sec-head"><h2>ابزارهای محبوب</h2></div>
      <div class="tgrid">${POPULAR.map(byId).filter(Boolean).map(toolCard).join('')}</div>
    </section>
    ${recents.length?`<section><div class="sec-head"><h2>اخیراً استفاده‌شده</h2></div><div class="tgrid">${recents.map(toolCard).join('')}</div></section>`:''}
    ${favs.length?`<section><div class="sec-head"><h2>علاقه‌مندی‌های شما</h2><a class="lnk" href="#/f">مشاهده همه ${ic('chevron-left')}</a></div><div class="tgrid">${favs.map(toolCard).join('')}</div></section>`:''}
    <section class="home-about">
      <p>بیش از ${faD(REGISTRY.length)} ابزار برای محاسبه، تبدیل، برنامه‌نویسی، شبکه، متن، طراحی و کارهای روزمره؛ بدون نیاز به نصب نرم‌افزار.</p>
      <div class="statsbar">
        <div class="stat"><b>${faD(REGISTRY.length)}</b><span>ابزار فعال</span></div>
        <div class="stat"><b>${faD(CATS.length)}</b><span>دسته‌بندی</span></div>
        <div class="stat"><b>${faD(POPULAR.length)}</b><span>ابزار محبوب</span></div>
        <div class="stat"><b>${faD(APP_VER.split('.').join('٫'))}</b><span>نسخه سیستم</span></div>
      </div>
    </section>
  </div></div>`;
  attachSearch($('#heroSearch'),$('#heroRes'));
  $$('[data-q]',$('#view')).forEach(c=>c.addEventListener('click',()=>{
    $('#heroSearch').value=c.dataset.q;
    $('#heroSearch').dispatchEvent(new Event('input'));
    $('#heroSearch').focus();
  }));
  refreshIcons();
  startClockbar();
}

let clockTimer=null;
function startClockbar(){
  if(clockTimer){clearInterval(clockTimer);clockTimer=null}
  const timeEl=$('[data-t]'),jd=$('[data-jdate]'),gd=$('[data-gdate]');
  if(!timeEl)return;
  const upd=()=>{
    const now=new Date(),j=todayJ();
    timeEl.innerHTML=`${faD(pad2(now.getHours()))}:${faD(pad2(now.getMinutes()))}<small>:${faD(pad2(now.getSeconds()))}</small>`;
    if(jd)jd.textContent=`${WDAYS[now.getDay()]}، ${faD(j.jd)} ${JMONTHS[j.jm-1]} ${faD(j.jy)}`;
    if(gd)gd.textContent=`${now.getFullYear()}/${pad2(now.getMonth()+1)}/${pad2(now.getDate())}`; // تاریخ میلادی با ارقام لاتین و فونت وزیرمتن
  };
  upd();
  clockTimer=setInterval(upd,1000);
}

function categoryPage(cat){
  const tools=REGISTRY.filter(t=>t.cat===cat.id);
  setSEO(`ابزارهای ${cat.name} | ابزاردان`,`${cat.desc} — ${tools.length} ابزار رایگان ${cat.name} در ابزاردان، بدون نیاز به نصب.`,{
    crumbs:[{name:'خانه',hash:'#/'},{name:cat.name,hash:'#/c/'+cat.id}]
  });
  const recents=getRecent().map(byId).filter(t=>t&&t.cat===cat.id).slice(0,6);
  const pop=tools.filter(t=>POPULAR.includes(t.id));
  $('#view').innerHTML=`<div class="fade"><div class="wrap">
    <nav class="crumb"><a href="#/">خانه</a>${ic('chevron-left')}<span>${cat.name}</span></nav>
    <div class="tool-head">
      <span class="ticon">${ic(cat.icon)}</span>
      <div><h1>ابزارهای ${cat.name}</h1><p>${cat.desc} — ${faD(tools.length)} ابزار</p></div>
    </div>
    <div class="bigsearch" style="max-width:none;margin:0 0 8px">
      <div class="box" style="padding:10px 16px"><svg class="icon"><use href="#i-search"></use></svg><input id="catSearch" placeholder="جستجو در ابزارهای ${esc(cat.name)}…" aria-label="جستجو در دسته"></div>
    </div>
    ${pop.length?`<section><div class="sec-head"><h2>محبوب این دسته</h2></div><div class="qgrid">${pop.map(t=>`<a class="qitem" href="#/t/${t.id}">${ic(t.icon)} ${t.title}</a>`).join('')}</div></section>`:''}
    <section><div class="sec-head"><h2>همه ابزارها</h2></div><div class="tgrid" id="catGrid">${tools.map(toolCard).join('')}</div>
    <div class="empty" id="catEmpty" hidden>${ic('search')}<p>ابزاری با این عبارت در این دسته نیست.</p></div></section>
    ${recents.length?`<section><div class="sec-head"><h2>اخیراً استفاده‌شده از این دسته</h2></div><div class="tgrid">${recents.map(toolCard).join('')}</div></section>`:''}
  </div></div>`;
  const inp=$('#catSearch'),grid=$('#catGrid'),empty=$('#catEmpty');
  inp.addEventListener('input',()=>{
    const list=inp.value.trim()?search(inp.value).filter(t=>t.cat===cat.id):tools;
    grid.innerHTML=list.map(toolCard).join('');
    empty.hidden=list.length>0;
    refreshIcons();
  });
  refreshIcons();
}
function favoritesPage(){
  setSEO('علاقه‌مندی‌های من | ابزاردان','ابزارهای نشان‌گذاری‌شده شما در ابزاردان — ذخیره‌شده در مرورگر خودتان.');
  const favs=getFavs().map(byId).filter(Boolean);
  $('#view').innerHTML=`<div class="fade"><div class="wrap">
    <nav class="crumb"><a href="#/">خانه</a>${ic('chevron-left')}<span>علاقه‌مندی‌ها</span></nav>
    <div class="tool-head"><span class="ticon">${ic('heart')}</span><div><h1>علاقه‌مندی‌های من</h1><p>${favs.length?faD(favs.length)+' ابزار نشان‌گذاری‌شده':'هنوز ابزاری نشان نکرده‌اید'}</p></div></div>
    ${favs.length?`<div class="tgrid">${favs.map(toolCard).join('')}</div><div class="pactions"><button class="btn danger" id="clearFavs">${ic('trash-2')} حذف همه علاقه‌مندی‌ها</button></div>`
    :`<div class="empty">${ic('heart')}<p>روی آیکون قلب هر ابزار بزنید تا اینجا ذخیره شود.<br>علاقه‌مندی‌ها فقط در مرورگر خودتان نگه داشته می‌شوند.</p><a class="btn pri" href="#/">مرور ابزارها</a></div>`}
  </div></div>`;
  const cb=$('#clearFavs');
  if(cb)cb.addEventListener('click',()=>{store.set('favs',[]);render(false);toast('همه علاقه‌مندی‌ها حذف شد')});
  refreshIcons();
}
function staticPage(p){
  const pages={
    about:{t:'درباره ابزاردان',h:`<p>ابزاردان مجموعه‌ای از ابزارهای آنلاین رایگان است که برای «سریع پیدا کردن و سریع استفاده کردن» طراحی شده است. ${faD(REGISTRY.length)} ابزار در ${faD(CATS.length)} دسته — از محاسبات مالی تا ابزارهای توسعه‌دهندگان — همه در یک رابط ساده و فارسی.</p><h3>معنای نام</h3><p>«ابزاردان» یعنی جایگاه ابزار — مثل آتشدان یا گلدان، چیزی که همیشه چیزی لازم را در دسترس نگه می‌دارد. همین ایده پشت این پروژه است: جعبه‌ابزاری کوچک و همیشه آماده برای کارهای روزمره.</p><h3>فلسفه ما</h3><p>کاربر باید بتواند در کمتر از چند ثانیه ابزار موردنظرش را پیدا کند و بدون نصب هیچ نرم‌افزاری نتیجه بگیرد. به همین دلیل تقریباً همه ابزارها کاملاً در مرورگر شما اجرا می‌شوند؛ داده‌های شما (متن‌ها، رمزها، فایل‌ها) به سروری ارسال نمی‌شود.</p><h3>متن‌باز</h3><p>ابزاردان یک پروژه متن‌باز است. کد کامل پروژه روی گیت‌هاب در دسترس است: <a href="https://github.com/mrjeddi75/Azardan" target="_blank" rel="noopener" style="color:var(--acc);text-decoration:underline">https://github.com/mrjeddi75/Azardan</a></p><h3>ویژگی‌ها</h3><p>جستجوی هوشمند فارسی و انگلیسی، علاقه‌مندی‌ها و تاریخچه محلی، پوسته روشن/تیره، پنج رنگ‌بندی قابل انتخاب و رابط کاملاً واکنش‌گرا برای موبایل.</p>`},
    privacy:{t:'حریم خصوصی',h:`<p>حریم خصوصی شما برای ما اهمیت اول است. اصول این سایت:</p><h3>عدم ارسال داده</h3><p>تمام محاسبات، تبدیل‌ها، رمزنگاری‌ها و تولید هش‌ها در مرورگر شما انجام می‌شود. متن‌ها، رمزهای عبور و فایل‌های شما هرگز به سرور ما ارسال نمی‌شوند.</p><h3>ذخیره‌سازی محلی</h3><p>علاقه‌مندی‌ها، ابزارهای اخیر و تاریخچه محاسبات فقط در localStorage مرورگر خودتان ذخیره می‌شود و با پاک کردن داده مرورگر حذف خواهد شد.</p><h3>سرویس‌های جانبی</h3><p>چند ابزار ذاتاً به داده اینترنت نیاز دارند (استعلام IP، DNS، آب‌وهوا، تست سرعت). این درخواست‌ها مستقیماً از مرورگر شما به سرویس‌های عمومی معتبر ارسال می‌شود و از سمت ما هیچ واسطه یا ذخیره‌سازی در کار نیست.</p>`},
    terms:{t:'شرایط استفاده',h:`<p>ابزاردان به‌صورت رایگان و «همان‌گونه که هست» ارائه می‌شود:</p><h3>استفاده مجاز</h3><p>استفاده شخصی و تجاری از ابزارها آزاد است. بازنشر کامل سایت بدون اجازه مجاز نیست.</p><h3>مسئولیت</h3><p>خروجی ابزارها برای تصمیم‌های مهم (مالی، حقوقی، پزشکی) باید با منابع معتبر حرفه‌ای تطبیق داده شود؛ مسئولیت استفاده از نتایج با کاربر است.</p><h3>دسترس‌پذیری</h3><p>سایت بدون ثبت‌نام، بدون ورود و بدون هیچ هزینه‌ای قابل استفاده است.</p>`},
    contact:{t:'تماس با ما',h:`<p>پیشنهاد ابزار جدید، گزارش خطا یا همکاری؟ خوشحال می‌شویم بشنویم.</p><h3>راه ارتباطی</h3><p>ابزاردان یک پروژه متن‌باز است و بهترین راه برای پیشنهاد، گزارش مشکل یا مشارکت، صفحه Issues در گیت‌هاب پروژه است:</p><p><a href="https://github.com/mrjeddi75/Azardan/issues" target="_blank" rel="noopener" style="color:var(--acc);text-decoration:underline;font-weight:700">https://github.com/mrjeddi75/Azardan/issues</a></p><h3>پیشنهاد ابزار</h3><p>اگر ابزاری لازم دارید که در ابزاردان نیست، از همان صفحه Issues مطرح کنید؛ ابزارهای پرتقاضا در اولویت توسعه قرار می‌گیرند.</p><h3>گزارش مشکل</h3><p>در صورت مشاهده خطای محاسباتی یا مشکل نمایش، لطفاً نام ابزار و ورودی موردنظر را ذکر کنید تا سریع‌تر رفع شود.</p>`}
  };
  const pg=pages[p]||pages.about;
  setSEO(pg.t+' | ابزاردان',pg.t+' — ابزاردان، مجموعه ابزارهای آنلاین رایگان.');
  $('#view').innerHTML=`<div class="fade"><div class="wrap narrow page">
    <nav class="crumb"><a href="#/">خانه</a>${ic('chevron-left')}<span>${pg.t}</span></nav>
    <h1>${pg.t}</h1>${pg.h}
  </div></div>`;
  refreshIcons();
}
function applyPrefill(root,t){
  const p=PENDING_PREFILL;
  if(!p||p.tool!==t.id)return;
  PENDING_PREFILL=null;
  if(p.values){
    Object.entries(p.values).forEach(([k,val])=>{
      const el=$(`[data-k="${k}"]`,root);
      if(!el)return;
      el.value=val;
      el.dispatchEvent(new Event('input',{bubbles:true}));
    });
  }
  const rb=$('[data-run]',root);
  if(rb&&!$('.res.ok',root))rb.click();
  if(p.notify)toast(p.notify);
}
function toolPage(t){
  const cat=CAT(t.cat);
  pushRecent(t.id);
  setSEO(`${t.title} | ابزاردان`,`${t.desc} — رایگان و آنلاین در ابزاردان، بدون نیاز به نصب.`,{
    crumbs:[{name:'خانه',hash:'#/'},{name:cat.name,hash:'#/c/'+cat.id},{name:t.title,hash:'#/t/'+t.id}],
    faq:t.faq
  });
  const rel=REGISTRY.filter(x=>x.cat===t.cat&&x.id!==t.id).slice(0,4);
  $('#view').innerHTML=`<div class="fade"><div class="wrap narrow">
    <nav class="crumb"><a href="#/">خانه</a>${ic('chevron-left')}<a href="#/c/${cat.id}">${cat.name}</a>${ic('chevron-left')}<span>${t.title}</span></nav>
    <header class="tool-head">
      <span class="ticon">${ic(t.icon)}</span>
      <div><h1>${t.title}</h1><p>${t.desc}</p></div>
      <button class="btn ghost sm favbtn ${isFav(t.id)?'on':''}" data-favbtn="${t.id}">${ic('heart')} <span>${isFav(t.id)?'حذف از علاقه‌مندی':'افزودن به علاقه‌مندی'}</span></button>
    </header>
    ${t.mount._formTool?'':`<div class="tool-actions"><button type="button" class="btn sm ghost" data-copy-result>${ic('copy')} کپی نتیجه</button><button type="button" class="btn sm ghost" data-print-result>${ic('printer')} چاپ</button></div>`}
    <div id="mount"></div>
    ${t.g?`<section class="tinfo"><h2>راهنمای استفاده</h2><p>${t.g}</p></section>`:''}
    ${t.x?`<section class="tinfo"><h2>مثال</h2><p>${t.x}</p></section>`:''}
    ${t.faq?`<section class="tinfo"><h2>پرسش‌های متداول</h2>${t.faq.map(f=>`<details class="faq"><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</section>`:''}
    ${rel.length?`<section class="tinfo"><h2>ابزارهای مرتبط</h2><div class="tgrid">${rel.map(toolCard).join('')}</div></section>`:''}
  </div></div>`;
  t.mount($('#mount'),t);
  applyPrefill($('#mount'),t);
  const cr=$('#view [data-copy-result]');
  if(cr)cr.addEventListener('click',()=>{
    const m=$('#mount');
    const pick=$('.res.ok',m)||$('.res',m)||m;
    const txt=(pick.innerText||'').replace(/\s+\n/g,'\n').trim();
    copyText(txt||'نتیجه‌ای برای کپی وجود ندارد.');
  });
  const pr=$('#view [data-print-result]');
  if(pr)pr.addEventListener('click',()=>printResult(t.title,$('#mount')));
  const fb=$('#view [data-favbtn]');
  if(fb)fb.addEventListener('click',e=>{
    toggleFav(t.id);
    const on=isFav(t.id);
    e.currentTarget.classList.toggle('on',on);
    e.currentTarget.querySelector('span').textContent=on?'حذف از علاقه‌مندی':'افزودن به علاقه‌مندی';
  });
  refreshIcons();
}
