/* ============================================================
   زمان و تاریخ
============================================================ */
/* تعطیلات رسمی ثابت (ماه/روز شمسی) و تعطیلات قمری برای سال‌های ثبت‌شده — مشترک بین تقویم و روزهای کاری */
const HOLIDAY={'1/1':'نوروز','1/2':'عید نوروز','1/3':'عید نوروز','1/4':'عید نوروز','1/12':'روز جمهوری اسلامی','1/13':'روز طبیعت','3/14':'رحلت امام خمینی','3/15':'قیام ۱۵ خرداد','11/22':'پیروزی انقلاب','12/29':'ملی‌شدن صنعت نفت'};
  /* مناسبت‌های قمری تعطیل رسمی — طبق تقویم رسمی کشور؛ فقط برای سال‌های ثبت‌شده */
const LUNAR={1405:{'1/1':'عید فطر','1/2':'تعطیل عید فطر','3/6':'عید قربان','3/14':'عید غدیر و رحلت امام','4/3':'تاسوعا','4/4':'عاشورا','5/13':'اربعین','5/21':'رحلت پیامبر','5/22':'شهادت امام رضا','5/30':'شهادت امام عسکری','6/8':'میلاد پیامبر','8/22':'شهادت حضرت زهرا','10/2':'ولادت امام علی','10/16':'مبعث','11/4':'نیمه شعبان','12/9':'شهادت امام علی','12/19':'عید فطر','12/20':'تعطیل عید فطر'}};

T('jalali-calendar','تقویم شمسی','Jalali Calendar','تقویم ماهانه شمسی با روزهای هفته، جمعه‌ها و مناسبت‌ها','time','calendar-days',['تقویم','شمسی','calendar','ماه'],function(root,t){
  const holOf=(yy,mm,dd)=>{const k=mm+'/'+dd;const a=HOLIDAY[k],b=(LUNAR[yy]||{})[k];return a&&b&&a!==b?a+' / '+b:(b||a||'')};
  const td=todayJ();
  let y=td.jy,m=td.jm;
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="calhead"><button class="btn ghost sm" data-prev>${ic('chevron-right')}</button><b data-title></b><button class="btn ghost sm" data-next>${ic('chevron-left')}</button></div>
    <table class="cal"><thead><tr>${['ش','ی','د','س','چ','پ','ج'].map(d=>`<th>${d}</th>`).join('')}</tr></thead><tbody data-body></tbody></table>
    <p data-info style="font-size:13px;color:var(--muted);margin-top:12px;text-align:center"></p>
    <p data-note style="font-size:12px;color:var(--muted);margin-top:8px;text-align:center"></p>
  </div></div>`;
  function render(){
    $('[data-title]',root).textContent=`${JMONTHS[m-1]} ${faD(y)}`;
    const len=jMonthLen(y,m);
    const g1=toG(y,m,1);
    const start=(new Date(g1.gy,g1.gm-1,g1.gd).getDay()+1)%7;
    let cells='',day=1;
    for(let w=0;w<6;w++){
      cells+='<tr>';
      for(let d=0;d<7;d++){
        const idx=w*7+d;
        if(idx<start||day>len){cells+='<td class="off"></td>';continue}
        const isToday=day===td.jd&&m===td.jm&&y===td.jy;
        const hol=holOf(y,m,day);
        cells+=`<td class="${d===6||hol?'fri':''} ${isToday?'today':''}" data-d="${day}" title="${hol||''}">${faD(day)}${hol?`<small>${hol}</small>`:''}</td>`;
        day++;
      }
      cells+='</tr>';
    }
    $('[data-body]',root).innerHTML=cells;
    $('[data-note]',root).textContent=LUNAR[y]?'':'تعطیلات مذهبی (قمری) فقط برای سال‌هایی که تقویم رسمی‌شان ثبت شده نمایش داده می‌شود.';
    $$('[data-d]',root).forEach(c=>c.addEventListener('click',()=>{
      const d=+c.dataset.d,g=toG(y,m,d);
      $('[data-info]',root).textContent=`${weekdayFaOf(y,m,d)} ${faD(d)} ${JMONTHS[m-1]} ${faD(y)} — میلادی: ${faD(g.gy+'/'+pad2(g.gm)+'/'+pad2(g.gd))}`;
    }));
  }
  $('[data-prev]',root).addEventListener('click',()=>{m--;if(m<1){m=12;y--}render()});
  $('[data-next]',root).addEventListener('click',()=>{m++;if(m>12){m=1;y++}render()});
  render();
},{g:'بین ماه‌ها حرکت کنید و روی هر روز کلیک کنید تا معادل میلادی و روز هفته نمایش داده شود.',x:'مشاهده ماه فروردین و روزهای نوروز'});

T('online-clock','ساعت آنلاین','Online Clock','ساعت زنده با تاریخ شمسی و میلادی و ساعت شهرهای جهان','time','clock',['ساعت','آنلاین','clock','زمان جهانی'],function(root,t){
  const ZONES=[['تهران','Asia/Tehran'],['استانبول','Europe/Istanbul'],['دبی','Asia/Dubai'],['لندن','Europe/London'],['برلین','Europe/Berlin'],['نیویورک','America/New_York'],['توکیو','Asia/Tokyo'],['سیدنی','Australia/Sydney']];
  root.innerHTML=`<div class="fade"><div class="panel" style="text-align:center">
    <svg class="clockface" data-face width="150" height="150" viewBox="0 0 100 100" aria-hidden="true"></svg>
    <div class="clocknum" data-time>--:--<small>:--</small></div>
    <p data-date style="color:var(--muted);font-size:14px;margin-top:6px"></p>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin-top:18px" data-zones></div>
  </div></div>`;
  const face=$('[data-face]',root);
  let ticks='';
  for(let i=0;i<12;i++){
    const a=i*30*Math.PI/180,r1=i%3===0?36:40;
    ticks+=`<line x1="${50+r1*Math.sin(a)}" y1="${50-r1*Math.cos(a)}" x2="${50+43*Math.sin(a)}" y2="${50-43*Math.cos(a)}" stroke="var(--muted)" stroke-width="${i%3===0?2.5:1.2}"/>`;
  }
  face.innerHTML=`<circle cx="50" cy="50" r="46" fill="none" stroke="var(--line)" stroke-width="2"/>${ticks}
    <line data-h x1="50" y1="50" x2="50" y2="28" stroke="var(--ink)" stroke-width="3.4" stroke-linecap="round"/>
    <line data-m x1="50" y1="50" x2="50" y2="18" stroke="var(--acc)" stroke-width="2.4" stroke-linecap="round"/>
    <line data-s x1="50" y1="54" x2="50" y2="14" stroke="var(--acc)" stroke-width="1" opacity=".7"/>
    <circle cx="50" cy="50" r="2.6" fill="var(--acc)"/>`;
  function tick(){
    const now=new Date();
    const h=now.getHours(),m=now.getMinutes(),s=now.getSeconds();
    $('[data-time]',root).innerHTML=`${faD(pad2(h))}:${faD(pad2(m))}<small>:${faD(pad2(s))}</small>`;
    $('[data-h]',face).setAttribute('transform',`rotate(${(h%12)*30+m*.5} 50 50)`);
    $('[data-m]',face).setAttribute('transform',`rotate(${m*6+s*.1} 50 50)`);
    $('[data-s]',face).setAttribute('transform',`rotate(${s*6} 50 50)`);
    const j=todayJ();
    $('[data-date]',root).textContent=`${WDAYS[now.getDay()]} — ${faD(j.jd)} ${JMONTHS[j.jm-1]} ${faD(j.jy)} — ${faD(now.getFullYear()+'/'+pad2(now.getMonth()+1)+'/'+pad2(now.getDate()))}`;
    $('[data-zones]',root).innerHTML=ZONES.map(z=>{
      let tm='—';
      try{tm=new Intl.DateTimeFormat('fa-IR',{hour:'2-digit',minute:'2-digit',timeZone:z[1]}).format(now)}catch(e){}
      return `<div style="border:1px solid var(--line);border-radius:10px;padding:8px"><b style="font-size:15px;display:block">${tm}</b><small style="color:var(--muted);font-size:11px">${z[0]}</small></div>`;
    }).join('');
  }
  tick();setInterval(tick,1000);
},{g:'ساعت و تاریخ به‌صورت زنده به‌روز می‌شوند؛ ساعت هشت شهر مهم جهان هم نمایش داده می‌شود.',x:'تنظیم جلسه بین‌المللی با مشاهده ساعت شهرها'});

T('date-difference','محاسبه اختلاف دو تاریخ','Date Difference','فاصله دقیق دو تاریخ شمسی به سال، ماه، روز و هفته','time','calendar',['اختلاف تاریخ','فاصله دو تاریخ','فاصله زمانی'],formTool({live:true,history:true,
  fields:[
    {k:'a',label:'تاریخ اول (شمسی)',v:'',ph:'۱۴۰۲/۰۱/۰۱'},
    {k:'b',label:'تاریخ دوم (شمسی)',v:'',ph:'۱۴۰۳/۰۶/۱۵'}
  ],
  compute(v){
    const a=parseJ(v.a||''),b=parseJ(v.b||'');
    if(!a||!b)return null;
    let d1=a,d2=b;
    if(j2d(a.jy,a.jm,a.jd)>j2d(b.jy,b.jm,b.jd)){d1=b;d2=a}
    const r=jdiff(d1.jy,d1.jm,d1.jd,d2.jy,d2.jm,d2.jd);
    return{
      html:`${faD(r.y)} سال و ${faD(r.m)} ماه و ${faD(r.d)} روز`,
      copy:`${r.y} سال ${r.m} ماه ${r.d} روز`,
      sub:`کل فاصله: ${fmt(r.total,0)} روز (${faD(Math.floor(r.total/7))} هفته)`,
      table:[['از',fmtJ(d1)],['تا',fmtJ(d2)],['سال',faD(r.y)],['ماه',faD(r.m)],['روز',faD(r.d)],['کل روزها',fmt(r.total,0)]],
      hist:`${v.a} تا ${v.b} = ${r.total} روز`
    };
  }
}),{g:'دو تاریخ شمسی را وارد کنید؛ فاصله دقیق محاسبه می‌شود (ترتیب ورود مهم نیست).',x:'از ۱۴۰۲/۰۱/۰۱ تا ۱۴۰۳/۰۶/۱۵ ← ۱ سال و ۵ ماه'});

T('working-days','روزهای کاری بین دو تاریخ','Working Days Calculator','شمارش روزهای کاری بین دو تاریخ شمسی بدون جمعه‌ها و تعطیلات رسمی ایران','time','calendar',['روز کاری','روزهای کاری','تعطیلات','working days','جمعه'],formTool({live:true,history:true,
  fields:[
    {k:'a',label:'از تاریخ (شمسی)',v:'',ph:'۱۴۰۵/۰۱/۰۱'},
    {k:'b',label:'تا تاریخ (شمسی)',v:'',ph:'۱۴۰۵/۰۳/۳۱',hint:'هر دو تاریخ در شمارش حساب می‌شوند'}
  ],
  compute(v){
    const a=parseJ(v.a||''),b=parseJ(v.b||'');
    if(!a||!b)return null;
    let d1=a,d2=b;
    if(j2d(a.jy,a.jm,a.jd)>j2d(b.jy,b.jm,b.jd)){d1=b;d2=a}
    const start=j2d(d1.jy,d1.jm,d1.jd),end=j2d(d2.jy,d2.jm,d2.jd);
    if(end-start>40000)throw new Error('بازهٔ تاریخ بیش از حد بزرگ است (بیشتر از حدود ۱۱۰ سال).');
    let fridays=0,working=0,missingLunar=false;
    const holList=[];
    for(let t=start;t<=end;t++){
      const j=d2j(t),g=toG(j.jy,j.jm,j.jd);
      const dow=new Date(g.gy,g.gm-1,g.gd).getDay();
      const key=j.jm+'/'+j.jd;
      const fixed=HOLIDAY[key];
      if(!LUNAR[j.jy])missingLunar=true;
      const lunar=(LUNAR[j.jy]||{})[key];
      const name=fixed&&lunar&&fixed!==lunar?fixed+' / '+lunar:(lunar||fixed||'');
      const isFri=dow===5;
      if(isFri)fridays++;
      if(name)holList.push({date:j,name,friday:isFri});
      if(!isFri&&!name)working++;
    }
    const officialHols=holList.filter(h=>!h.friday);
    const total=end-start+1;
    const rows=officialHols.slice(0,40).map(h=>[fmtJ(h.date),h.name]);
    return{
      html:`${faD(working)} روز کاری`,
      copy:`از ${fmtJ(d1)} تا ${fmtJ(d2)}: ${working} روز کاری از ${total} روز`,
      sub:`کل ${faD(total)} روز — ${faD(fridays)} جمعه — ${faD(officialHols.length)} تعطیلات رسمی (غیرجمعه)`+(missingLunar?(LUNAR[1405]?' — تعطیلات قمری فقط برای سال‌های ثبت‌شده (۱۴۰۵) اعمال شد':' — تعطیلات قمری برای این سال‌ها ثبت نشده است'):''),
      table:[['عنوان','تعداد'],['کل روزهای بازه (با احتساب دو سر)',faD(total)],['روزهای کاری',faD(working)],['جمعه‌ها',faD(fridays)],['تعطیلات رسمی غیرجمعه',faD(officialHols.length)]],
      pre:officialHols.length?('تعطیلات رسمی در این بازه:\n'+officialHols.map(h=>`${fmtJ(h.date)} — ${h.name}`).join('\n')+(officialHols.length>40?`\n… و ${officialHols.length-40} مورد دیگر`:'')):'',
      hist:`${v.a} تا ${v.b}: ${working} روز کاری`
    };
  }
}),{g:'دو تاریخ شمسی را وارد کنید؛ جمعه‌ها و تعطیلات رسمی ایران (تعطیلات ثابت مثل نوروز و ۲۲ بهمن و تعطیلات قمری برای سال‌های ثبت‌شده مثل ۱۴۰۵) از شمارش کنار گذاشته می‌شوند. هر دو تاریخ ابتدا و انتها در شمارش هستند؛ اگر روزی جمعه و تعطیل رسمی باشد فقط یک بار (در ستون جمعه‌ها) شمرده می‌شود. برای سال‌هایی که تقویم قمری‌شان در سایت ثبت نشده، فقط تعطیلات ثابت لحاظ می‌شود.',x:'از ۱۴۰۵/۰۱/۰۱ تا ۱۴۰۵/۰۱/۱۳ ← با احتساب تعطیلات نوروز و جمعه‌ها'});

T('prayer-times','اوقات شرعی و قبله','Prayer Times & Qibla','اوقات شرعی شهرهای ایران با محاسبهٔ نجومی در مرورگر، جهت قبله و شمارش معکوس تا اذان بعدی','time','sun',['اوقات شرعی','اذان','قبله','نماز','prayer times','qibla','مواقیت'],function(root,t){
  const cityOpts=PRAYER_CITIES.map((c,i)=>`<option value="${i}"${c.name==='تهران'?' selected':''}>${esc(c.name)}</option>`).join('');
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="fgrid">
      <div class="field full"><label for="ptCity">شهر</label><div class="iwrap"><select id="ptCity">${cityOpts}</select></div></div>
    </div>
    <p class="fhint" data-ptdate style="margin-top:10px"></p>
    <div class="res ok" data-ptres>
      <div class="pt-count"><span data-ptnext>—</span><b data-ptcd>—</b></div>
      <div class="pt-grid" data-ptgrid></div>
      <h3 class="pt-h">جهت قبله</h3>
      <div class="pt-qibla">
        <svg viewBox="0 0 100 100" width="124" height="124" aria-hidden="true">
          <circle cx="50" cy="50" r="44" fill="none" stroke="var(--line)" stroke-width="2"/>
          <text x="50" y="14" text-anchor="middle" font-size="9" fill="var(--muted)">شمال</text>
          <g data-qarrow>
            <line x1="50" y1="52" x2="50" y2="20" stroke="var(--acc)" stroke-width="4" stroke-linecap="round"/>
            <polygon points="50,12 43,26 57,26" fill="var(--acc)"/>
          </g>
          <circle cx="50" cy="52" r="3.5" fill="var(--acc)"/>
        </svg>
        <div>
          <div class="pt-qdeg"><b data-qdeg>—</b> درجه از شمال</div>
          <div class="pt-qdir" data-qdir>—</div>
          <p class="fhint">از جهت شمال، در جهت عقربه‌های ساعت به اندازهٔ زاویهٔ بالا بچرخید.</p>
        </div>
      </div>
      <table class="tbl" data-pttbl><thead><tr><th>رویداد</th><th>ساعت (به وقت تهران)</th></tr></thead><tbody></tbody></table>
    </div>
    <p class="fhint" style="margin-top:10px">روش محاسبه: مؤسسهٔ ژئوفیزیک دانشگاه تهران (فجر ۱۷٫۷°، مغرب ۴٫۵°، عشا ۱۴°، عصر با ضریب ۱) و بدون استفاده از اینترنت. این اوقات نجومی ممکن است چند دقیقه با تقویم رسمی شهر شما تفاوت داشته باشد.</p>
  </div></div>`;
  const citySel=$('#ptCity',root),dateEl=$('[data-ptdate]',root),nextEl=$('[data-ptnext]',root),cdEl=$('[data-ptcd]',root),gridEl=$('[data-ptgrid]',root),tblBody=$('[data-pttbl] tbody',root),qArrow=$('[data-qarrow]',root),qDeg=$('[data-qdeg]',root),qDir=$('[data-qdir]',root);
  const fmtH=h=>{const tm=Math.round(h*60);return faD(pad2(Math.floor(tm/60)%24))+':'+faD(pad2(tm%60))};
  const DIRS=[['شمال','جنوب'],['شمال‌شرق','جنوب‌غرب'],['شرق','غرب'],['جنوب‌شرق','شمال‌غرب'],['جنوب','شمال'],['جنوب‌غرب','شمال‌شرق'],['غرب','شرق'],['شمال‌غرب','جنوب‌شرق']];
  const dirName=q=>{const i=Math.round(((q%360)+360)%360/45)%8;return DIRS[i][0]};
  function tehranNow(){
    try{
      const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).formatToParts(new Date());
      const o={};parts.forEach(p=>{o[p.type]=p.value});
      const h=(+o.hour)%24;
      return{gy:+o.year,gm:+o.month,gd:+o.day,sec:h*3600+(+o.minute)*60+(+o.second)};
    }catch(e){
      const d=new Date();
      return{gy:d.getFullYear(),gm:d.getMonth()+1,gd:d.getDate(),sec:d.getHours()*3600+d.getMinutes()*60+d.getSeconds()};
    }
  }
  function nextDate(gy,gm,gd){
    const d=new Date(Date.UTC(gy,gm-1,gd+1,12));
    return{gy:d.getUTCFullYear(),gm:d.getUTCMonth()+1,gd:d.getUTCDate()};
  }
  const EVENTS=[['fajr','اذان صبح'],['sunrise','طلوع آفتاب'],['dhuhr','اذان ظهر'],['asr','اذان عصر'],['sunset','غروب آفتاب'],['maghrib','اذان مغرب'],['isha','اذان عشا'],['midnight','نیمه‌شب شرعی']];
  const ADHAN=[['fajr','اذان صبح'],['dhuhr','اذان ظهر'],['asr','اذان عصر'],['maghrib','اذان مغرب'],['isha','اذان عشا']];
  let lastKey='';
  function renderAll(force){
    const now=tehranNow();
    const key=now.gy+'-'+now.gm+'-'+now.gd+'-'+now.sec;
    const city=PRAYER_CITIES[+citySel.value]||PRAYER_CITIES[0];
    if(force||!lastKey||lastKey.split('-').slice(0,3).join('-')!==key.split('-').slice(0,3).join('-')){
      const tm=prayerTimes(now.gy,now.gm,now.gd,city.lat,city.lng);
      const nd=nextDate(now.gy,now.gm,now.gd);
      const tmN=prayerTimes(nd.gy,nd.gm,nd.gd,city.lat,city.lng);
      const j=toJ(now.gy,now.gm,now.gd);
      dateEl.textContent=`${city.name} — ${weekdayFaOf(j.jy,j.jm,j.jd)} ${faD(j.jd)} ${JMONTHS[j.jm-1]} ${faD(j.jy)} (${faD(now.gy+'/'+pad2(now.gm)+'/'+pad2(now.gd))})`;
      const q=qiblaBearing(city.lat,city.lng);
      qDeg.textContent=faD(Math.round(q))+'°';
      qDir.textContent='جهت قبله: '+dirName(q);
      qArrow.setAttribute('transform',`rotate(${q.toFixed(1)} 50 52)`);
      // find next adhan
      const nowSec=now.sec;
      let next=ADHAN.find(a=>tm[a[0]]*3600>nowSec),diffSec,nextKey,nextLabel;
      if(next){nextKey=next[0];nextLabel=next[1];diffSec=Math.round(next[2]*3600-nowSec)}
      else{nextKey='fajr';nextLabel='اذان صبح فردا';diffSec=Math.round((24*3600-nowSec)+tmN.fajr*3600)}
      renderDynamic(nextKey,nextLabel,diffSec,tm);
      lastKey=key;
      root._pt={tm,tmN,city,now,nextKey,nextLabel};
      renderStatic(tm,nextKey);
    }else{
      const p=root._pt;
      if(!p)return;
      const nowSec=now.sec;let diffSec,label=root._pt.nextLabel,nextKey=root._pt.nextKey;
      const list=ADHAN.map(a=>[a[0],a[1],p.tm[a[0]]]);
      const hit=list.find(a=>a[2]*3600>nowSec);
      if(!hit&&nowSec>=p.tm.isha*3600){nextKey='fajr';label='اذان صبح فردا';diffSec=Math.round((24*3600-nowSec)+p.tmN.fajr*3600)}
      else if(hit){nextKey=hit[0];label=hit[1];diffSec=Math.round(hit[2]*3600-nowSec)}
      else{const f=list.find(a=>a[2]*3600>nowSec);if(f){nextKey=f[0];label=f[1];diffSec=Math.round(f[2]*3600-nowSec)}else diffSec=0}
      renderDynamic(nextKey,label,diffSec,p.tm);
      if(nextKey!==p.nextKey){p.nextKey=nextKey;p.nextLabel=label;renderStatic(p.tm,nextKey)}
    }
  }
  function renderDynamic(nextKey,label,diffSec,tm){
    nextEl.textContent=label?('تا '+label):'اذان بعدی';
    const s=Math.max(0,diffSec);
    cdEl.textContent=`${faD(pad2(Math.floor(s/3600)))}:${faD(pad2(Math.floor(s%3600/60)))}:${faD(pad2(s%60))}`;
  }
  function renderStatic(tm,nextKey){
    gridEl.innerHTML=ADHAN.map(a=>`<div class="pt-card ${a[0]===nextKey?'pt-next':''}"><small>${a[1]}</small><b>${fmtH(tm[a[0]])}</b></div>`).join('');
    tblBody.innerHTML=EVENTS.map(e=>`<tr class="${e[0]===nextKey?'pt-next':''}"><td>${e[1]}</td><td class="host" style="text-align:start">${fmtH(tm[e[0]])}</td></tr>`).join('');
  }
  citySel.addEventListener('change',()=>renderAll(true));
  renderAll(true);
  const timer=setInterval(()=>{
    if(!document.body.contains(root)){clearInterval(timer);return}
    renderAll(false);
  },1000);
},{g:'شهر خود را انتخاب کنید؛ اذان صبح، طلوع، ظهر، عصر، غروب، مغرب، عشا و نیمه‌شب شرعی، زاویهٔ قبله و شمارش معکوس زنده تا اذان بعدی نمایش داده می‌شود. همهٔ محاسبات با روش نجومی مؤسسهٔ ژئوفیزیک دانشگاه تهران (فجر ۱۷٫۷ درجه، مغرب ۴٫۵ درجه، عشا ۱۴ درجه) در مرورگر شما و بدون تماس با هیچ سروری انجام می‌شود.',x:'تهران ۳۰ آذر ۱۴۰۵ ← اذان صبح ۰۵:۴۰، ظهر ۱۲:۰۲، مغرب ۱۷:۱۵ و قبله ۲۱۸ درجه'});
