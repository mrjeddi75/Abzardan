/* ==================== ابزارهای آزمون ==================== */
const QUIZ_NOTE = 'این آزمون یک نمونهٔ خودارزیابی است و جای آزمون استاندارد رسمی یا تشخیص تخصصی را نمی‌گیرد.';

const LIKERT = ['کاملاً مخالفم', 'مخالفم', 'موافقم', 'کاملاً موافقم'];

T('english-level', 'تعیین سطح انگلیسی', 'English Placement Test', 'آزمون ۲۵ سؤالی گرامر و واژگان با برآورد سطح A1 تا C1', 'quiz', 'languages', ['تعیین سطح','آزمون انگلیسی','english test','cefr','placement','سطح زبان'], function (root, t) {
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
}, { g: 'به هر سؤال یک پاسخ بدهید؛ آزمون خودش جلو می‌رود و در پایان سطح تقریبی بر اساس شاخص CEFR را نشان می‌دهد. برای دیدن عادت‌های زبانی، پاسخ‌ها را حدس نزنید.', x: '۱۸ پاسخ درست ← سطح B2' });

T('iq-test', 'آزمون آی‌کیو (نمونه)', 'IQ Sample Test', 'آزمون ۲۰ سؤالی الگو، عدد و استدلال با برآورد تقریبی', 'quiz', 'brain', ['آی کیو','iq','هوش','ضریب هوشی','آزمون هوش'], function (root, t) {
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
}, { g: 'برای هر سؤال بهترین گزینه را انتخاب کنید؛ در پایان تعداد پاسخ درست و برآورد کیفی می‌آید.', x: '۱۵ پاسخ درست ← بالاتر از متوسط' });

T('science-quiz', 'آزمون علمی', 'Science Quiz', '۲۰ سؤال ریاضی، فیزیک، شیمی و زیست دبیرستانی با پاسخنامه', 'quiz', 'atom', ['آزمون علمی','علمی','ریاضی','فیزیک','شیمی','زیست'], function (root, t) {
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
}, { g: 'بیست سؤال چهارگزینه‌ای از ریاضی، فیزیک، شیمی و زیست؛ در پایان درصد و برآورد کیفی می‌آید.', x: '۱۶ پاسخ درست ← ۸۰٪ و «خوب»' });

T('personality-quiz-advanced', 'آزمون شخصیت چهاربُعدی', 'Four-Dimension Personality Test', '۲۰ گزاره و چهار بُعد: اجتماعی بودن، سازماندهی، همدلی و نوگرایی', 'quiz', 'users', ['شخصیت','تست شخصیت','personality','درون‌گرا','برون‌گرا'], function (root, t) {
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
}, { g: 'به هر گزاره از «کاملاً مخالفم» تا «کاملاً موافقم» پاسخ دهید؛ در پایان درصد چهار بُعد و توضیح کوتاه می‌آید.', x: 'نوگرایی ۷۵٪ و سازماندهی ۴۰٪ ← فردی ایده‌محور با نظم متوسط' });

T('creativity-test', 'آزمون خلاقیت', 'Creativity Test', '۱۵ موقعیت روزمره با پاسخ‌های واگرا و امتیازدهی شفاف', 'quiz', 'lightbulb', ['خلاقیت','تست خلاقیت','creative','ایده'], function (root, t) {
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
}, { g: 'به پانزده موقعیت روزمره پاسخ دهید؛ گزینه‌هایی که راه تازه‌تری نشان می‌دهند امتیاز بیشتری دارند.', x: 'پاسخ‌های تازه در بیشتر موارد ← ۷۵٪ و بالاتر' });
