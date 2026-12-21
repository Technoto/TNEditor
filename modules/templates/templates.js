TNEditor.register({
  name: 'templates',
  init(editor) {
    const TEMPLATES = [
      {
        id: 'article',
        title: 'مقاله استاندارد و سئو شده',
        desc: 'شامل تیتر اصلی H1، مقدمه، سرفصل‌های H2، فهرست نکات کلیدی، نقل‌قول و جمع‌بندی.',
        html: `
          <h1>عنوان اصلی مقاله را اینجا بنویسید</h1>
          <p>پاراگراف مقدمه برای معرفی موضوع و جذب مخاطب در سه تا چهار خط اول مقاله قرار می‌گیرد.</p>
          <h2>بخش اول: بررسی جزئیات موضوع</h2>
          <p>توضیحات کامل و کاربردی درباره بخش اول را در این قسمت وارد کنید.</p>
          <ul>
            <li>نکته کلیدی اول</li>
            <li>نکته کلیدی دوم</li>
            <li>نکته کلیدی سوم</li>
          </ul>
          <blockquote>یک جمله مهم یا نقل‌قول برجسته مرتبط با محتوای مقاله.</blockquote>
          <h2>جمع‌بندی</h2>
          <p>خلاصه نهایی و نتیجه‌گیری مقاله را در این بخش بنویسید.</p>
        `
      },
      {
        id: 'product',
        title: 'معرفی محصول یا سرویس',
        desc: 'ساختار حرفه‌ای شامل معرفی محصول، ویژگی‌های برجسته و جدول مشخصات فنی.',
        html: `
          <h1>نام محصول یا سرویس شما</h1>
          <p>توضیح کوتاه و جذاب درباره کاربرد اصلی محصول و مزیت رقابتی آن برای مشتریان.</p>
          <h2>ویژگی‌های کلیدی</h2>
          <ul>
            <li>کیفیت ساخت بالا و طراحی مدرن</li>
            <li>پشتیبانی کامل و گارانتی معتبر</li>
            <li>راه‌اندازی سریع و کاربری آسان</li>
          </ul>
          <h2>مشخصات فنی</h2>
          <table>
            <tr><th>مشخصه</th><th>توضیحات</th></tr>
            <tr><td>مدل / نسخه</td><td>نسخه حرفه‌ای ۲۰۲۶</td></tr>
            <tr><td>سازگاری</td><td>وب، موبایل و دسکتاپ</td></tr>
            <tr><td>گارانتی</td><td>۱۲ ماه پشتیبانی</td></tr>
          </table>
          <p><br></p>
        `
      },
      {
        id: 'comparison',
        title: 'جدول مقایسه جامع',
        desc: 'مناسب برای مقایسه دو یا سه محصول، پلن خدماتی یا روش مختلف در یک نگاه.',
        html: `
          <h2>مقایسه گزینه‌ها و پلن‌ها</h2>
          <p>در جدول زیر تفاوت امکانات و ویژگی‌های هر گزینه به صورت شفاف بررسی شده است:</p>
          <table>
            <tr><th>معیار مقایسه</th><th>پلن پایه</th><th>پلن حرفه‌ای</th></tr>
            <tr><td>سرعت و عملکرد</td><td>استاندارد</td><td>فوق‌سریع</td></tr>
            <tr><td>امکانات جانبی</td><td>محدود</td><td>کامل و نامحدود</td></tr>
            <tr><td>پشتیبانی</td><td>تیکت</td><td>۲۴ ساعته اختصاصی</td></tr>
          </table>
          <p><br></p>
        `
      },
      {
        id: 'faq',
        title: 'پرسش و پاسخ متداول (FAQ)',
        desc: 'ساختار استاندارد سوالات پرتکرار کاربران با تیترهای H3 برای بهبود سئو.',
        html: `
          <h2>سوالات متداول</h2>
          <h3>۱. نحوه شروع و استفاده چگونه است؟</h3>
          <p>پاسخ شفاف و کوتاه به اولین سوال پرتکرار کاربران را اینجا بنویسید.</p>
          <h3>۲. آیا امکان استفاده آفلاین وجود دارد؟</h3>
          <p>بله، تمامی بخش‌ها بدون نیاز به اینترنت و به‌صورت کاملاً محلی اجرا می‌شوند.</p>
          <h3>۳. چگونه می‌توانم تنظیمات را شخصی‌سازی کنم؟</h3>
          <p>از طریق بخش تنظیمات در نوار بالای صفحه می‌توانید گزینه‌ها را تغییر دهید.</p>
        `
      }
    ];

    const openTemplatesModal = () => {
      editor.saveSelection();
      let selectedTpl = TEMPLATES[0];

      const backdrop = document.createElement('div');
      backdrop.className = 'tn-modal-backdrop tn-tpl-backdrop';
      backdrop.innerHTML = `
        <div class="tn-modal tn-tpl-modal" role="dialog" aria-modal="true" aria-label="قالب‌های آماده محتوا">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h3>قالب‌های آماده محتوا</h3>
            <button type="button" class="tn-btn-ghost" data-close>بستن</button>
          </div>

          <div class="tn-tpl-grid tn-scroll">
            ${TEMPLATES.map((tpl, idx) => `
              <button type="button" class="tn-tpl-card ${idx === 0 ? 'is-active' : ''}" data-tpl-id="${tpl.id}">
                <strong>${tpl.title}</strong>
                <span>${tpl.desc}</span>
              </button>
            `).join('')}
          </div>

          <div class="tn-tpl-footer">
            <label class="tn-check">
              <input type="checkbox" data-replace>
              جایگزینی کل متن فعلی
            </label>
            <div style="display:flex;gap:8px;">
              <button type="button" class="tn-btn-primary" data-apply>اعمال قالب</button>
            </div>
          </div>
        </div>
      `;

      backdrop.querySelectorAll('.tn-tpl-card').forEach((card) => {
        card.addEventListener('click', () => {
          backdrop.querySelectorAll('.tn-tpl-card').forEach((c) => c.classList.remove('is-active'));
          card.classList.add('is-active');
          selectedTpl = TEMPLATES.find((t) => t.id === card.dataset.tplId) || TEMPLATES[0];
        });
      });

      const close = () => backdrop.remove();
      backdrop.querySelector('[data-close]').addEventListener('click', close);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

      backdrop.querySelector('[data-apply]').addEventListener('click', () => {
        const shouldReplace = backdrop.querySelector('[data-replace]').checked;
        const cleanHTML = selectedTpl.html.trim();

        if (shouldReplace) {
          editor.setHTML(cleanHTML);
        } else {
          editor.insertHTML(cleanHTML);
        }
        editor.workspace.dispatchEvent(new Event('input', { bubbles: true }));
        close();
      });

      editor.container.appendChild(backdrop);
    };

    const tplBtn = editor.createToolButton({
      title: 'قالب‌های آماده محتوا',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/></svg>`,
      onClick: openTemplatesModal
    });

    editor.addToolbarGroup([tplBtn]);
  }
});