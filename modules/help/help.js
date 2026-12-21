TNEditor.register({
  name: 'help',
  init(editor) {
    const actionsWrap = editor.container.querySelector('.tn-actions');
    if (!actionsWrap) return;

    const FEATURES = [
      {
        title: 'قالب‌بندی متن و تیترها',
        desc: 'تبدیل متن به پاراگراف، تیترهای ۱ تا ۳ و نقل‌قول؛ اعمال استایل ضخیم (Bold)، کج (Italic)، زیرخط (Underline)، خط‌خورده، تغییر رنگ متن، هایلایت پس‌زمینه و پاک‌سازی فرمت.'
      },
      {
        title: 'انتخاب فونت اختصاصی',
        desc: 'شناسایی خودکار فونت‌های معرفی‌شده در پوشه fonts و اعمال آن روی متن؛ هنگام انتخاب هر فونت، دستور @font-face همراه با آدرس دقیق فایل به‌صورت خودکار در خروجی CSS قرار می‌گیرد.'
      },
      {
        title: 'تغییر عددی سایز فونت',
        desc: 'تعیین اندازه دقیق متن بر حسب پیکسل (px) از طریق تایپ مستقیم عدد دلخواه، انتخاب از لیست سایزهای پیشنهادی یا کم و زیاد کردن گام‌به‌گام با دکمه‌های + و −.'
      },
      {
        title: 'فاصله خطوط و تورفتگی پاراگراف',
        desc: 'کنترل عددی فاصله بین خطوط (Line Height) در ردیف بالای نوار ابزار و افزایش یا کاهش تورفتگی متن در ردیف پایین برای خوانایی بهتر متون طولانی.'
      },
      {
        title: 'ترازبندی، لیست‌ها و جهت متن (RTL / LTR)',
        desc: 'تنظیم تراز متن به راست، وسط، چپ و تراز کامل، ساخت لیست‌های نقطه‌ای و عددی و تغییر جهت هر پاراگراف بین راست‌به‌چپ و چپ‌به‌راست.'
      },
      {
        title: 'درج نیم‌فاصله و علائم نگارشی',
        desc: 'درج سریع نیم‌فاصله فارسی با دکمه اختصاصی یا میانبر Ctrl + Space و دسترسی به پنل علائم نگارشی و نمادهای کاربردی.'
      },
      {
        title: 'منوی سریع اسلش (Slash Commands)',
        desc: 'با تایپ کاراکتر / در ابتدای هر خط، منوی شناور شیشه‌ای باز می‌شود تا بتوانید بدون استفاده از ماوس و با جستجوی سریع، تیتر، جدول، تصویر، باکس نکته، بلوک کد یا جداکننده درج کنید.'
      },
      {
        title: 'باکس‌های نکته و هشدار (Callout)',
        desc: 'درج کادرهای رنگی و آیکون‌دار (نکته، هشدار، موفقیت و خطا) برای برجسته‌سازی بخش‌های مهم متن همراه با دکمه تغییر سریع رنگ و نوع کادر در لحظه.'
      },
      {
        title: 'فهرست مطالب خودکار (TOC)',
        desc: 'استخراج خودکار سرفصل‌ها از روی تیترهای H1 تا H3 موجود در متن و ساخت فهرست مطالب لینک‌دار در ابتدای مقاله همراه با دکمه به‌روزرسانی آنی.'
      },
      {
        title: 'قالب‌های آماده محتوا (Templates)',
        desc: 'انتخاب ساختارهای از پیش طراحی‌شده شامل مقاله استاندارد، معرفی محصول، جدول مقایسه و پرسش و پاسخ (FAQ) با امکان افزودن به متن یا جایگزینی کل محتوا.'
      },
      {
        title: 'درج لینک، تصویر و جدول',
        desc: 'افزودن پیوند با قابلیت باز شدن در تب جدید، درج تصویر (از طریق آپلود به سرور یا تبدیل آفلاین Base64) و ساخت جدول با تعداد سطر، ستون و ردیف سرستون دلخواه.'
      },
      {
        title: 'امبد ویدیو و صوت (Media)',
        desc: 'درج پلیر ویدیو و فایل صوتی با ابعاد کاملاً ریسپانسیو از طریق لینک آپارات، یوتیوب، لینک مستقیم یا انتخاب فایل محلی به صورت آفلاین.'
      },
      {
        title: 'ویرایشگر بصری تصویر',
        desc: 'با کلیک روی هر تصویر داخل متن، دستگیره‌های تغییر اندازه (Resize) در گوشه‌ها و نوار شناور ترازبندی (راست، وسط، چپ)، افزودن زیرنویس و حذف تصویر ظاهر می‌شود.'
      },
      {
        title: 'مدیریت شناور جدول',
        desc: 'با کلیک داخل هر سلول جدول، نوار ابزار شناور برای افزودن یا حذف سطر و ستون، رنگ‌آمیزی پس‌زمینه سلول‌ها و تغییر رنگ و نوع حاشیه‌های جدول فعال می‌شود.'
      },
      {
        title: 'بلوک کد با دکمه کپی',
        desc: 'درج باکس مجزای کدنویسی همراه با انتخاب زبان برنامه‌نویسی، پشتیبانی از کلید Tab و افزودن خودکار استایل و دکمه کپی کد در خروجی نهایی.'
      },
      {
        title: 'چسباندن هوشمند متن و تصویر (Clean Paste)',
        desc: 'پاک‌سازی خودکار کدها و استایل‌های اضافی هنگام کپی کردن متن از Word یا سایت‌های دیگر و پشتیبانی از چسباندن مستقیم تصویر از کلیپ‌بورد (Ctrl + V).'
      },
      {
        title: 'جستجو و جایگزینی (Find & Replace)',
        desc: 'جستجوی زنده کلمات با میانبر Ctrl + F، امکان فعال‌سازی حساسیت به حروف بزرگ و کوچک و جایگزینی تکی یا همه‌جانبه عبارات.'
      },
      {
        title: 'تحلیل‌گر سئو و خوانایی (SEO Check)',
        desc: 'محاسبه زمان تخمینی مطالعه، بررسی وجود تیتر اصلی (H1)، شمارش لینک‌ها، ارزیابی خوانایی پاراگراف‌ها و نمایش هشدار برای تصاویر بدون متن جایگزین (alt) همراه با تکمیل سریع آن‌ها.'
      },
      {
        title: 'سقف مجاز کاراکتر و کلمه',
        desc: 'تعیین حداکثر تعداد کاراکتر یا کلمه مجاز همراه با نوار پیشرفت رنگی در فوتر؛ در صورت عبور از سقف تعیین‌شده هشدار نمایش داده می‌شود اما امکان ادامه تایپ باز می‌ماند.'
      },
      {
        title: 'تاریخچه تغییرات و میانبرهای صفحه‌کلید',
        desc: 'بازگشت به مرحله قبل (Ctrl + Z)، تکرار عمل (Ctrl + Y) و اجرای میانبرهای سریع کیبورد مانند Ctrl + B، Ctrl + I، Ctrl + U و Ctrl + S.'
      },
      {
        title: 'محیط کدنویسی و خروجی HTML / CSS / JS',
        desc: 'جابه‌جایی بین محیط دیداری و ویرایشگر کد مجزا برای HTML، CSS و JS همراه با پیش‌نمایش زنده ایزوله، مرتب‌سازی کد، کپی و دانلود فایل خروجی.'
      },
      {
        title: 'خروجی چاپی، PDF و Markdown',
        desc: 'امکان چاپ مستقیم یا ذخیره سند به صورت فایل PDF و تبدیل خودکار محتوای ویرایشگر به فرمت استاندارد Markdown (.md) همراه با کپی و دانلود.'
      },
      {
        title: 'ذخیره خودکار آفلاین (Autosave)',
        desc: 'ذخیره لحظه‌ای پیش‌نویس در حافظه مرورگر (localStorage) و نمایش نوار بازیابی متن در صورت بسته شدن یا رفرش ناگهانی صفحه.'
      },
      {
        title: 'حالت تمام‌صفحه و پوسته تاریک/روشن',
        desc: 'بزرگ‌نمایی تمام‌صفحه ویرایشگر برای تمرکز بیشتر هنگام نوشتن (خروج با Esc) و تغییر بین دارک مود و لایت مود با ذخیره دائمی انتخاب کاربر در کوکی.'
      },
      {
        title: 'تنظیمات آپلود تصاویر',
        desc: 'تنظیم آدرس API بک‌اند، مسیر پوشه مقصد در سرور، نام فیلد FormData و هدر احراز هویت مستقیماً از طریق آیکون چرخ‌دنده بالای ویرایشگر.'
      }
    ];

    const helpBtn = document.createElement('button');
    helpBtn.type = 'button';
    helpBtn.className = 'tn-icon-btn';
    helpBtn.title = 'راهنمای امکانات ویرایشگر';
    helpBtn.setAttribute('aria-label', 'راهنمای امکانات ویرایشگر');
    helpBtn.innerHTML = `
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
        <circle cx="12" cy="17" r="1" fill="currentColor" stroke="none"></circle>
      </svg>
    `;

    const openHelpModal = () => {
      if (editor.container.querySelector('.tn-help-modal')) return;

      const backdrop = document.createElement('div');
      backdrop.className = 'tn-modal-backdrop tn-help-backdrop';
      backdrop.innerHTML = `
        <div class="tn-modal tn-help-modal" role="dialog" aria-modal="true" aria-label="راهنمای امکانات ویرایشگر">
          <div class="tn-help-header">
            <div class="tn-help-title-wrap">
              <h3>راهنمای امکانات ویرایشگر</h3>
              <span class="tn-help-badge">${FEATURES.length.toLocaleString('fa-IR')} قابلیت</span>
            </div>
            <button type="button" class="tn-help-close" data-close aria-label="بستن">✕</button>
          </div>
          <input type="search" class="tn-help-search" data-search placeholder="جستجو در عنوان یا توضیحات امکانات...">
          <div class="tn-help-list tn-scroll" data-list></div>
        </div>
      `;

      const listEl = backdrop.querySelector('[data-list]');
      const searchInput = backdrop.querySelector('[data-search]');

      const renderItems = (query = '') => {
        const q = query.trim().toLowerCase();
        const filtered = q
          ? FEATURES.filter((f) => f.title.toLowerCase().includes(q) || f.desc.toLowerCase().includes(q))
          : FEATURES;

        if (!filtered.length) {
          listEl.innerHTML = `<div class="tn-help-empty">موردی با عبارت جستجوشده پیدا نشد.</div>`;
          return;
        }

        listEl.innerHTML = filtered
          .map((item, idx) => `
            <article class="tn-help-item">
              <div class="tn-help-item-head">
                <span class="tn-help-num">${(idx + 1).toLocaleString('fa-IR')}</span>
                <h4>${item.title}</h4>
              </div>
              <p>${item.desc}</p>
            </article>
          `)
          .join('');
      };

      const onKeyDown = (e) => {
        if (e.key === 'Escape') close();
      };

      const close = () => {
        document.removeEventListener('keydown', onKeyDown);
        backdrop.remove();
      };

      backdrop.querySelector('[data-close]').addEventListener('click', close);
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) close();
      });
      searchInput.addEventListener('input', (e) => renderItems(e.target.value));
      document.addEventListener('keydown', onKeyDown);

      renderItems();
      editor.container.appendChild(backdrop);
    };

    helpBtn.addEventListener('click', openHelpModal);

    const settingsBtn = actionsWrap.querySelector('[aria-label*="تنظیمات"]');
    if (settingsBtn) {
      actionsWrap.insertBefore(helpBtn, settingsBtn.nextSibling);
    } else {
      actionsWrap.prepend(helpBtn);
    }
  }
});