TNEditor.register({
  name: 'clean-paste',
  init(editor) {
    const ALLOWED_TAGS = new Set([
      'P', 'BR', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
      'STRONG', 'B', 'EM', 'I', 'U', 'S', 'STRIKE', 'DEL',
      'UL', 'OL', 'LI', 'BLOCKQUOTE', 'PRE', 'CODE',
      'A', 'IMG', 'TABLE', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TH', 'TD', 'HR'
    ]);

    const BLOCKED_TAGS = new Set([
      'SCRIPT', 'STYLE', 'META', 'LINK', 'XML', 'TITLE', 'HEAD', 'IFRAME', 'OBJECT', 'EMBED'
    ]);

    const ALLOWED_STYLES = new Set([
      'color', 'background-color', 'text-align', 'direction', 'font-weight', 'font-style', 'text-decoration'
    ]);

    const showToast = (msg) => {
      editor.container.querySelector('.tn-paste-toast')?.remove();
      const toast = document.createElement('div');
      toast.className = 'tn-paste-toast';
      toast.textContent = msg;
      editor.container.appendChild(toast);
      setTimeout(() => toast.remove(), 2200);
    };

    // پاک‌سازی عمیق HTML کپی‌شده از Word و وب‌سایت‌ها
    const sanitizeHTML = (rawHTML) => {
      const cleanedRaw = rawHTML
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<\/?o:p[^>]*>/gi, '')
        .replace(/<\/?w:[^>]*>/gi, '')
        .replace(/<\/?m:[^>]*>/gi, '');

      const doc = new DOMParser().parseFromString(cleanedRaw, 'text/html');

      const cleanNode = (node) => {
        if (node.nodeType === Node.COMMENT_NODE) {
          node.remove();
          return;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return;

        const tag = node.tagName.toUpperCase();

        if (BLOCKED_TAGS.has(tag)) {
          node.remove();
          return;
        }

        // ابتدا فرزندان را پاک‌سازی کن
        Array.from(node.childNodes).forEach(cleanNode);

        // باز کردن تگ‌های غیرمجاز (مثل div, span, font) با حفظ محتوای داخلی
        if (!ALLOWED_TAGS.has(tag)) {
          if (tag === 'DIV' || tag === 'SECTION' || tag === 'ARTICLE') {
            const p = document.createElement('p');
            while (node.firstChild) p.appendChild(node.firstChild);
            node.replaceWith(p);
          } else {
            node.replaceWith(...node.childNodes);
          }
          return;
        }

        // تصفیه استایل‌های inline و حذف استایل‌های Mso
        const keptStyles = [];
        if (node.hasAttribute('style')) {
          for (let i = 0; i < node.style.length; i++) {
            const prop = node.style[i].toLowerCase();
            if (ALLOWED_STYLES.has(prop)) {
              const val = node.style.getPropertyValue(prop);
              if (val && !val.includes('mso-') && val !== 'windowtext') {
                keptStyles.push(`${prop}: ${val}`);
              }
            }
          }
        }

        // حذف تمام صفات اضافی (class, id, data-*, lang, ...)
        const href = tag === 'A' ? node.getAttribute('href') : null;
        const src = tag === 'IMG' ? node.getAttribute('src') : null;
        const alt = tag === 'IMG' ? node.getAttribute('alt') : null;
        const colspan = (tag === 'TD' || tag === 'TH') ? node.getAttribute('colspan') : null;
        const rowspan = (tag === 'TD' || tag === 'TH') ? node.getAttribute('rowspan') : null;

        while (node.attributes.length > 0) {
          node.removeAttribute(node.attributes[0].name);
        }

        if (keptStyles.length) node.setAttribute('style', keptStyles.join('; '));
        if (href && !href.trim().toLowerCase().startsWith('javascript:')) {
          node.setAttribute('href', href);
          node.setAttribute('target', '_blank');
          node.setAttribute('rel', 'noopener');
        }
        if (src) {
          node.setAttribute('src', src);
          if (alt) node.setAttribute('alt', alt);
        }
        if (colspan) node.setAttribute('colspan', colspan);
        if (rowspan) node.setAttribute('rowspan', rowspan);
      };

      Array.from(doc.body.childNodes).forEach(cleanNode);

      // حذف پاراگراف‌های کاملاً خالی اضافی
      doc.body.querySelectorAll('p').forEach((p) => {
        if (!p.textContent.trim() && !p.querySelector('img, br, table')) {
          p.remove();
        }
      });

      return doc.body.innerHTML.trim();
    };

    // پشتیبانی از چسباندن مستقیم عکس از کلیپ‌بورد (آپلود یا آفلاین Base64)
    const handleImagePaste = async (imageFiles) => {
      const cfg = editor.options.upload || {};

      if (cfg.url) {
        const formData = new FormData();
        if (cfg.folder) formData.append('folder', cfg.folder);
        imageFiles.forEach((file, idx) => {
          const name = file.name || `pasted-image-${Date.now()}-${idx}.png`;
          formData.append(cfg.fieldName || 'files', file, name);
        });

        try {
          showToast('در حال آپلود تصویر کلیپ‌بورد...');
          const res = await fetch(cfg.url, {
            method: 'POST',
            headers: cfg.headers || {},
            body: formData
          });
          if (!res.ok) throw new Error();
          const data = await res.json();
          const urls = typeof cfg.parseResponse === 'function'
            ? cfg.parseResponse(data)
            : (data.urls || data.data || (data.url ? [data.url] : []));

          if (urls.length) {
            editor.insertHTML(urls.map((u) => `<img src="${u}" alt="تصویر">`).join(''));
            showToast('تصویر آپلود و درج شد ✓');
            return;
          }
        } catch (_) {}
      }

      // حالت آفلاین Base64
      const readers = imageFiles.map((file) => new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(`<img src="${reader.result}" alt="تصویر">`);
        reader.readAsDataURL(file);
      }));
      const html = (await Promise.all(readers)).join('');
      editor.insertHTML(html);
      showToast('تصویر از کلیپ‌بورد درج شد ✓');
    };

    editor.workspace.addEventListener('paste', (e) => {
      const dt = e.clipboardData;
      if (!dt) return;

      // ۱. بررسی وجود فایل تصویر در کلیپ‌بورد
      const imageFiles = [];
      if (dt.items) {
        Array.from(dt.items).forEach((item) => {
          if (item.kind === 'file' && item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (file) imageFiles.push(file);
          }
        });
      }

      if (imageFiles.length > 0) {
        e.preventDefault();
        editor.saveSelection();
        handleImagePaste(imageFiles);
        return;
      }

      // ۲. پاک‌سازی محتوای HTML کپی‌شده از Word یا صفحات وب
      const htmlData = dt.getData('text/html');
      if (htmlData) {
        e.preventDefault();
        editor.saveSelection();
        const clean = sanitizeHTML(htmlData);
        if (clean) {
          editor.insertHTML(clean);
          showToast('متن پاک‌سازی و درج شد ✓');
        }
      }
    });
  }
});