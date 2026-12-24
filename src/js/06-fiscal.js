/* ==================== ارقام سالانهٔ مالی و قوانین ==================== */
/* برای افزودن یا اصلاح یک سال، فقط یک ردیف زیر را تغییر دهید:
   exemption = سقف معافیت ماهانهٔ مالیات حقوق (تومان)
   eidiCap   = سقف قانونی عیدی سالانه (تومان)
   منبع: قانون بودجهٔ همان سال و مصوبهٔ شورای عالی کار */
const FISCAL_YEARS={
  1404:{exemption:24000000,eidiCap:31172904},
  1405:{exemption:40000000,eidiCap:49876650}
};
const FISCAL_LATEST=Math.max(...Object.keys(FISCAL_YEARS).map(Number));
const fiscalYear=jy=>FISCAL_YEARS[jy]||FISCAL_YEARS[FISCAL_LATEST];
const FISCAL_OPTS=()=>Object.keys(FISCAL_YEARS).map(Number).sort((a,b)=>b-a).map(y=>[String(y),'سال '+faD(y)]);
