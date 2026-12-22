/* ==================== موتور جستجو ==================== */
/* تشخیص هوشمند محتوای پیست‌شده در کادر جستجو */
const SMART_PASTE=[
  {re:/^09\d{9}$/,tool:'mobile-operator',field:'mobile',label:'اپراتور و پیش‌شمارهٔ موبایل'},
  {re:/^IR\d{24}$/i,tool:'sheba-check',field:'sheba',label:'اعتبارسنجی شبا'},
  {re:/^\d{24}$/,tool:'sheba-check',field:'sheba',label:'اعتبارسنجی شبا'},
  {re:/^\d{16}$/,tool:'bank-card-check',field:'card',label:'اعتبارسنجی کارت بانکی'},
  {re:/^\d{10}$/,tool:'national-id-check',field:'nid',label:'اعتبارسنجی کد ملی'}
];
function detectSmartPaste(text){
  const base=enD(String(text??''));
  const cands=[base.replace(/[\s\-_]/g,'').trim()];
  const runs=base.match(/IR[\d\s\-]{24,}|\d[\d\s\-]{8,}\d/gi);
  if(runs)for(const x of runs)cands.push(x.replace(/[\s\-_]/g,''));
  for(const c of cands){
    if(!c)continue;
    for(const r of SMART_PASTE){
      if(r.re.test(c))return{tool:r.tool,field:r.field,value:c.toUpperCase(),label:r.label};
    }
  }
  return null;
}
let PENDING_PREFILL=null;
function openToolWithValue(hit){
  PENDING_PREFILL={tool:hit.tool,values:{[hit.field]:hit.value},notify:`${hit.label} از متن پیست‌شده شناسایی شد`};
  const target='/t/'+hit.tool;
  if(location.hash==='#'+target)render(false);else go(target);
}
const FA_LAYOUT={q:'ض',w:'ص',e:'ث',r:'ق',t:'ف',y:'غ',u:'ع',i:'ه',o:'خ',p:'ح','[':'ج',']':'چ',
  a:'ش',s:'س',d:'ی',f:'ب',g:'ل',h:'ا',j:'ت',k:'ن',l:'م',';':'ک',"'":'گ',
  z:'ظ',x:'ط',c:'ز',v:'ر',b:'ذ',n:'د',m:'پ',',':'و','.':'؟'};
const fixLayout=s=>[...s.toLowerCase()].map(c=>FA_LAYOUT[c]??c).join('');
function search(q){
  const n=norm(q);
  if(!n)return[];
  const nn=n.replace(/\s+/g,'');
  const scored=[];
  for(const t of REGISTRY){
    const hay=[[norm(t.title),6],[norm(t.en),5],[norm(CAT(t.cat).name),2],[norm(t.desc),1.5]];
    (t.kw||[]).forEach(k=>hay.push([norm(k),4]));
    let s=0;
    for(const item of hay){
      const h=item[0],w=item[1];
      if(!h)continue;
      if(h.startsWith(n))s=Math.max(s,w*2);
      else if(h.includes(n))s=Math.max(s,w);
      else if(nn&&h.replace(/\s+/g,'').includes(nn))s=Math.max(s,w*.9);
    }
    if(s>0)scored.push([s,t]);
  }
  scored.sort((a,b)=>b[0]-a[0]);
  return scored.slice(0,8).map(x=>x[1]);
}
function smartSearch(q){
  const direct=search(q);
  if(direct.length||!/^[a-zA-Z][a-zA-Z ]*$/.test(q.trim()))return{results:direct,corrected:null};
  const fixed=fixLayout(q);
  const alt=search(fixed);
  return alt.length?{results:alt,corrected:fixed}:{results:direct,corrected:null};
}
function attachSearch(input,box,onPick){
  let sel=-1,cur=[];
  const hl=(txt,q)=>{
    const n=norm(txt),nn=norm(q);
    const i=n.indexOf(nn);
    if(i<0)return esc(txt);
    return esc(txt.slice(0,i))+'<mark>'+esc(txt.slice(i,i+nn.length))+'</mark>'+esc(txt.slice(i+nn.length));
  };
  let correctedQ=null;
  if(box){box.setAttribute('role','listbox');box.setAttribute('aria-label','نتایج جستجو')}
  function renderList(){
    if(!box)return;
    const hintQ=correctedQ;
    const hint=hintQ?`<div class="shint">نتایج برای «${esc(hintQ)}» (تبدیل خودکار صفحه‌کلید)</div>`:'';
    box.innerHTML=cur.length?hint+cur.map((t,i)=>`<a class="sitem ${i===sel?'sel':''}" href="#/t/${t.id}" data-go="${t.id}" role="option" aria-selected="${i===sel}">
      <span class="ticon" style="width:32px;height:32px">${ic(t.icon)}</span>
      <div style="min-width:0"><b>${hintQ?esc(t.title):hl(t.title,input.value)}</b><small>${CAT(t.cat).name} — ${esc(t.en)}</small></div>
      <span class="go">باز کردن ${ic('chevron-left')}</span></a>`).join('')
      :(input.value.trim()?'<div class="snone">ابزاری با این عبارت پیدا نشد. کلمه دیگری امتحان کنید.</div>':'');
    $$('[data-go]',box).forEach(el=>el.addEventListener('click',e=>{
      // کلیک با Ctrl/Meta یا کلیک میانی را به خود لینک بسپار
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.button===1)return;
      e.preventDefault();
      input.value='';box.innerHTML='';
      if(onPick)onPick();
      go('/t/'+el.dataset.go);
    }));
    refreshIcons();
  }
  input.addEventListener('input',()=>{const r=smartSearch(input.value);cur=r.results;correctedQ=r.corrected;sel=cur.length?0:-1;renderList()});
  input.addEventListener('paste',e=>{
    const cd=e.clipboardData||window.clipboardData;
    const text=cd?cd.getData('text'):'';
    const hit=detectSmartPaste(text);
    if(!hit)return;
    e.preventDefault();
    input.value='';if(box)box.innerHTML='';cur=[];sel=-1;
    if(onPick)onPick();
    openToolWithValue(hit);
  });
  input.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(sel+1,cur.length-1);renderList()}
    else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(sel-1,0);renderList()}
    else if(e.key==='Enter'&&sel>=0&&cur[sel]){input.value='';box.innerHTML='';if(onPick)onPick();go('/t/'+cur[sel].id)}
    else if(e.key==='Escape'){input.value='';box.innerHTML=''}
  });
  input.addEventListener('blur',()=>setTimeout(()=>{box.innerHTML=''},180));
}
