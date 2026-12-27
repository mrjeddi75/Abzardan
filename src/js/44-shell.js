/* ==================== هدر، پوسته، رنگ، کشو ==================== */
function setTheme(t){
  document.documentElement.dataset.theme=t;
  store.set('theme',t);
  $('#themeBtn').innerHTML=ic(t==='dark'?'sun':'moon');
  setAccent(store.get('accent',0));
  refreshIcons();
}
const ACCENTS=[
  ['زمردی','#0c7a5b','#34c08c'],
  ['نیلی','#1e50a2','#5b8ae6'],
  ['آجری','#b04a2f','#e08a6a'],
  ['زرشکی','#9d2f4e','#d87796'],
  ['سرمه‌ای','#14415e','#4a90b8']
];
function setAccent(i){
  const a=ACCENTS[i]||ACCENTS[0];
  const dark=document.documentElement.dataset.theme==='dark';
  const c=dark?a[2]:a[1];
  const r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16);
  const st=document.documentElement.style;
  st.setProperty('--acc',c);
  st.setProperty('--acc-soft',`rgba(${r},${g},${b},${dark?0.16:0.09})`);
  store.set('accent',i);
  $$('#swatches .swatch').forEach((s,j)=>s.classList.toggle('on',j===i));
}
function buildMenus(){
  $('#catMenu').innerHTML=CATS.map(c=>`<a href="#/c/${c.id}">${ic(c.icon)}<b>${c.name}</b><span style="font-size:11px;color:var(--muted)">${faD(REGISTRY.filter(t=>t.cat===c.id).length)}</span></a>`).join('');
  $('#drawerCats').innerHTML=CATS.map(c=>`<a class="dlink" href="#/c/${c.id}" data-close>${ic(c.icon)} ${c.name}</a>`).join('');
  $('#fCats').innerHTML=CATS.slice(0,6).map(c=>`<a href="#/c/${c.id}">${c.name}</a>`).join('');
  $('#fPop').innerHTML=POPULAR.slice(0,5).map(id=>{const t=byId(id);return t?`<a href="#/t/${id}">${t.title}</a>`:''}).join('');
  $('#swatches').innerHTML=ACCENTS.map((a,i)=>`<button class="swatch" data-acc="${i}" style="background:${a[1]}" aria-label="رنگ ${a[0]}"></button>`).join('');
  $$('#swatches [data-acc]').forEach(b=>b.addEventListener('click',()=>setAccent(+b.dataset.acc)));
  $('#fVer').textContent='نسخه '+APP_VER;
}
function openDrawer(){$('#drawer').classList.add('open');$('#drawer').setAttribute('aria-hidden','false')}
function closeDrawer(){$('#drawer').classList.remove('open');$('#drawer').setAttribute('aria-hidden','true')}
let searchOpener=null;
function openSearch(){
  searchOpener=document.activeElement;
  $('#soverlay').hidden=false;
  $('#gSearch').value='';$('#gRes').innerHTML='';
  setTimeout(()=>$('#gSearch').focus(),30);
}
function closeSearch(){
  $('#soverlay').hidden=true;
  if(searchOpener&&searchOpener.focus){try{searchOpener.focus()}catch(e){}}
  searchOpener=null;
}
/* فوکوس داخل پنجرهٔ جستجو می‌ماند */
function trapSearchFocus(e){
  if(e.key!=='Tab')return;
  const box=$('#soverlay');if(!box||box.hidden)return;
  const items=[...box.querySelectorAll('a[href],button,input,select,textarea')].filter(el=>!el.disabled&&el.offsetParent!==null);
  if(!items.length)return;
  const first=items[0],last=items[items.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
}
function initChrome(){
  const saved=store.get('theme',null);
  document.documentElement.dataset.theme=saved||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
  $('#themeBtn').innerHTML=ic(document.documentElement.dataset.theme==='dark'?'sun':'moon');
  setAccent(store.get('accent',0));
  $$('#numSeg [data-num]').forEach(b=>{
    b.classList.toggle('on',b.dataset.num===(numLatin?'en':'fa'));
    b.addEventListener('click',()=>{
      numLatin=b.dataset.num==='en';
      store.set('numLatin',numLatin);
      $$('#numSeg [data-num]').forEach(x=>x.classList.toggle('on',x===b));
      render(false);
    });
  });
  $('#themeBtn').addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
  $('#menuBtn').addEventListener('click',openDrawer);
  const mCats=$('[data-mnav-cats]'),mSearch=$('[data-mnav-search]');
  if(mCats)mCats.addEventListener('click',openDrawer);
  if(mSearch)mSearch.addEventListener('click',openSearch);
  const offlineBar=$('#offlineBar');
  const syncOnline=()=>{offlineBar.hidden=navigator.onLine};
  window.addEventListener('online',syncOnline);window.addEventListener('offline',syncOnline);
  syncOnline();
  $$('#drawer [data-close]').forEach(el=>el.addEventListener('click',closeDrawer));
  $('#openSearch').addEventListener('click',openSearch);
  $('#closeSearch').addEventListener('click',closeSearch);
  $('#soverlay').addEventListener('click',e=>{if(e.target.id==='soverlay')closeSearch()});
  $('#soverlay').addEventListener('keydown',trapSearchFocus);
  attachSearch($('#gSearch'),$('#gRes'),closeSearch);
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch()}
    else if(e.key==='Escape'){closeSearch();closeDrawer()}
  });
  document.addEventListener('click',e=>{
    const h=e.target.closest('[data-heart]');
    if(h){
      e.preventDefault();e.stopPropagation();
      toggleFav(h.dataset.heart);
      toast(isFav(h.dataset.heart)?'به علاقه‌مندی‌ها اضافه شد':'از علاقه‌مندی‌ها حذف شد');
      return;
    }
    const cd=e.target.closest('#catDrop');
    if(!cd)$('#catDrop').classList.remove('open');
    else if(e.target.closest('#catDrop>button'))$('#catDrop').classList.toggle('open');
  });
}
