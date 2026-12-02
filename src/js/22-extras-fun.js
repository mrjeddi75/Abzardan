T('number-guess','بازی حدس عدد','Number Guessing Game','یک عدد تصادفی را در ذهن می‌گیرد؛ با کمترین حدس آن را پیدا کنید','fun','target',['حدس عدد','بازی حدس','number guess','بازی فکری'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="seg" role="tablist">
      <button type="button" data-r="50" class="on">۱ تا ۵۰</button>
      <button type="button" data-r="100">۱ تا ۱۰۰</button>
      <button type="button" data-r="1000">۱ تا ۱۰۰۰</button>
    </div>
    <p style="text-align:center;margin-top:14px;color:var(--muted);font-size:13.5px" data-status>یک عدد بین ۱ تا ۵۰ در ذهن گرفتم؛ حدس بزنید!</p>
    <div class="fgrid">
      <div class="field full"><label for="ngIn">حدس شما</label><div class="iwrap"><input id="ngIn" inputmode="numeric" autocomplete="off"></div></div>
    </div>
    <div class="pactions" style="justify-content:center"><button type="button" class="btn pri" data-guess>${ic('target')} حدس بزن</button>
    <button type="button" class="btn ghost" data-new>${ic('rotate-ccw')} بازی جدید</button></div>
    <div class="imginfo"><span>تعداد حدس: <b data-count>۰</b></span><span>بهترین رکورد: <b data-best>—</b></span></div>
    <div data-history style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center"></div>
  </div></div>`;
  const statusEl=$('[data-status]',root),inp=$('#ngIn',root),countEl=$('[data-count]',root),bestEl=$('[data-best]',root),histEl=$('[data-history]',root);
  let range=50,target=0,count=0,over=false;
  function bestKey(){return 'ngBest'+range}
  function showBest(){const b=store.get(bestKey(),null);bestEl.textContent=b?faD(b)+' حدس':'—'}
  function newGame(){
    target=1+Math.floor(Math.random()*range);count=0;over=false;
    countEl.textContent='۰';histEl.innerHTML='';inp.value='';inp.disabled=false;
    statusEl.textContent=`یک عدد بین ۱ تا ${faD(range)} در ذهن گرفتم؛ حدس بزنید!`;
    statusEl.style.color='var(--muted)';
    showBest();inp.focus();
  }
  function guess(){
    if(over)return;
    const g=pnum(inp.value);
    if(g===null||g<1||g>range||!Number.isInteger(g)){toast('عددی بین ۱ تا '+range+' وارد کنید.');return}
    count++;countEl.textContent=faD(count);
    const chip=document.createElement('span');
    chip.style.cssText='padding:4px 10px;border-radius:999px;font-size:12.5px;font-weight:700';
    if(g===target){
      chip.style.cssText+=';background:var(--acc);color:#fff';chip.textContent=faD(g);histEl.append(chip);
      over=true;inp.disabled=true;
      statusEl.textContent=`آفرین! عدد ${faD(target)} بود — در ${faD(count)} حدس پیدا کردید.`;
      statusEl.style.color='var(--acc)';
      const prevBest=store.get(bestKey(),null);
      if(!prevBest||count<prevBest){store.set(bestKey(),count);toast('رکورد جدید! 🎉');}
      showBest();
    }else{
      const hi=g<target;
      chip.style.cssText+=`;background:var(--acc-soft);color:${hi?'var(--acc)':'var(--err)'}`;
      chip.textContent=faD(g)+(hi?' ▲':' ▼');
      histEl.append(chip);
      statusEl.textContent=hi?'عدد بزرگ‌تری امتحان کنید.':'عدد کوچک‌تری امتحان کنید.';
      statusEl.style.color='var(--ink)';
      inp.value='';inp.focus();
    }
  }
  $$('[data-r]',root).forEach(b=>b.addEventListener('click',()=>{
    $$('[data-r]',root).forEach(x=>x.classList.toggle('on',x===b));
    range=+b.dataset.r;newGame();
  }));
  $('[data-guess]',root).addEventListener('click',guess);
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')guess()});
  $('[data-new]',root).addEventListener('click',newGame);
  newGame();
},{g:'یک بازهٔ عددی انتخاب کنید؛ سیستم یک عدد تصادفی در آن بازه در نظر می‌گیرد. با هر حدس، راهنمایی «بزرگ‌تر» یا «کوچک‌تر» می‌گیرید تا عدد را پیدا کنید. بهترین رکوردتان در هر بازه ذخیره می‌شود.',x:'بازهٔ ۱ تا ۱۰۰ را معمولاً می‌توان در ۷ حدس یا کمتر با روش دودویی (نصف‌کردن بازه) پیدا کرد'});

T('riddles','چیستان و معما','Riddles & Puzzles','مجموعه‌ای از چیستان‌های فارسی برای سرگرمی و تیزهوشی','fun','help-circle',['چیستان','معما','ریدل','riddle','جدول چیستان','تست هوش'],function(root,t){
  const BANK=RIDDLE_BANK;
  root.innerHTML=`<div class="fade"><div class="panel">
    <div style="text-align:center;min-height:120px;display:flex;flex-direction:column;justify-content:center">
      <p style="font-size:12.5px;color:var(--muted);margin-bottom:8px" data-idx></p>
      <p style="font-size:18px;font-weight:700;line-height:1.9" data-q></p>
    </div>
    <div data-ans hidden style="margin-top:14px;padding:14px;background:var(--acc-soft);border-radius:var(--r-sm);text-align:center">
      <b style="color:var(--acc)" data-a></b>
    </div>
    <div class="pactions" style="justify-content:center">
      <button type="button" class="btn pri" data-reveal>${ic('help-circle')} دیدن جواب</button>
      <button type="button" class="btn ghost" data-next>${ic('chevron-left')} چیستان بعدی</button>
    </div>
  </div></div>`;
  const qEl=$('[data-q]',root),aEl=$('[data-a]',root),ansBox=$('[data-ans]',root),idxEl=$('[data-idx]',root),revealBtn=$('[data-reveal]',root);
  let order=[...Array(BANK.length).keys()].sort(()=>Math.random()-.5),pos=0,seen=0;
  function show(){
    const r=BANK[order[pos]];
    qEl.textContent=r[0];aEl.textContent=r[1];ansBox.hidden=true;
    seen++;idxEl.textContent=`چیستان ${faD(seen)} از ${faD(BANK.length)}`;
  }
  revealBtn.addEventListener('click',()=>{ansBox.hidden=false});
  $('[data-next]',root).addEventListener('click',()=>{
    pos++;if(pos>=order.length){order=[...Array(BANK.length).keys()].sort(()=>Math.random()-.5);pos=0}
    show();
  });
  show();
},{g:'متن چیستان را بخوانید و حدس بزنید؛ با دکمهٔ «دیدن جواب» پاسخ را ببینید و با «چیستان بعدی» ادامه دهید.',x:'«دو تا دارد، دو تا چشم ندارد؛ همیشه روی صورت ماست ولی مال خودش نیست» ← عینک'});



const TYPING_BANK=[
'باران آرام روی شیشه پنجره می‌بارید.',
'او هر روز صبح زود بیدار می‌شود و پیاده‌روی می‌کند.',
'کتاب خوب بهترین همراه شب‌های تنهایی است.',
'ما باید همیشه به حرف‌های دیگران با دقت گوش بدهیم.',
'آسمان شب پر از ستاره‌های درخشان بود.',
'یادگیری زبان جدید نیاز به تمرین روزانه و صبر زیاد دارد.',
'بچه‌ها در حیاط مدرسه با خوشحالی بازی می‌کردند.',
'چای داغ در روزهای سرد زمستان لذت خاصی دارد.',
'او تصمیم گرفت امسال یک شهر جدید را سفر کند.',
'صبر و پشتکار کلید موفقیت در هر کاری است.',
'باغبان هر روز به گل‌های باغچه آب می‌داد.',
'دوستی‌های واقعی در سختی‌ها شناخته می‌شوند.',
'نور خورشید از لابه‌لای درختان به زمین می‌تابید.',
'او با تلاش فراوان توانست به هدف خود برسد.',
'موسیقی آرام حال و هوای اتاق را تغییر داد.',
'هر کسی باید مسئولیت کارهای خودش را بپذیرد.',
'مسافران خسته منتظر رسیدن قطار بودند.',
'آشپزی یک هنر است که با عشق بهتر می‌شود.',
'کوهنوردان صبح زود راه افتادند تا به قله برسند.',
'خواندن روزنامه هر روز اطلاعات مفیدی به ما می‌دهد.'
];

const QUIZ_BANK=[
['بلندترین قله ایران کدام است؟',['دماوند','سبلان','علم‌کوه','زردکوه'],0],
['پایتخت فرانسه کدام شهر است؟',['برلین','مادرید','پاریس','رم'],2],
['آب از چند عنصر تشکیل شده است؟',['یک','دو','سه','چهار'],1],
['بزرگ‌ترین اقیانوس جهان کدام است؟',['اطلس','هند','آرام (اقیانوسیه)','منجمد شمالی'],2],
['نزدیک‌ترین سیاره به خورشید کدام است؟',['زهره','عطارد','زمین','مریخ'],1],
['خلیج فارس بین ایران و کدام شبه‌جزیره قرار دارد؟',['شبه‌جزیره عربستان','شبه‌جزیره سینا','شبه‌جزیره بالکان','شبه‌جزیره کریمه'],0],
['واحد پول ژاپن چه نام دارد؟',['وون','ین','یوان','روپیه'],1],
['کدام گاز بیشترین حجم هوای کره زمین را تشکیل می‌دهد؟',['اکسیژن','کربن‌دی‌اکسید','نیتروژن','هیدروژن'],2],
['بزرگ‌ترین کویر ایران کدام است؟',['کویر لوت','دشت کویر','کویر مرنجاب','کویر مصر'],0],
['نویسنده شاهنامه کیست؟',['سعدی','فردوسی','حافظ','مولانا'],1],
['کدام‌یک از این‌ها یک عدد اول است؟',['۹','۱۵','۱۷','۲۱'],2],
['بزرگ‌ترین جزیره ایران در خلیج فارس کدام است؟',['کیش','هرمز','قشم','لاوان'],2],
['قلب انسان از چند حفره تشکیل شده است؟',['دو','سه','چهار','پنج'],2],
['طولانی‌ترین رودخانه جهان کدام است؟',['آمازون','نیل','میسیسیپی','یانگ‌تسه'],1],
['نخستین المپیک مدرن در کدام شهر برگزار شد؟',['لندن','پاریس','آتن','رم'],2],
['کدام سیاره به سیاره سرخ معروف است؟',['زهره','مریخ','مشتری','زحل'],1],
['واحد اندازه‌گیری توان الکتریکی چیست؟',['ولت','آمپر','وات','اهم'],2],
['بزرگ‌ترین دریاچه داخلی ایران (پیش از خشکی بخشی از آن) کدام بود؟',['دریاچه ارومیه','دریاچه زاینده‌رود','دریاچه بختگان','دریاچه پریشان'],0],
['کدام حیوان بلندترین گردن را در میان پستانداران دارد؟',['اسب','زرافه','شتر','فیل'],1],
['چند قاره در جهان وجود دارد؟',['پنج','شش','هفت','هشت'],2],
['نماد شیمیایی طلا چیست؟',['Ag','Au','Fe','Pt'],1],
['کدام کشور بیشترین جمعیت جهان را دارد؟',['آمریکا','هند','چین','اندونزی'],1],
['کدام سیاره حلقه‌های معروفی دارد که با چشم غیرمسلح هم دیده می‌شود؟',['مریخ','زحل','نپتون','عطارد'],1],
['سریع‌ترین حیوان خشکی جهان کدام است؟',['شیر','اسب','یوزپلنگ','گورخر'],2],
['پل خواجو یکی از بناهای تاریخی کدام شهر ایران است؟',['شیراز','اصفهان','یزد','تبریز'],1],
['کدام‌یک از این فلزات در دمای اتاق مایع است؟',['آهن','جیوه','مس','روی'],1],
['استخوان ران جزو کدام دسته از استخوان‌هاست؟',['کوتاه','دراز','پهن','نامنظم'],1],
['میدان نقش جهان در کدام شهر ایران قرار دارد؟',['شیراز','اصفهان','کرمان','مشهد'],1],
['چند رنگ اصلی در رنگین‌کمان دیده می‌شود؟',['پنج','شش','هفت','هشت'],2],
['بزرگ‌ترین صحرای گرم جهان کدام است؟',['کویر لوت','صحرای آفریقا (سحارا)','صحرای گبی','صحرای کالاهاری'],1],
['کدام ورزش با توپ و چوب روی چمن با دروازه کوچک انجام می‌شود؟',['کریکت','گلف','بیسبال','هاکی روی چمن'],1],
['کدام سلول خونی وظیفه اصلی انتقال اکسیژن را دارد؟',['گلبول سفید','پلاکت','گلبول قرمز','پلاسما'],2]
];

const PERSONALITY_QS=[
['یک روز تعطیل بی‌برنامه داری؛ چیکار می‌کنی؟',[['می‌رم لب دریا یا استخر','آب'],['باغچه رو مرتب می‌کنم یا تو خونه می‌مونم','خاک'],['می‌زنم بیرون، بی‌هدف قدم می‌زنم','باد'],['یه کار هیجان‌انگیز و پرانرژی شروع می‌کنم','آتش']]],
['تو جمع دوستانت معمولاً چه نقشی داری؟',[['شنوندهٔ خوب و آرامش‌بخش جمع','آب'],['کسی که همه رو کنار هم نگه می‌داره','خاک'],['کسی که ایده‌های جدید میاره','باد'],['کسی که جمع رو به حرکت درمیاره','آتش']]],
['وقتی عصبانی می‌شی چطوری؟',[['آروم آروم، ولی عمیق ناراحت می‌شم','آب'],['سکوت می‌کنم و با خودم کنار میام','خاک'],['زود فراموش می‌کنم و رد می‌شم','باد'],['یهو منفجر می‌شم ولی زود هم آروم می‌شم','آتش']]],
['کدوم محیط برات آرامش‌بخش‌تره؟',[['کنار رودخانه یا دریا','آب'],['وسط جنگل یا باغ','خاک'],['بالای کوه، جایی که باد میاد','باد'],['کنار آتیش، شب‌نشینی','آتش']]],
['تصمیم‌گیری برات معمولاً چطوریه؟',[['با احساسم تصمیم می‌گیرم','آب'],['با دقت و بعد از فکر زیاد','خاک'],['سریع و بر اساس شهود','باد'],['قاطع و بدون تردید','آتش']]],
['دوستات چه صفتی رو بیشتر بهت نسبت می‌دن؟',[['مهربون و حساس','آب'],['قابل‌اعتماد و صبور','خاک'],['بامزه و غیرقابل‌پیش‌بینی','باد'],['پرانرژی و رهبر جمع','آتش']]],
['تو یه پروژه گروهی، کدوم کار رو ترجیح می‌دی؟',[['هماهنگی و حفظ روحیه تیم','آب'],['برنامه‌ریزی دقیق و اجرا','خاک'],['تولید ایده و طوفان فکری','باد'],['رهبری و پیش‌بردن کار','آتش']]],
['رنگ موردعلاقه‌ت از این بین کدومه؟',[['آبی','آب'],['سبز یا قهوه‌ای','خاک'],['سفید یا زرد کم‌رنگ','باد'],['قرمز یا نارنجی','آتش']]]
];
const PERSONALITY_RESULT={
  'آب':{title:'عنصر آب 💧',desc:'تو آدم احساسی، مهربون و باهوش از نظر عاطفی هستی. آرامش رو به جمع میاری و حرف دل آدم‌ها رو خوب می‌فهمی. گاهی هم بهتره یکم به خودت هم فکر کنی!'},
  'خاک':{title:'عنصر خاک 🌱',desc:'تو پایدار، قابل‌اعتماد و صبوری. آدم‌ها روت حساب می‌کنن چون همیشه هستی. گاهی لازمه از منطقه امن خودت بیرون بیای و ریسک کنی.'},
  'باد':{title:'عنصر باد 🌬️',desc:'تو پر از ایده، کنجکاو و انعطاف‌پذیری. زود با آدم‌های جدید جور می‌شی و از روتین خسته می‌شی. گاهی هم یکم تمرکز بیشتر بهت کمک می‌کنه!'},
  'آتش':{title:'عنصر آتش 🔥',desc:'تو پرانرژی، شجاع و طبیعتاً رهبری. وقتی یه چیزی رو بخوای، تا نگیریش ول نمی‌کنی. فقط حواست باشه گاهی باید صبر هم کرد.'}
};

T('typing-speed','تست سرعت تایپ فارسی','Persian Typing Speed Test','اندازه‌گیری سرعت تایپ فارسی (کلمه در دقیقه) و درصد دقت','fun','keyboard',['تست تایپ','سرعت تایپ','typing speed','تایپ ده انگشتی','wpm'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div style="font-size:17px;line-height:2.1;padding:16px;background:var(--bg);border:1px solid var(--line);border-radius:var(--r-sm);min-height:90px" data-target dir="rtl"></div>
    <div class="field full" style="margin-top:14px"><label for="tsIn">همین‌جا تایپ کنید</label>
      <div class="iwrap"><textarea id="tsIn" rows="3" placeholder="تایپ را شروع کنید تا تایمر فعال شود…" autocomplete="off" spellcheck="false"></textarea></div></div>
    <div class="imginfo">
      <span>زمان: <b data-time>۰</b> ثانیه</span>
      <span>سرعت: <b data-wpm style="color:var(--acc)">۰</b> کلمه/دقیقه</span>
      <span>دقت: <b data-acc>۱۰۰٪</b></span>
    </div>
    <div class="pactions" style="justify-content:center"><button type="button" class="btn ghost" data-new>${ic('rotate-ccw')} متن جدید</button></div>
    <div data-result hidden style="margin-top:14px;text-align:center;padding:16px;background:var(--acc-soft);border-radius:var(--r-sm)">
      <b style="font-size:20px;color:var(--acc)" data-finaltxt></b>
    </div>
  </div></div>`;
  const targetEl=$('[data-target]',root),inp=$('#tsIn',root),timeEl=$('[data-time]',root),wpmEl=$('[data-wpm]',root),accEl=$('[data-acc]',root);
  const resultBox=$('[data-result]',root),finalTxt=$('[data-finaltxt]',root);
  let text='',startT=null,timer=null,done=false,typedErrors=0;
  function renderTarget(typed){
    let html='';
    for(let i=0;i<text.length;i++){
      const ch=text[i];
      let cls='';
      if(i<typed.length)cls=typed[i]===ch?'ok':'bad';
      else if(i===typed.length)cls='cur';
      html+=`<span class="${cls}">${esc(ch)}</span>`;
    }
    targetEl.innerHTML=html;
  }
  function tick(){
    const secs=(Date.now()-startT)/1000;
    timeEl.textContent=faD(Math.floor(secs));
    const typed=inp.value;
    const words=typed.trim().length/5;
    const wpm=secs>0?Math.round(words/(secs/60)):0;
    wpmEl.textContent=faD(wpm);
  }
  function newText(){
    text=TYPING_BANK[Math.floor(Math.random()*TYPING_BANK.length)];
    startT=null;done=false;typedErrors=0;
    clearInterval(timer);timer=null;
    inp.value='';inp.disabled=false;resultBox.hidden=true;
    timeEl.textContent='۰';wpmEl.textContent='۰';accEl.textContent='۱۰۰٪';
    renderTarget('');inp.focus();
  }
  inp.addEventListener('input',()=>{
    if(done)return;
    if(!startT){startT=Date.now();timer=setInterval(tick,250)}
    const typed=inp.value;
    renderTarget(typed);
    let errs=0;for(let i=0;i<typed.length&&i<text.length;i++)if(typed[i]!==text[i])errs++;
    const acc=typed.length?Math.round(100*(typed.length-errs)/typed.length):100;
    accEl.textContent=faD(acc)+'٪';
    if(typed===text){
      done=true;clearInterval(timer);inp.disabled=true;
      const secs=(Date.now()-startT)/1000;
      const wpm=Math.round((text.length/5)/(secs/60));
      wpmEl.textContent=faD(wpm);timeEl.textContent=faD(secs.toFixed(1));
      resultBox.hidden=false;
      finalTxt.textContent=`${faD(wpm)} کلمه در دقیقه با ${accEl.textContent} دقت — در ${faD(secs.toFixed(1))} ثانیه 🎉`;
      const best=store.get('typingBest',0);
      if(wpm>best){store.set('typingBest',wpm);toast('رکورد جدید سرعت تایپ! 🎉')}
    }
  });
  $('[data-new]',root).addEventListener('click',newText);
  newText();
},{g:'متن نمونه را همان‌طور که نوشته شده تایپ کنید؛ تایمر با اولین حرف شروع می‌شود. حروف درست سبز و اشتباه قرمز نشان داده می‌شوند. وقتی متن را کامل و درست تایپ کنید، سرعت (کلمه در دقیقه) و درصد دقت نهایی نمایش داده می‌شود.',x:'یک متن ۵۰ کاراکتری را در ۱۵ ثانیه تایپ‌کردن تقریباً معادل ۴۰ کلمه در دقیقه است'});

T('trivia-quiz','کوییز اطلاعات عمومی','General Knowledge Quiz','کوییز چندگزینه‌ای اطلاعات عمومی با امتیازدهی و نتیجه نهایی','fun','graduation-cap',['کوییز','اطلاعات عمومی','مسابقه فرهنگی','quiz','آزمون عمومی'],function(root,t){
  const N=10;
  let order=[...Array(QUIZ_BANK.length).keys()].sort(()=>Math.random()-.5).slice(0,N);
  let qi=0,score=0,answered=false;
  root.innerHTML=`<div class="fade"><div class="panel">
    <div data-qphase>
    <div class="imginfo"><span>سوال <b data-qn>۱</b> از ${faD(N)}</span><span>امتیاز: <b data-score style="color:var(--acc)">۰</b></span></div>
    <p style="font-size:17px;font-weight:700;margin:16px 0;line-height:1.8" data-q></p>
    <div data-opts style="display:flex;flex-direction:column;gap:10px"></div>
    <div class="pactions" style="justify-content:center"><button type="button" class="btn pri" data-next hidden>${ic('chevron-left')} سوال بعدی</button></div>
    </div>
    <div data-final hidden style="margin-top:16px;text-align:center;padding:20px;background:var(--acc-soft);border-radius:var(--r-sm)">
      <div style="font-size:28px;font-weight:800;color:var(--acc)" data-finalscore></div>
      <p style="margin-top:8px;color:var(--muted)" data-finalmsg></p>
      <button type="button" class="btn pri" style="margin-top:12px" data-restart>${ic('rotate-ccw')} دوباره بازی کن</button>
    </div>
  </div></div>`;
  const qEl=$('[data-q]',root),optsEl=$('[data-opts]',root),nextBtn=$('[data-next]',root),qnEl=$('[data-qn]',root),scoreEl=$('[data-score]',root);
  const finalBox=$('[data-final]',root),finalScore=$('[data-finalscore]',root),finalMsg=$('[data-finalmsg]',root);
  function showQ(){
    answered=false;nextBtn.hidden=true;
    const [q,opts,correct]=QUIZ_BANK[order[qi]];
    qEl.textContent=q;qnEl.textContent=faD(qi+1);
    const optOrder=opts.map((o,i)=>i).sort(()=>Math.random()-.5);
    optsEl.innerHTML=optOrder.map(i=>`<button type="button" class="btn ghost" style="justify-content:flex-start;width:100%" data-i="${i}">${esc(opts[i])}</button>`).join('');
    $$('[data-i]',optsEl).forEach(b=>b.addEventListener('click',()=>{
      if(answered)return;answered=true;
      const picked=+b.dataset.i;
      $$('[data-i]',optsEl).forEach(x=>{
        const xi=+x.dataset.i;
        if(xi===correct)x.style.cssText+='background:var(--acc-soft);border-color:var(--acc);color:var(--acc);font-weight:800';
        else if(xi===picked)x.style.cssText+='background:var(--err-soft);border-color:var(--err);color:var(--err)';
      });
      if(picked===correct){score++;scoreEl.textContent=faD(score);toast('درست! ✓')}
      nextBtn.hidden=false;
    }));
  }
  nextBtn.addEventListener('click',()=>{
    qi++;
    if(qi>=N){
      $('[data-qphase]',root).style.display='none';
      finalBox.hidden=false;
      finalScore.textContent=`${faD(score)} از ${faD(N)}`;
      const pct=score/N;
      finalMsg.textContent=pct>=0.8?'عالی! اطلاعات عمومی‌ت حرف نداره 🏆':pct>=0.5?'خوب بود! جای پیشرفت هست 👍':'بد نبود، یه بار دیگه امتحان کن 🙂';
      const best=store.get('triviaBest',0);
      if(score>best)store.set('triviaBest',score);
      return;
    }
    showQ();
  });
  $('[data-restart]',root).addEventListener('click',()=>{
    order=[...Array(QUIZ_BANK.length).keys()].sort(()=>Math.random()-.5).slice(0,N);
    qi=0;score=0;scoreEl.textContent='۰';finalBox.hidden=true;
    $('[data-qphase]',root).style.display='';
    showQ();
  });
  showQ();
},{g:'به هر سوال چهارگزینه‌ای پاسخ دهید؛ گزینه درست بعد از انتخاب شما سبز می‌شود. در پایان ۱۰ سوال، امتیاز نهایی‌تان را می‌بینید.',x:'۸ پاسخ درست از ۱۰ سوال = امتیاز خوب، بالای ۸۰٪ عالی محسوب می‌شود'});

T('personality-quiz','شخصیت‌شناسی عناصر چهارگانه','Four Elements Personality Quiz','کوییز سرگرمی برای کشف عنصر شخصیتی شما بین آب، خاک، باد و آتش','fun','user-round',['شخصیت شناسی','تست شخصیت','کوییز شخصیت','personality quiz','عناصر چهارگانه'],function(root,t){
  let qi=0,scores={'آب':0,'خاک':0,'باد':0,'آتش':0};
  root.innerHTML=`<div class="fade"><div class="panel">
    <div style="background:var(--warn);color:#201a07;font-size:12px;font-weight:700;padding:8px 12px;border-radius:9px;text-align:center;margin-bottom:14px">
      ⚠️ این کوییز فقط برای سرگرمی است، نه یک ابزار علمی یا روان‌شناختی.
    </div>
    <div data-qphase>
    <div class="imginfo"><span>سوال <b data-qn>۱</b> از ${faD(PERSONALITY_QS.length)}</span></div>
    <p style="font-size:17px;font-weight:700;margin:14px 0;line-height:1.8" data-q></p>
    <div data-opts style="display:flex;flex-direction:column;gap:10px"></div>
    </div>
    <div data-final hidden style="margin-top:10px;text-align:center;padding:22px;background:var(--acc-soft);border-radius:var(--r)">
      <div style="font-size:26px;font-weight:800;color:var(--acc)" data-ftitle></div>
      <p style="margin-top:10px;line-height:1.9" data-fdesc></p>
      <button type="button" class="btn pri" style="margin-top:14px" data-restart>${ic('rotate-ccw')} دوباره</button>
    </div>
  </div></div>`;
  const qEl=$('[data-q]',root),optsEl=$('[data-opts]',root),qnEl=$('[data-qn]',root);
  const finalBox=$('[data-final]',root),ftitle=$('[data-ftitle]',root),fdesc=$('[data-fdesc]',root);
  function showQ(){
    const [q,opts]=PERSONALITY_QS[qi];
    qEl.textContent=q;qnEl.textContent=faD(qi+1);
    optsEl.innerHTML=opts.map((o,i)=>`<button type="button" class="btn ghost" style="justify-content:flex-start;width:100%" data-i="${i}">${esc(o[0])}</button>`).join('');
    $$('[data-i]',optsEl).forEach(b=>b.addEventListener('click',()=>{
      const [,el]=opts[+b.dataset.i];
      scores[el]++;qi++;
      if(qi>=PERSONALITY_QS.length){finish();return}
      showQ();
    }));
  }
  function finish(){
    $('[data-qphase]',root).style.display='none';
    let top='آب';for(const k in scores)if(scores[k]>scores[top])top=k;
    const r=PERSONALITY_RESULT[top];
    finalBox.hidden=false;ftitle.textContent=r.title;fdesc.textContent=r.desc;
  }
  $('[data-restart]',root).addEventListener('click',()=>{
    qi=0;scores={'آب':0,'خاک':0,'باد':0,'آتش':0};
    finalBox.hidden=true;$('[data-qphase]',root).style.display='';
    showQ();
  });
  showQ();
},{g:'به هر سوال یکی از چهار گزینه را بر اساس چیزی که بیشتر به شما نزدیک‌تر است انتخاب کنید. در پایان، عنصر شخصیتی غالب شما (آب، خاک، باد یا آتش) نمایش داده می‌شود — صرفاً یک سرگرمی است.',x:'بیشترین پاسخ‌های «آتش» ← شخصیت پرانرژی و رهبر جمع'});



T('tic-tac-toe','بازی دوز (X/O)','Tic-Tac-Toe','بازی دوز کلاسیک با ربات هوشمند یا دو نفره روی یک گوشی','fun','grid-3x3',['دوز','ایکس او','tic tac toe','بازی دو نفره','xo'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="seg" role="tablist">
      <button type="button" data-mode="cpu" class="on">مقابل ربات</button>
      <button type="button" data-mode="pvp">دو نفره</button>
    </div>
    <p style="text-align:center;margin-top:12px;font-size:14px;font-weight:700" data-status>نوبت شما (X)</p>
    <div data-board style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:300px;margin:16px auto"></div>
    <div class="imginfo"><span>برد شما (X): <b data-sx>۰</b></span><span>مساوی: <b data-sd>۰</b></span><span data-slabel>برد ربات (O): <b data-so>۰</b></span></div>
    <div class="pactions" style="justify-content:center"><button type="button" class="btn ghost" data-reset>${ic('rotate-ccw')} دور جدید</button></div>
  </div></div>`;
  const boardEl=$('[data-board]',root),statusEl=$('[data-status]',root);
  const sxEl=$('[data-sx]',root),soEl=$('[data-so]',root),sdEl=$('[data-sd]',root),slabel=$('[data-slabel]',root);
  let mode='cpu',cells=Array(9).fill(''),turn='X',over=false,sx=0,so=0,sd=0;
  const WIN=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function winner(b){
    for(const[a,c,d] of WIN)if(b[a]&&b[a]===b[c]&&b[a]===b[d])return b[a];
    return b.every(x=>x)?'draw':null;
  }
  function render(){
    boardEl.innerHTML=cells.map((c,i)=>`<button type="button" data-cell="${i}" style="aspect-ratio:1;font-size:32px;font-weight:800;border:2px solid var(--line);border-radius:12px;background:var(--card);cursor:pointer;color:${c==='X'?'var(--acc)':'var(--err)'}" ${c||over?'disabled':''}>${c}</button>`).join('');
    $$('[data-cell]',boardEl).forEach(b=>b.addEventListener('click',()=>play(+b.dataset.cell)));
  }
  function cpuMove(){
    const empties=cells.map((c,i)=>c?-1:i).filter(i=>i>=0);
    // 1) win if possible  2) block opponent  3) center  4) corner  5) random
    const tryFind=sym=>{
      for(const i of empties){const cp=[...cells];cp[i]=sym;if(winner(cp)===sym)return i}
      return -1;
    };
    let m=tryFind('O');
    if(m<0)m=tryFind('X');
    if(m<0&&cells[4]==='')m=4;
    if(m<0){const corners=[0,2,6,8].filter(i=>cells[i]==='');if(corners.length)m=corners[Math.floor(Math.random()*corners.length)]}
    if(m<0)m=empties[Math.floor(Math.random()*empties.length)];
    cells[m]='O';
  }
  function play(i){
    if(over||cells[i])return;
    cells[i]=turn;
    const w=winner(cells);
    if(w){finish(w);return}
    if(mode==='pvp'){turn=turn==='X'?'O':'X';statusEl.textContent=`نوبت ${turn}`;render();return}
    turn='O';render();
    setTimeout(()=>{
      if(over)return;
      cpuMove();
      const w2=winner(cells);
      if(w2){finish(w2);return}
      turn='X';statusEl.textContent='نوبت شما (X)';render();
    },350);
  }
  function finish(w){
    over=true;
    if(w==='draw'){sd++;sdEl.textContent=faD(sd);statusEl.textContent='مساوی شد! 🤝'}
    else if(w==='X'){sx++;sxEl.textContent=faD(sx);statusEl.textContent=mode==='cpu'?'بردید! 🎉':'برنده X شد! 🎉'}
    else{so++;soEl.textContent=faD(so);statusEl.textContent=mode==='cpu'?'ربات برد! 🤖':'برنده O شد! 🎉'}
    render();
  }
  function newRound(){cells=Array(9).fill('');turn='X';over=false;statusEl.textContent='نوبت شما (X)';render()}
  $$('[data-mode]',root).forEach(b=>b.addEventListener('click',()=>{
    $$('[data-mode]',root).forEach(x=>x.classList.toggle('on',x===b));
    mode=b.dataset.mode;
    slabel.innerHTML=mode==='cpu'?`برد ربات (O): <b data-so>${faD(so)}</b>`:`برد O: <b data-so>${faD(so)}</b>`;
    newRound();
  }));
  $('[data-reset]',root).addEventListener('click',newRound);
  newRound();
},{g:'روی خانه‌های خالی کلیک کنید تا علامت بگذارید. سه‌تا در یک ردیف، ستون یا قطر ببرید. می‌توانید مقابل ربات بازی کنید یا با یک دوست روی همین گوشی، نوبتی بازی کنید.',x:'سه X در یک قطر ← برد فوری، بدون نیاز به تکمیل کل صفحه'});

T('memory-game','بازی حافظه (ورق‌های جفت)','Memory Match Game','ورق‌ها را برگردانید و جفت‌های یکسان را با کمترین تعداد تلاش پیدا کنید','fun','brain',['بازی حافظه','ورق جفت','memory game','تقویت حافظه','concentration'],function(root,t){
  const EMOJI=['🍎','🍋','🍇','🍓','🍉','🥝','🍒','🍑','🥥','🍍','🌟','🎈'];
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="seg" role="tablist">
      <button type="button" data-size="4" class="on">آسان (۴×۴)</button>
      <button type="button" data-size="6">سخت (۴×۶)</button>
    </div>
    <div class="imginfo"><span>تلاش‌ها: <b data-moves>۰</b></span><span>زمان: <b data-time>۰</b> ثانیه</span><span>بهترین: <b data-best>—</b></span></div>
    <div data-board style="display:grid;gap:8px;margin:16px auto;max-width:360px"></div>
    <div class="pactions" style="justify-content:center"><button type="button" class="btn ghost" data-reset>${ic('rotate-ccw')} بازی جدید</button></div>
    <div data-win hidden style="margin-top:14px;text-align:center;padding:16px;background:var(--acc-soft);border-radius:var(--r-sm)">
      <b style="color:var(--acc);font-size:17px" data-wintxt></b>
    </div>
  </div></div>`;
  const boardEl=$('[data-board]',root),movesEl=$('[data-moves]',root),timeEl=$('[data-time]',root),bestEl=$('[data-best]',root);
  const winBox=$('[data-win]',root),winTxt=$('[data-wintxt]',root);
  let cols=4,rows=4,cards=[],flipped=[],matched=0,moves=0,timer=null,secs=0,busy=false;
  function bestKey(){return 'memBest'+cols+'x'+rows}
  function showBest(){const b=store.get(bestKey(),null);bestEl.textContent=b?faD(b)+' تلاش':'—'}
  function build(){
    clearInterval(timer);secs=0;timeEl.textContent='۰';moves=0;movesEl.textContent='۰';matched=0;flipped=[];busy=false;
    winBox.hidden=true;
    const pairs=(cols*rows)/2;
    const symbols=EMOJI.slice(0,pairs);
    cards=[...symbols,...symbols].sort(()=>Math.random()-.5).map(s=>({s,open:false,done:false}));
    boardEl.style.gridTemplateColumns=`repeat(${cols},1fr)`;
    showBest();
    render();
    timer=setInterval(()=>{secs++;timeEl.textContent=faD(secs)},1000);
  }
  function render(){
    boardEl.innerHTML=cards.map((c,i)=>`<button type="button" data-c="${i}" style="aspect-ratio:1;font-size:26px;border-radius:10px;border:2px solid var(--line);cursor:pointer;background:${c.open||c.done?'var(--acc-soft)':'var(--card)'};transition:.15s" ${c.done?'disabled':''}>${c.open||c.done?c.s:''}</button>`).join('');
    $$('[data-c]',boardEl).forEach(b=>b.addEventListener('click',()=>flip(+b.dataset.c)));
  }
  function flip(i){
    if(busy||cards[i].open||cards[i].done)return;
    cards[i].open=true;flipped.push(i);render();
    if(flipped.length===2){
      busy=true;moves++;movesEl.textContent=faD(moves);
      const[a,b]=flipped;
      if(cards[a].s===cards[b].s){
        cards[a].done=true;cards[b].done=true;matched++;flipped=[];busy=false;render();
        if(matched===cards.length/2)finish();
      }else{
        setTimeout(()=>{cards[a].open=false;cards[b].open=false;flipped=[];busy=false;render()},700);
      }
    }
  }
  function finish(){
    clearInterval(timer);
    winTxt.textContent=`آفرین! در ${faD(moves)} تلاش و ${faD(secs)} ثانیه تمام شد 🎉`;
    winBox.hidden=false;
    const best=store.get(bestKey(),null);
    if(!best||moves<best){store.set(bestKey(),moves);toast('رکورد جدید! 🎉')}
    showBest();
  }
  $$('[data-size]',root).forEach(b=>b.addEventListener('click',()=>{
    $$('[data-size]',root).forEach(x=>x.classList.toggle('on',x===b));
    rows=+b.dataset.size;cols=4;build();
  }));
  $('[data-reset]',root).addEventListener('click',build);
  build();
},{g:'روی دو ورق کلیک کنید تا برگردند؛ اگر یکسان بودند باز می‌مانند، وگرنه دوباره بسته می‌شوند. سعی کنید با کمترین تعداد تلاش همه جفت‌ها را پیدا کنید.',x:'حالت آسان ۴×۴ (۸ جفت) را حرفه‌ای‌ها معمولاً زیر ۱۴ تلاش تمام می‌کنند'});



T('snake-game','بازی مار','Snake Game','بازی کلاسیک مار با کنترل کیبورد، لمسی و افزایش تدریجی سرعت','fun','gamepad-2',['بازی مار','snake game','مار و سیب','بازی موبایل'],function(root,t){
  const N=18;
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="imginfo"><span>امتیاز: <b data-score>۰</b></span><span>بهترین: <b data-best>—</b></span></div>
    <div style="display:flex;justify-content:center;margin:14px 0">
      <canvas data-cv width="360" height="360" style="width:100%;max-width:360px;background:var(--bg);border:2px solid var(--line);border-radius:var(--r-sm);touch-action:none"></canvas>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,56px);grid-template-rows:repeat(2,44px);gap:6px;justify-content:center;margin:0 auto 10px">
      <div></div><button type="button" data-dir="up" class="btn ghost sm" style="padding:0">${ic('chevron-left')}</button><div></div>
      <button type="button" data-dir="right" class="btn ghost sm" style="padding:0">${ic('chevron-left')}</button>
      <button type="button" data-dir="down" class="btn ghost sm" style="padding:0">${ic('chevron-left')}</button>
      <button type="button" data-dir="left" class="btn ghost sm" style="padding:0">${ic('chevron-left')}</button>
    </div>
    <div class="pactions" style="justify-content:center"><button type="button" class="btn pri" data-start>${ic('gamepad-2')} شروع بازی</button>
    <button type="button" class="btn ghost" data-pause hidden>مکث</button></div>
    <p class="fhint" style="text-align:center;margin-top:8px">کنترل با کلیدهای جهت‌نما یا دکمه‌های بالا / کشیدن انگشت روی صفحه</p>
    <div data-over hidden style="margin-top:14px;text-align:center;padding:16px;background:var(--acc-soft);border-radius:var(--r-sm)">
      <b style="color:var(--acc);font-size:18px" data-overtxt></b>
    </div>
  </div></div>`;
  const cv=$('[data-cv]',root),ctx=cv.getContext('2d');
  const scoreEl=$('[data-score]',root),bestEl=$('[data-best]',root),overBox=$('[data-over]',root),overTxt=$('[data-overtxt]',root);
  const startBtn=$('[data-start]',root),pauseBtn=$('[data-pause]',root);
  const CELL=cv.width/N;
  let snake,dir,nextDir,food,score,loop,speed,running,paused;
  function showBest(){const b=store.get('snakeBest',0);bestEl.textContent=b?faD(b):'—'}
  function placeFood(){
    let p;
    do{p={x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*N)}}
    while(snake.some(s=>s.x===p.x&&s.y===p.y));
    food=p;
  }
  function reset(){
    snake=[{x:8,y:9},{x:7,y:9},{x:6,y:9}];dir={x:1,y:0};nextDir=dir;score=0;speed=160;running=false;paused=false;
    scoreEl.textContent='۰';overBox.hidden=true;pauseBtn.hidden=true;startBtn.hidden=false;startBtn.textContent='▶ شروع بازی';
    showBest();placeFood();draw();
  }
  function draw(){
    ctx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--bg');
    ctx.fillRect(0,0,cv.width,cv.height);
    ctx.fillStyle='#e0574a';
    ctx.beginPath();ctx.arc((food.x+.5)*CELL,(food.y+.5)*CELL,CELL*.4,0,7);ctx.fill();
    snake.forEach((s,i)=>{
      ctx.fillStyle=i===0?'#0c7a5b':'#12946f';
      ctx.fillRect(s.x*CELL+1,s.y*CELL+1,CELL-2,CELL-2);
    });
  }
  function tick(){
    if(!root.isConnected){clearInterval(loop);return}
    if(paused)return;
    dir=nextDir;
    const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
    if(head.x<0||head.x>=N||head.y<0||head.y>=N||snake.some(s=>s.x===head.x&&s.y===head.y)){gameOver();return}
    snake.unshift(head);
    if(head.x===food.x&&head.y===food.y){
      score++;scoreEl.textContent=faD(score);placeFood();
      if(speed>70){speed-=4;clearInterval(loop);loop=setInterval(tick,speed)}
    }else snake.pop();
    draw();
  }
  function gameOver(){
    running=false;clearInterval(loop);
    overBox.hidden=false;overTxt.textContent=`باختید! امتیاز: ${faD(score)} 🐍`;
    pauseBtn.hidden=true;startBtn.hidden=false;startBtn.textContent='▶ بازی دوباره';
    const best=store.get('snakeBest',0);
    if(score>best){store.set('snakeBest',score);toast('رکورد جدید! 🎉')}
    showBest();
  }
  function start(){
    reset();running=true;startBtn.hidden=true;pauseBtn.hidden=false;pauseBtn.textContent='مکث';
    loop=setInterval(tick,speed);
  }
  function setDir(x,y){
    if(!running||paused)return;
    if(dir.x===-x&&dir.y===-y)return; // no 180 reversal
    nextDir={x,y};
  }
  startBtn.addEventListener('click',start);
  pauseBtn.addEventListener('click',()=>{
    if(!running)return;
    paused=!paused;pauseBtn.textContent=paused?'ادامه':'مکث';
  });
  const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  $$('[data-dir]',root).forEach(b=>{
    const[x,y]=DIRS[b.dataset.dir];
    b.addEventListener('click',()=>setDir(x,y));
    b.style.transform={up:'rotate(90deg)',down:'rotate(-90deg)',left:'rotate(0deg)',right:'rotate(180deg)'}[b.dataset.dir];
  });
  window.addEventListener('keydown',e=>{
    if(!root.isConnected)return;
    const map={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
    if(map[e.key]){e.preventDefault();setDir(...map[e.key])}
  });
  let tsx=0,tsy=0;
  cv.addEventListener('touchstart',e=>{const t=e.touches[0];tsx=t.clientX;tsy=t.clientY},{passive:true});
  cv.addEventListener('touchend',e=>{
    const t=e.changedTouches[0],dx=t.clientX-tsx,dy=t.clientY-tsy;
    if(Math.abs(dx)<20&&Math.abs(dy)<20)return;
    if(Math.abs(dx)>Math.abs(dy))setDir(dx>0?1:-1,0);else setDir(0,dy>0?1:-1);
  },{passive:true});
  reset();
},{g:'با دکمه «شروع بازی» مار را به حرکت در بیاورید. با کلیدهای جهت‌نما (یا دکمه‌های روی صفحه، یا کشیدن انگشت روی گوشی) مسیر را عوض کنید. با خوردن هر سیب، امتیاز می‌گیرید و سرعت کمی بیشتر می‌شود؛ به دیوار یا خودتان نخورید.',x:'امتیاز ۱۰ یعنی مار طولی برابر با ۱۳ خانه پیدا کرده — سرعت تا آن‌جا چند بار افزایش یافته است'});



T('game-2048','بازی ۲۰۴۸','2048 Game','بازی پازل کشویی ۲۰۴۸ — کاشی‌های یکسان را ترکیب کنید تا به ۲۰۴۸ برسید','fun','layout-grid',['۲۰۴۸','2048','بازی پازل','بازی کشویی'],function(root,t){
  const N=4;
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="imginfo"><span>امتیاز: <b data-score>۰</b></span><span>بهترین: <b data-best>—</b></span></div>
    <div style="display:flex;justify-content:center;margin:14px 0">
      <div data-grid style="position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;width:100%;max-width:340px;aspect-ratio:1;background:var(--line);padding:8px;border-radius:var(--r-sm);touch-action:none"></div>
    </div>
    <div class="pactions" style="justify-content:center"><button type="button" class="btn ghost" data-reset>${ic('rotate-ccw')} بازی جدید</button></div>
    <p class="fhint" style="text-align:center;margin-top:8px">با کلیدهای جهت‌نما یا کشیدن انگشت روی صفحه حرکت دهید</p>
    <div data-msg hidden style="margin-top:14px;text-align:center;padding:16px;background:var(--acc-soft);border-radius:var(--r-sm)">
      <b style="color:var(--acc);font-size:18px" data-msgtxt></b>
      <div class="pactions" style="justify-content:center;margin-top:10px"><button type="button" class="btn pri" data-continue hidden>ادامه بازی</button></div>
    </div>
  </div></div>`;
  const gridEl=$('[data-grid]',root),scoreEl=$('[data-score]',root),bestEl=$('[data-best]',root);
  const msgBox=$('[data-msg]',root),msgTxt=$('[data-msgtxt]',root),contBtn=$('[data-continue]',root);
  let grid,score,over,won,wonAck;
  const COLORS={2:'#eee4da',4:'#ede0c8',8:'#f2b179',16:'#f59563',32:'#f67c5f',64:'#f65e3b',128:'#edcf72',256:'#edcc61',512:'#edc850',1024:'#edc53f',2048:'#edc22e'};
  function showBest(){const b=store.get('g2048Best',0);bestEl.textContent=b?faD(b):'—'}
  function empties(){const r=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!grid[y][x])r.push([x,y]);return r}
  function spawn(){
    const e=empties();if(!e.length)return;
    const[x,y]=e[Math.floor(Math.random()*e.length)];
    grid[y][x]=Math.random()<0.9?2:4;
  }
  function reset(){
    grid=Array.from({length:N},()=>Array(N).fill(0));
    score=0;over=false;won=false;wonAck=false;
    scoreEl.textContent='۰';msgBox.hidden=true;contBtn.hidden=true;
    showBest();spawn();spawn();render();
  }
  function render(){
    gridEl.innerHTML='';
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const v=grid[y][x];
      const cell=document.createElement('div');
      cell.style.cssText=`border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:${v>512?20:v>64?24:28}px;background:${v?COLORS[v]||'#3c3a32':'var(--card)'};color:${v<=4?'#6b6358':v?'#fff':'transparent'}`;
      cell.textContent=v?faD(v):'';
      gridEl.appendChild(cell);
    }
  }
  function slideLine(line){
    const vals=line.filter(v=>v);
    let gained=0;
    for(let i=0;i<vals.length-1;i++){
      if(vals[i]&&vals[i]===vals[i+1]){vals[i]*=2;gained+=vals[i];vals[i+1]=0;i++}
    }
    const merged=vals.filter(v=>v);
    while(merged.length<N)merged.push(0);
    const moved=merged.some((v,i)=>v!==line[i]);
    return{line:merged,gained,moved};
  }
  function move(dir){
    if(over)return;
    let changed=false,gained=0;
    if(dir==='left'||dir==='right'){
      for(let y=0;y<N;y++){
        let row=grid[y].slice();
        if(dir==='right')row=row.reverse();
        const r=slideLine(row);
        if(r.moved)changed=true;
        gained+=r.gained;
        grid[y]=dir==='right'?r.line.reverse():r.line;
      }
    }else{
      for(let x=0;x<N;x++){
        let col=grid.map(row=>row[x]);
        if(dir==='down')col=col.reverse();
        const r=slideLine(col);
        if(r.moved)changed=true;
        gained+=r.gained;
        const out=dir==='down'?r.line.reverse():r.line;
        for(let y=0;y<N;y++)grid[y][x]=out[y];
      }
    }
    if(!changed)return;
    score+=gained;scoreEl.textContent=faD(score);
    spawn();render();
    if(!won&&grid.some(row=>row.some(v=>v>=2048))){
      won=true;
      if(!wonAck){
        msgBox.hidden=false;msgTxt.textContent='بردید! به ۲۰۴۸ رسیدید 🏆';contBtn.hidden=false;
        const best=store.get('g2048Best',0);if(score>best){store.set('g2048Best',score);showBest()}
        return;
      }
    }
    if(!canMove()){
      over=true;msgBox.hidden=false;contBtn.hidden=true;
      msgTxt.textContent=`بازی تمام شد! امتیاز نهایی: ${faD(score)}`;
      const best=store.get('g2048Best',0);
      if(score>best){store.set('g2048Best',score);toast('رکورد جدید! 🎉')}
      showBest();
    }
  }
  function canMove(){
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      if(!grid[y][x])return true;
      if(x<N-1&&grid[y][x]===grid[y][x+1])return true;
      if(y<N-1&&grid[y][x]===grid[y+1][x])return true;
    }
    return false;
  }
  contBtn.addEventListener('click',()=>{wonAck=true;msgBox.hidden=true});
  $('[data-reset]',root).addEventListener('click',reset);
  window.addEventListener('keydown',e=>{
    if(!root.isConnected)return;
    const map={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'};
    if(map[e.key]){e.preventDefault();move(map[e.key])}
  });
  let tsx=0,tsy=0;
  gridEl.addEventListener('touchstart',e=>{const tt=e.touches[0];tsx=tt.clientX;tsy=tt.clientY},{passive:true});
  gridEl.addEventListener('touchend',e=>{
    const tt=e.changedTouches[0],dx=tt.clientX-tsx,dy=tt.clientY-tsy;
    if(Math.abs(dx)<24&&Math.abs(dy)<24)return;
    if(Math.abs(dx)>Math.abs(dy))move(dx>0?'right':'left');else move(dy>0?'down':'up');
  },{passive:true});
  reset();
},{g:'با کلیدهای جهت‌نما یا کشیدن انگشت، همه کاشی‌ها را به یک سمت می‌لغزانید؛ کاشی‌های با عدد یکسان که به هم برخورد کنند با هم جمع می‌شوند. هدف رسیدن به کاشی ۲۰۴۸ است. وقتی صفحه پر شود و دیگر حرکتی ممکن نباشد، بازی تمام می‌شود.',x:'دو کاشی ۱۰۲۴ که به هم بخورند ← یک کاشی ۲۰۴۸ و برد بازی'});



T('rock-paper-scissors','سنگ کاغذ قیچی','Rock Paper Scissors','بازی کلاسیک سنگ کاغذ قیچی مقابل ربات با امتیاز تجمعی','fun','hand',['سنگ کاغذ قیچی','rock paper scissors','بازی مقابل ربات'],function(root,t){
  const OPTS=[['rock','سنگ','✊'],['paper','کاغذ','✋'],['scissors','قیچی','✌️']];
  const BEATS={rock:'scissors',paper:'rock',scissors:'paper'};
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="imginfo"><span>برد شما: <b data-sy>۰</b></span><span>مساوی: <b data-sd>۰</b></span><span>برد ربات: <b data-sr>۰</b></span></div>
    <div style="display:flex;justify-content:center;gap:28px;margin:22px 0;font-size:54px" data-arena>
      <div style="text-align:center"><div data-you>❓</div><small style="font-size:12px;color:var(--muted)">شما</small></div>
      <div style="font-size:28px;align-self:center;color:var(--muted)">VS</div>
      <div style="text-align:center"><div data-cpu>❓</div><small style="font-size:12px;color:var(--muted)">ربات</small></div>
    </div>
    <p style="text-align:center;font-weight:700;min-height:26px" data-status>یکی را انتخاب کنید</p>
    <div style="display:flex;justify-content:center;gap:12px" data-choices></div>
  </div></div>`;
  const youEl=$('[data-you]',root),cpuEl=$('[data-cpu]',root),statusEl=$('[data-status]',root);
  const syEl=$('[data-sy]',root),sdEl=$('[data-sd]',root),srEl=$('[data-sr]',root);
  let sy=0,sd=0,sr=0,busy=false;
  $('[data-choices]',root).innerHTML=OPTS.map(([k,n,e])=>`<button type="button" class="btn ghost" data-k="${k}" style="font-size:24px;padding:14px 18px;flex-direction:column;gap:4px"><span>${e}</span><span style="font-size:11px">${n}</span></button>`).join('');
  $$('[data-k]',root).forEach(b=>b.addEventListener('click',()=>play(b.dataset.k)));
  function play(you){
    if(busy)return;busy=true;
    const cpu=OPTS[Math.floor(Math.random()*3)][0];
    youEl.textContent='🤔';cpuEl.textContent='🤔';statusEl.textContent='...';
    setTimeout(()=>{
      youEl.textContent=OPTS.find(o=>o[0]===you)[2];
      cpuEl.textContent=OPTS.find(o=>o[0]===cpu)[2];
      if(you===cpu){sd++;sdEl.textContent=faD(sd);statusEl.textContent='مساوی شد! 🤝'}
      else if(BEATS[you]===cpu){sy++;syEl.textContent=faD(sy);statusEl.textContent='بردید! 🎉'}
      else{sr++;srEl.textContent=faD(sr);statusEl.textContent='ربات برد! 🤖'}
      busy=false;
    },500);
  }
},{g:'یکی از سه گزینه را انتخاب کنید؛ ربات هم‌زمان گزینه خودش را انتخاب می‌کند. سنگ قیچی را می‌شکند، قیچی کاغذ را می‌برد، کاغذ سنگ را می‌پوشاند.',x:'سنگ شما مقابل قیچی ربات ← شما می‌برید'});

T('reaction-time','تست زمان واکنش','Reaction Time Test','اندازه‌گیری سرعت واکنش شما بر حسب میلی‌ثانیه','fun','zap',['زمان واکنش','تست واکنش','reaction time','سرعت عکس العمل'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div data-box style="height:220px;border-radius:var(--r);display:flex;align-items:center;justify-content:center;cursor:pointer;background:var(--acc);color:#fff;font-size:18px;font-weight:800;text-align:center;padding:20px;user-select:none">
      برای شروع کلیک کنید
    </div>
    <div class="imginfo" style="margin-top:14px"><span>آخرین نتیجه: <b data-last>—</b></span><span>بهترین: <b data-best>—</b></span><span>میانگین ۵ دور آخر: <b data-avg>—</b></span></div>
  </div></div>`;
  const box=$('[data-box]',root),lastEl=$('[data-last]',root),bestEl=$('[data-best]',root),avgEl=$('[data-avg]',root);
  let state='idle',t0=0,timeout=null,history=store.get('reactHistory',[]);
  function showBest(){
    const best=store.get('reactBest',null);
    bestEl.textContent=best?faD(best)+' ms':'—';
    if(history.length){avgEl.textContent=faD(Math.round(history.reduce((a,b)=>a+b,0)/history.length))+' ms'}
  }
  function idle(){
    state='idle';
    box.style.background='var(--acc)';box.textContent='برای شروع کلیک کنید';
  }
  function waiting(){
    state='waiting';
    box.style.background='var(--err)';box.textContent='صبر کنید… وقتی سبز شد کلیک کنید';
    const delay=1000+Math.random()*2500;
    timeout=setTimeout(()=>{
      state='go';t0=performance.now();
      box.style.background='var(--acc)';box.textContent='حالا کلیک کنید!';
    },delay);
  }
  function result(ms){
    state='idle';
    lastEl.textContent=faD(ms)+' ms';
    history.unshift(ms);history=history.slice(0,5);store.set('reactHistory',history);
    const best=store.get('reactBest',null);
    if(!best||ms<best){store.set('reactBest',ms);toast('رکورد جدید! ⚡')}
    showBest();
    box.style.background='var(--card)';box.style.color='var(--ink)';box.style.border='2px solid var(--line)';
    box.textContent=`${faD(ms)} میلی‌ثانیه — دوباره امتحان کنید`;
  }
  box.addEventListener('click',()=>{
    if(state==='idle'){
      box.style.color='#fff';box.style.border='none';
      waiting();
    }else if(state==='waiting'){
      clearTimeout(timeout);
      box.style.background='var(--warn)';box.textContent='زود بود! صبر کنید تا سبز شود';
      setTimeout(idle,1200);
      state='idle';
    }else if(state==='go'){
      const ms=Math.round(performance.now()-t0);
      result(ms);
    }
  });
  showBest();
},{g:'روی جعبه کلیک کنید تا منتظر بمانید؛ وقتی رنگ به سبز تغییر کرد، هرچه سریع‌تر دوباره کلیک کنید. اگر زودتر از موعد کلیک کنید، دور باطل می‌شود.',x:'میانگین افراد معمولاً بین ۲۰۰ تا ۲۵۰ میلی‌ثانیه است؛ زیر ۲۰۰ خیلی خوب محسوب می‌شود'});



T('simon-game','بازی به‌خاطرسپاری رنگ‌ها','Simon Memory Game','دنباله رنگی را به‌خاطر بسپارید و تکرار کنید؛ هر دور یک رنگ بیشتر می‌شود','fun','lightbulb',['بازی حافظه رنگی','simon','سایمون','بازی تمرکز'],function(root,t){
  const COLORS=[['g','#1fa15c'],['r','#d9453f'],['y','#e0ab1f'],['b','#2f6fd1']];
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="imginfo"><span>دور: <b data-round>۰</b></span><span>بهترین: <b data-best>—</b></span></div>
    <div data-pad style="display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:280px;margin:18px auto;aspect-ratio:1">
      ${COLORS.map(([k,c])=>`<button type="button" data-c="${k}" style="border-radius:16px;border:0;background:${c};opacity:.45;cursor:pointer;transition:opacity .1s"></button>`).join('')}
    </div>
    <p style="text-align:center;font-weight:700;min-height:24px" data-status>برای شروع کلیک کنید</p>
    <div class="pactions" style="justify-content:center"><button type="button" class="btn pri" data-start>${ic('lightbulb')} شروع بازی</button></div>
  </div></div>`;
  const statusEl=$('[data-status]',root),roundEl=$('[data-round]',root),bestEl=$('[data-best]',root),startBtn=$('[data-start]',root);
  const btns={};COLORS.forEach(([k])=>btns[k]=$(`[data-c="${k}"]`,root));
  let seq=[],userPos=0,accepting=false;
  function showBest(){const b=store.get('simonBest',0);bestEl.textContent=b?faD(b):'—'}
  function flash(k,dur=400){
    return new Promise(res=>{
      btns[k].style.opacity='1';
      setTimeout(()=>{btns[k].style.opacity='.45';setTimeout(res,120)},dur);
    });
  }
  async function playSeq(){
    accepting=false;userPos=0;
    statusEl.textContent='نگاه کنید…';
    await new Promise(r=>setTimeout(r,400));
    for(const k of seq)await flash(k);
    statusEl.textContent='حالا نوبت شماست';
    accepting=true;
  }
  function next(){
    seq.push(COLORS[Math.floor(Math.random()*4)][0]);
    roundEl.textContent=faD(seq.length);
    playSeq();
  }
  function fail(){
    accepting=false;
    statusEl.textContent=`باختید! به دور ${faD(seq.length)} رسیدید 😅`;
    startBtn.hidden=false;startBtn.textContent='▶ بازی دوباره';
    const best=store.get('simonBest',0);
    if(seq.length-1>best){store.set('simonBest',seq.length-1);toast('رکورد جدید! 🎉')}
    showBest();
  }
  Object.entries(btns).forEach(([k,b])=>b.addEventListener('click',async()=>{
    if(!accepting)return;
    accepting=false;
    await flash(k,200);
    accepting=true;
    if(k!==seq[userPos]){fail();return}
    userPos++;
    if(userPos===seq.length){
      if(seq.length>=1){
        statusEl.textContent='آفرین! دور بعد…';
        accepting=false;
        setTimeout(next,700);
      }
    }
  }));
  startBtn.addEventListener('click',()=>{
    seq=[];roundEl.textContent='۰';startBtn.hidden=true;
    next();
  });
  showBest();
},{g:'دکمه «شروع بازی» را بزنید؛ رنگ‌ها به ترتیب چشمک می‌زنند. همان ترتیب را با کلیک روی رنگ‌ها تکرار کنید. هر دور که درست تکرار کنید، یک رنگ به دنباله اضافه می‌شود.',x:'رسیدن به دور ۱۰ یعنی یک دنباله ۱۰تایی رنگی را درست حفظ کرده‌اید — سطح خوبی از تمرکز می‌خواهد'});



T('minesweeper','بازی مین‌یاب','Minesweeper','بازی کلاسیک مین‌یاب با سه سطح دشواری، قابل‌بازی با لمس یا ماوس','fun','bomb',['مین یاب','minesweeper','بازی مین','بازی فکری کلاسیک'],function(root,t){
  const LEVELS={easy:{n:8,mines:10,label:'آسان'},med:{n:10,mines:18,label:'متوسط'},hard:{n:12,mines:28,label:'سخت'}};
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="seg" role="tablist">
      <button type="button" data-lv="easy" class="on">آسان ۸×۸</button>
      <button type="button" data-lv="med">متوسط ۱۰×۱۰</button>
      <button type="button" data-lv="hard">سخت ۱۲×۱۲</button>
    </div>
    <div class="imginfo"><span>مین باقی‌مانده: <b data-mines>۱۰</b></span><span>زمان: <b data-time>۰</b></span><span>بهترین: <b data-best>—</b></span></div>
    <div class="pactions" style="justify-content:center">
      <button type="button" class="btn ghost sm on" data-mode="dig">${ic('target')} حالت بازکردن</button>
      <button type="button" class="btn ghost sm" data-mode="flag">${ic('flag')} حالت پرچم</button>
      <button type="button" class="btn ghost sm" data-reset>${ic('rotate-ccw')} بازی جدید</button>
    </div>
    <p class="fhint" style="text-align:center">موبایل: ابتدا حالت را انتخاب کنید سپس لمس کنید — دسکتاپ: کلیک راست هم پرچم می‌گذارد</p>
    <div data-board style="display:grid;gap:2px;margin:14px auto;max-width:360px"></div>
    <div data-msg hidden style="margin-top:12px;text-align:center;padding:14px;border-radius:var(--r-sm)"><b data-msgtxt></b></div>
  </div></div>`;
  const boardEl=$('[data-board]',root),minesEl=$('[data-mines]',root),timeEl=$('[data-time]',root),bestEl=$('[data-best]',root);
  const msgBox=$('[data-msg]',root),msgTxt=$('[data-msgtxt]',root);
  let lv='easy',N,MINES,cells,firstClick,over,won,flagCount,timer,secs,mode='dig';
  function bestKey(){return 'mineBest'+lv}
  function showBest(){const b=store.get(bestKey(),null);bestEl.textContent=b?faD(b)+' ثانیه':'—'}
  function neighbors(i){
    const x=i%N,y=(i/N)|0,out=[];
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      if(!dx&&!dy)continue;
      const nx=x+dx,ny=y+dy;
      if(nx>=0&&nx<N&&ny>=0&&ny<N)out.push(ny*N+nx);
    }
    return out;
  }
  function reset(){
    const cfg=LEVELS[lv];N=cfg.n;MINES=cfg.mines;
    cells=Array.from({length:N*N},()=>({mine:false,open:false,flag:false,n:0}));
    firstClick=true;over=false;won=false;flagCount=0;secs=0;
    clearInterval(timer);timer=null;
    minesEl.textContent=faD(MINES);timeEl.textContent='۰';msgBox.hidden=true;
    boardEl.style.gridTemplateColumns=`repeat(${N},1fr)`;
    showBest();render();
  }
  function placeMines(excludeI){
    const banned=new Set([excludeI,...neighbors(excludeI)]);
    let placed=0;
    while(placed<MINES){
      const i=Math.floor(Math.random()*cells.length);
      if(cells[i].mine||banned.has(i))continue;
      cells[i].mine=true;placed++;
    }
    cells.forEach((c,i)=>{if(!c.mine)c.n=neighbors(i).filter(j=>cells[j].mine).length});
  }
  function openCell(i){
    const c=cells[i];
    if(c.open||c.flag)return;
    c.open=true;
    if(c.n===0&&!c.mine)neighbors(i).forEach(j=>!cells[j].open&&openCell(j));
  }
  function checkWin(){
    return cells.every(c=>c.mine?true:c.open);
  }
  function render(){
    boardEl.innerHTML=cells.map((c,i)=>{
      let txt='',bg='var(--card)',col='inherit';
      if(c.open){
        bg='var(--bg)';
        if(c.mine){txt='💣';bg='var(--err-soft)'}
        else if(c.n>0){txt=faD(c.n);col=['','#2f6fd1','#1fa15c','#d9453f','#7a3fd1','#b5650a','#0ea5a5','#333','#888'][c.n]}
      }else if(c.flag)txt='🚩';
      return `<button type="button" data-i="${i}" style="aspect-ratio:1;font-size:13px;font-weight:800;border:1px solid var(--line);border-radius:4px;background:${bg};color:${col};cursor:pointer;padding:0" ${c.open?'disabled':''}>${txt}</button>`;
    }).join('');
    $$('[data-i]',boardEl).forEach(b=>{
      const i=+b.dataset.i;
      b.addEventListener('click',()=>handle(i));
      b.addEventListener('contextmenu',e=>{e.preventDefault();toggleFlag(i)});
    });
  }
  function handle(i){
    if(over)return;
    if(mode==='flag'){toggleFlag(i);return}
    const c=cells[i];
    if(c.flag||c.open)return;
    if(firstClick){placeMines(i);firstClick=false;timer=setInterval(()=>{secs++;timeEl.textContent=faD(secs)},1000)}
    if(cells[i].mine){revealAll();lose();return}
    openCell(i);render();
    if(checkWin())win();
  }
  function toggleFlag(i){
    if(over)return;
    const c=cells[i];
    if(c.open)return;
    c.flag=!c.flag;flagCount+=c.flag?1:-1;
    minesEl.textContent=faD(MINES-flagCount);
    render();
  }
  function revealAll(){cells.forEach(c=>{if(c.mine)c.open=true});render()}
  function lose(){
    over=true;clearInterval(timer);
    msgBox.hidden=false;msgBox.style.background='var(--err-soft)';
    msgTxt.textContent='روی مین رفتید! 💥 دوباره امتحان کنید';msgTxt.style.color='var(--err)';
  }
  function win(){
    over=true;won=true;clearInterval(timer);
    msgBox.hidden=false;msgBox.style.background='var(--acc-soft)';
    msgTxt.textContent=`بردید! در ${faD(secs)} ثانیه 🎉`;msgTxt.style.color='var(--acc)';
    const best=store.get(bestKey(),null);
    if(!best||secs<best){store.set(bestKey(),secs);toast('رکورد جدید! 🎉')}
    showBest();
  }
  $$('[data-lv]',root).forEach(b=>b.addEventListener('click',()=>{
    $$('[data-lv]',root).forEach(x=>x.classList.toggle('on',x===b));lv=b.dataset.lv;reset();
  }));
  $$('[data-mode]',root).forEach(b=>b.addEventListener('click',()=>{
    $$('[data-mode]',root).forEach(x=>x.classList.toggle('on',x===b));mode=b.dataset.mode;
  }));
  $('[data-reset]',root).addEventListener('click',reset);
  reset();
},{g:'سطح دشواری را انتخاب کنید. با تپ روی خانه‌ها، خانه باز می‌شود (اگر خالی بود، خانه‌های اطراف هم خودکار باز می‌شوند). با زدن دکمه «حالت پرچم» و سپس لمس خانه، روی مین‌های احتمالی پرچم بگذارید. اگر همه خانه‌های بدون مین را باز کنید، می‌برید.',x:'در سطح آسان ۱۰ مین در ۶۴ خانه پنهان است؛ نسبت مین حدود ۱۶٪ خانه‌هاست'});



T('connect-four','بازی چهار در ردیف','Connect Four','بازی چهار در ردیف مقابل ربات یا دو نفره روی یک گوشی','fun','disc',['چهار در ردیف','connect four','بازی مهره','بازی دو نفره'],function(root,t){
  const COLS=7,ROWS=6;
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="seg" role="tablist">
      <button type="button" data-mode="cpu" class="on">مقابل ربات</button>
      <button type="button" data-mode="pvp">دو نفره</button>
    </div>
    <p style="text-align:center;margin-top:12px;font-size:14px;font-weight:700" data-status>نوبت شما (قرمز)</p>
    <div data-board style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;max-width:360px;margin:14px auto;background:#1a5fa8;padding:6px;border-radius:12px"></div>
    <div class="imginfo"><span>برد شما: <b data-s1>۰</b></span><span>مساوی: <b data-sd>۰</b></span><span data-slabel>برد ربات: <b data-s2>۰</b></span></div>
    <div class="pactions" style="justify-content:center"><button type="button" class="btn ghost" data-reset>${ic('rotate-ccw')} دور جدید</button></div>
  </div></div>`;
  const boardEl=$('[data-board]',root),statusEl=$('[data-status]',root);
  const s1El=$('[data-s1]',root),s2El=$('[data-s2]',root),sdEl=$('[data-sd]',root),slabel=$('[data-slabel]',root);
  let mode='cpu',board,turn,over,busy=false,s1=0,s2=0,sd=0;
  const COLOR={1:'#d9453f',2:'#e0ab1f'};
  function emptyBoard(){return Array.from({length:ROWS},()=>Array(COLS).fill(0))}
  function dropRow(b,col){for(let r=ROWS-1;r>=0;r--)if(!b[r][col])return r;return -1}
  function checkWin(b,p){
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
      if(b[r][c]!==p)continue;
      const dirs=[[0,1],[1,0],[1,1],[1,-1]];
      for(const[dr,dc] of dirs){
        let cnt=1;
        for(let k=1;k<4;k++){const rr=r+dr*k,cc=c+dc*k;if(rr>=0&&rr<ROWS&&cc>=0&&cc<COLS&&b[rr][cc]===p)cnt++;else break}
        if(cnt>=4)return true;
      }
    }
    return false;
  }
  function isFull(b){return b[0].every(v=>v)}
  function render(){
    boardEl.innerHTML='';
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
      const v=board[r][c];
      const cell=document.createElement('button');
      cell.type='button';cell.dataset.col=c;
      cell.style.cssText=`aspect-ratio:1;border-radius:50%;border:0;cursor:pointer;background:${v?COLOR[v]:'var(--card)'}`;
      cell.disabled=over;
      cell.addEventListener('click',()=>play(c));
      boardEl.appendChild(cell);
    }
  }
  function play(col){
    if(over||busy)return;
    const r=dropRow(board,col);
    if(r<0)return;
    board[r][col]=turn;render();
    if(checkWin(board,turn)){finish(turn);return}
    if(isFull(board)){finish('draw');return}
    if(mode==='pvp'){turn=turn===1?2:1;statusEl.textContent=`نوبت ${turn===1?'قرمز':'زرد'}`;return}
    turn=2;statusEl.textContent='نوبت ربات…';busy=true;
    setTimeout(()=>{
      const c=cpuPick();
      const rr=dropRow(board,c);
      board[rr][c]=2;render();
      if(checkWin(board,2)){finish(2);busy=false;return}
      if(isFull(board)){finish('draw');busy=false;return}
      turn=1;statusEl.textContent='نوبت شما (قرمز)';busy=false;
    },450);
  }
  function validCols(b){const out=[];for(let c=0;c<COLS;c++)if(dropRow(b,c)>=0)out.push(c);return out}
  function cpuPick(){
    const valid=validCols(board);
    for(const c of valid){const b=board.map(row=>row.slice());b[dropRow(b,c)][c]=2;if(checkWin(b,2))return c}
    for(const c of valid){const b=board.map(row=>row.slice());b[dropRow(b,c)][c]=1;if(checkWin(b,1))return c}
    if(valid.includes(3))return 3;
    return valid[Math.floor(Math.random()*valid.length)];
  }
  function finish(w){
    over=true;render();
    if(w==='draw'){sd++;sdEl.textContent=faD(sd);statusEl.textContent='مساوی شد! 🤝'}
    else if(w===1){s1++;s1El.textContent=faD(s1);statusEl.textContent=mode==='cpu'?'بردید! 🎉':'قرمز برد! 🎉'}
    else{s2++;s2El.textContent=faD(s2);statusEl.textContent=mode==='cpu'?'ربات برد! 🤖':'زرد برد! 🎉'}
  }
  function newRound(){board=emptyBoard();turn=1;over=false;busy=false;statusEl.textContent='نوبت شما (قرمز)';render()}
  $$('[data-mode]',root).forEach(b=>b.addEventListener('click',()=>{
    $$('[data-mode]',root).forEach(x=>x.classList.toggle('on',x===b));
    mode=b.dataset.mode;
    slabel.innerHTML=mode==='cpu'?`برد ربات: <b data-s2>${faD(s2)}</b>`:`برد زرد: <b data-s2>${faD(s2)}</b>`;
    newRound();
  }));
  $('[data-reset]',root).addEventListener('click',newRound);
  newRound();
},{g:'روی هر ستون کلیک کنید تا مهره بیفتد. چهار مهرهٔ هم‌رنگ را در یک ردیف، ستون یا قطر کنار هم بچینید تا ببرید. مقابل ربات یا با یک دوست روی همین گوشی بازی کنید.',x:'چهار مهره قرمز قطری از پایین-چپ به بالا-راست ← برد فوری'});



T('breakout-game','بازی آجرشکن','Breakout Game','بازی کلاسیک آجرشکن با پدال و توپ — کنترل با ماوس، لمس یا کیبورد','fun','layers',['آجرشکن','بازی توپ و پدال','breakout','arkanoid'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="imginfo"><span>امتیاز: <b data-score>۰</b></span><span>جان: <b data-lives>۳</b></span><span>بهترین: <b data-best>—</b></span></div>
    <div style="display:flex;justify-content:center;margin:14px 0">
      <canvas data-cv width="320" height="420" style="width:100%;max-width:320px;background:#111;border-radius:var(--r-sm);touch-action:none"></canvas>
    </div>
    <div class="pactions" style="justify-content:center"><button type="button" class="btn pri" data-start>${ic('layers')} شروع / پرتاب توپ</button>
    <button type="button" class="btn ghost" data-reset>${ic('rotate-ccw')} بازی جدید</button></div>
    <p class="fhint" style="text-align:center;margin-top:8px">پدال را با کشیدن انگشت، ماوس یا کلیدهای چپ/راست حرکت دهید؛ برای پرتاب توپ کلیک یا کلید Space بزنید</p>
    <div data-msg hidden style="margin-top:14px;text-align:center;padding:16px;background:var(--acc-soft);border-radius:var(--r-sm)">
      <b style="color:var(--acc);font-size:18px" data-msgtxt></b>
    </div>
  </div></div>`;
  const cv=$('[data-cv]',root),ctx=cv.getContext('2d');
  const scoreEl=$('[data-score]',root),livesEl=$('[data-lives]',root),bestEl=$('[data-best]',root);
  const msgBox=$('[data-msg]',root),msgTxt=$('[data-msgtxt]',root),startBtn=$('[data-start]',root);
  const W=cv.width,H=cv.height;
  const PW=70,PH=10,BR=6;
  const COLS=6,ROWS=4,BW=(W-20)/COLS-4,BH=16,BTOP=40;
  const ROWCOLORS=['#d9453f','#e0ab1f','#1fa15c','#2f6fd1'];
  let paddleX,ball,bricks,score,lives,running,launched,raf,over;
  function showBest(){const b=store.get('breakoutBest',0);bestEl.textContent=b?faD(b):'—'}
  function buildBricks(){
    bricks=[];
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++)
      bricks.push({x:10+c*(BW+4),y:BTOP+r*(BH+4),w:BW,h:BH,alive:true,color:ROWCOLORS[r]});
  }
  function resetBall(){
    ball={x:W/2,y:H-60,vx:0,vy:0,r:BR};launched=false;
  }
  function reset(){
    cancelAnimationFrame(raf);
    paddleX=W/2-PW/2;score=0;lives=3;over=false;running=true;
    scoreEl.textContent='۰';livesEl.textContent='۳';msgBox.hidden=true;startBtn.hidden=false;
    buildBricks();resetBall();showBest();
    draw();
  }
  function launch(){
    if(launched||over)return;
    launched=true;
    const ang=-Math.PI/2+(Math.random()*0.5-0.25);
    ball.vx=Math.cos(ang)*4.2;ball.vy=Math.sin(ang)*4.2;
    startBtn.hidden=true;
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle='#111';ctx.fillRect(0,0,W,H);
    bricks.forEach(b=>{if(b.alive){ctx.fillStyle=b.color;ctx.fillRect(b.x,b.y,b.w,b.h)}});
    ctx.fillStyle='#fff';ctx.fillRect(paddleX,H-26,PW,PH);
    ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,7);ctx.fillStyle='#fff';ctx.fill();
  }
  function step(){
    if(!root.isConnected){cancelAnimationFrame(raf);return}
    if(!running){return}
    if(launched){
      ball.x+=ball.vx;ball.y+=ball.vy;
      if(ball.x-ball.r<0){ball.x=ball.r;ball.vx*=-1}
      if(ball.x+ball.r>W){ball.x=W-ball.r;ball.vx*=-1}
      if(ball.y-ball.r<0){ball.y=ball.r;ball.vy*=-1}
      if(ball.y+ball.r>H-26&&ball.y+ball.r<H-16&&ball.x>paddleX&&ball.x<paddleX+PW&&ball.vy>0){
        const hit=(ball.x-(paddleX+PW/2))/(PW/2);
        const ang=hit*(Math.PI/3)-Math.PI/2;
        const speed=Math.min(7,Math.hypot(ball.vx,ball.vy)+0.15);
        ball.vx=Math.cos(ang)*speed;ball.vy=Math.sin(ang)*speed;
        ball.y=H-26-ball.r;
      }
      for(const b of bricks){
        if(!b.alive)continue;
        if(ball.x+ball.r>b.x&&ball.x-ball.r<b.x+b.w&&ball.y+ball.r>b.y&&ball.y-ball.r<b.y+b.h){
          b.alive=false;score+=10;scoreEl.textContent=faD(score);
          const overlapX=Math.min(ball.x+ball.r-b.x,b.x+b.w-(ball.x-ball.r));
          const overlapY=Math.min(ball.y+ball.r-b.y,b.y+b.h-(ball.y-ball.r));
          if(overlapX<overlapY)ball.vx*=-1;else ball.vy*=-1;
          break;
        }
      }
      if(ball.y-ball.r>H){
        lives--;livesEl.textContent=faD(lives);
        if(lives<=0){gameOver();return}
        resetBall();
      }
      if(bricks.every(b=>!b.alive)){win();return}
    }else{
      ball.x=paddleX+PW/2;
    }
    draw();
    raf=requestAnimationFrame(step);
  }
  function gameOver(){
    running=false;over=true;
    msgBox.hidden=false;msgTxt.textContent=`باختید! امتیاز: ${faD(score)} 😅`;startBtn.hidden=true;
    const best=store.get('breakoutBest',0);
    if(score>best){store.set('breakoutBest',score);toast('رکورد جدید! 🎉')}
    showBest();
  }
  function win(){
    running=false;over=true;
    msgBox.hidden=false;msgTxt.textContent=`بردید! همه آجرها شکست — امتیاز: ${faD(score)} 🏆`;startBtn.hidden=true;
    const best=store.get('breakoutBest',0);
    if(score>best){store.set('breakoutBest',score);toast('رکورد جدید! 🎉')}
    showBest();
  }
  function movePaddle(clientX){
    const rect=cv.getBoundingClientRect();
    const x=(clientX-rect.left)*(W/rect.width);
    paddleX=Math.max(0,Math.min(W-PW,x-PW/2));
  }
  cv.addEventListener('mousemove',e=>movePaddle(e.clientX));
  cv.addEventListener('click',launch);
  cv.addEventListener('touchmove',e=>{movePaddle(e.touches[0].clientX)},{passive:true});
  cv.addEventListener('touchstart',e=>{movePaddle(e.touches[0].clientX);launch()},{passive:true});
  window.addEventListener('keydown',e=>{
    if(!root.isConnected)return;
    if(e.key==='ArrowLeft'){paddleX=Math.max(0,paddleX-24)}
    else if(e.key==='ArrowRight'){paddleX=Math.min(W-PW,paddleX+24)}
    else if(e.key===' '){e.preventDefault();launch()}
  });
  startBtn.addEventListener('click',launch);
  $('[data-reset]',root).addEventListener('click',reset);
  reset();
  raf=requestAnimationFrame(step);
},{g:'پدال را با ماوس، انگشت یا کلیدهای چپ/راست زیر توپ حرکت دهید. با کلیک یا کلید Space توپ را پرتاب کنید. با برخورد به آجرها آن‌ها را بشکنید و امتیاز بگیرید؛ اگر توپ از زیر پدال رد شود یک جان کم می‌شود.',x:'شکستن همه ۲۴ آجر در این نسخه ← ۲۴۰ امتیاز و برد بازی'});



const HANGMAN_BANK=[
['کتابخانه','مکان'],['دانشگاه','مکان'],['هواپیما','وسیله نقلیه'],['اتومبیل','وسیله نقلیه'],
['دوچرخه','وسیله نقلیه'],['روزنامه','شی'],['تلفن','شی'],['ساعت','شی'],['کامپیوتر','شی'],
['مدرسه','مکان'],['بیمارستان','مکان'],['فرودگاه','مکان'],['رستوران','مکان'],['کوهستان','طبیعت'],
['رودخانه','طبیعت'],['جنگل','طبیعت'],['ستاره','طبیعت'],['باران','طبیعت'],['گردباد','طبیعت'],
['گلستان','طبیعت'],['پرتقال','میوه'],['انگور','میوه'],['هندوانه','میوه'],['گیلاس','میوه'],
['گردو','خوراکی'],['نان','خوراکی'],['پنیر','خوراکی'],['برنج','خوراکی'],['معلم','شغل'],
['پزشک','شغل'],['مهندس','شغل'],['نویسنده','شغل'],['نقاش','شغل'],['خواننده','شغل'],
['فوتبال','ورزش'],['شنا','ورزش'],['کوهنوردی','ورزش'],['والیبال','ورزش'],['دوستی','مفهوم'],
['خانواده','مفهوم'],['آزادی','مفهوم'],['موسیقی','هنر'],['نقاشی','هنر'],['سینما','هنر'],
['تئاتر','هنر'],['گیتار','ساز موسیقی'],['پیانو','ساز موسیقی']
];

T('hangman-game','بازی دار (حدس کلمه)','Hangman Word Game','حرف به حرف کلمه را حدس بزنید؛ با ۶ اشتباه، بازی تمام می‌شود','fun','spell-check',['بازی دار','حدس کلمه','hangman','بازی حروف'],function(root,t){
  const ALPHA=['ا','ب','پ','ت','ث','ج','چ','ح','خ','د','ذ','ر','ز','ژ','س','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ک','گ','ل','م','ن','و','ه','ی'];
  const STAGES=[
    '',
    '<line x1="20" y1="90" x2="80" y2="90" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>',
    '<line x1="35" y1="90" x2="35" y2="15" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/><line x1="35" y1="15" x2="65" y2="15" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/><line x1="65" y1="15" x2="65" y2="25" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>',
    '<circle cx="65" cy="34" r="9" fill="none" stroke="var(--err)" stroke-width="3"/>',
    '<line x1="65" y1="43" x2="65" y2="65" stroke="var(--err)" stroke-width="3" stroke-linecap="round"/>',
    '<line x1="65" y1="50" x2="55" y2="60" stroke="var(--err)" stroke-width="3" stroke-linecap="round"/><line x1="65" y1="50" x2="75" y2="60" stroke="var(--err)" stroke-width="3" stroke-linecap="round"/>',
    '<line x1="65" y1="65" x2="57" y2="80" stroke="var(--err)" stroke-width="3" stroke-linecap="round"/><line x1="65" y1="65" x2="73" y2="80" stroke="var(--err)" stroke-width="3" stroke-linecap="round"/>'
  ];
  root.innerHTML=`<div class="fade"><div class="panel">
    <div style="display:flex;justify-content:center"><svg viewBox="0 0 100 100" width="140" height="140" data-draw></svg></div>
    <p style="text-align:center;color:var(--muted);font-size:12.5px;margin-top:4px" data-hint></p>
    <div data-word style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:14px 0;font-size:24px;font-weight:800;direction:rtl"></div>
    <p style="text-align:center;font-size:13px;color:var(--muted)">اشتباه‌ها: <b data-wrong>۰</b> از ۶</p>
    <div data-keys style="display:grid;grid-template-columns:repeat(8,1fr);gap:6px;margin-top:12px"></div>
    <div class="pactions" style="justify-content:center"><button type="button" class="btn ghost" data-reset>${ic('rotate-ccw')} کلمه جدید</button></div>
    <div data-msg hidden style="margin-top:14px;text-align:center;padding:14px;border-radius:var(--r-sm)"><b data-msgtxt></b></div>
  </div></div>`;
  const drawEl=$('[data-draw]',root),wordEl=$('[data-word]',root),wrongEl=$('[data-wrong]',root),hintEl=$('[data-hint]',root);
  const keysEl=$('[data-keys]',root),msgBox=$('[data-msg]',root),msgTxt=$('[data-msgtxt]',root);
  let word,hint,guessed,wrong,over;
  function newGame(){
    const [w,h]=HANGMAN_BANK[Math.floor(Math.random()*HANGMAN_BANK.length)];
    word=w;hint=h;guessed=new Set();wrong=0;over=false;
    hintEl.textContent='دسته: '+hint;msgBox.hidden=true;
    drawEl.innerHTML=STAGES[0];
    keysEl.innerHTML=ALPHA.map(l=>`<button type="button" data-l="${l}" class="btn ghost sm" style="padding:8px 0">${l}</button>`).join('');
    $$('[data-l]',keysEl).forEach(b=>b.addEventListener('click',()=>guess(b.dataset.l,b)));
    render();
  }
  function render(){
    wordEl.innerHTML=[...word].map(ch=>guessed.has(ch)?`<span>${ch}</span>`:`<span style="color:var(--muted)">_</span>`).join('');
    wrongEl.textContent=faD(wrong);
    drawEl.innerHTML=STAGES.slice(0,wrong+1).join('');
  }
  function guess(l,btn){
    if(over||guessed.has(l))return;
    guessed.add(l);
    if(btn){btn.disabled=true}
    if(word.includes(l)){
      btn&&(btn.style.background='var(--acc-soft)',btn.style.borderColor='var(--acc)',btn.style.color='var(--acc)');
      render();
      if([...word].every(ch=>guessed.has(ch)))win();
    }else{
      wrong++;
      btn&&(btn.style.background='var(--err-soft)',btn.style.borderColor='var(--err)',btn.style.color='var(--err)');
      render();
      if(wrong>=6)lose();
    }
  }
  function win(){
    over=true;$$('[data-l]',keysEl).forEach(b=>b.disabled=true);
    msgBox.hidden=false;msgBox.style.background='var(--acc-soft)';
    msgTxt.style.color='var(--acc)';msgTxt.textContent=`آفرین! کلمه «${word}» را درست حدس زدید 🎉`;
  }
  function lose(){
    over=true;$$('[data-l]',keysEl).forEach(b=>b.disabled=true);
    wordEl.innerHTML=[...word].map(ch=>`<span>${ch}</span>`).join('');
    msgBox.hidden=false;msgBox.style.background='var(--err-soft)';
    msgTxt.style.color='var(--err)';msgTxt.textContent=`باختید! کلمه «${word}» بود 😅`;
  }
  $('[data-reset]',root).addEventListener('click',newGame);
  newGame();
},{g:'یک حرف فارسی از جدول پایین انتخاب کنید. اگر در کلمه بود، جایش نشان داده می‌شود؛ اگر نبود، یک اشتباه ثبت می‌شود و قسمتی از شکل دار کشیده می‌شود. با ۶ اشتباه می‌بازید؛ قبل از آن کل کلمه را حدس بزنید تا ببرید.',x:'دستهٔ «میوه» ← کلمه‌ای ۵ حرفی مثل «گیلاس» را با حدس زدن حروف ا، گ، ی، ل، س پیدا می‌کنید'});


