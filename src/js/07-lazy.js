/* ==================== بارگذاری تنبل ابزارهای سنگین ==================== */
/* هر ابزار سنگین (فاکتور، ویرایش عکس) بدنه‌اش در یک فایل جدا می‌ماند و
   فقط وقتی کاربر آن ابزار را باز کند دانلود می‌شود. ثبت ابزار در رجیستری
   همچنان در بار اول انجام می‌شود تا در جستجو و دسته‌بندی دیده شود. */
const LAZY_LOADED={}, LAZY_PENDING={};
/* نسخه در آدرس، تا کش سرویس‌ورکر چانک کهنه با برنامهٔ تازه قاطی نشود */
const LAZY_CHUNKS={'image':'assets/js/chunk-image.js','invoice':'assets/js/chunk-invoice.js','quiz':'assets/js/chunk-quiz.js','cmd':'assets/js/chunk-cmd.js','fun':'assets/js/chunk-fun.js'};
const lazyChunkUrl=id=>LAZY_CHUNKS[id]+'?v='+encodeURIComponent(APP_VER);
function lazyTool(chunk){
  return function(root,t){
    const run=()=>{
      const fn=window.__lazyTools&&window.__lazyTools[t.id];
      if(fn)return fn(root,t);
      root.innerHTML=`<div class="res err"><div class="res-body">این ابزار بارگذاری نشد؛ صفحه را دوباره باز کنید.</div></div>`;
    };
    if(LAZY_LOADED[chunk])return run();
    if(LAZY_PENDING[chunk])return LAZY_PENDING[chunk].then(run);
    const url=lazyChunkUrl(chunk);
    if(!url){
      root.innerHTML=`<div class="res err"><div class="res-body">فایل این ابزار پیدا نشد.</div></div>`;
      return;
    }
    root.innerHTML=`<div class="spin"></div><p style="text-align:center;color:var(--muted);font-size:13px;margin-top:10px">در حال بارگذاری ابزار…</p>`;
    LAZY_PENDING[chunk]=new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.src=url;s.async=true;
      s.onload=()=>{LAZY_LOADED[chunk]=true;resolve()};
      s.onerror=()=>{delete LAZY_PENDING[chunk];reject(new Error('بارگذاری ابزار ناموفق بود؛ اتصال اینترنت را بررسی و دوباره تلاش کنید.'))};
      document.head.appendChild(s);
    }).then(run).catch(err=>{
      root.innerHTML=`<div class="res err"><div class="res-body">${esc(err.message)}</div></div>`;
    });
    return LAZY_PENDING[chunk];
  };
}
