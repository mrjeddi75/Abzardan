/* ==================== کارخانه ابزارهای فرم‌محور ==================== */
function fldHTML(f){
  const id='fld'+Math.random().toString(36).slice(2,9);
  let inner;
  if(f.opts){
    inner=`<select data-k="${f.k}" id="${id}">${f.opts.map(o=>`<option value="${esc(o[0])}" ${f.v===o[0]?'selected':''}>${esc(o[1])}</option>`).join('')}</select>`;
  }else if(f.type==='textarea'){
    inner=`<textarea data-k="${f.k}" id="${id}" rows="${f.rows||5}" placeholder="${esc(f.ph||'')}">${esc(f.v??'')}</textarea>`;
  }else{
    inner=`<input data-k="${f.k}" id="${id}" type="${f.type||'text'}" placeholder="${esc(f.ph||'')}" value="${esc(f.v??'')}" autocomplete="off">`;
  }
  return `<div class="field ${f.full||f.type==='textarea'?'full':''}"><label for="${id}">${f.label}</label><div class="iwrap">${inner}${f.unit?`<span class="funit">${f.unit}</span>`:''}</div>${f.hint?`<span class="fhint">${f.hint}</span>`:''}</div>`;
}
function readQueryParams(){
  const q=(location.hash.split('?')[1]||'');
  const out={};
  q.split('&').forEach(pair=>{
    if(!pair)return;
    const i=pair.indexOf('=');
    const k=decodeURIComponent(i<0?pair:pair.slice(0,i));
    let v=i<0?'':pair.slice(i+1);
    try{v=decodeURIComponent(v.replace(/\+/g,' '))}catch(e){}
    out[k]=v;
  });
  return out;
}
function formTool(cfg){
  const mount=function(root,t){
    const F=cfg.fields||[];
    root.innerHTML=`<div class="fade">
      <div class="panel">
        <div class="fgrid">${F.map(fldHTML).join('')}</div>
        ${cfg.extraHTML||''}
        ${cfg.live?'':`<div class="pactions"><button class="btn pri" data-run>${ic(cfg.btnIcon||'zap')} ${cfg.btn||'محاسبه'}</button></div>`}
        <div class="res idle" data-res hidden></div>
      </div>
      ${cfg.history?`<div class="hist" data-hist></div>`:''}
    </div>`;
    const res=$('[data-res]',root);
    function syncUrl(){
      const pairs=[];
      F.forEach(f=>{
        const el=$(`[data-k="${f.k}"]`,root);if(!el)return;
        const z=String(el.value??'');
        if(z!==''||f.opts)pairs.push(encodeURIComponent(f.k)+'='+encodeURIComponent(z));
      });
      const want='#/t/'+t.id+(pairs.length?'?'+pairs.join('&'):'');
      if(location.hash!==want){try{history.replaceState(null,'',want)}catch(e){}}
    }
    function clearUrl(){
      const want='#/t/'+t.id;
      if(location.hash!==want){try{history.replaceState(null,'',want)}catch(e){}}
    }
    const getVals=()=>{
      const o={};
      F.forEach(f=>{const el=$(`[data-k="${f.k}"]`,root);o[f.k]=f.num?pnum(el.value):el.value});
      if(cfg.extraVals)cfg.extraVals(o,root);
      return o;
    };
    function showIdle(){
      res.hidden=false;res.className='res idle';
      res.innerHTML=`<div class="res-body" style="color:var(--muted);font-size:13.5px;font-weight:500">${cfg.idle||'برای دیدن نتیجه، مقادیر را وارد کنید.'}</div>`;
    }
    function run(){
      try{
        const out=cfg.compute(getVals(),root);
        if(!out){showIdle()}
        else{
          res.hidden=false;res.className='res ok';
          const copyVal=out.copy!==undefined&&out.copy!==null?out.copy:stripTags(String(out.html||'')+(out.sub?' '+out.sub:''));
          res.innerHTML=`<div class="res-head"><span>نتیجه</span><div class="res-actions">
            <button class="btn sm ghost" data-copy>${ic('copy')} کپی</button>
            <button class="btn sm ghost" data-print>${ic('printer')} چاپ</button>
            <button class="btn sm ghost" data-link>${ic('link')} لینک نتیجه</button>
            ${out.copy?`<button class="btn sm ghost" data-share>${ic('share-2')} همرسانی</button>`:''}
            ${out.copy?`<button class="btn sm ghost" data-shareimg>${ic('image-down')} تصویر نتیجه</button>`:''}
            <button class="btn sm ghost" data-reset>${ic('rotate-ccw')} بازنشانی</button></div></div>
            <div class="res-body">${out.html}</div>
            ${out.sub?`<div class="sub">${out.sub}</div>`:''}
            ${out.table?`<table class="tbl"><thead><tr>${out.table[0].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${out.table.slice(1).map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`:''}
            ${out.pre?`<pre>${esc(out.pre)}</pre>`:''}
            ${(t.cat==='fin'||cfg.assume)?`<div class="assume-line">${ic('info')} فرض‌ها و نرخ‌ها را خودتان بررسی کنید — ارقام سالانه و قوانین ممکن است تغییر کرده باشند.</div>`:''}`;
          const cb=$('[data-copy]',res);if(cb)cb.addEventListener('click',()=>copyText(copyVal));
          const pb=$('[data-print]',res);if(pb)pb.addEventListener('click',()=>printResult(t.title,res));
          const lkb=$('[data-link]',res);if(lkb)lkb.addEventListener('click',()=>{syncUrl();copyText(location.href,'لینک نتیجه کپی شد')});
          const sb=$('[data-share]',res);if(sb)sb.addEventListener('click',()=>shareText(out.copy));
          const sib=$('[data-shareimg]',res);if(sib)sib.addEventListener('click',()=>shareResultImage(t.title,out.html,out.sub));
          $('[data-reset]',res).addEventListener('click',reset);
          if(cfg.history){
            const hval=out.hist!==undefined?out.hist:(out.copy!==undefined&&out.copy!==null?String(out.copy):null);
            if(hval)addHist(t.id,hval);
          }
        }
      }catch(e){
        res.hidden=false;res.className='res err';
        res.innerHTML=`<div class="res-head"><span style="color:var(--err)">${ic('alert-triangle')} خطا</span></div><div class="res-body">${esc((e&&e.message)||'ورودی نامعتبر است')}</div><div class="res-actions" style="margin-top:10px"><button class="btn sm ghost" data-reset>${ic('rotate-ccw')} بازنشانی</button></div>`;
        $('[data-reset]',res).addEventListener('click',reset);
      }
      refreshIcons();
      if(cfg.history)renderHist();
    }
    function reset(){
      F.forEach(f=>{const el=$(`[data-k="${f.k}"]`,root);if(el)el.value=f.v??''});
      if(cfg.onReset)cfg.onReset(root);
      showIdle();res.hidden=true;clearUrl();
      if(cfg.history)renderHist();
    }
    function renderHist(){
      const box=$('[data-hist]',root);if(!box)return;
      const h=getHist(t.id);
      if(!h.length){box.innerHTML='';return}
      box.innerHTML=`<h3>${ic('history')} تاریخچه (فقط روی همین دستگاه)</h3><ul>${h.map(x=>`<li><span class="mono">${esc(x)}</span><button data-hc aria-label="کپی">${ic('copy')}</button></li>`).join('')}</ul><div class="pactions" style="margin-top:10px"><button class="btn sm danger" data-hclear>${ic('trash-2')} پاک کردن تاریخچه</button></div>`;
      $$('[data-hc]',box).forEach((b,i)=>b.addEventListener('click',()=>copyText(h[i])));
      $('[data-hclear]',box).addEventListener('click',()=>{store.set('hist:'+t.id,[]);renderHist()});
      refreshIcons();
    }
    $$('[data-k]',root).forEach(el=>el.addEventListener('input',()=>{
      if(cfg.onField)cfg.onField(el.dataset.k,el.value,root);
      syncUrl();if(cfg.live)run();
    }));
    const rb=$('[data-run]',root);if(rb)rb.addEventListener('click',()=>{syncUrl();run()});
    const params=readQueryParams();
    const sharedKeys=F.map(f=>f.k).filter(k=>Object.prototype.hasOwnProperty.call(params,k));
    if(sharedKeys.length){
      F.forEach(f=>{
        if(!Object.prototype.hasOwnProperty.call(params,f.k))return;
        const el=$(`[data-k="${f.k}"]`,root);if(!el)return;
        const val=params[f.k];
        if(f.opts&&!f.opts.some(o=>String(o[0])===val))return;
        el.value=val;
        if(cfg.onField)cfg.onField(f.k,val,root);
      });
    }
    if(cfg.live||sharedKeys.length)run();else if(cfg.history)renderHist();
  };
  mount._formTool=true;
  return mount;
}
