TNEditor.register({
  name: 'insert',
  init(editor) {
    const openModal = (title, bodyHTML, onSubmit) => {
      editor.saveSelection();
      const backdrop = document.createElement('div');
      backdrop.className = 'tn-modal-backdrop';
      backdrop.innerHTML = `
        <form class="tn-modal">
          <h3>${title}</h3>
          ${bodyHTML}
          <div class="tn-modal-actions">
            <button type="button" class="tn-btn-ghost" data-cancel>انصراف</button>
            <button type="submit" class="tn-btn-primary">درج در متن</button>
          </div>
        </form>
      `;

      const close = () => backdrop.remove();
      backdrop.querySelector('[data-cancel]').addEventListener('click', close);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

      backdrop.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        onSubmit(backdrop, close);
      });

      editor.container.appendChild(backdrop);
      backdrop.querySelector('input')?.focus();
    };

    // دکمه لینک
    const linkBtn = editor.createToolButton({
      title: 'افزودن لینک',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
      onClick: () => {
        const selectedText = window.getSelection().toString();
        openModal('درج پیوند (لینک)', `
          <label class="tn-field">متن نمایشی<input type="text" name="text" value="${selectedText}" placeholder="مثلاً: مشاهده سایت"></label>
          <label class="tn-field">آدرس لینک (URL)<input type="url" name="url" required placeholder="https://example.com" dir="ltr"></label>
          <label class="tn-check"><input type="checkbox" name="blank" checked> باز شدن در تب جدید</label>
        `, (modal, close) => {
          const text = modal.querySelector('[name="text"]').value.trim() || modal.querySelector('[name="url"]').value;
          const url = modal.querySelector('[name="url"]').value.trim();
          const blank = modal.querySelector('[name="blank"]').checked ? ' target="_blank" rel="noopener"' : '';
          editor.insertHTML(`<a href="${url}"${blank}>${text}</a>`);
          close();
        });
      }
    });

    // دکمه تصویر (پشتیبانی آفلاین Base64 + لینک)
   // استخراج آرایه آدرس تصاویر از فرمت‌های رایج پاسخ JSON بک‌اند
    const extractUrls = (data, customParser) => {
      if (typeof customParser === 'function') return customParser(data);
      if (Array.isArray(data)) return data;
      if (Array.isArray(data?.urls)) return data.urls;
      if (Array.isArray(data?.data)) return data.data;
      if (Array.isArray(data?.files)) {
        return data.files.map((item) => (typeof item === 'string' ? item : item.url));
      }
      if (data?.url) return [data.url];
      return [];
    };

    // دکمه تصویر (آپلود گروهی در API بک‌اند + حالت آفلاین Base64)
    const imgBtn = editor.createToolButton({
      title: 'افزودن تصویر',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>`,
      onClick: () => {
        const cfg = editor.options.upload || {};
        const hasApi = Boolean(cfg.url);
        const allowMultiple = cfg.multiple !== false;

        openModal('درج تصویر', `
          <label class="tn-field">
            ${hasApi ? `انتخاب تصاویر (پوشه مقصد: ${cfg.folder || 'پیش‌فرض'})` : 'انتخاب تصاویر (حالت آفلاین Base64)'}
            <input type="file" name="files" accept="image/*" ${allowMultiple ? 'multiple' : ''}>
          </label>
          <label class="tn-field">یا آدرس تصویر (URL)<input type="url" name="url" placeholder="https://..." dir="ltr"></label>
          <label class="tn-field">توضیح تصویر (Alt)<input type="text" name="alt" placeholder="توضیح کوتاه"></label>
          <div class="tn-upload-error" data-error style="display:none;"></div>
        `, async (modal, close) => {
          const files = Array.from(modal.querySelector('[name="files"]').files);
          const url = modal.querySelector('[name="url"]').value.trim();
          const alt = modal.querySelector('[name="alt"]').value.trim();
          const submitBtn = modal.querySelector('[type="submit"]');
          const errorBox = modal.querySelector('[data-error]');

          errorBox.style.display = 'none';

          // ۱. ارسال لیست فایل‌ها به API بک‌اند
          if (files.length > 0 && hasApi) {
            const formData = new FormData();
            if (cfg.folder) {
              formData.append('folder', cfg.folder);
            }
            files.forEach((file) => {
              formData.append(cfg.fieldName || 'files', file);
            });

            try {
              submitBtn.disabled = true;
              submitBtn.textContent = 'در حال آپلود...';

              const response = await fetch(cfg.url, {
                method: 'POST',
                headers: cfg.headers || {},
                body: formData
              });

              if (!response.ok) {
                throw new Error(`خطا در آپلود (${response.status})`);
              }

              const result = await response.json();
              const urls = extractUrls(result, cfg.parseResponse);

              if (!urls.length) {
                throw new Error('آدرس تصویری از سرور دریافت نشد.');
              }

              const imagesHTML = urls.map((src) => `<img src="${src}" alt="${alt}">`).join('');
              editor.insertHTML(imagesHTML);
              close();
            } catch (err) {
              errorBox.textContent = err.message || 'خطا در ارتباط با سرور';
              errorBox.style.display = 'block';
              submitBtn.disabled = false;
              submitBtn.textContent = 'درج در متن';
            }
            return;
          }

          // ۲. تبدیل آفلاین به Base64 در صورت نبود API
          if (files.length > 0) {
            const readers = files.map((file) => new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = () => resolve(`<img src="${reader.result}" alt="${alt}">`);
              reader.readAsDataURL(file);
            }));
            const imagesHTML = (await Promise.all(readers)).join('');
            editor.insertHTML(imagesHTML);
            close();
            return;
          }

          // ۳. درج با لینک مستقیم
          if (url) {
            editor.insertHTML(`<img src="${url}" alt="${alt}">`);
            close();
          }
        });
      }
    });

    // دکمه جدول
    const tableBtn = editor.createToolButton({
      title: 'افزودن جدول',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg>`,
      onClick: () => {
        openModal('ساخت جدول', `
          <label class="tn-field">تعداد ردیف<input type="number" name="rows" min="1" max="20" value="3"></label>
          <label class="tn-field">تعداد ستون<input type="number" name="cols" min="1" max="10" value="3"></label>
          <label class="tn-check"><input type="checkbox" name="header" checked> دارای ردیف سرستون</label>
        `, (modal, close) => {
          const rows = Math.max(1, parseInt(modal.querySelector('[name="rows"]').value, 10) || 2);
          const cols = Math.max(1, parseInt(modal.querySelector('[name="cols"]').value, 10) || 2);
          const hasHeader = modal.querySelector('[name="header"]').checked;

          let html = '<table>';
          for (let r = 0; r < rows; r++) {
            html += '<tr>';
            for (let c = 0; c < cols; c++) {
              html += (r === 0 && hasHeader) ? `<th>عنوان ${c + 1}</th>` : `<td>متن</td>`;
            }
            html += '</tr>';
          }
          html += '</table><p><br></p>';
          editor.insertHTML(html);
          close();
        });
      }
    });

    editor.addToolbarGroup([linkBtn, imgBtn, tableBtn]);
  }
});