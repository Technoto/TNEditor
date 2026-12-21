TNEditor.register({
  name: 'autosave',
  init(editor) {
    if (editor.options.autosave === false) return;

    const storageKey = editor.options.autosaveKey || `tn_editor_draft_${editor.targetEl.id || 'default'}`;
    const delay = editor.options.autosaveDelay || 900;
    let timer = null;

    const footer = editor.container.querySelector('.tn-footer');
    const pill = document.createElement('span');
    pill.className = 'tn-autosave-pill';
    pill.innerHTML = `<span class="tn-autosave-dot"></span><span data-as-text>ذخیره خودکار فعال</span>`;
    footer?.insertBefore(pill, editor.statusEl);

    const dotEl = pill.querySelector('.tn-autosave-dot');
    const textEl = pill.querySelector('[data-as-text]');

    const formatTime = (ts) => {
      try {
        return new Date(ts).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
      } catch (_) {
        return '';
      }
    };

    const readDraft = () => {
      try {
        const raw = localStorage.getItem(storageKey);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return null;
      }
    };

    const saveDraftNow = () => {
      try {
        const bundle = editor.getBundle();
        const isEmpty = !editor.workspace.innerText.replace(/\u200B/g, '').trim() && !bundle.css && !bundle.js;
        if (isEmpty) {
          localStorage.removeItem(storageKey);
          dotEl.classList.remove('is-saving');
          textEl.textContent = 'ذخیره خودکار فعال';
          return;
        }

        const payload = { ...bundle, updatedAt: Date.now() };
        localStorage.setItem(storageKey, JSON.stringify(payload));
        dotEl.classList.remove('is-saving');
        textEl.textContent = `ذخیره خودکار (${formatTime(payload.updatedAt)})`;
      } catch (_) {
        textEl.textContent = 'خطا در حافظه مرورگر';
      }
    };

    const scheduleSave = () => {
      dotEl.classList.add('is-saving');
      textEl.textContent = 'در حال ذخیره...';
      clearTimeout(timer);
      timer = setTimeout(saveDraftNow, delay);
    };

    const clearDraft = () => {
      clearTimeout(timer);
      try { localStorage.removeItem(storageKey); } catch (_) {}
      dotEl.classList.remove('is-saving');
      textEl.textContent = 'پیش‌نویس پاک شد';
    };

    editor.clearDraft = clearDraft;
    editor.saveDraft = saveDraftNow;

    // بررسی وجود پیش‌نویس قبلی هنگام باز شدن صفحه
    const existing = readDraft();
    if (existing && (existing.html || existing.css || existing.js)) {
      const current = editor.getBundle();
      const hasDiff = existing.html !== current.html || existing.css !== current.css || existing.js !== current.js;

      if (hasDiff) {
        const banner = document.createElement('div');
        banner.className = 'tn-autosave-banner';
        banner.innerHTML = `
          <span>یک پیش‌نویس ذخیره‌شده (${formatTime(existing.updatedAt)}) موجود است.</span>
          <div class="tn-autosave-actions">
            <button type="button" class="tn-as-btn is-primary" data-restore>بازیابی پیش‌نویس</button>
            <button type="button" class="tn-as-btn" data-discard>حذف</button>
          </div>
        `;

        banner.querySelector('[data-restore]').addEventListener('click', () => {
          editor.setData({ html: existing.html || '', css: existing.css || '', js: existing.js || '' });
          textEl.textContent = 'پیش‌نویس بازیابی شد ✓';
          banner.remove();
        });

        banner.querySelector('[data-discard]').addEventListener('click', () => {
          clearDraft();
          banner.remove();
        });

        editor.toolbarEl.insertAdjacentElement('afterend', banner);
      }
    }

    editor.on('change', scheduleSave);
    editor.on('save', saveDraftNow);
    window.addEventListener('beforeunload', () => {
      if (timer) saveDraftNow();
    });
  }
});