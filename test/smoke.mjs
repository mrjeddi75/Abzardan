#!/usr/bin/env node
/* تست دودی: بدون مرورگر و بدون وابستگی.
   بررسی می‌کند که خروجی build سالم و قابل انتشار است. */
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url)) + '/..';
const read = (p) => readFileSync(join(root, p), 'utf8');
const html = read('index.html');
const sw = read('service-worker.js');
const manifest = JSON.parse(read('src/manifest.json'));

let failures = 0;
const ok = (name, condition, detail = '') => {
  if (condition) console.log(`  ✓ ${name}`);
  else {
    failures += 1;
    console.error(`  ✗ ${name}${detail ? ` — ${detail}` : ''}`);
  }
};

console.log('ساختار خروجی');
ok('هیچ جای‌نگهدار پرنشده‌ای نمانده', !/@@[A-Z_]+@@/.test(html));
ok('همه ماژول‌های src در manifest هستند', (() => {
  const listed = new Set(manifest.js);
  const onDisk = readdirSync(join(root, 'src/js')).filter((f) => f.endsWith('.js'));
  const missing = onDisk.filter((f) => !listed.has(f));
  return missing.length === 0;
})());
ok('همه ماژول‌های manifest روی دیسک هستند', (() => {
  const onDisk = new Set(readdirSync(join(root, 'src/js')));
  return manifest.js.every((f) => onDisk.has(f));
})());

console.log('بار اول');
const eagerScriptTags = html.match(/<script[^>]*src="[^"]*"/g) || [];
ok('هیچ اسکریپت بیرونی به‌صورت eager لود نمی‌شود', eagerScriptTags.length === 0, eagerScriptTags.join(', '));
ok('فقط یک بلوک <script> درون‌خطی هست', (html.match(/<script>/g) || []).length === 1);
ok('qrcode.js در بار اول درخواست نمی‌شود', !/^[ \t]*<script src="assets\/js\/qrcode\.js"/m.test(html));

console.log('رجیستری ابزارها');
const tools = [...html.matchAll(/\bT\('([a-z0-9-]+)'/g)].map((m) => m[1]);
ok('حداقل ۹۰ ابزار ثبت شده', tools.length >= 90, `تعداد: ${tools.length}`);
ok('شناسه ابزار تکراری نیست', new Set(tools).size === tools.length);
ok('همه ابزارها شناسه انگلیسی دارند', tools.every((id) => /^[a-z0-9-]+$/.test(id)));

console.log('سرویس‌ورکر');
ok('نسخه کش تعریف شده', /const CACHE_VERSION = 'azardan-v[\d.]+'/.test(sw));
ok('qrcode.js در precache نیست', !sw.includes('qrcode.js'));
ok('پیام SKIP_WAITING مدیریت می‌شود', sw.includes('SKIP_WAITING'));
ok('درخواست‌های سوم‌شخص دست‌نخورده می‌مانند', sw.includes('url.origin !== self.location.origin'));
ok('نسخه کش با package.json هم‌خوان است', (() => {
  const ver = sw.match(/azardan-v([\d.]+)/)[1];
  return JSON.parse(read('package.json')).version === ver;
})());

console.log('حریم خصوصی');
for (const host of ['ipwho.is', 'dns.google', 'open-meteo.com']) {
  ok(`ابزار مربوط به ${host} توضیح حریم خصوصی دارد`, html.includes(host));
}

console.log('دسته‌بندی‌ها');
{
  const catIds = new Set([...html.matchAll(/\{id:'([a-z]+)',name:/g)].map((m) => m[1]));
  const used = new Set([...html.matchAll(/^T\('[a-z0-9-]+',\s*(?:'(?:[^'\\]|\\.)*',\s*){3}'([a-z]+)'/gm)].map((m) => m[1]));
  const unknown = [...used].filter((c) => !catIds.has(c));
  ok('هر ابزار در یک دستهٔ موجود است', unknown.length === 0, unknown.join(', '));
  const empty = [...catIds].filter((c) => !used.has(c));
  ok('هیچ دستهٔ خالی نمانده', empty.length === 0, empty.join(', '));
}

console.log('آزمون‌ها');
{
  const quizTools = {
    'english-level': 25,
    'iq-test': 20,
    'science-quiz': 20,
    'personality-quiz-advanced': 20,
    'creativity-test': 15
  };
  const bankNames = {
    'english-level': 'ENGLISH_Q',
    'iq-test': 'IQ_Q',
    'science-quiz': 'SCIENCE_Q',
    'personality-quiz-advanced': 'PERSONALITY_Q',
    'creativity-test': 'CREATIVITY_Q'
  };
  const toFa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
  const inQuizCat = [...html.matchAll(/^T\('([a-z0-9-]+)',\s*(?:'(?:[^'\\]|\\.)*',\s*){3}'quiz'/gm)].map((m) => m[1]);
  ok('دستهٔ آزمون در کاتالوگ هست', /\{id:'quiz',name:'آزمون',/.test(html));
  ok('پنج آزمون در دستهٔ آزمون ثبت شده‌اند', inQuizCat.length === 5 && Object.keys(quizTools).every((id) => inQuizCat.includes(id)), inQuizCat.join(', '));
  ok('آزمون شخصیت موجود در سرگرمی دست‌نخورده مانده', tools.includes('personality-quiz'));
  const quizChunk = read('src/chunks/quiz.js');
  for (const [id, count] of Object.entries(quizTools)) {
    const line = html.split('\n').find((l) => l.trimStart().startsWith(`T('${id}'`)) || '';
    ok(`${id}: تعداد ${count} سؤال در متن ابزار اعلام شده`, line.includes(toFa(count)));
    const bank = quizChunk.match(new RegExp(`const ${bankNames[id]}\\s*=\\s*\\[([\\s\\S]*?)\\n\\];`));
    const found = bank ? (bank[1].match(/\{ q:/g) || []).length : 0;
    ok(`بانک ${id} دقیقاً ${count} سؤال دارد`, found === count, `یافت شد: ${found}`);
  }
  ok('پاسخنامه پس از نتیجه در موتور آزمون هست', quizChunk.includes('quizKey(') && quizChunk.includes('r.key') && quizChunk.includes('quiz-keybox'));
  ok('همرسانی نتیجه در موتور آزمون هست', html.includes('data-share'));
}

console.log('چانک‌های تنبل');
{
  const chunkMap = manifest.chunks || {};
  const registered = [...html.matchAll(/lazyTool\('([a-z]+)'\)/g)].map((m) => m[1]);
  ok('هر lazyTool به یک چانک شناخته‌شده اشاره می‌کند', registered.every((c) => chunkMap[c]), registered.join(', '));
  ok('چانک فاکتور، تصویر، آزمون، دستورات و سرگرمی ثبت شده‌اند', ['invoice', 'image', 'quiz', 'cmd', 'fun'].every((c) => chunkMap[c]));
  ok('فایل چانک آزمون/دستورات/سرگرمی در assets ساخته شده', ['quiz', 'cmd', 'fun'].every((c) => read(`assets/js/chunk-${c}.js`).length > 1000));
  const lazyIds = new Set([...html.matchAll(/T\('([a-z0-9-]+)'[^\n]*?lazyTool\('/g)].map((m) => m[1]));
  ok('ابزارهای چانکی با mount تنبل ثبت شده‌اند', lazyIds.size >= 6, [...lazyIds].join(', '));
  for (const [name, file] of Object.entries(chunkMap)) {
    const code = read(`src/chunks/${file}`);
    const defined = new Set([...code.matchAll(/__lazyTools\['([a-z0-9-]+)'\]/g)].map((m) => m[1]));
    const tools = [...html.matchAll(/T\('([a-z0-9-]+)'[^\n]*?lazyTool\('([a-z]+)'\)/g)]
      .filter((m) => m[2] === name).map((m) => m[1]);
    const missing = tools.filter((id) => !defined.has(id));
    ok(`چانک ${name}: هر ابزار بدنه دارد`, tools.length > 0 && missing.length === 0, missing.join(', '));
    ok(`چانک ${name}: فایل ساخته شده`, read(`assets/js/chunk-${name}.js`).length > 100);
  }
}

console.log('آیکن‌ها');
{
  const defined = new Set([...html.matchAll(/<symbol id="i-([a-z0-9-]+)"/g)].map((m) => m[1]));
  const js = manifest.js.map((f) => read(`src/js/${f}`)).join('\n');
  const referenced = new Set([...js.matchAll(/\bic\('([a-z0-9-]+)'\)/g)].map((m) => m[1]));
  for (const m of js.matchAll(/\bT\('[^']+',(?:(?:'(?:[^'\\]|\\.)*'),){4}'([a-z0-9-]+)'/g)) referenced.add(m[1]);
  for (const m of js.matchAll(/mkUnit\('[^']+',(?:(?:'(?:[^'\\]|\\.)*'),){3}'([a-z0-9-]+)'/g)) referenced.add(m[1]);
  const missing = [...referenced].filter((n) => !defined.has(n));
  ok('همه آیکن‌های ارجاع‌داده‌شده در sprite تعریف شده‌اند', missing.length === 0, missing.join(', '));
}

console.log('فایل‌های ایستا');
{
  const notFound = read('404.html');
  ok('صفحهٔ ۴۰۴ وجود دارد و به خانه لینک می‌دهد', notFound.includes('ابزاردان') && notFound.includes('۴۰۴'));
  const sitemap = read('sitemap.xml');
  ok('sitemap.xml معتبر و شامل دامنه است', sitemap.includes('<urlset') && sitemap.includes('mrjeddi75.github.io/Abzardan'));
  ok('robots.txt به sitemap اشاره می‌کند', read('robots.txt').includes('Sitemap:'));
}

console.log('آدرس سرویس‌ها');
for (const url of ['https://ipwho.is/', 'https://dns.google/resolve', 'https://api.open-meteo.com/v1/forecast', 'https://geocoding-api.open-meteo.com/v1/search']) {
  ok(`فراخوانی ${url} سالم است`, html.includes(url));
}

if (failures) {
  console.error(`\n${failures} بررسی ناموفق بود.`);
  process.exit(1);
}
console.log('\nهمه بررسی‌ها سبز است.');
