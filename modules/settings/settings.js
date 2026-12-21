TNEditor.register({
  name: 'settings',
  init(editor) {
    // اطمینان از وجود متد setUploadConfig روی هسته
    if (typeof editor.setUploadConfig !== 'function') {
      editor.setUploadConfig = (config = {}) => {
        editor.options.upload = { ...(editor.options.upload || {}), ...config };
      };
    }

    const actionsWrap = editor.container.querySelector('.tn-actions');
    if (!actionsWrap) return;

    // دکمه آیکون تنظیمات در هدر ویرایشگر
    const settingsBtn = document.createElement('button');
    settingsBtn.type = 'button';
    settingsBtn.className = 'tn-icon-btn';
    settingsBtn.title = 'تنظیمات آپلود تصاویر';
    settingsBtn.setAttribute('aria-label', 'تنظیمات آپلود تصاویر');
    settingsBtn.innerHTML = `
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="3"></circle>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
      </svg>
    `;

    const openSettingsModal = () => {
      const cfg = editor.options.upload || {};
      const authHeader = cfg.headers?.Authorization || '';

      const backdrop = document.createElement('div');
      backdrop.className = 'tn-modal-backdrop';
      backdrop.innerHTML = `
        <form class="tn-modal tn-settings-modal">
          <div class="tn-settings-header">
            <h3>تنظیمات آپلود تصاویر</h3>
          </div>

          <label class="tn-field">
            آدرس API بک‌اند (URL)
            <input type="url" name="url" dir="ltr" value="${cfg.url || ''}" placeholder="https://example.com/api/upload-images">
          </label>

          <div class="tn-settings-grid">
            <label class="tn-field">
              مسیر پوشه مقصد (Folder)
              <input type="text" name="folder" dir="ltr" value="${cfg.folder || ''}" placeholder="articles/2026">
            </label>

            <label class="tn-field">
              نام فیلد فایل‌ها (FormData)
              <input type="text" name="fieldName" dir="ltr" value="${cfg.fieldName || 'files'}" placeholder="files">
            </label>
          </div>

          <label class="tn-field">
            هدر احراز هویت (Authorization)
            <input type="text" name="authorization" dir="ltr" value="${authHeader}" placeholder="Bearer YOUR_TOKEN">
          </label>

          <p class="tn-settings-hint">در صورت خالی بودن آدرس API، تصاویر به‌صورت آفلاین (Base64) در متن قرار می‌گیرند.</p>

          <div class="tn-modal-actions">
            <button type="button" class="tn-btn-ghost" data-cancel>انصراف</button>
            <button type="submit" class="tn-btn-primary">ذخیره تنظیمات</button>
          </div>
        </form>
      `;

      const close = () => backdrop.remove();
      backdrop.querySelector('[data-cancel]').addEventListener('click', close);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

      backdrop.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        const url = backdrop.querySelector('[name="url"]').value.trim();
        const folder = backdrop.querySelector('[name="folder"]').value.trim();
        const fieldName = backdrop.querySelector('[name="fieldName"]').value.trim() || 'files';
        const auth = backdrop.querySelector('[name="authorization"]').value.trim();

        const nextHeaders = { ...(cfg.headers || {}) };
        if (auth) {
          nextHeaders.Authorization = auth;
        } else {
          delete nextHeaders.Authorization;
        }

        editor.setUploadConfig({
          url,
          folder,
          fieldName,
          headers: nextHeaders
        });

        if (editor.statusEl) {
          const prev = editor.statusEl.textContent;
          editor.statusEl.textContent = 'تنظیمات آپلود ذخیره شد ✓';
          setTimeout(() => (editor.statusEl.textContent = prev), 1500);
        }

        close();
      });

      editor.container.appendChild(backdrop);
      backdrop.querySelector('[name="url"]')?.focus();
    };

    settingsBtn.addEventListener('click', openSettingsModal);
    actionsWrap.prepend(settingsBtn);
  }
});