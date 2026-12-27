/* ==================== مسیریاب ==================== */
let firstPaintDone=false;
function focusViewHeading(){
  const heading=$('#view h1');
  if(!heading)return;
  heading.setAttribute('tabindex','-1');
  try{heading.focus({preventScroll:true})}catch(e){}
}
function render(scroll){
  if(scroll===undefined)scroll=true;
  let ok=true;
  try{
    const rawHash=location.hash.replace(/^#/,'')||'/';
    const qIdx=rawHash.indexOf('?');
    const h=qIdx<0?rawHash:rawHash.slice(0,qIdx);
    const parts=h.split('/').filter(Boolean);
    $$('#hdr [data-nav]').forEach(a=>a.classList.toggle('on',a.dataset.nav==='/'+parts.slice(0,2).join('/')));
    $$('#mnav [data-mnav]').forEach(a=>a.classList.toggle('on',a.dataset.mnav==='/'?parts.length===0:parts[0]===a.dataset.mnav.slice(1)));
    if(scroll)window.scrollTo(0,0);
    if(!parts.length)homePage();
    else if(parts[0]==='c'&&parts[1]&&CAT(parts[1]).id===parts[1])categoryPage(CAT(parts[1]));
    else if(parts[0]==='t'&&parts[1]&&byId(parts[1]))toolPage(byId(parts[1]));
    else if(parts[0]==='f')favoritesPage();
    else if(parts[0]==='p')staticPage(parts[1]||'about');
    else if(parts[0]==='search'){homePage();setTimeout(()=>{if(typeof openSearch==='function')openSearch()},40)}
    else homePage();
  }catch(err){
    ok=false;
    $('#view').innerHTML=`<div class="wrap narrow page fade"><h1>خطا در نمایش صفحه</h1><p>مشکلی پیش آمد: ${esc((err&&err.message)||String(err))}</p><a class="btn pri" href="#/">بازگشت به خانه</a></div>`;
    refreshIcons();
  }
  // پس از هر جابه‌جایی، فوکوس روی تیتر صفحه می‌رود تا صفحه‌خوان از ابتدا بخواند
  if(ok){
    if(firstPaintDone)focusViewHeading();
    firstPaintDone=true;
  }
}
window.addEventListener('hashchange',()=>render(true));
