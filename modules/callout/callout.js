TNEditor.register({
  name: 'callout',
  init(editor) {
    const TYPES = {
      info: { label: 'نکته', icon: 'ℹ', defaultTitle: 'نکته کاربردی' },
      warning: { label: 'هشدار', icon: '⚠', defaultTitle: 'هشدار و توجه' },
      success: { label: 'موفقیت', icon: '✓', defaultTitle: 'پیشنهاد ویژه' },
      danger: { label: 'خطا / مهم', icon: '✕', defaultTitle: 'اخطار مهم' }
    };

    const OUTPUT_CSS = `/* === TNEditor Callout Start === */
.tn-callout{margin:14px 0;padding:14px 16px;border-radius:14px;border-inline-start:4px solid #3b82f6;background:rgba(59,130,246,.1);display:flex;align-items:flex-start;gap:12px}
.tn-callout[data-type="warning"]{border-inline-start-color:#f59e0b;background:rgba(245,158,11,.12)}
.tn-callout[data-type="success"]{border-inline-start-color:#10b981;background:rgba(16,185,129,.11)}
.tn-callout[data-type="danger"]{border-inline-start-color:#ef4444;background:rgba(239,68,68,.11)}
.tn-callout-icon{width:28px;height:28px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;flex-shrink:0;background:rgba(59,130,246,.18);color:#2563eb}
.tn-callout[data-type="warning"] .tn-callout-icon{background:rgba(245,158,11,.22);color:#d97706}
.tn-callout[data-type="success"] .tn-callout-icon{background:rgba(16,185,129,.2);color:#059669}
.tn-callout[data-type="danger"] .tn-callout-icon{background:rgba(239,68,68,.2);color:#dc2626}
.tn-callout-body{flex:1;min-width:0}
.tn-callout-title{display:block;font-weight:700;margin-bottom:4px}
.tn-callout-text{margin:0;line-height:1.75}
.tn-callout [data-tn-co-editor-only]{display:none!important}
/* === TNEditor Callout End === */`;

    const syncCalloutCSS = () => {
      const hasCallout = Boolean(editor.workspace.querySelector('.tn-callout'));
      const blockRe = /\/\*\s*===\s*TNEditor Callout Start\s*===\s*\*\/[\s\S]*?\/\*\s*===\s*TNEditor Callout End\s*===\s*\*\//g;
      let nextCSS = (editor.customCSS || '').replace(blockRe, '').trim();

      if (hasCallout) {
        nextCSS = nextCSS ? `${nextCSS}\n\n${OUTPUT_CSS}` : OUTPUT_CSS;
      }
      if (nextCSS !== (editor.customCSS || '').trim()) {
        editor.customCSS = nextCSS;
      }
    };

    const insertCallout = (type = 'info', title = '', text = '') => {
      const meta = TYPES[type] || TYPES.info;
      const safeTitle = title.trim() || meta.defaultTitle;
      const safeText = text.trim() || 'متن توضیحات این بخش را اینجا بنویسید...';

      const html = `
        <div class="tn-callout" data-type="${type}">
          <span class="tn-callout-icon" contenteditable="false">${meta.icon}</span>
          <div class="tn-callout-body">
            <strong class="tn-callout-title">${safeTitle}</strong>
            <p class="tn-callout-text">${safeText}</p>
          </div>
          <div class="tn-callout-tools" contenteditable="false" data-tn-co-editor-only>
            <button type="button" class="tn-co-mini" data-co-cycle title="تغییر رنگ و نوع کادر">↻</button>
            <button type="button" class="tn-co-mini" data-co-del title="حذف باکس">✕</button>
          </div>
        </div><p><br></p>
      `;

      editor.insertHTML(html);
      syncCalloutCSS();
    };

    editor.insertCallout = insertCallout;

    const openCalloutModal = () => {
      editor.saveSelection();
      const selectedText = window.getSelection().toString().trim();
      let selectedType = 'info';

      const backdrop = document.createElement('div');
      backdrop.className = 'tn-modal-backdrop';
      backdrop.innerHTML = `
        <form class="tn-modal">
          <h3>درج باکس نکته و هشدار</h3>
          <div class="tn-callout-grid">
            ${Object.entries(TYPES).map(([key, cfg]) => `
              <button type="button" class="tn-co-choice ${key === selectedType ? 'is-active' : ''}" data-type="${key}">
                <span>${cfg.icon}</span>
                <span>${cfg.label}</span>
              </button>
            `).join('')}
          </div>
          <label class="tn-field">
            عنوان کادر
            <input type="text" name="title" value="${TYPES.info.defaultTitle}">
          </label>
          <label class="tn-field">
            متن پیام
            <input type="text" name="text" value="${selectedText}" placeholder="متن نکته یا هشدار...">
          </label>
          <div class="tn-modal-actions">
            <button type="button" class="tn-btn-ghost" data-cancel>انصراف</button>
            <button type="submit" class="tn-btn-primary">درج باکس</button>
          </div>
        </form>
      `;

      const titleInput = backdrop.querySelector('[name="title"]');
      backdrop.querySelectorAll('.tn-co-choice').forEach((btn) => {
        btn.addEventListener('click', () => {
          backdrop.querySelectorAll('.tn-co-choice').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          selectedType = btn.dataset.type;
          titleInput.value = TYPES[selectedType].defaultTitle;
        });
      });

      const close = () => backdrop.remove();
      backdrop.querySelector('[data-cancel]').addEventListener('click', close);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

      backdrop.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        insertCallout(selectedType, titleInput.value, backdrop.querySelector('[name="text"]').value);
        close();
      });

      editor.container.appendChild(backdrop);
      backdrop.querySelector('[name="text"]')?.focus();
    };

    const calloutBtn = editor.createToolButton({
      title: 'درج باکس نکته و هشدار',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><circle cx="12" cy="16" r="1" fill="currentColor" stroke="none"/></svg>`,
      onClick: openCalloutModal
    });

    editor.addToolbarGroup([calloutBtn]);

    // تغییر سریع نوع یا حذف باکس داخل محیط ویرایش
    const typeKeys = Object.keys(TYPES);
    editor.workspace.addEventListener('click', (e) => {
      const cycleBtn = e.target.closest('[data-co-cycle]');
      if (cycleBtn) {
        e.preventDefault();
        const box = cycleBtn.closest('.tn-callout');
        if (!box) return;
        const nextType = typeKeys[(typeKeys.indexOf(box.dataset.type) + 1) % typeKeys.length];
        box.dataset.type = nextType;
        const iconEl = box.querySelector('.tn-callout-icon');
        if (iconEl) iconEl.textContent = TYPES[nextType].icon;
        editor.handleContentChange();
        return;
      }

      const delBtn = e.target.closest('[data-co-del]');
      if (delBtn) {
        e.preventDefault();
        delBtn.closest('.tn-callout')?.remove();
        syncCalloutCSS();
        editor.handleContentChange();
      }
    });

    editor.workspace.addEventListener('input', syncCalloutCSS);
  }
});