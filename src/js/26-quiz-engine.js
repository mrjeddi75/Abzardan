/* ==================== موتور آزمون ==================== */
/* هر آزمون با quizMount({questions, note, result}) ساخته می‌شود؛
   پاسخ‌ها به‌صورت فهرست شماره گزینه‌ها در answers ذخیره می‌شوند. */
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
      <h2 class="quiz-q">${esc(q.q)}</h2>
      <div class="quiz-opts" role="group" aria-label="گزینه‌ها">
        ${q.opts.map((o,i)=>`<button type="button" class="quiz-opt ${answers[idx]===i?'sel':''}" data-opt="${i}">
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
    }

    function pick(i){
      answers[idx]=i;
      $$('[data-opt]',stage).forEach(b=>b.classList.toggle('sel',+b.dataset.opt===i));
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
        <p class="quiz-note">${esc(cfg.note||'')}</p>
        <div class="quiz-actions" style="justify-content:center">
          <button type="button" class="btn ghost sm" data-copy>${ic('copy')} کپی نتیجه</button>
          <button type="button" class="btn pri sm" data-again>${ic('refresh-cw')} آزمون دوباره</button>
        </div>
      </div>`;
      $('[data-copy]',stage).addEventListener('click',()=>copyText(r.copy||r.title));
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
