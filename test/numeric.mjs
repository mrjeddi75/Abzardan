#!/usr/bin/env node
/* تست عددی: مقدارهای مرجع ابزارهای مالی را روی هسته‌های واقعی برنامه بررسی می‌کند.
   هسته‌ها از src/js/06-fiscal.js خوانده می‌شوند؛ همان‌هایی که ابزارها و چانک فاکتور استفاده می‌کنند. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const root = dirname(fileURLToPath(import.meta.url)) + '/..';
const read = (p) => readFileSync(join(root, p), 'utf8');

const ctx = { console };
vm.createContext(ctx);
vm.runInContext(read('src/js/06-fiscal.js'), ctx);
vm.runInContext(read('src/js/06-astro.js'), ctx);
const {
  calcSalaryTax, calcSeveranceEidi, calcInstallment, calcInvoiceTotals
} = ctx;
const FISCAL_YEARS = vm.runInContext('FISCAL_YEARS', ctx);

let failures = 0;
const ok = (name, condition, detail = '') => {
  if (condition) console.log(`  ✓ ${name}`);
  else { failures += 1; console.error(`  ✗ ${name}${detail ? ` — ${detail}` : ''}`); }
};
const near = (a, b, eps = 0.01) => Math.abs(a - b) <= eps;
const faD = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

console.log('اتصال ابزارها به هسته‌های مشترک');
{
  const html = read('index.html');
  ok('مالیات حقوق از calcSalaryTax استفاده می‌کند', html.includes('calcSalaryTax('));
  ok('سنوات و عیدی از calcSeveranceEidi استفاده می‌کند', html.includes('calcSeveranceEidi('));
  ok('قسط وام از calcInstallment استفاده می‌کند', html.includes('calcInstallment('));
  const chunk = read('src/chunks/invoice.js');
  ok('فاکتور از calcInvoiceTotals استفاده می‌کند', chunk.includes('calcInvoiceTotals('));
}

console.log('سنوات و عیدی');
{
  const r = calcSeveranceEidi({ salary: 15000000, years: 3, months: 0, eidiMonths: 2, workDays: 365, eidiCap: null });
  ok('سنوات ۳ سال با حقوق ۱۵ میلیون = ۴۵ میلیون', near(r.sanavat, 45000000));
  ok('عیدی ۲ ماه با حقوق ۱۵ میلیون = ۳۰ میلیون', near(r.eidi, 30000000));
  ok('جمع سنوات و عیدی = ۷۵ میلیون', near(r.total, 75000000));
  const capped = calcSeveranceEidi({ salary: 15000000, years: 1, months: 0, eidiMonths: 2, workDays: 365, eidiCap: 20000000 });
  ok('سقف عیدی رعایت می‌شود (۲۰ میلیون)', near(capped.eidi, 20000000));
  const partial = calcSeveranceEidi({ salary: 15000000, years: 0, months: 6, eidiMonths: 2, workDays: 300, eidiCap: null });
  ok('نیم‌سال سنوات = ۷٫۵ میلیون', near(partial.sanavat, 7500000));
  ok('عیدی با ۳۰۰ روز کارکرد = ۲۴٬۶۵۷٬۵۳۴٫۲۵', near(partial.eidi, 30000000 * 300 / 365, 0.5));
  const y1405 = calcSeveranceEidi({ salary: 30000000, years: 1, months: 0, eidiMonths: 3, workDays: 365, eidiCap: FISCAL_YEARS[1405].eidiCap });
  ok('سقف عیدی ۱۴۰۵ (۴۹٬۸۷۶٬۶۵۰) عیدی ۹۰ میلیونی را محدود می‌کند', near(y1405.eidi, 49876650));
}

console.log('مالیات حقوق');
{
  ok('حقوق ۳۰ میلیون با معافیت ۲۴ میلیون → مالیات ۶۰۰٬۰۰۰', near(calcSalaryTax(30000000, 24000000).tax, 600000));
  ok('حقوق ۶۰ میلیون با معافیت ۲۴ میلیون → مالیات ۴٬۲۰۰٬۰۰۰ (دو پله)', near(calcSalaryTax(60000000, 24000000).tax, 4200000));
  ok('حقوق ۶۰ میلیون با معافیت ۴۰ میلیون (۱۴۰۵) → مالیات ۲٬۰۰۰٬۰۰۰', near(calcSalaryTax(60000000, 40000000).tax, 2000000));
  ok('حقوق زیر سقف معافیت → مالیات صفر', near(calcSalaryTax(20000000, 24000000).tax, 0));
  ok('حقوق ۱۰۰ میلیون با معافیت ۲۴ میلیون → مالیات ۱۱٬۶۰۰٬۰۰۰', near(calcSalaryTax(100000000, 24000000).tax, 11600000));
  const t = calcSalaryTax(60000000, 24000000);
  ok('حقوق خالص = ۵۵٬۸۰۰٬۰۰۰', near(t.net, 55800000));
  ok('جدول پلکان دو ردیف دارد (۱۰٪ و ۱۵٪)', t.rows.length === 2 && t.rows[0].rate === 10 && t.rows[1].rate === 15);
}

console.log('قسط وام');
{
  const a = calcInstallment(100000000, 20, 24);
  ok('قسط ۱۰۰ میلیون ۲۰٪ ۲۴ ماه ≈ ۵٬۰۸۹٬۵۸۰٫۲۶', near(a.pay, 5089580.264323904, 0.01));
  ok('کل بازپرداخت ≈ ۱۲۲٬۱۴۹٬۹۲۶٫۳۴', near(a.total, 122149926.3437737, 0.5));
  const b = calcInstallment(300000000, 23, 36);
  ok('قسط ۳۰۰ میلیون ۲۳٪ ۳۶ ماه ≈ ۱۱٬۶۱۲٬۹۱۶٫۴۷', near(b.pay, 11612916.466798486, 0.01));
  const z = calcInstallment(100000000, 0, 25);
  ok('نرخ صفر: قسط ۴٬۰۰۰٬۰۰۰ و سود صفر', near(z.pay, 4000000, 0.0001) && near(z.profit, 0, 0.0001));
}

console.log('جمع‌های فاکتور');
{
  const r = calcInvoiceTotals([
    { qty: 2, price: 500000, disc: 100000 },
    { qty: 1, price: 1000000, disc: 0 }
  ], 10);
  ok('جمع ردیف‌ها = ۲٬۰۰۰٬۰۰۰', near(r.subtotal, 2000000));
  ok('تخفیف = ۱۰۰٬۰۰۰', near(r.discount, 100000));
  ok('مبلغ مشمول = ۱٬۹۰۰٬۰۰۰', near(r.taxable, 1900000));
  ok('مالیات ۱۰٪ = ۱۹۰٬۰۰۰', near(r.vat, 190000));
  ok('جمع کل = ۲٬۰۹۰٬۰۰۰', near(r.grand, 2090000));
  ok('جمع هر ردیف درست است (۹۰۰٬۰۰۰ و ۱٬۰۰۰٬۰۰۰)', near(r.lines[0].line, 900000) && near(r.lines[1].line, 1000000));
  const noVat = calcInvoiceTotals([{ qty: 3, price: 250000, disc: 0 }], 0);
  ok('بدون مالیات: جمع کل = ۷۵۰٬۰۰۰', near(noVat.grand, 750000) && near(noVat.vat, 0));
}

console.log('قبض پلکانی برق و گاز');
{
  const { calcTiered } = ctx;
  const el = calcTiered(250, [{ upto: 100, rate: 140 }, { upto: 200, rate: 162 }, { upto: 300, rate: 210 }, { upto: 400, rate: 300 }, { upto: 500, rate: 500 }, { upto: Infinity, rate: 800 }]);
  ok('برق ۲۵۰ کیلووات‌ساعت → ۴۰٬۷۰۰ تومان', near(el.total, 40700));
  ok('سه پله در جدول برق', el.rows.length === 3 && near(el.rows[2].amount, 50));
  const gas = calcTiered(300, [{ upto: 65, rate: 305 }, { upto: 130, rate: 915 }, { upto: 195, rate: 3600 }, { upto: Infinity, rate: 30000 }]);
  ok('گاز ۳۰۰ مترمکعب → ۳٬۴۶۳٬۳۰۰ تومان', near(gas.total, 3463300));
  const zero = calcTiered(0, [{ upto: 100, rate: 140 }]);
  ok('مصرف صفر → هزینهٔ صفر', zero.total === 0 && zero.rows.length === 0);
}

console.log('ماندهٔ مرخصی استحقاقی');
{
  const { calcLeaveBalance } = ctx;
  const a = calcLeaveBalance(26, 365, 0);
  ok('یک سال کامل با سهمیهٔ ۲۶ روز → ۲۶ روز', near(a.accrued, 26));
  const b = calcLeaveBalance(26, 365, 10);
  ok('یک سال با ۱۰ روز استفاده → ۱۶ روز مانده', near(b.remaining, 16));
  const c = calcLeaveBalance(26, 365 * 10, 100);
  ok('ده سال کامل با ۱۰۰ روز استفاده → ۱۶۰ روز مانده', near(c.remaining, 160));
  const d = calcLeaveBalance(26, 182.625, 0);
  ok('نیم‌سال → ۱۳ روز انباشته', near(d.accrued, 13));
}

console.log('واحدهای سنتی و تومان/ریال');
{
  const { convertTraditional } = ctx;
  ok('۱ من = ۳ کیلوگرم', near(convertTraditional(1, 'man', 'kg'), 3));
  ok('۱ خروار = ۳۰۰ کیلوگرم', near(convertTraditional(1, 'kharvar', 'kg'), 300));
  ok('۱ من = ۴۰ سیر', near(convertTraditional(1, 'man', 'sir'), 40));
  ok('۱ سیر = ۷۵ گرم', near(convertTraditional(1, 'sir', 'gram'), 75));
  ok('۱ مثقال = ۴٫۶۰۸۳ گرم', near(convertTraditional(1, 'mesghal', 'gram'), 4.6083));
  ok('۱ قیراط = ۰٫۲ گرم', near(convertTraditional(1, 'ghirat', 'gram'), 0.2));
  ok('۱۰۰٬۰۰۰ تومان = ۱٬۰۰۰٬۰۰۰ ریال', near(convertTraditional(100000, 'toman', 'rial'), 1000000));
  ok('۱٬۰۰۰٬۰۰۰ ریال = ۱۰۰٬۰۰۰ تومان', near(convertTraditional(1000000, 'rial', 'toman'), 100000));
  let threw = false;
  try { convertTraditional(1, 'man', 'toman'); } catch (e) { threw = true; }
  ok('تبدیل وزن به پول خطا می‌دهد', threw);
}

console.log('اوقات شرعی و قبله');
{
  const { prayerTimes, qiblaBearing } = ctx;
  const t = prayerTimes(2026, 12, 21, 35.6892, 51.389);
  ok('تهران ۳۰ آذر: فجر ≈ ۰۵:۴۰', near(t.fajr, 5 + 40 / 60, 0.04));
  ok('تهران ۳۰ آذر: طلوع ≈ ۰۷:۱۰', near(t.sunrise, 7 + 10 / 60, 0.03));
  ok('تهران ۳۰ آذر: ظهر ≈ ۱۲:۰۲', near(t.dhuhr, 12 + 2 / 60, 0.02));
  ok('تهران ۳۰ آذر: عصر ≈ ۱۴:۳۷', near(t.asr, 14 + 37 / 60, 0.03));
  ok('تهران ۳۰ آذر: مغرب ≈ ۱۷:۱۵', near(t.maghrib, 17 + 15 / 60, 0.03));
  ok('تهران ۳۰ آذر: عشا ≈ ۱۸:۰۵', near(t.isha, 18 + 5 / 60, 0.03));
  ok('تهران ۳۰ آذر: نیمه‌شب شرعی ≈ ۲۳:۱۸', near(t.midnight, 23 + 18 / 60, 0.05));
  ok('قبلهٔ تهران ≈ ۲۱۸ درجه', near(qiblaBearing(35.6892, 51.389), 218.4, 0.6));
  ok('قبلهٔ مشهد ≈ ۲۳۴٫۷ درجه', near(qiblaBearing(36.2605, 59.6168), 234.7, 0.6));
  ok('فهرست شهرها حداقل ۳۰ شهر دارد', vm.runInContext('PRAYER_CITIES.length >= 30', ctx));
}

console.log('جدول ارقام سالانه');
{
  ok('سال ۱۴۰۴: معافیت ماهانه ۲۴٬۰۰۰٬۰۰۰ و سقف عیدی ۳۱٬۱۷۲٬۹۰۴',
    FISCAL_YEARS[1404].exemption === 24000000 && FISCAL_YEARS[1404].eidiCap === 31172904);
  ok('سال ۱۴۰۵: معافیت ماهانه ۴۰٬۰۰۰٬۰۰۰ و سقف عیدی ۴۹٬۸۷۶٬۶۵۰',
    FISCAL_YEARS[1405].exemption === 40000000 && FISCAL_YEARS[1405].eidiCap === 49876650);
  ok('ابزار مالیات حقوق سال مالی را از جدول می‌خواند', read('src/js/19-extras-util.js').includes('fiscalYear('));
  ok('ابزار سنوات و عیدی سقف سال را از جدول می‌خواند', read('src/js/19-extras-util.js').includes('FISCAL_YEARS'));
}

if (failures) {
  console.error(`\n${failures} بررسی عددی ناموفق بود.`);
  process.exit(1);
}
console.log('\nهمه بررسی‌های عددی سبز است.');
