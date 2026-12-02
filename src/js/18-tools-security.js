/* ============================================================
   امنیت
============================================================ */
T('password-generator','تولید رمز عبور','Password Generator','ساخت رمز عبور امن و تصادفی با کنترل طول و نوع کاراکترها','sec','key',['رمز عبور','پسورد','password','تولید رمز'],function(root,t){
  const sets={l:'abcdefghijkmnopqrstuvwxyz',L:'ABCDEFGHJKLMNPQRSTUVWXYZ',d:'23456789',s:'!@#$%^&*()-_=+[]{};:,.?/'};
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="field full"><label for="pwLen">طول رمز: <b data-lv>16</b> کاراکتر</label><input type="range" class="range" id="pwLen" min="6" max="64" value="16"></div>
    <div class="checkrow">
      <label><input type="checkbox" data-set="L" checked>حروف بزرگ (A-Z)</label>
      <label><input type="checkbox" data-set="l" checked>حروف کوچک (a-z)</label>
      <label><input type="checkbox" data-set="d" checked>اعداد (0-9)</label>
      <label><input type="checkbox" data-set="s">نمادها (!@#)</label></div>
    <div class="res ok" data-res style="margin-top:18px"></div>
    <div class="pactions"><button class="btn pri" data-run>${ic('refresh-cw')} تولید رمز جدید</button></div>
  </div></div>`;
  const res=$('[data-res]',root),lenIn=$('#pwLen',root);
  let currentPw='';
  function gen(){
    const len=+lenIn.value;
    $('[data-lv]',root).textContent=faD(len);
    const on=Object.keys(sets).filter(k=>$(`[data-set="${k}"]`,root).checked);
    if(!on.length){res.className='res err';res.innerHTML='<div class="res-body">حداقل یک نوع کاراکتر را انتخاب کنید.</div>';return}
    const pool=on.map(k=>sets[k]).join('');
    const chars=[];
    if(len>=on.length)on.forEach(k=>chars.push(sets[k][secureInt(sets[k].length)]));
    while(chars.length<len)chars.push(pool[secureInt(pool.length)]);
    for(let i=chars.length-1;i>0;i--){const j=secureInt(i+1);[chars[i],chars[j]]=[chars[j],chars[i]]}
    let pw=chars.join('');
    currentPw=pw;
    const bits=Math.round(len*Math.log2(pool.length));
    const grade=bits<40?['ضعیف','var(--err)']:(bits<60?['متوسط','var(--warn)']:(bits<90?['قوی','var(--acc)']:['بسیار قوی','var(--acc)']));
    const seconds=Math.pow(2,bits-1)/1e10;
    const crack=seconds<1?'لحظه‌ای':(seconds<3600?fmt(seconds/60,0)+' دقیقه':(seconds<3.15e7?fmt(seconds/86400,0)+' روز':(seconds<3.15e10?fmt(seconds/3.15e7,0)+' سال':'میلیون‌ها سال')));
    res.className='res ok';
    res.innerHTML=`<div class="res-head"><span>رمز شما — ${grade[0]}</span><div class="res-actions">
      <button class="btn sm ghost" data-copy>${ic('copy')} کپی</button></div></div>
      <div class="res-body" style="direction:ltr;font-family:var(--mono);font-size:18px;word-break:break-all">${esc(pw)}</div>
      <div class="sub">آنتراپی: ~${faD(bits)} بیت — زمان حدس تقریبی: ${crack}</div>`;
    $('[data-copy]',res).addEventListener('click',()=>copyText(currentPw,'رمز در حافظه کپی شد'));
    refreshIcons();
  }
  $$('input',root).forEach(i=>i.addEventListener('input',gen));
  $('[data-run]',root).addEventListener('click',gen);
  gen();
},{g:'طول و انواع کاراکتر را انتخاب کنید؛ رمز با تولید اعداد تصادفی امن مرورگر ساخته و فقط روی صفحه شما نمایش داده می‌شود.',x:'رمز ۲۰ کاراکتری با نمادها ← بیش از ۱۲۰ بیت آنتراپی',faq:[['آیا رمز به جایی ارسال می‌شود؟','خیر؛ تولید کاملاً در مرورگر با crypto.getRandomValues انجام می‌شود.'],['چه طولی مناسب است؟','۱۶ کاراکتر با ترکیب حروف، اعداد و نماد برای بیشتر کاربردها بسیار قوی است.']]});

T('password-strength','بررسی قدرت رمز','Password Strength','تحلیل امنیت رمز عبور: آنتراپی، نقاط ضعف و زمان حدس','sec','shield',['قدرت رمز','امنیت پسورد','password strength','تحلیل رمز'],formTool({live:true,
  fields:[{k:'pw',label:'رمز عبور',v:'',full:true,hint:'این ابزار کاملاً آفلاین کار می‌کند؛ رمز شما به هیچ‌جا ارسال نمی‌شود.'}],
  compute(v){
    const p=v.pw||'';
    if(!p)return null;
    let pool=0;
    if(/[a-z]/.test(p))pool+=26;
    if(/[A-Z]/.test(p))pool+=26;
    if(/\d/.test(p))pool+=10;
    if(/[^a-zA-Z0-9]/.test(p))pool+=33;
    let bits=Math.round(p.length*Math.log2(Math.max(pool,2)));
    const issues=[];
    if(p.length<8)issues.push('طول کمتر از ۸ کاراکتر');
    if(!/[A-Z]/.test(p))issues.push('فاقد حرف بزرگ');
    if(!/\d/.test(p))issues.push('فاقد عدد');
    if(!/[^a-zA-Z0-9]/.test(p))issues.push('فاقد نماد');
    if(/^(.)\1+$/.test(p))issues.push('کاراکتر تکراری');
    if(/(1234|abcd|qwer|password|admin|1111|0000|0912|0911|ایران)/i.test(p))issues.push('شامل الگوی رایج و قابل حدس');
    const grade=bits<40?['ضعیف','var(--err)']:(bits<60?['متوسط','var(--warn)']:(bits<90?['قوی','var(--acc)']:['بسیار قوی','var(--acc)']));
    const seconds=Math.pow(2,bits-1)/1e10;
    const crack=seconds<1?'لحظه‌ای':(seconds<3600?fmt(seconds/60,0)+' دقیقه':(seconds<86400*365?fmt(seconds/86400,0)+' روز':(seconds<3.15e9?fmt(seconds/3.15e7,0)+' سال':'قرن‌ها')));
    return{
      html:`<span style="color:${grade[1]}">${grade[0]}</span> <span style="font-size:15px;color:var(--muted);font-weight:500">(~${faD(bits)} بیت آنتراپی)</span>`,
      sub:issues.length?`نکات بهبود: ${issues.join('، ')}`:'این رمز ویژگی‌های خوبی دارد.',
      table:[['طول',faD(p.length)],['تنوع کاراکتر',faD(pool)+' نوع'],['زمان حدس تقریبی',crack],['مشکلات',issues.length?faD(issues.length)+' مورد':'ندارد']],
      hist:`تحلیل رمز ${p.length} کاراکتری`
    };
  }
}),{g:'رمز را وارد کنید؛ آنتراپی، نقاط ضعف و زمان حدس تقریبی زنده محاسبه می‌شود — بدون هیچ ارسال داده.',x:'«abc123» ← ضعیف؛ «K9#mV2$xLp» ← قوی'});

T('text-encrypt','رمزگذاری متن','Text Encryption','رمزگذاری/رمزگشایی متن با AES-256 — کاملاً سمت کلاینت','sec','lock',['رمزنگاری','رمزگذاری','encrypt','aes','امنیت متن'],function(root,t){
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="tabs"><button class="on" data-m="e">رمزگذاری</button><button data-m="d">رمزگشایی</button></div>
    <div class="field full"><label for="teIn">متن</label><div class="iwrap"><textarea id="teIn" rows="4" placeholder="متن…"></textarea></div></div>
    <div class="field full"><label for="teP">عبارت عبور</label><div class="iwrap"><input id="teP" type="password" placeholder="کلید رمزنگاری…"></div></div>
    <div class="pactions"><button class="btn pri" data-run>${ic('lock')} اجرا</button></div>
    <div class="res idle" data-res hidden></div>
  </div></div>`;
  let mode='e';
  const res=$('[data-res]',root);
  $$('[data-m]',root).forEach(b=>b.addEventListener('click',()=>{
    mode=b.dataset.m;
    $$('[data-m]',root).forEach(x=>x.classList.toggle('on',x===b));
  }));
  const derive=async(pass,salt)=>{
    const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  };
  $('[data-run]',root).addEventListener('click',async()=>{
    const txt=$('#teIn',root).value,pass=$('#teP',root).value;
    if(!txt||!pass){res.hidden=false;res.className='res err';res.innerHTML='<div class="res-body">متن و عبارت عبور را وارد کنید.</div>';return}
    try{
      if(mode==='e'){
        const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
        const key=await derive(pass,salt);
        const c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(txt)));
        const out='abz1.'+b64e(salt)+'.'+b64e(iv)+'.'+b64e(c);
        res.hidden=false;res.className='res ok';
        res.innerHTML=`<div class="res-head"><span>متن رمزشده (AES-256-GCM)</span><div class="res-actions"><button class="btn sm ghost" data-copy>${ic('copy')} کپی</button></div></div><pre>${esc(out)}</pre>`;
        $('[data-copy]',res).addEventListener('click',()=>copyText(out));
      }else{
        const parts=txt.trim().split('.');
        if(parts.length!==4||parts[0]!=='abz1')throw new Error('قالب');
        const key=await derive(pass,b64d(parts[1]));
        const dec=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64d(parts[2])},key,b64d(parts[3]));
        const out=new TextDecoder().decode(dec);
        res.hidden=false;res.className='res ok';
        res.innerHTML=`<div class="res-head"><span>متن رمزگشایی‌شده</span><div class="res-actions"><button class="btn sm ghost" data-copy>${ic('copy')} کپی</button></div></div><pre style="font-family:Vazirmatn">${esc(out)}</pre>`;
        $('[data-copy]',res).addEventListener('click',()=>copyText(out));
      }
    }catch(e){
      res.hidden=false;res.className='res err';
      res.innerHTML=`<div class="res-body">${mode==='d'?'رمزگشایی ناموفق بود؛ عبارت عبور یا متن ورودی اشتباه است.':'رمزگذاری ناموفق بود.'}</div>`;
    }
    refreshIcons();
  });
},{g:'متن و عبارت عبور را وارد کنید؛ خروجی با AES-256-GCM و مشتق‌کلید PBKDF2 رمز می‌شود. برای رمزگشایی، همان عبارت لازم است.',x:'رمزگذاری یادداشت شخصی و ارسال امن آن',faq:[['آیا داده‌ها امن هستند؟','بله؛ کل فرایند رمزنگاری با Web Crypto API در مرورگر شما انجام می‌شود و هیچ داده‌ای ارسال نمی‌گردد.'],['اگر عبارت عبور را فراموش کنم؟','متن قابل بازیابی نیست — این ماهیت رمزنگاری واقعی است.']]});

T('random-string','تولید رشته تصادفی','Random String','تولید رشته‌ها و توکن‌های تصادفی امن','sec','shuffle',['رشته تصادفی','random string','توکن','کد تصادفی'],formTool({
  fields:[
    {k:'len',label:'طول',v:'16',num:true},
    {k:'sets',label:'مجموعه کاراکترها',opts:[['lud','حروف + اعداد'],['luds','حروف + اعداد + نماد'],['l','فقط حروف'],['d','فقط اعداد (PIN)']]},
    {k:'n',label:'تعداد',v:'3',num:true}
  ],
  live:false,btn:'تولید',btnIcon:'sparkles',
  compute(v){
    const L=Math.max(1,Math.min(256,v.len??16)),N=Math.max(1,Math.min(50,v.n??1));
    const P={l:'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',u:'0123456789',d:'!@#$%^&*()-_=+'};
    const pool={lud:P.l+P.u,luds:P.l+P.u+P.d,l:P.l,d:P.u}[v.sets]||P.l+P.u;
    const out=[];
    for(let i=0;i<N;i++){
      let str='';for(let k=0;k<L;k++)str+=pool[secureInt(pool.length)];
      out.push(str);
    }
    const bits=Math.round(L*Math.log2(pool.length));
    return{html:`${faD(N)} رشته تولید شد`,pre:out.join('\n'),copy:out.join('\n'),sub:`آنتراپی هر رشته: ~${faD(bits)} بیت`,hist:`تولید ${N} رشته ${L} کاراکتری`};
  }
}),{g:'طول، مجموعه و تعداد را مشخص کنید؛ تولید با اعداد تصادفی امن انجام می‌شود.',x:'توکن ۳۲ کاراکتری برای وب‌هوک'});
