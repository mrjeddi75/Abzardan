#!/usr/bin/env node
/* ساخت index.html از src/
   - CSS و JS را از src/manifest.json به همان ترتیبی که آمده کنار هم می‌گذارد
   - همه‌چیز داخل همان یک فایل می‌ماند؛ خروجی از نظر بایت همان ساختار قبلی است
   اجرا: node build.mjs        (index.html را می‌نویسد)
         node build.mjs --check (فقط بررسی می‌کند فایل ریشه با src هم‌خوان است) */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const check = process.argv.includes('--check');

const read = (p) => readFileSync(join(root, p), 'utf8');
const manifest = JSON.parse(read('src/manifest.json'));

const template = read('src/index.template.html');

const appJs = manifest.js.map((file) => read(`src/js/${file}`)).join('\n');
const fontsCss = read(`src/styles/${manifest.css.fonts}`);
const appCss = read(`src/styles/${manifest.css.app}`);

for (const token of ['@@FONTS@@', '@@APP_CSS@@', '@@APP_JS@@']) {
  if (!template.includes(token)) {
    console.error(`قالب src/index.template.html جای‌نگهدار ${token} را ندارد.`);
    process.exit(2);
  }
}

const output = template
  .replace('@@FONTS@@', () => fontsCss)
  .replace('@@APP_CSS@@', () => appCss)
  .replace('@@APP_JS@@', () => appJs);

if (/@@[A-Z_]+@@/.test(output)) {
  console.error('جای‌نگهدار پرنشده در خروجی ماند.');
  process.exit(2);
}

if (check) {
  let current = '';
  try {
    current = read('index.html');
  } catch {
    console.error('index.html پیدا نشد؛ اول node build.mjs را اجرا کنید.');
    process.exit(1);
  }
  if (current !== output) {
    console.error('index.html با src/ هم‌خوان نیست؛ node build.mjs را اجرا کنید.');
    process.exit(1);
  }
  console.log('index.html با src/ هم‌خوان است.');
  process.exit(0);
}

writeFileSync(join(root, 'index.html'), output);

const kb = (s) => (Buffer.byteLength(s, 'utf8') / 1024).toFixed(1);

// چانک‌های تنبل: هر فایل جدا منتشر می‌شود و فقط هنگام باز شدن ابزار دانلود می‌شود
const chunkSizes = [];
for (const [name, file] of Object.entries(manifest.chunks || {})) {
  const code = read(`src/chunks/${file}`);
  mkdirSync(join(root, 'assets/js'), { recursive: true });
  writeFileSync(join(root, `assets/js/chunk-${name}.js`), code);
  chunkSizes.push(`${name}: ${kb(code)}KB`);
}
console.log(
  `index.html نوشته شد — ${manifest.js.length} ماژول JS، ${kb(output)} کیلوبایت` +
    ` (CSS: ${kb(fontsCss + appCss)}KB، JS: ${kb(appJs)}KB` +
    (chunkSizes.length ? `، چانک‌ها ${chunkSizes.join(' / ')}` : '') +
    `)`
);
