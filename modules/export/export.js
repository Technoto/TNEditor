TNEditor.register({
  name: 'export',
  init(editor) {
    // تبدیل هوشمند محتوای ویرایشگر به Markdown استاندارد
    const htmlToMarkdown = () => {
      const clone = editor.workspace.cloneNode(true);

      // حذف عناصر موقت ویرایشگر
      clone.querySelectorAll('mark[data-tn-find]').forEach((m) => {
        m.replaceWith(document.createTextNode(m.textContent));
      });
      clone.querySelectorAll('[data-tn-cb-editor-only]').forEach((el) => el.remove());

      const serializeChildren = (el, ctx = {}) => {
        return Array.from(el.childNodes).map((node) => serializeNode(node, ctx)).join('');
      };

      const serializeTable = (table) => {
        const rows = Array.from(table.querySelectorAll('tr')).map((tr) =>
          Array.from(tr.children).map((cell) =>
            serializeChildren(cell, { inTable: true }).replace(/\|/g, '\\|').replace(/\n+/g, ' ').trim()
          )
        );
        if (!rows.length) return '';
        const colCount = Math.max(...rows.map((r) => r.length));
        const padRow = (r) => Array.from({ length: colCount }, (_, i) => r[i] || '');

        const header = `| ${padRow(rows[0]).join(' | ')} |`;
        const divider = `| ${Array(colCount).fill('---').join(' | ')} |`;
        const body = rows.slice(1).map((r) => `| ${padRow(r).join(' | ')} |`).join('\n');

        return `\n${[header, divider, body].filter(Boolean).join('\n')}\n\n`;
      };

      const serializeNode = (node, ctx = {}) => {
        if (node.nodeType === Node.TEXT_NODE) {
          return node.nodeValue.replace(/\u200B/g, '');
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return '';

        const tag = node.tagName.toUpperCase();

        if (node.classList?.contains('tn-codeblock')) {
          const lang = (node.dataset.lang || '').toLowerCase();
          const code = (node.querySelector('code')?.innerText || '').replace(/\n+$/, '');
          return `\n\`\`\`${lang === 'code' ? '' : lang}\n${code}\n\`\`\`\n\n`;
        }

        switch (tag) {
          case 'H1': return `\n# ${serializeChildren(node, ctx).trim()}\n\n`;
          case 'H2': return `\n## ${serializeChildren(node, ctx).trim()}\n\n`;
          case 'H3': return `\n### ${serializeChildren(node, ctx).trim()}\n\n`;
          case 'H4': return `\n#### ${serializeChildren(node, ctx).trim()}\n\n`;
          case 'H5': return `\n##### ${serializeChildren(node, ctx).trim()}\n\n`;
          case 'H6': return `\n###### ${serializeChildren(node, ctx).trim()}\n\n`;
          case 'P':
          case 'DIV': {
            const inner = serializeChildren(node, ctx).trim();
            return inner ? `${inner}\n\n` : '';
          }
          case 'BR':
            return ctx.inTable ? ' ' : '\n';
          case 'STRONG':
          case 'B': {
            const inner = serializeChildren(node, ctx).trim();
            return inner ? `**${inner}**` : '';
          }
          case 'EM':
          case 'I': {
            const inner = serializeChildren(node, ctx).trim();
            return inner ? `*${inner}*` : '';
          }
          case 'S':
          case 'STRIKE':
          case 'DEL': {
            const inner = serializeChildren(node, ctx).trim();
            return inner ? `~~${inner}~~` : '';
          }
          case 'U':
            return `<u>${serializeChildren(node, ctx)}</u>`;
          case 'CODE':
            return `\`${node.textContent}\``;
          case 'PRE':
            return `\n\`\`\`\n${node.textContent.trim()}\n\`\`\`\n\n`;
          case 'BLOCKQUOTE': {
            const lines = serializeChildren(node, ctx).trim().split('\n');
            return `\n${lines.map((l) => `> ${l}`).join('\n')}\n\n`;
          }
          case 'UL':
          case 'OL': {
            const ordered = tag === 'OL';
            const depth = ctx.listDepth || 0;
            const indent = '  '.repeat(depth);
            const items = Array.from(node.children)
              .filter((li) => li.tagName === 'LI')
              .map((li, idx) => {
                const prefix = ordered ? `${idx + 1}. ` : '- ';
                const content = serializeChildren(li, { ...ctx, listDepth: depth + 1 }).trim();
                return `${indent}${prefix}${content}`;
              })
              .join('\n');
            return `\n${items}\n\n`;
          }
          case 'LI':
            return serializeChildren(node, ctx);
          case 'A': {
            const href = node.getAttribute('href') || '';
            const label = serializeChildren(node, ctx).trim() || href;
            return `[${label}](${href})`;
          }
          case 'IMG': {
            const alt = node.getAttribute('alt') || 'image';
            const src = node.getAttribute('src') || '';
            return `![${alt}](${src})`;
          }
          case 'FIGURE': {
            const img = node.querySelector('img');
            const cap = node.querySelector('figcaption')?.textContent.trim();
            const imgMd = img ? serializeNode(img, ctx) : '';
            return cap ? `\n${imgMd}\n*${cap}*\n\n` : `\n${imgMd}\n\n`;
          }
          case 'TABLE':
            return serializeTable(node);
          case 'HR':
            return '\n---\n\n';
          default:
            return serializeChildren(node, ctx);
        }
      };

      return serializeChildren(clone)
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    };

    // چاپ تمیز و ذخیره PDF با استفاده از iframe ایزوله
    const printDocument = () => {
      const { html, css } = editor.getBundle();
      const dir = editor.options.direction || 'rtl';

      const printFrame = document.createElement('iframe');
      printFrame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;';
      document.body.appendChild(printFrame);

      const docHTML = `<!DOCTYPE html>
<html lang="fa" dir="${dir}">
<head>
  <meta charset="UTF-8">
  <title>${editor.options.title || 'خروجی چاپی'}</title>
  <style>
    body {
      font-family: system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif;
      color: #0f172a;
      line-height: 1.85;
      padding: 24px;
      margin: 0;
    }
    img { max-width: 100%; height: auto; border-radius: 8px; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: start; }
    th { background: #f1f5f9; }
    blockquote { border-inline-start: 3px solid #4f46e5; padding: 6px 14px; color: #475569; margin: 10px 0; }
    @media print {
      @page { margin: 16mm; }
      body { padding: 0; }
    }
    ${css}
  </style>
</head>
<body>
  <div class="tn-content" dir="${dir}">${html}</div>
</body>
</html>`;

      printFrame.onload = () => {
        setTimeout(() => {
          printFrame.contentWindow?.focus();
          printFrame.contentWindow?.print();
          setTimeout(() => printFrame.remove(), 1500);
        }, 150);
      };

      printFrame.srcdoc = docHTML;
    };

    editor.getMarkdown = htmlToMarkdown;
    editor.print = printDocument;

    const openExportModal = () => {
      const mdContent = htmlToMarkdown();

      const backdrop = document.createElement('div');
      backdrop.className = 'tn-modal-backdrop';
      backdrop.innerHTML = `
        <div class="tn-modal tn-export-modal">
          <h3>خروجی چاپی / PDF و Markdown</h3>

          <div class="tn-export-print-card">
            <div class="tn-export-print-info">
              <strong>چاپ یا ذخیره به صورت PDF</strong>
              <span>رندر تمیز متن، جداول، فونت‌ها و تصاویر بدون عناصر اضافی ویرایشگر</span>
            </div>
            <button type="button" class="tn-btn-primary" data-print>چاپ / PDF</button>
          </div>

          <label class="tn-field">
            خروجی استاندارد Markdown (.md)
            <textarea class="tn-md-area tn-scroll" spellcheck="false">${mdContent}</textarea>
          </label>

          <div class="tn-modal-actions">
            <button type="button" class="tn-btn-ghost" data-close>بستن</button>
            <button type="button" class="tn-btn-ghost" data-copy-md>کپی Markdown</button>
            <button type="button" class="tn-btn-primary" data-download-md>دانلود فایل .md</button>
          </div>
        </div>
      `;

      const close = () => backdrop.remove();
      const mdArea = backdrop.querySelector('.tn-md-area');

      backdrop.querySelector('[data-close]').addEventListener('click', close);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

      backdrop.querySelector('[data-print]').addEventListener('click', () => {
        close();
        printDocument();
      });

      backdrop.querySelector('[data-copy-md]').addEventListener('click', async (e) => {
        const btn = e.currentTarget;
        const prev = btn.textContent;
        try {
          await navigator.clipboard.writeText(mdArea.value);
          btn.textContent = 'کپی شد ✓';
          setTimeout(() => (btn.textContent = prev), 1500);
        } catch (_) {
          mdArea.select();
          document.execCommand('copy');
        }
      });

      backdrop.querySelector('[data-download-md]').addEventListener('click', () => {
        const blob = new Blob([mdArea.value], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'tn-editor-content.md';
        a.click();
        URL.revokeObjectURL(url);
      });

      editor.container.appendChild(backdrop);
    };

    const exportBtn = editor.createToolButton({
      title: 'خروجی چاپ / PDF و Markdown',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
      onClick: openExportModal
    });

    editor.addToolbarGroup([exportBtn]);
  }
});