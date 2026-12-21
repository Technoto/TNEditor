TNEditor.register({
  name: 'toc',
  init(editor) {
    const OUTPUT_CSS = `/* === TNEditor TOC Start === */
.tn-toc{margin:0 0 18px;padding:14px 18px;border-radius:14px;background:rgba(148,163,184,.1);border:1px solid rgba(148,163,184,.28)}
.tn-toc-head{display:flex;align-items:center;justify-content:space-between;padding-bottom:8px;margin-bottom:8px;border-bottom:1px solid rgba(148,163,184,.25)}
.tn-toc-title{font-weight:700;font-size:15px}
.tn-toc-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.tn-toc-list li.tn-toc-h2{padding-inline-start:16px}
.tn-toc-list li.tn-toc-h3{padding-inline-start:32px;font-size:.92em}
.tn-toc-list a{color:#4f46e5;text-decoration:none}
.tn-toc-list a:hover{text-decoration:underline}
.tn-toc [data-tn-toc-editor-only]{display:none!important}
/* === TNEditor TOC End === */`;

    const syncTOCCSS = () => {
      const hasTOC = Boolean(editor.workspace.querySelector('.tn-toc'));
      const blockRe = /\/\*\s*===\s*TNEditor TOC Start\s*===\s*\*\/[\s\S]*?\/\*\s*===\s*TNEditor TOC End\s*===\s*\*\//g;
      let nextCSS = (editor.customCSS || '').replace(blockRe, '').trim();

      if (hasTOC) {
        nextCSS = nextCSS ? `${nextCSS}\n\n${OUTPUT_CSS}` : OUTPUT_CSS;
      }
      if (nextCSS !== (editor.customCSS || '').trim()) {
        editor.customCSS = nextCSS;
      }
    };

    const generateOrUpdateTOC = () => {
      const headings = Array.from(editor.workspace.querySelectorAll('h1, h2, h3'))
        .filter((h) => !h.closest('.tn-toc') && h.textContent.trim().length > 0);

      if (!headings.length) {
        if (editor.statusEl) {
          const prev = editor.statusEl.textContent;
          editor.statusEl.textContent = 'ابتدا تیتر (H1 تا H3) در متن ایجاد کنید';
          setTimeout(() => (editor.statusEl.textContent = prev), 2200);
        }
        return;
      }

      const usedIds = new Set();
      const itemsHTML = headings.map((h, idx) => {
        const text = h.textContent.trim();
        let id = h.id;
        if (!id || usedIds.has(id)) {
          id = `tn-heading-${idx + 1}`;
          h.id = id;
        }
        usedIds.add(id);
        const levelClass = `tn-toc-${h.tagName.toLowerCase()}`;
        return `<li class="${levelClass}"><a href="#${id}">${text}</a></li>`;
      }).join('');

      let tocEl = editor.workspace.querySelector('.tn-toc');
      if (!tocEl) {
        tocEl = document.createElement('nav');
        tocEl.className = 'tn-toc';
        tocEl.setAttribute('aria-label', 'فهرست مطالب');
        tocEl.setAttribute('contenteditable', 'false');
        editor.workspace.prepend(tocEl);
      }

      tocEl.innerHTML = `
        <div class="tn-toc-head">
          <span class="tn-toc-title">فهرست مطالب</span>
          <div class="tn-toc-actions" data-tn-toc-editor-only>
            <button type="button" class="tn-toc-btn" data-toc-refresh title="به‌روزرسانی سرفصل‌ها">↻ بروزرسانی</button>
            <button type="button" class="tn-toc-btn" data-toc-del title="حذف فهرست">✕</button>
          </div>
        </div>
        <ul class="tn-toc-list">${itemsHTML}</ul>
      `;

      syncTOCCSS();
      editor.handleContentChange();
    };

    editor.generateTOC = generateOrUpdateTOC;

    const tocBtn = editor.createToolButton({
      title: 'ساخت یا به‌روزرسانی فهرست مطالب (TOC)',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>`,
      onClick: generateOrUpdateTOC
    });

    editor.addToolbarGroup([tocBtn]);

    editor.workspace.addEventListener('click', (e) => {
      if (e.target.closest('[data-toc-refresh]')) {
        e.preventDefault();
        generateOrUpdateTOC();
      } else if (e.target.closest('[data-toc-del]')) {
        e.preventDefault();
        e.target.closest('.tn-toc')?.remove();
        syncTOCCSS();
        editor.handleContentChange();
      }
    });

    editor.workspace.addEventListener('input', syncTOCCSS);
  }
});