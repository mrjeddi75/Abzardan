/* چانک تنبل آزمون‌ها — فقط هنگام باز شدن یکی از آزمون‌ها بارگذاری می‌شود */
window.__lazyTools = window.__lazyTools || {};

/* ==================== موتور آزمون ==================== */
/* هر آزمون با quizMount({questions, note, result}) ساخته می‌شود؛
   پاسخ‌ها به‌صورت فهرست شماره گزینه‌ها در answers ذخیره می‌شوند. */
function quizKey(questions,answers){
  return `<ol class="quiz-keylist">${questions.map((q,i)=>{
    const ok=answers[i]===q.a;
    return `<li class="${ok?'ok':'bad'}"><b>${ok?'✓':'✗'}</b> ${esc(q.q)}<br><small>پاسخ درست: <b>${esc(q.opts[q.a])}</b>${ok?'':` — پاسخ شما: ${esc(q.opts[answers[i]])}`}</small></li>`;
  }).join('')}</ol>`;
}
function quizMount(cfg){
  return function(root,t){
    let idx=0, answers=new Array(cfg.questions.length).fill(null), finished=false;
    const total=cfg.questions.length;

    root.innerHTML=`<div class="fade"><div class="panel quiz-panel">
      <div data-stage></div>
    </div></div>`;
    const stage=$('[data-stage]',root);

    function intro(){
      finished=false;idx=0;answers=new Array(total).fill(null);
      stage.innerHTML=`<div class="quiz-intro">
        <h2 class="quiz-h">${esc(cfg.title||t.title)}</h2>
        <p class="quiz-lead">${esc(cfg.intro||t.desc)}</p>
        <ul class="quiz-facts">
          <li>${faD(total)} سؤال چهارگزینه‌ای</li>
          <li>بدون زمان‌سنج اجباری؛ هر وقت خواستید متوقف شوید</li>
          <li>همه‌چیز در مرورگر شما اجرا می‌شود</li>
        </ul>
        <p class="quiz-note">${esc(cfg.note||'این آزمون نمونه و برای خودارزیابی است؛ جای آزمون استاندارد رسمی را نمی‌گیرد.')}</p>
        <button type="button" class="btn pri" data-start>${ic('sparkles')} شروع آزمون</button>
      </div>`;
      $('[data-start]',stage).addEventListener('click',()=>{idx=0;paint()});
      refreshIcons();
    }

    function paint(){
      finished=false;
      const q=cfg.questions[idx];
      const pct=Math.round(idx/total*100);
      stage.innerHTML=`<div class="quiz-head">
        <div class="quiz-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${idx+1}" aria-label="پیشرفت آزمون">
          <span style="width:${pct}%"></span>
        </div>
        <div class="quiz-meta"><span>سؤال ${faD(idx+1)} از ${faD(total)}</span><button type="button" class="btn ghost sm" data-quit>${ic('x')} پایان</button></div>
      </div>
      <h2 class="quiz-q" tabindex="-1">${esc(q.q)}</h2>
      <div class="quiz-opts" role="group" aria-label="گزینه‌ها">
        ${q.opts.map((o,i)=>`<button type="button" class="quiz-opt ${answers[idx]===i?'sel':''}" data-opt="${i}" aria-pressed="${answers[idx]===i}">
          <span class="quiz-key">${faD(i+1)}</span><span>${esc(o)}</span></button>`).join('')}
      </div>
      <div class="quiz-actions">
        ${idx>0?`<button type="button" class="btn ghost sm" data-prev>${ic('chevron-right')} سؤال قبل</button>`:''}
        <span class="quiz-hint">با کلیدهای ۱ تا ${faD(q.opts.length)} هم می‌توانید پاسخ دهید</span>
      </div>`;
      $$('[data-opt]',stage).forEach(b=>b.addEventListener('click',()=>pick(+b.dataset.opt)));
      const prev=$('[data-prev]',stage);if(prev)prev.addEventListener('click',()=>{idx--;paint()});
      $('[data-quit]',stage).addEventListener('click',()=>{if(confirm('آزمون را نیمه‌کاره رها کنید؟')){intro()}});
      refreshIcons();
      setTimeout(()=>{const h=$('.quiz-q',stage);if(h)try{h.focus({preventScroll:true})}catch(e){}},40);
    }

    function pick(i){
      answers[idx]=i;
      $$('[data-opt]',stage).forEach(b=>{const on=+b.dataset.opt===i;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',String(on))});
      setTimeout(()=>{
        if(idx<total-1){idx++;paint()}
        else finish();
      },180);
    }

    function finish(){
      const missing=answers.filter(a=>a===null).length;
      if(missing){ // shouldn't happen, but jump to the first unanswered
        idx=answers.indexOf(null);paint();return;
      }
      finished=true;
      const r=cfg.result(answers);
      stage.innerHTML=`<div class="quiz-result">
        <div class="quiz-badge">${ic('award')}</div>
        <h2 class="quiz-h">${esc(r.title)}</h2>
        <div class="quiz-score">${r.score}</div>
        <p class="quiz-lead">${r.summary||''}</p>
        ${r.detail||''}
        ${r.key?`<details class="faq quiz-keybox"><summary>پاسخنامه</summary>${r.key(answers)}</details>`:''}
        <p class="quiz-note">${esc(cfg.note||'')}</p>
        <div class="quiz-actions" style="justify-content:center">
          <button type="button" class="btn ghost sm" data-copy>${ic('copy')} کپی نتیجه</button>
          <button type="button" class="btn ghost sm" data-share>${ic('share-2')} همرسانی</button>
          <button type="button" class="btn pri sm" data-again>${ic('refresh-cw')} آزمون دوباره</button>
        </div>
      </div>`;
      $('[data-copy]',stage).addEventListener('click',()=>copyText(r.copy||r.title));
      $('[data-share]',stage).addEventListener('click',()=>shareText(r.copy||r.title));
      $('[data-again]',stage).addEventListener('click',intro);
      refreshIcons();
      root.scrollIntoView({block:'start'});
    }

    document.addEventListener('keydown',onKey);
    function onKey(e){
      if(!root.isConnected){document.removeEventListener('keydown',onKey);return}
      if(finished||!$('[data-opt]',stage))return;
      const n=+e.key;
      if(n>=1&&n<=cfg.questions[idx].opts.length){e.preventDefault();pick(n-1)}
    }

    intro();
  };
}

/* ==================== بانک سؤال آزمون‌ها ==================== */
/* هر سؤال: q=متن، opts=گزینه‌ها، a=شماره پاسخ درست (صفرمبنا) */

const ENGLISH_Q = [
  { q: 'I ___ a student.', opts: ['am', 'is', 'are', 'be'], a: 0 },
  { q: 'She ___ to school every day.', opts: ['go', 'goes', 'going', 'gone'], a: 1 },
  { q: 'There ___ two books on the table.', opts: ['is', 'are', 'was', 'has'], a: 1 },
  { q: 'Last night we ___ a film.', opts: ['watch', 'watches', 'watched', 'watching'], a: 2 },
  { q: 'This is ___ car.', opts: ['my brother', "my brother's", 'my brothers', 'of my brother'], a: 1 },
  { q: 'I have lived here ___ 2019.', opts: ['for', 'since', 'in', 'at'], a: 1 },
  { q: '___ you like tea?', opts: ['Do', 'Are', 'Is', 'Does'], a: 0 },
  { q: 'She is ___ than her sister.', opts: ['tall', 'taller', 'tallest', 'more tall'], a: 1 },
  { q: "If it ___ tomorrow, we'll stay home.", opts: ['rains', 'will rain', 'rained', 'raining'], a: 0 },
  { q: "I'm looking forward to ___ you.", opts: ['see', 'seeing', 'saw', 'seen'], a: 1 },
  { q: 'He asked me where I ___.', opts: ['live', 'lived', 'had lived', 'living'], a: 1 },
  { q: 'The book ___ by a famous author.', opts: ['wrote', 'was written', 'is wrote', 'written'], a: 1 },
  { q: "She's been working here ___ three years.", opts: ['since', 'for', 'from', 'at'], a: 1 },
  { q: 'I wish I ___ more time.', opts: ['have', 'had', 'have had', 'will have'], a: 1 },
  { q: 'Neither of the answers ___ correct.', opts: ['is', 'are', 'were', 'be'], a: 0 },
  { q: 'He suggested ___ a taxi.', opts: ['take', 'taking', 'to take', 'took'], a: 1 },
  { q: 'By the time we arrived, the film ___.', opts: ['started', 'had started', 'has started', 'starts'], a: 1 },
  { q: "She's used to ___ up early.", opts: ['get', 'getting', 'got', 'gotten'], a: 1 },
  { q: 'The meeting has been ___ until Monday.', opts: ['put on', 'put off', 'put out', 'put up'], a: 1 },
  { q: 'Hardly ___ the room when the phone rang.', opts: ['I had entered', 'had I entered', 'I entered', 'did I enter'], a: 1 },
  { q: '___ the bad weather, we went out.', opts: ['Although', 'Despite', 'However', 'Whereas'], a: 1 },
  { q: 'The proposal was turned ___ by the board.', opts: ['down', 'off', 'over', 'away'], a: 0 },
  { q: "It's high time we ___ this issue.", opts: ['discuss', 'discussed', 'will discuss', 'discussing'], a: 1 },
  { q: 'Not until much later ___ the truth.', opts: ['did I learn', 'I learned', 'I did learn', 'learned I'], a: 0 },
  { q: 'The evidence is ___ with his story.', opts: ['consistent', 'insistent', 'persistent', 'resistant'], a: 0 }
];

const IQ_Q = [
  { q: 'ادامهٔ دنباله را پیدا کنید: ۲، ۴، ۸، ۱۶، …', opts: ['۲۴', '۳۲', '۴۸', '۶۴'], a: 1 },
  { q: '۳، ۷، ۱۵، ۳۱، …', opts: ['۴۷', '۶۳', '۶۷', '۱۲۴'], a: 1 },
  { q: '۱، ۴، ۹، ۱۶، …', opts: ['۲۰', '۲۵', '۳۰', '۳۶'], a: 1 },
  { q: '۵، ۱۰، ۹، ۱۸، ۱۷، …', opts: ['۳۴', '۳۵', '۳۶', '۲۶'], a: 0 },
  { q: '۲، ۳، ۵، ۷، ۱۱، …', opts: ['۱۳', '۱۵', '۱۴', '۱۲'], a: 0 },
  { q: 'AZ، BY، CX، …', opts: ['DV', 'DW', 'EV', 'DX'], a: 1 },
  { q: 'کتاب : خواندن :: غذا : …', opts: ['خوردن', 'پختن', 'خریدن', 'آشپزخانه'], a: 0 },
  { q: 'کدام مورد با بقیه متفاوت است؟', opts: ['مربع', 'دایره', 'مثلث', 'مکعب'], a: 3 },
  { q: 'همهٔ پرندگان تخم‌گذارند و بعضی پرندگان مهاجرند. کدام نتیجه قطعاً درست است؟', opts: ['همهٔ مهاجرها تخم‌گذارند', 'هیچ مهاجری تخم‌گذار نیست', 'بعضی مهاجرها تخم‌گذارند', 'هیچ نتیجهٔ قطعی نیست'], a: 2 },
  { q: '۱، ۱، ۲، ۳، ۵، ۸، …', opts: ['۱۱', '۱۳', '۱۵', '۱۶'], a: 1 },
  { q: '۲۱، ۱۸، ۱۵، ۱۲، …', opts: ['۹', '۱۰', '۸', '۱۱'], a: 0 },
  { q: 'اگر امروز سه‌شنبه باشد، ۱۰۰ روز بعد چه روزی است؟', opts: ['چهارشنبه', 'جمعه', 'پنجشنبه', 'شنبه'], a: 2 },
  { q: '۸ → ۶۴ ، ۵ → ۲۵ ، ۱۱ → …', opts: ['۹۹', '۱۱۱', '۱۲۱', '۱۳۱'], a: 2 },
  { q: 'کدام کلمه با بقیه هم‌خانواده نیست؟', opts: ['دیدار', 'بینش', 'منظره', 'شنیدار'], a: 3 },
  { q: '۳، ۶، ۱۲، ۲۴، ۴۸، …', opts: ['۷۲', '۸۴', '۹۶', '۱۰۸'], a: 2 },
  { q: 'مادرِ خواهرِ پدرِ من چه نسبتی با من دارد؟', opts: ['مادربزرگ', 'عمه', 'خاله', 'مادر'], a: 0 },
  { q: '۱۰۰، ۵۰، ۲۵، ۱۲٫۵، …', opts: ['۶', '۶٫۲۵', '۷٫۵', '۵'], a: 1 },
  { q: '۴، ۹، ۱۶، ۲۵، …', opts: ['۳۶', '۳۰', '۳۵', '۴۹'], a: 0 },
  { q: 'اگر ۵ کارگر در ۵ روز ۵ دیوار بسازند، ۱۰ کارگر در ۱۰ روز چند دیوار می‌سازند؟', opts: ['۱۰', '۱۵', '۲۰', '۲۵'], a: 2 },
  { q: '«همهٔ گل‌ها به آب نیاز دارند. این گیاه یک گل است.» نتیجه:', opts: ['این گیاه به آب نیاز دارد', 'این گیاه گل نیست', 'هیچ نتیجه‌ای نمی‌شود گرفت', 'همهٔ گیاهان گل‌اند'], a: 0 }
];

const SCIENCE_Q = [
  { q: 'یکای نیرو در SI چیست؟', opts: ['نیوتن', 'ژول', 'وات', 'پاسکال'], a: 0 },
  { q: 'آب خالص در فشار یک اتمسفر در چه دمایی می‌جوشد؟', opts: ['۹۰ درجه', '۱۰۰ درجه', '۱۱۰ درجه', '۱۲۰ درجه'], a: 1 },
  { q: 'فرمول شیمیایی آب کدام است؟', opts: ['CO₂', 'H₂O', 'O₂', 'H₂O₂'], a: 1 },
  { q: 'فتوسنتز در کدام اندامک انجام می‌شود؟', opts: ['میتوکندری', 'کلروپلاست', 'هسته', 'ریبوزوم'], a: 1 },
  { q: 'تقریباً سرعت نور در خلأ چقدر است؟', opts: ['۳×۱۰⁵ متر بر ثانیه', '۳×۱۰⁸ متر بر ثانیه', '۳×۱۰⁶ متر بر ثانیه', '۳×۱۰¹⁰ متر بر ثانیه'], a: 1 },
  { q: 'قانون دوم نیوتن کدام رابطه را بیان می‌کند؟', opts: ['F = ma', 'E = mc²', 'P = IV', 'V = IR'], a: 0 },
  { q: 'محلول با pH کمتر از ۷ چه ویژگی دارد؟', opts: ['اسیدی است', 'بازی است', 'خنثی است', 'همیشه آب است'], a: 0 },
  { q: 'بزرگ‌ترین سیارهٔ منظومهٔ شمسی کدام است؟', opts: ['زحل', 'مشتری', 'اورانوس', 'نپتون'], a: 1 },
  { q: 'DNA به‌طور اصلی در کدام بخش سلول قرار دارد؟', opts: ['هسته', 'غشا', 'سیتوپلاسم', 'دیوارهٔ سلولی'], a: 0 },
  { q: 'جرم اتمی کربن تقریباً چند است؟', opts: ['۶', '۱۲', '۱۴', '۱۶'], a: 1 },
  { q: 'مشتق تابع x² چیست؟', opts: ['x', '2x', 'x²/2', '2'], a: 1 },
  { q: 'مقدار sin ۳۰ درجه کدام است؟', opts: ['۰٫۵', '۰٫۷۰۷', '۰٫۸۶۶', '۱'], a: 0 },
  { q: 'انرژی جنبشی جسم متحرک با کدام رابطه به‌دست می‌آید؟', opts: ['½mv²', 'mgh', 'mv', 'ma'], a: 0 },
  { q: 'گردش خون در بدن به عهدهٔ کدام اندام است؟', opts: ['کلیه', 'قلب', 'کبد', 'شش'], a: 1 },
  { q: 'مهم‌ترین گاز گلخانه‌ای ناشی از سوخت‌های فسیلی کدام است؟', opts: ['اکسیژن', 'نیتروژن', 'کربن دی‌اکسید', 'هلیوم'], a: 2 },
  { q: 'نیروی مقاومت معادل چند اتم در یک مول ماده است؟', opts: ['۶٫۰۲×۱۰²³', '۳×۱۰⁸', '۹٫۸', '۱۰²³'], a: 0 },
  { q: 'در مدار سری، مقاومت کل چگونه به‌دست می‌آید؟', opts: ['جمع مقاومت‌ها', 'معکوس جمع معکوس‌ها', 'میانگین آن‌ها', 'ضرب آن‌ها'], a: 0 },
  { q: 'انرژی سلول عمدتاً در کدام اندامک تولید می‌شود؟', opts: ['میتوکندری', 'هسته', 'واکوئل', 'لیزوزوم'], a: 0 },
  { q: 'فراوان‌ترین گاز جو زمین کدام است؟', opts: ['اکسیژن', 'نیتروژن', 'کربن دی‌اکسید', 'آرگون'], a: 1 },
  { q: 'مشتق تابع sin x کدام است؟', opts: ['cos x', '−cos x', 'tan x', '−sin x'], a: 0 }
];

/* شخصیت: چهار بُعد، هر سؤال یک بُعد را با وزن مثبت یا منفی می‌سنجد */
const PERSONALITY_Q = [
  { q: 'در جمع‌های شلوغ زودتر با غریبه‌ها گرم می‌شوم.', dim: 'E', w: 1 },
  { q: 'ترجیح می‌دهم آخر هفته را در خانه و آرام بگذرانم.', dim: 'E', w: -1 },
  { q: 'وقتی کسی هم‌صحبت می‌شود، من شروع‌کنندهٔ گفتگو هستم.', dim: 'E', w: 1 },
  { q: 'در جلسه، بیشتر گوش می‌دهم تا حرف بزنم.', dim: 'E', w: -1 },
  { q: 'برای کارهایم فهرست و برنامهٔ مکتوب دارم.', dim: 'O', w: 1 },
  { q: 'کارها را معمولاً در آخرین فرصت انجام می‌دهم.', dim: 'O', w: -1 },
  { q: 'اتاق و میز کارم مرتب و سازمان‌یافته است.', dim: 'O', w: 1 },
  { q: 'تغییر ناگهانی برنامه‌ها آشفته‌ام می‌کند.', dim: 'O', w: 1 },
  { q: 'وقتی کسی ناراحت است، حالش را زود متوجه می‌شوم.', dim: 'A', w: 1 },
  { q: 'در تصمیم‌گیری، منطق را بر احساس مقدم می‌دانم.', dim: 'A', w: -1 },
  { q: 'برای حل اختلاف، اول دنبال شنیدن حرف طرف مقابل می‌روم.', dim: 'A', w: 1 },
  { q: 'انتقاد را راحت و بی‌دردسر می‌گویم.', dim: 'A', w: -1 },
  { q: 'ایده‌های تازه و کارهای نشده را دوست دارم.', dim: 'N', w: 1 },
  { q: 'روش‌های آزموده‌شده را به تجربه‌های جدید ترجیح می‌دهم.', dim: 'N', w: -1 },
  { q: 'در بحث‌ها دنبال زاویه‌ای می‌گردم که کسی نگفته است.', dim: 'N', w: 1 },
  { q: 'از ابزارها و روش‌های آشنای همیشگی استفاده می‌کنم.', dim: 'N', w: -1 },
  { q: 'در سفر، مسیر و برنامهٔ از پیش تعیین‌شده را می‌پسندم.', dim: 'O', w: 1 },
  { q: 'احساسات دیگران را در تصمیم‌های گروهی در نظر می‌گیرم.', dim: 'A', w: 1 },
  { q: 'وقتی ایده‌ای خوشم می‌آید، سریع سراغ آزمودنش می‌روم.', dim: 'N', w: 1 },
  { q: 'در جمع‌های ناآشنا معمولاً منتظر می‌مانم تا کسی سراغم بیاید.', dim: 'E', w: -1 }
];

/* خلاقیت: گزینه‌ها وزنی از ۰ تا ۲ دارند */
const CREATIVITY_Q = [
  { q: 'برای یک آجر، کدام کاربرد را اولین بار به ذهنتان می‌رسد؟', opts: [['دیوار ساختن', 0], ['وزنهٔ در نگه‌داشتن کاغذ', 1], ['سنگ داغ برای گرم‌کردن دست', 2], ['زیرپایی برای کوتاه‌کردن میز', 2]] },
  { q: 'اگر رنگ‌ها را از دنیا برداریم، چه چیزی بیشترین آسیب را می‌بیند؟', opts: [['نقاشی', 1], ['تشخیص میوهٔ رسیده', 2], ['چراغ راهنمایی', 2], ['لباس', 0]] },
  { q: 'یک لیوان که ته آن سوراخ است، چه کار دیگری می‌تواند بکند؟', opts: [['هیچ کاری', 0], ['آبکش برای سبزی', 2], ['قالب برای کاشت گیاه', 2], ['وزنهٔ کاغذ', 1]] },
  { q: 'برای کاهش مصرف برق خانه، کدام راه کم‌هزینه‌تر و تازه‌تر است؟', opts: [['خاموش‌کردن لامپ‌های اضافه', 0], ['نصب پردهٔ روشن برای استفادهٔ بیشتر از نور روز', 2], ['خرید همهٔ لامپ‌های تازه', 1], ['کمتر در خانه ماندن', 0]] },
  { q: 'یک داستان با این شروع: «صبح که بیدار شدم، کلید خانه‌ام در جیبم نبود…» کدام ادامه خلاقانه‌تر است؟', opts: [['کلید را گم کرده بودم و قفل عوض کردم', 0], ['کلید در جیب پیراهن دیروز بود', 1], ['کلید نه در جیب، که در دهان گربهٔ همسایه بود', 2], ['کلید را در دفتر کار جا گذاشته بودم', 0]] },
  { q: 'برای یک صندلی، کدام عنوان تازه‌تر است؟', opts: [['وسیلهٔ نشستن', 0], ['ایستگاه کوتاهِ استراحت', 2], ['مبل یک‌نفره', 1], ['صندلی چوبی', 0]] },
  { q: 'اگر مجبور بودید یک مغازه با سرمایهٔ کم باز کنید، چه می‌کردید؟', opts: [['منتظر سرمایهٔ بیشتر می‌ماندم', 0], ['با اجارهٔ گوشهٔ یک مغازه شروع می‌کردم', 1], ['محصول را اول سفارشی می‌گرفتم و بعد می‌فروختم', 2], ['کسب‌وکار اینترنتی راه می‌انداختم', 2]] },
  { q: 'چطور می‌شود یک صف طولانی را کوتاه‌تر کرد؟', opts: [['افراد بیشتری استخدام کنیم', 1], ['خدمت را به چند گام بشکنیم و موازی کنیم', 2], ['به مردم بگوییم عجله کنند', 0], ['ساعت کاری را بلندتر کنیم', 1]] },
  { q: 'کدام جملهٔ زیر بیشتر شبیه «فرضیه» است تا «نظر»؟', opts: [['این طرح خوب است', 0], ['اگر تخفیف دهیم، فروش بیشتر می‌شود', 2], ['مشتری‌ها تخفیف را دوست دارند', 1], ['قیمت‌ها بالاست', 0]] },
  { q: 'یک تکه مقوا و یک قیچی دارید؛ چه چیزی می‌سازید که به کار امروزتان بیاید؟', opts: [['یک شکل تزئینی', 0], ['جاکلیدی رومیزی', 1], ['قاب موقت برای نگه‌داشتن گوشی هنگام پختن غذا', 2], ['هیچ‌چیز', 0]] },
  { q: 'برای معرفی یک محصول جدید، کدام راه کمتر استفاده شده و مؤثرتر است؟', opts: [['تبلیغ در تلویزیون', 0], ['پست در شبکه‌های اجتماعی', 1], ['تعریف مشتریان قدیمی در جمع‌های کوچک', 2], ['بنر در خیابان', 0]] },
  { q: 'اگر اینترنت یک هفته قطع شود، چه کار تازه‌ای می‌کنید؟', opts: [['منتظر می‌مانم', 0], ['کتاب‌های نخوانده را می‌خوانم', 1], ['با همسایه‌ها یک گروه محلی برای کارهای روزمره می‌سازم', 2], ['با گوشی بازی می‌کنم', 0]] },
  { q: 'کدام پرسش بیشتر به کشف ایدهٔ تازه کمک می‌کند؟', opts: [['چرا این‌طور است؟', 1], ['چه کسی مقصر است؟', 0], ['اگر برعکسش درست بود چه می‌شد؟', 2], ['قبلاً چطور بوده؟', 1]] },
  { q: 'برای یک نام تجاری فارسی، کدام مسیر تازه‌تر است؟', opts: [['ترکیب دو واژهٔ آشنا', 1], ['واژهٔ انگلیسی', 0], ['یک واژهٔ محلی که همه می‌شناسند ولی برای این کار استفاده نشده', 2], ['نام موسس', 1]] },
  { q: 'یک روز بارانی و یک چتر دارید؛ چه کار خلاقانه‌ای می‌کنید؟', opts: [['چتر را باز می‌کنم و می‌روم', 0], ['مسیرم را زیر سایهٔ ساختمان‌ها انتخاب می‌کنم', 1], ['چتر را به دو نفر مربوط می‌کنم که با هم بروند', 2], ['منتظر می‌مانم باران بند بیاید', 0]] }
];

/* ==================== ابزارهای آزمون ==================== */
const QUIZ_NOTE = 'این آزمون یک نمونهٔ خودارزیابی است و جای آزمون استاندارد رسمی یا تشخیص تخصصی را نمی‌گیرد.';

const LIKERT = ['کاملاً مخالفم', 'مخالفم', 'موافقم', 'کاملاً موافقم'];

window.__lazyTools['english-level']=function (root, t) {
  quizMount({
    title: t.title,
    intro: 'بیست‌وپنج سؤال گرامر و واژگان از سطح مقدماتی تا پیشرفته. پاسخ‌ها را با دانش خودتان بدهید؛ برآورد نهایی تقریبی است.',
    note: QUIZ_NOTE,
    questions: ENGLISH_Q,
    result(answers) {
      const correct = answers.filter((a, i) => a === ENGLISH_Q[i].a).length;
      const pct = Math.round(correct / ENGLISH_Q.length * 100);
      const band = correct <= 6 ? ['A1', 'مقدماتی'] : correct <= 11 ? ['A2', 'پیش‌متوسط'] : correct <= 17 ? ['B1', 'متوسط'] : correct <= 22 ? ['B2', 'بالاتر از متوسط'] : ['C1', 'پیشرفته'];
      return {
        title: `سطح تقریبی شما: ${band[0]} (${band[1]})`,
        score: `<b>${faD(correct)}</b> از ${faD(ENGLISH_Q.length)} پاسخ درست<br><span class="quiz-sub">${faD(pct)}٪</span>`,
        summary: 'این برآورد بر پایهٔ نمونهٔ کوتاهی از گرامر و واژگان است؛ برای تصمیم‌های آموزشی، آزمون رسمی همان سطح را بدهید.',
        detail: `<table class="tbl"><thead><tr><th>پاسخ درست</th><th>سطح</th></tr></thead><tbody>
          <tr><td>۰ تا ۶</td><td>A1 — مقدماتی</td></tr>
          <tr><td>۷ تا ۱۱</td><td>A2 — پیش‌متوسط</td></tr>
          <tr><td>۱۲ تا ۱۷</td><td>B1 — متوسط</td></tr>
          <tr><td>۱۸ تا ۲۲</td><td>B2 — بالاتر از متوسط</td></tr>
          <tr><td>۲۳ تا ۲۵</td><td>C1 — پیشرفته</td></tr></tbody></table>`,
        copy: `تعیین سطح انگلیسی ابزاردان: ${band[0]} (${band[1]}) — ${correct} از ${ENGLISH_Q.length}`,
        key: (answers) => quizKey(ENGLISH_Q, answers)
      };
    }
  })(root, t);
};

window.__lazyTools['iq-test']=function (root, t) {
  quizMount({
    title: t.title,
    intro: 'بیست سؤال الگویابی، عدد و استدلال منطقی. این آزمون نمونه است و عددی که می‌بینید «ضریب هوشی» استاندارد نیست.',
    note: QUIZ_NOTE,
    questions: IQ_Q,
    result(answers) {
      const correct = answers.filter((a, i) => a === IQ_Q[i].a).length;
      const pct = Math.round(correct / IQ_Q.length * 100);
      const band = correct <= 6 ? 'نیازمند تمرین بیشتر' : correct <= 11 ? 'در محدودهٔ متوسط' : correct <= 15 ? 'بالاتر از متوسط' : correct <= 18 ? 'قوی' : 'بسیار قوی در این نمونه';
      return {
        title: `نتیجهٔ نمونه: ${band}`,
        score: `<b>${faD(correct)}</b> از ${faD(IQ_Q.length)}<br><span class="quiz-sub">${faD(pct)}٪</span>`,
        summary: 'آزمون‌های هوش واقعی با نمونهٔ بزرگ و نرم‌افزاری استاندارد سنجیده می‌شوند؛ این نتیجه فقط برای سرگرمی و تمرین است.',
        copy: `آزمون آی‌کیو نمونهٔ ابزاردان: ${correct} از ${IQ_Q.length}`,
        key: (answers) => quizKey(IQ_Q, answers)
      };
    }
  })(root, t);
};

window.__lazyTools['science-quiz']=function (root, t) {
  quizMount({
    title: t.title,
    intro: 'بیست سؤال از چهار درس دبیرستان: ریاضی، فیزیک، شیمی و زیست. بعد از پایان، تعداد پاسخ درست و درصد می‌آید.',
    note: 'سؤال‌ها در سطح دبیرستان‌اند و برای تمرین و مرور ساخته شده‌اند.',
    questions: SCIENCE_Q,
    result(answers) {
      const correct = answers.filter((a, i) => a === SCIENCE_Q[i].a).length;
      const pct = Math.round(correct / SCIENCE_Q.length * 100);
      const grade = pct >= 85 ? 'عالی' : pct >= 70 ? 'خوب' : pct >= 50 ? 'قابل قبول' : 'نیازمند مرور';
      return {
        title: `نتیجه: ${grade}`,
        score: `<b>${faD(correct)}</b> از ${faD(SCIENCE_Q.length)}<br><span class="quiz-sub">${faD(pct)}٪</span>`,
        summary: 'برای مرور، سؤال‌هایی که اشتباه زدید را دوباره بخوانید و همان مبحث را از کتاب درسی مرور کنید.',
        copy: `آزمون علمی ابزاردان: ${correct} از ${SCIENCE_Q.length} (${pct}٪)`,
        key: (answers) => quizKey(SCIENCE_Q, answers)
      };
    }
  })(root, t);
};

window.__lazyTools['personality-quiz-advanced']=function (root, t) {
  const qs = PERSONALITY_Q.map((x) => ({ q: x.q, opts: LIKERT }));
  quizMount({
    title: t.title,
    intro: 'بیست گزاره دربارهٔ عادت‌های روزمره. صادقانه پاسخ دهید؛ نمرهٔ هر بُعد نشان می‌دهد کدام ویژگی در شما پررنگ‌تر است.',
    note: QUIZ_NOTE,
    questions: qs,
    result(answers) {
      const dims = { E: 0, O: 0, A: 0, N: 0 };
      const counts = { E: 0, O: 0, A: 0, N: 0 };
      PERSONALITY_Q.forEach((q, i) => {
        const v = (answers[i] + 1 - 2.5) * q.w; // 1..4 → −1.5..+1.5
        dims[q.dim] += v; counts[q.dim] += 1.5;
      });
      const pct = (k) => Math.round(50 + dims[k] / counts[k] * 50);
      const names = { E: 'اجتماعی بودن', O: 'سازماندهی', A: 'همدلی', N: 'نوگرایی' };
      const top = Object.keys(pct ? names : {}).sort((a, b) => pct(b) - pct(a));
      const strongest = top[0], weakest = top[3];
      const desc = {
        E: 'در جمع راحت هستید و از گفتگو انرژی می‌گیرید.',
        O: 'برنامه و نظم برایتان مهم است و کارها را پیگیری می‌کنید.',
        A: 'حال دیگران را زود می‌فهمید و در تصمیم‌ها در نظرش می‌گیرید.',
        N: 'به ایده‌های تازه و راه‌های نشده علاقه دارید.'
      };
      return {
        title: `پررنگ‌ترین بُعد شما: ${names[strongest]}`,
        score: Object.keys(names).map((k) => `<div class="quiz-dim"><span>${names[k]}</span><b>${faD(pct(k))}٪</b></div>`).join(''),
        summary: `${desc[strongest]} کم‌رنگ‌ترین بُعد شما ${names[weakest]} است (${faD(pct(weakest))}٪).`,
        copy: `آزمون شخصیت ابزاردان — ${Object.keys(names).map((k) => names[k] + ': ' + pct(k) + '٪').join(' | ')}`
      };
    }
  })(root, t);
};

window.__lazyTools['creativity-test']=function (root, t) {
  const qs = CREATIVITY_Q.map((x) => ({ q: x.q, opts: x.opts.map((o) => o[0]) }));
  quizMount({
    title: t.title,
    intro: 'در هر موقعیت، گزینه‌ای را انتخاب کنید که به نظرتان تازه‌تر و کاربردی‌تر است. امتیاز هر گزینه از ۰ تا ۲ است.',
    note: QUIZ_NOTE,
    questions: qs,
    result(answers) {
      let score = 0;
      answers.forEach((a, i) => { score += CREATIVITY_Q[i].opts[a][1]; });
      const max = CREATIVITY_Q.reduce((s, q) => s + Math.max(...q.opts.map((o) => o[1])), 0);
      const pct = Math.round(score / max * 100);
      const band = pct >= 75 ? 'پاسخ‌های واگرا و تازه' : pct >= 50 ? 'مایل به راه‌های تازه' : pct >= 30 ? 'بیشتر راه‌های آزموده‌شده' : 'محافظه‌کار در انتخاب راه';
      return {
        title: `نتیجه: ${band}`,
        score: `<b>${faD(score)}</b> از ${faD(max)}<br><span class="quiz-sub">${faD(pct)}٪</span>`,
        summary: 'خلاقیت در عمل با تمرین واگرا رشد می‌کند؛ برای هر موقعیت، سه راه غیرمعمول بنویسید و یکی را اجرا کنید.',
        copy: `آزمون خلاقیت ابزاردان: ${score} از ${max} (${pct}٪)`,
        key: (answers) => `<ol class="quiz-keylist">${CREATIVITY_Q.map((x,i)=>{
          const chosen=x.opts[answers[i]][1];
          const best=x.opts.reduce((m,o)=>o[1]>m[1]?o:m,x.opts[0]);
          return `<li class="${chosen===best[1]?'ok':''}">${esc(x.q)}<br><small>امتیاز پاسخ شما: <b>${faD(chosen)}</b> از ۲ — تازه‌ترین گزینه: ${esc(best[0])}</small></li>`;
        }).join('')}</ol>`
      };
    }
  })(root, t);
};
