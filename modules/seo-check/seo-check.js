TNEditor.register({
  name: 'seo-check',
  init(editor) {
    const WPM = editor.options.readingWPM || 200;

    const analyzeContent = () => {
      const ws = editor.workspace;
      const rawText = ws.innerText.replace(/\u200B/g, '').trim();
      const words = rawText ? rawText.split(/\s+/).length : 0;
      const readMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / WPM));

      // ۱. بررسی تیتر اصلی (H1) و زیرتیترها
      const h1List = Array.from(ws.querySelectorAll('h1')).filter((h) => h.textContent.trim().length > 0);
      const subHeadings = ws.querySelectorAll('h2, h3').length;

      // ۲. بررسی لینک‌ها
      const links = Array.from(ws.querySelectorAll('a'));
      let externalLinks = 0;
      let brokenLinks = 0;
      links.forEach((a) => {
        const href = (a.getAttribute('href') || '').trim();
        if (!href || href === '#') brokenLinks++;
        else if (/^https?:\/\//i.test(href)) externalLinks++;
      });

      // ۳. بررسی تصاویر و متن جایگزین (alt)
      const images = Array.from(ws.querySelectorAll('img'));
      const missingAltImages = images.filter((img) => {
        const alt = img.getAttribute('alt');
        return !alt || !alt.trim();
      });

      // ۴. بررسی خوانایی (طول پاراگراف‌ها و جملات)
      const paragraphs = Array.from(ws.querySelectorAll('p')).filter((p) => p.textContent.trim().length > 0);
      const longParagraphs = paragraphs.filter((p) => p.textContent.trim().split(/\s+/).length > 110).length;
      const sentences = rawText ? rawText.split(/[.!؟?\n]+/).filter((s) => s.trim().length > 0) : [];
      const avgSentenceWords = sentences.length ? Math.round(words / sentences.length) : 0;

      // محاسبه امتیاز سئو و خوانایی (از ۱۰۰)
      let score = 100;
      if (words === 0) score = 0;
      else {
        if (h1List.length === 0) score -= 25;
        else if (h1List.length > 1) score -= 12;

        if (missingAltImages.length > 0) score -= Math.min(30, missingAltImages.length * 15);
        if (links.length === 0) score -= 10;
        if (brokenLinks > 0) score -= 10;
        if (words < 80) score -= 15;
        if (longParagraphs > 0) score -= 10;
        if (avgSentenceWords > 28) score -= 8;
      }
      score = Math.max(0, Math.min(100, score));

      const checks = [];

      // وضعیت تیتر اصلی
      if (h1List.length === 1) {
        checks.push({
          status: 'ok',
          title: 'تیتر اصلی (H1) موجود است',
          desc: `عنوان شناسایی‌شده: «${h1List[0].textContent.trim().slice(0, 60)}» (${subHeadings.toLocaleString('fa-IR')} زیرتیتر H2/H3)`
        });
      } else if (h1List.length === 0) {
        checks.push({
          status: 'bad',
          title: 'تیتر اصلی (H1) تعریف نشده است',
          desc: 'برای ساختار استاندارد سئو، یک تیتر اصلی (H1) در ابتدای محتوا قرار دهید.'
        });
      } else {
        checks.push({
          status: 'warn',
          title: `${h1List.length.toLocaleString('fa-IR')} تیتر اصلی (H1) وجود دارد`,
          desc: 'توصیه می‌شود در هر صفحه فقط یک تیتر H1 داشته باشید و بقیه را به H2 تبدیل کنید.'
        });
      }

      // وضعیت تصاویر و alt
      if (images.length === 0) {
        checks.push({
          status: 'warn',
          title: 'تصویری در متن درج نشده است',
          desc: 'افزودن تصویر مرتبط همراه با متن جایگزین (alt) به درک بهتر محتوا کمک می‌کند.'
        });
      } else if (missingAltImages.length === 0) {
        checks.push({
          status: 'ok',
          title: 'تمام تصاویر دارای متن جایگزین (alt) هستند',
          desc: `هر ${images.length.toLocaleString('fa-IR')} تصویر موجود در متن دارای توضیح مناسب برای موتورهای جستجو هستند.`
        });
      } else {
        checks.push({
          status: 'bad',
          title: `هشدار: ${missingAltImages.length.toLocaleString('fa-IR')} تصویر بدون متن جایگزین (alt)`,
          desc: 'تصاویر بدون ویژگی alt برای سئو و نابینایان نامفهوم هستند؛ از کادر پایین متن alt را وارد کنید.'
        });
      }

      // وضعیت لینک‌ها
      if (links.length === 0) {
        checks.push({
          status: 'warn',
          title: 'هیچ لینکی در متن وجود ندارد',
          desc: 'افزودن پیوندهای داخلی یا منابع معتبر به اعتبار سئوی صفحه کمک می‌کند.'
        });
      } else if (brokenLinks > 0) {
        checks.push({
          status: 'warn',
          title: `${links.length.toLocaleString('fa-IR')} لینک (${brokenLinks.toLocaleString('fa-IR')} لینک بدون آدرس معتبر)`,
          desc: 'برخی لینک‌ها فاقد آدرس مقصد صحیح هستند؛ آدرس آن‌ها را بررسی کنید.'
        });
      } else {
        checks.push({
          status: 'ok',
          title: `${links.length.toLocaleString('fa-IR')} لینک معتبر شناسایی شد`,
          desc: `شامل ${externalLinks.toLocaleString('fa-IR')} لینک خارجی و ${(links.length - externalLinks).toLocaleString('fa-IR')} لینک داخلی.`
        });
      }

      // وضعیت خوانایی
      if (words === 0) {
        checks.push({
          status: 'bad',
          title: 'محتوایی برای بررسی خوانایی وجود ندارد',
          desc: 'متن خود را بنویسید تا زمان مطالعه و خوانایی پاراگراف‌ها تحلیل شود.'
        });
      } else if (longParagraphs > 0 || avgSentenceWords > 28) {
        checks.push({
          status: 'warn',
          title: 'خوانایی متن قابل بهبود است',
          desc: `${longParagraphs > 0 ? `${longParagraphs.toLocaleString('fa-IR')} پاراگراف بسیار طولانی است. ` : ''}میانگین طول جملات ${avgSentenceWords.toLocaleString('fa-IR')} کلمه است؛ جملات کوتاه‌تر خوانایی را افزایش می‌دهند.`
        });
      } else {
        checks.push({
          status: 'ok',
          title: 'خوانایی متن در وضعیت مطلوب است',
          desc: `میانگین طول جملات ${avgSentenceWords.toLocaleString('fa-IR')} کلمه و پاراگراف‌ها خوش‌خوان و متعادل هستند.`
        });
      }

      return {
        words,
        readMinutes,
        linksCount: links.length,
        imagesCount: images.length,
        missingAltImages,
        score,
        checks
      };
    };

    editor.getSEOReport = analyzeContent;

    const seoBtn = editor.createToolButton({
      title: 'تحلیل‌گر سئو و خوانایی',
      html: `<span class="tn-seo-dot" data-seo-dot></span><span>سئو</span>`,
      onClick: () => openSEOModal()
    });
    seoBtn.classList.add('tn-seo-btn');
    editor.addToolbarGroup([seoBtn]);

    const dotEl = seoBtn.querySelector('[data-seo-dot]');
    const refreshIndicator = () => {
      const { score, missingAltImages } = analyzeContent();
      dotEl.classList.remove('is-warn', 'is-bad');
      if (score < 50 || missingAltImages.length > 0) dotEl.classList.add('is-bad');
      else if (score < 80) dotEl.classList.add('is-warn');
    };

    const openSEOModal = () => {
      if (editor.container.querySelector('.tn-seo-modal')) return;
      const report = analyzeContent();
      const scoreClass = report.score >= 80 ? '' : report.score >= 50 ? 'is-warn' : 'is-bad';

      const backdrop = document.createElement('div');
      backdrop.className = 'tn-modal-backdrop tn-seo-backdrop';
      backdrop.innerHTML = `
        <div class="tn-modal tn-seo-modal" role="dialog" aria-modal="true" aria-label="تحلیل‌گر سئو و خوانایی">
          <div class="tn-seo-header">
            <div style="display:flex;align-items:center;gap:10px;">
              <h3>تحلیل‌گر سئو و خوانایی</h3>
              <span class="tn-seo-score-pill ${scoreClass}">امتیاز: ${report.score.toLocaleString('fa-IR')}٪</span>
            </div>
            <button type="button" class="tn-btn-ghost" data-close>بستن</button>
          </div>

          <div class="tn-seo-body tn-scroll">
            <div class="tn-seo-metrics">
              <div class="tn-seo-metric">
                <strong>${report.readMinutes === 0 ? '۰ دقیقه' : `~ ${report.readMinutes.toLocaleString('fa-IR')} دقیقه`}</strong>
                <span>زمان تخمینی مطالعه</span>
              </div>
              <div class="tn-seo-metric">
                <strong>${report.words.toLocaleString('fa-IR')}</strong>
                <span>تعداد کلمات</span>
              </div>
              <div class="tn-seo-metric">
                <strong>${report.linksCount.toLocaleString('fa-IR')}</strong>
                <span>تعداد لینک‌ها</span>
              </div>
              <div class="tn-seo-metric">
                <strong>${report.imagesCount.toLocaleString('fa-IR')}</strong>
                <span>تعداد تصاویر</span>
              </div>
            </div>

            <div class="tn-seo-checks">
              ${report.checks.map((c) => `
                <div class="tn-seo-check is-${c.status}">
                  <span class="tn-seo-badge">${c.status === 'ok' ? '✓' : '!'}</span>
                  <div class="tn-seo-check-text">
                    <strong>${c.title}</strong>
                    <span>${c.desc}</span>
                  </div>
                </div>
              `).join('')}
            </div>

            ${report.missingAltImages.length > 0 ? `
              <div class="tn-seo-alt-list">
                <div class="tn-seo-alt-title">تکمیل سریع متن جایگزین (alt) تصاویر:</div>
                ${report.missingAltImages.map((img, idx) => `
                  <div class="tn-seo-alt-row">
                    <img class="tn-seo-alt-thumb" src="${img.src}" alt="">
                    <input type="text" class="tn-seo-alt-input" data-alt-idx="${idx}" placeholder="توضیح تصویر شماره ${(idx + 1).toLocaleString('fa-IR')} را بنویسید...">
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </div>
      `;

      const close = () => backdrop.remove();
      backdrop.querySelector('[data-close]').addEventListener('click', close);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

      // ثبت زنده متن alt روی تصاویر داخل ویرایشگر
      backdrop.querySelectorAll('[data-alt-idx]').forEach((input) => {
        input.addEventListener('input', (e) => {
          const idx = parseInt(e.target.dataset.altIdx, 10);
          const targetImg = report.missingAltImages[idx];
          if (targetImg) {
            targetImg.setAttribute('alt', e.target.value.trim());
            editor.handleContentChange();
            refreshIndicator();
          }
        });
      });

      editor.container.appendChild(backdrop);
    };

    editor.on('change', refreshIndicator);
    refreshIndicator();
  }
});