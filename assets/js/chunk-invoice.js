/* فاکتور فروش — بدنهای که فقط هنگام باز کردن ابزار دانلود میشود */
window.__lazyTools = window.__lazyTools || {};

const ids = ['iv2SellerName', 'iv2SellerId', 'iv2SellerPhone', 'iv2SellerAddr', 'iv2SellerPostal',
  'iv2ClientName', 'iv2ClientId', 'iv2ClientPhone', 'iv2ClientAddr', 'iv2ClientPostal',
  'iv2Num', 'iv2Date', 'iv2Pay', 'iv2Vat', 'iv2Notes'];

window.__lazyTools['invoice-generator'] = function (root, t) {
  const UNITS = ['عدد', 'خدمات', 'ساعت', 'روز', 'متر', 'متر مربع', 'کیلوگرم', 'لیتر', 'بسته', 'دستگاه'];
  const PAY = ['نقدی', 'کارت به کارت', 'چک', 'اعتباری'];

  root.innerHTML = `<div class="fade">
    <div class="panel" data-form>
      <div class="inv2-bar">
        <div class="seg" role="tablist" aria-label="اندازه کاغذ">
          <button type="button" role="tab" class="on" data-size="a4" aria-selected="true">A4</button>
          <button type="button" role="tab" data-size="a5" aria-selected="false">A5</button>
        </div>
        <button type="button" class="btn pri" data-print>${ic('printer')} چاپ / ذخیره PDF</button>
      </div>

      <div class="dsec">فروشنده (صادرکننده)</div>
      <div class="fgrid">
        <div class="field full"><label for="iv2SellerName">نام شرکت یا شخص</label><div class="iwrap"><input id="iv2SellerName" placeholder="مثلاً فروشگاه نمونه"></div></div>
        <div class="field"><label for="iv2SellerId">شناسه ملی / کد اقتصادی</label><div class="iwrap"><input id="iv2SellerId" inputmode="numeric" placeholder="۱۴۰۰۱۲۳۴۵۶۷"></div></div>
        <div class="field"><label for="iv2SellerPhone">تلفن</label><div class="iwrap"><input id="iv2SellerPhone" inputmode="tel" placeholder="۰۲۱-۱۲۳۴۵۶۷۸"></div></div>
        <div class="field full"><label for="iv2SellerAddr">نشانی</label><div class="iwrap"><input id="iv2SellerAddr" placeholder="نشانی کامل فروشنده"></div></div>
        <div class="field"><label for="iv2SellerPostal">کد پستی</label><div class="iwrap"><input id="iv2SellerPostal" inputmode="numeric" placeholder="۱۲۳۴۵۶۷۸۹۰"></div></div>
      </div>

      <div class="dsec">خریدار</div>
      <div class="fgrid">
        <div class="field full"><label for="iv2ClientName">نام شرکت یا شخص</label><div class="iwrap"><input id="iv2ClientName" placeholder="نام خریدار"></div></div>
        <div class="field"><label for="iv2ClientId">شناسه ملی / کد ملی</label><div class="iwrap"><input id="iv2ClientId" inputmode="numeric" placeholder="۰۰۱۲۳۴۵۶۷۸"></div></div>
        <div class="field"><label for="iv2ClientPhone">تلفن</label><div class="iwrap"><input id="iv2ClientPhone" inputmode="tel" placeholder="۰۹۱۲۱۲۳۴۵۶۷"></div></div>
        <div class="field full"><label for="iv2ClientAddr">نشانی</label><div class="iwrap"><input id="iv2ClientAddr" placeholder="نشانی کامل خریدار"></div></div>
        <div class="field"><label for="iv2ClientPostal">کد پستی</label><div class="iwrap"><input id="iv2ClientPostal" inputmode="numeric" placeholder="۱۲۳۴۵۶۷۸۹۰"></div></div>
      </div>

      <div class="dsec">مشخصات فاکتور</div>
      <div class="fgrid">
        <div class="field"><label for="iv2Num">شماره فاکتور</label><div class="iwrap"><input id="iv2Num" placeholder="۱۰۰۱"></div></div>
        <div class="field"><label for="iv2Date">تاریخ</label><div class="iwrap"><input id="iv2Date" placeholder="۱۴۰۵/۰۹/۱۲"></div></div>
        <div class="field"><label for="iv2Pay">روش پرداخت</label><div class="iwrap"><select id="iv2Pay">${PAY.map((p) => `<option>${p}</option>`).join('')}</select></div></div>
      </div>

      <div class="dsec">اقلام</div>
      <div data-rows></div>
      <div class="pactions"><button type="button" class="btn ghost sm" data-addrow>${ic('plus')} افزودن ردیف</button></div>

      <div class="dsec">مالیات و توضیحات</div>
      <div class="fgrid">
        <div class="field"><label for="iv2Vat">مالیات بر ارزش افزوده</label><div class="iwrap"><input id="iv2Vat" inputmode="decimal" value="10"><span class="funit">٪</span></div></div>
        <div class="field full"><label for="iv2Notes">توضیحات و شرایط</label><div class="iwrap"><textarea id="iv2Notes" rows="2" placeholder="مثلاً: تسویه تا پایان ماه، کالای فروخته‌شده قابل بازگشت نیست…"></textarea></div></div>
      </div>
    </div>

    <div class="inv2-wrap">
      <div class="inv2-sheet" data-invoice>
        <header class="inv2-head">
          <div class="inv2-brand">
            <div class="inv2-logo" data-seller-initial>ف</div>
            <div><b data-seller-name>نام فروشنده</b><span data-seller-meta>شناسه ملی: —</span></div>
          </div>
          <div class="inv2-title">
            <h2>فاکتور فروش</h2>
            <table class="inv2-meta"><tbody>
              <tr><th>شماره</th><td data-num>—</td></tr>
              <tr><th>تاریخ</th><td data-date>—</td></tr>
              <tr><th>روش پرداخت</th><td data-pay>—</td></tr>
            </tbody></table>
          </div>
        </header>

        <section class="inv2-parties">
          <div class="inv2-party"><h4>فروشنده</h4>
            <p class="inv2-pname" data-seller-title>—</p>
            <p data-seller-id></p><p data-seller-addr></p><p data-seller-contact></p></div>
          <div class="inv2-party"><h4>خریدار</h4>
            <p class="inv2-pname" data-client-title>—</p>
            <p data-client-id></p><p data-client-addr></p><p data-client-contact></p></div>
        </section>

        <table class="inv2-table">
          <thead><tr>
            <th class="c-no">ردیف</th><th class="c-desc">شرح کالا / خدمات</th>
            <th class="c-qty">تعداد</th><th class="c-unit">واحد</th>
            <th class="c-price">مبلغ واحد</th><th class="c-disc">تخفیف</th><th class="c-sum">مبلغ کل</th>
          </tr></thead>
          <tbody data-outrows></tbody>
        </table>

        <section class="inv2-bottom">
          <div class="inv2-words"><b>مبلغ به حروف:</b> <span data-words>—</span></div>
          <table class="inv2-totals"><tbody>
            <tr><th>جمع اقلام</th><td data-subtotal>۰</td></tr>
            <tr><th>تخفیف</th><td data-discount>۰</td></tr>
            <tr><th>مبلغ مشمول مالیات</th><td data-taxable>۰</td></tr>
            <tr><th data-vat-label>مالیات بر ارزش افزوده (۱۰٪)</th><td data-vat>۰</td></tr>
            <tr class="inv2-grand"><th>مبلغ قابل پرداخت</th><td data-grand>۰</td></tr>
          </tbody></table>
        </section>

        <p class="inv2-notes" data-notes hidden></p>

        <div class="inv2-foot">
          <div class="inv2-sign"><span>مهر و امضای فروشنده</span></div>
          <div class="inv2-sign"><span>امضای خریدار</span></div>
        </div>
        <p class="inv2-credit">صادرشده با ابزاردان — ebzardan.ir</p>
      </div>
    </div>
    <p class="assume-line">${ic('info')} فرض‌ها و نرخ‌های مالیاتی را خودتان بررسی کنید — نرخ ارزش افزوده و ارقام سالانه ممکن است تغییر کرده باشند.</p>
  </div>`;

  /* ---------- ردیف‌ها ---------- */
  let rows = [
    { name: '', qty: '1', unit: 'عدد', price: '', disc: '' },
    { name: '', qty: '1', unit: 'عدد', price: '', disc: '' },
    { name: '', qty: '1', unit: 'عدد', price: '', disc: '' }
  ];
  const rowsBox = $('[data-rows]', root);

  function buildRows() {
    rowsBox.innerHTML = rows.map((r, i) => `<div class="inv2-row" data-row="${i}">
      <div class="fld desc"><label>شرح ${faD(i + 1)}</label><input data-f="name" data-i="${i}" value="${esc(r.name)}" placeholder="مثلاً طراحی وب‌سایت"></div>
      <div class="fld qty"><label>تعداد</label><input data-f="qty" data-i="${i}" inputmode="decimal" value="${esc(r.qty)}"></div>
      <div class="fld unit"><label>واحد</label><select data-f="unit" data-i="${i}">${UNITS.map((u) => `<option ${u === r.unit ? 'selected' : ''}>${u}</option>`).join('')}</select></div>
      <div class="fld price"><label>مبلغ واحد</label><input data-f="price" data-i="${i}" inputmode="decimal" value="${esc(r.price)}" placeholder="۰"></div>
      <div class="fld disc"><label>تخفیف</label><input data-f="disc" data-i="${i}" inputmode="decimal" value="${esc(r.disc)}" placeholder="۰"></div>
      <button type="button" class="btn ghost sm inv2-rm" data-rm="${i}" aria-label="حذف ردیف ${faD(i + 1)}">${ic('trash-2')}</button>
    </div>`).join('');
    $$('[data-f]', rowsBox).forEach((el) => el.addEventListener('input', () => {
      rows[+el.dataset.i][el.dataset.f] = el.value;
      paint();
    }));
    $$('[data-rm]', rowsBox).forEach((b) => b.addEventListener('click', () => {
      rows.splice(+b.dataset.rm, 1);
      if (!rows.length) rows.push({ name: '', qty: '1', unit: 'عدد', price: '', disc: '' });
      buildRows(); paint();
    }));
    refreshIcons();
  }

  /* ---------- محاسبه و نمایش ---------- */
  const money = (n) => fmt(n, 0) + ' تومان';
  function paint() {
    const g = (id) => $('#' + id, root).value.trim();

    const sellerName = g('iv2SellerName') || 'نام فروشنده';
    $('[data-seller-name]', root).textContent = sellerName;
    $('[data-seller-initial]', root).textContent = sellerName.trim().charAt(0) || 'ف';
    $('[data-seller-meta]', root).textContent = g('iv2SellerId') ? 'شناسه ملی: ' + faD(g('iv2SellerId')) : 'شناسه ملی: —';
    $('[data-seller-title]', root).textContent = sellerName;
    $('[data-seller-id]', root).textContent = g('iv2SellerId') ? 'شناسه ملی / کد اقتصادی: ' + faD(g('iv2SellerId')) : '';
    $('[data-seller-addr]', root).textContent = g('iv2SellerAddr') || '';
    $('[data-seller-contact]', root).textContent = [
      g('iv2SellerPhone') ? 'تلفن: ' + faD(g('iv2SellerPhone')) : '',
      g('iv2SellerPostal') ? 'کد پستی: ' + faD(g('iv2SellerPostal')) : ''
    ].filter(Boolean).join(' · ');

    $('[data-client-title]', root).textContent = g('iv2ClientName') || '—';
    $('[data-client-id]', root).textContent = g('iv2ClientId') ? 'شناسه ملی / کد ملی: ' + faD(g('iv2ClientId')) : '';
    $('[data-client-addr]', root).textContent = g('iv2ClientAddr') || '';
    $('[data-client-contact]', root).textContent = [
      g('iv2ClientPhone') ? 'تلفن: ' + faD(g('iv2ClientPhone')) : '',
      g('iv2ClientPostal') ? 'کد پستی: ' + faD(g('iv2ClientPostal')) : ''
    ].filter(Boolean).join(' · ');

    $('[data-num]', root).textContent = g('iv2Num') ? faD(g('iv2Num')) : '—';
    $('[data-date]', root).textContent = g('iv2Date') ? faD(g('iv2Date')) : '—';
    $('[data-pay]', root).textContent = g('iv2Pay') || '—';

    let sub = 0, disc = 0, listed = 0;
    $('[data-outrows]', root).innerHTML = rows.map((r, i) => {
      const qty = pnum(r.qty) || 0, price = pnum(r.price) || 0, d = pnum(r.disc) || 0;
      const line = Math.max(0, qty * price - d);
      if (qty * price > 0) { listed++; sub += qty * price; disc += d; }
      return `<tr><td class="c-no">${faD(i + 1)}</td><td class="c-desc">${esc(r.name) || '—'}</td>
        <td class="c-qty">${fmt(qty, 2)}</td><td class="c-unit">${esc(r.unit || '')}</td>
        <td class="c-price">${fmt(price, 0)}</td><td class="c-disc">${d ? fmt(d, 0) : '—'}</td>
        <td class="c-sum">${fmt(line, 0)}</td></tr>`;
    }).join('');

    const taxable = Math.max(0, sub - disc);
    const vatPct = Math.max(0, pnum(g('iv2Vat')) ?? 0);
    const vat = taxable * vatPct / 100;
    const grand = taxable + vat;

    $('[data-subtotal]', root).textContent = fmt(sub, 0);
    $('[data-discount]', root).textContent = fmt(disc, 0);
    $('[data-taxable]', root).textContent = fmt(taxable, 0);
    $('[data-vat-label]', root).textContent = `مالیات بر ارزش افزوده (${fmt(vatPct, 0)}٪)`;
    $('[data-vat]', root).textContent = fmt(vat, 0);
    $('[data-grand]', root).textContent = money(grand);
    $('[data-words]', root).textContent = grand > 0 ? numToWords(Math.round(grand)) + ' تومان' : '—';

    const notes = $('[data-notes]', root);
    if (g('iv2Notes')) { notes.hidden = false; notes.textContent = g('iv2Notes'); } else notes.hidden = true;

  }

  /* ---------- اندازه کاغذ و چاپ ---------- */
  let paper = 'a4';
  function setPaper(size) {
    paper = size;
    $$('[data-size]', root).forEach((b) => {
      const on = b.dataset.size === size;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
    });
    $('[data-invoice]', root).classList.toggle('inv2-sheet--a5', size === 'a5');
    let style = document.getElementById('invPageStyle');
    if (!style) { style = document.createElement('style'); style.id = 'invPageStyle'; document.head.appendChild(style); }
    style.textContent = size === 'a5'
      ? '@page{size:A5 portrait;margin:6mm}'
      : '@page{size:A4 portrait;margin:12mm}';
    try { store.set('invPaper', size); } catch (e) { }
  }

  ids.forEach((id) => $('#' + id, root).addEventListener('input', paint));
  $('[data-addrow]', root).addEventListener('click', () => {
    rows.push({ name: '', qty: '1', unit: 'عدد', price: '', disc: '' });
    buildRows(); paint();
  });
  $('[data-print]', root).addEventListener('click', () => window.print());
  $$('[data-size]', root).forEach((b) => b.addEventListener('click', () => setPaper(b.dataset.size)));

  // پیش‌فرض‌ها
  const dateEl = $('#iv2Date', root);
  if (dateEl) dateEl.value = fmtJ ? fmtJ(todayJ()) : '';
  const savedPaper = (() => { try { return store.get('invPaper', 'a4'); } catch (e) { return 'a4'; } })();
  setPaper(savedPaper === 'a5' ? 'a5' : 'a4');
  buildRows();
  paint();
};

