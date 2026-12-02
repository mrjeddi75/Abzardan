/* ============================================================
   هواشناسی
============================================================ */
const WMO={0:['صاف','sun'],1:['عمدتاً صاف','sun'],2:['نیمه‌ابری','cloud-sun'],3:['ابری','cloud'],45:['مه‌آلود','cloud-fog'],48:['مه یخ‌زده','cloud-fog'],51:['نم‌نم باران','cloud-drizzle'],53:['نم‌نم باران','cloud-drizzle'],55:['نم‌نم شدید باران','cloud-drizzle'],61:['باران سبک','cloud-rain'],63:['باران','cloud-rain'],65:['باران شدید','cloud-rain'],66:['باران یخ‌زده','cloud-rain'],67:['باران یخ‌زده','cloud-rain'],71:['بارش سبک برف','cloud-snow'],73:['برف','cloud-snow'],75:['برف سنگین','cloud-snow'],77:['دانه‌های برف','cloud-snow'],80:['رگبار سبک','cloud-rain'],81:['رگبار باران','cloud-rain'],82:['رگبار شدید','cloud-rain'],85:['رگبار برف','cloud-snow'],86:['رگبار برف سنگین','cloud-snow'],95:['رعد و برق','cloud-lightning'],96:['رعد و برق با تگرگ','cloud-lightning'],99:['رعد و برق با تگرگ','cloud-lightning']};
T('weather','هواشناسی','Weather','آب‌وهوای لحظه‌ای و پیش‌بینی ۷ روزه شهرها با جستجوی فارسی','weather','cloud-sun',['هوا','آب و هوا','هواشناسی','weather','دمای'],function(root,t){
  const QUICK=[['تهران',35.69,51.39],['مشهد',36.30,59.60],['اصفهان',32.65,51.67],['شیراز',29.59,52.58],['تبریز',38.08,46.29]];
  root.innerHTML=`<div class="fade"><div class="panel">
    <div class="field full"><label for="wIn">نام شهر</label><div class="iwrap"><input id="wIn" placeholder="مثلاً رشت، کیش، استانبول…" autocomplete="off"><div class="sresults" data-wres style="top:100%"></div></div></div>
    <div class="chips" style="justify-content:flex-start;margin-top:12px" data-quick>${QUICK.map((q,i)=>`<button class="chip" data-q="${i}">${q[0]}</button>`).join('')}</div>
    <div data-out style="margin-top:16px"></div>
    <p style="margin:12px 2px 0;color:var(--muted);font-size:12.5px">نام شهر یا مختصات آن برای دریافت آب‌وهوا به <span class="host">open-meteo.com</span> فرستاده می‌شود.</p>
  </div></div>`;
  const inp=$('#wIn',root),resBox=$('[data-wres]',root),out=$('[data-out]',root);
  let deb,items=[];
  async function load(lat,lon,label){
    out.innerHTML=`<div style="text-align:center;padding:20px"><div class="spin"></div></div>`;
    try{
      const d=await fetchJSON(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`,'دریافت آب‌وهوا ناموفق بود.');
      const cur=d.current,wc=WMO[cur.weather_code]||['—','cloud'];
      out.innerHTML=`<div class="res ok" style="margin-top:0;text-align:center">
        <div style="font-size:42px;margin-bottom:-4px">${ic(wc[1])}</div>
        <div class="res-body" style="font-size:44px">${fmt(cur.temperature_2m,0)}°</div>
        <div class="sub" style="font-size:14px">${esc(label)} — ${wc[0]} — احساس واقعی ${fmt(cur.apparent_temperature,0)}°</div></div>`+
        kvHTML([['رطوبت',faD(cur.relative_humidity_2m)+'٪'],['سرعت باد',fmt(cur.wind_speed_10m,1)+' km/h'],['وضعیت',wc[0]]])+
        `<table class="tbl"><thead><tr><th>روز</th><th>وضعیت</th><th>کمینه</th><th>بیشینه</th></tr></thead><tbody>`+
        d.daily.time.map((dt,i)=>{
          const w=WMO[d.daily.weather_code[i]]||['—','cloud'];
          const day=i===0?'امروز':WDAYS[new Date(dt+'T12:00').getDay()];
          return `<tr><td>${day}</td><td style="display:flex;align-items:center;gap:6px">${ic(w[1])} ${w[0]}</td><td>${fmt(d.daily.temperature_2m_min[i],0)}°</td><td>${fmt(d.daily.temperature_2m_max[i],0)}°</td></tr>`;
        }).join('')+
        `</tbody></table>`;
    }catch(e){
      out.innerHTML=`<div class="res err"><div class="res-body">دریافت اطلاعات هواشناسی ناموفق بود؛ اتصال اینترنت را بررسی کنید.</div></div>`;
    }
    refreshIcons();
  }
  inp.addEventListener('input',()=>{
    clearTimeout(deb);
    const q=inp.value.trim();
    if(q.length<2){resBox.innerHTML='';return}
    deb=setTimeout(async()=>{
      try{
        const r=await fetchJSON(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=fa&format=json`,'');
        items=r.results||[];
        resBox.innerHTML=items.length?items.map((c,i)=>`<div class="sitem" data-i="${i}"><span class="ticon" style="width:30px;height:30px">${ic('map-pin')}</span><div><b>${esc(c.name)}</b><small>${esc(c.admin1||'')} — ${esc(c.country||'')}</small></div></div>`).join(''):'<div class="snone">شهری یافت نشد.</div>';
        $$('[data-i]',resBox).forEach(el=>el.addEventListener('click',()=>{
          const c=items[+el.dataset.i];
          inp.value=c.name;resBox.innerHTML='';
          load(c.latitude,c.longitude,`${c.name}${c.country?' — '+c.country:''}`);
        }));
        refreshIcons();
      }catch(e){resBox.innerHTML=''}
    },400);
  });
  $$('[data-q]',root).forEach(b=>b.addEventListener('click',()=>{
    const q=QUICK[+b.dataset.q];
    inp.value=q[0];load(q[1],q[2],q[0]);
  }));
  load(35.69,51.39,'تهران');
},{g:'نام شهر را به فارسی یا انگلیسی بنویسید و از پیشنهادها انتخاب کنید؛ داده‌ها از سرویس رایگان Open-Meteo دریافت می‌شود.',x:'جستجوی «رشت» ← دمای فعلی + پیش‌بینی ۷ روزه',faq:[['دقت پیش‌بینی چقدر است؟','داده‌ها از مدل‌های Open-Meteo با آخرین به‌روزرسانی ساعتی دریافت می‌شوند؛ روزهای نخست دقیق‌ترند.']]});
