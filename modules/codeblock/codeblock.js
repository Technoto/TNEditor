TNEditor.register({
  name: 'codeblock',
  init(editor) {
    const LANGS = ['CODE', 'HTML', 'CSS', 'JS', 'PHP', 'PYTHON', 'SQL', 'JSON', 'BASH'];

    const OUTPUT_CSS = `/* === TNEditor CodeBlock Start === */
.tn-codeblock{margin:14px 0;border-radius:12px;background:#0f172a;color:#e2e8f0;overflow:hidden;direction:ltr;text-align:left;border:1px solid rgba(148,163,184,.25)}
.tn-codeblock-head{display:flex;align-items:center;justify-content:space-between;padding:8px 14px;background:#1e293b;border-bottom:1px solid rgba(148,163,184,.2);font-family:monospace;font-size:12px}
.tn-codeblock-lang{font-weight:700;color:#94a3b8;text-transform:uppercase}
.tn-codeblock-copy{padding:3px 10px;border-radius:6px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;font-family:inherit;font-size:12px;cursor:pointer}
.tn-codeblock-copy:hover{background:rgba(255,255,255,.18)}
.tn-codeblock [data-tn-cb-editor-only]{display:none!important}
.tn-codeblock pre{margin:0;padding:14px 16px;overflow-x:auto;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13.5px;line-height:1.65}
/* === TNEditor CodeBlock End === */`;

    const OUTPUT_JS = `/* === TNEditor CodeBlock JS Start === */
document.addEventListener('click',function(e){var btn=e.target.closest('.tn-codeblock-copy');if(!btn)return;var code=btn.closest('.tn-codeblock')?.querySelector('code');if(!code)return;navigator.clipboard?.writeText(code.innerText).then(function(){var t=btn.textContent;btn.textContent='کپی شد ✓';setTimeout(function(){btn.textContent=t},1500)})});
/* === TNEditor CodeBlock JS End === */`;

    // همگام‌سازی خودکار استایل و اسکریپت دکمه کپی در خروجی نهایی
    const syncCodeBlockAssets = () => {
      const hasBlock = Boolean(editor.workspace.querySelector('.tn-codeblock'));
      const cssRe = /\/\*\s*===\s*TNEditor CodeBlock Start\s*===\s*\*\/[\s\S]*?\/\*\s*===\s*TNEditor CodeBlock End\s*===\s*\*\//g;
      const jsRe = /\/\*\s*===\s*TNEditor CodeBlock JS Start\s*===\s*\*\/[\s\S]*?\/\*\s*===\s*TNEditor CodeBlock JS End\s*===\s*\*\//g;

      let nextCSS = (editor.customCSS || '').replace(cssRe, '').trim();
      let nextJS = (editor.customJS || '').replace(jsRe, '').trim();

      if (hasBlock) {
        nextCSS = nextCSS ? `${nextCSS}\n\n${OUTPUT_CSS}` : OUTPUT_CSS;
        nextJS = nextJS ? `${nextJS}\n\n${OUTPUT_JS}` : OUTPUT_JS;
      }

      if (nextCSS !== (editor.customCSS || '').trim()) editor.customCSS = nextCSS;
      if (nextJS !== (editor.customJS || '').trim()) editor.customJS = nextJS;
    };

    const insertCodeBlock = () => {
      editor.restoreSelection();
      const sel = window.getSelection();
      const selectedText = sel.toString();

      const block = document.createElement('div');
      block.className = 'tn-codeblock';
      block.dataset.lang = 'CODE';
      block.innerHTML = `
        <div class="tn-codeblock-head" contenteditable="false">
          <span class="tn-codeblock-lang">CODE</span>
          <div class="tn-codeblock-actions">
            <select class="tn-cb-lang-select" data-tn-cb-editor-only title="زبان کد">
              ${LANGS.map((l) => `<option value="${l}">${l}</option>`).join('')}
            </select>
            <button type="button" class="tn-codeblock-copy">کپی کد</button>
            <button type="button" class="tn-cb-del" data-tn-cb-editor-only title="حذف بلوک کد">✕</button>
          </div>
        </div>
        <pre class="tn-scroll"><code contenteditable="true" spellcheck="false"></code></pre>
      `;

      const codeEl = block.querySelector('code');
      codeEl.textContent = selectedText || '// کد خود را اینجا بنویسید...';

      const trailingP = document.createElement('p');
      trailingP.innerHTML = '<br>';

      if (sel.rangeCount) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        range.insertNode(trailingP);
        range.insertNode(block);
      } else {
        editor.workspace.append(block, trailingP);
      }

      // انتخاب متن نمونه برای شروع سریع تایپ
      const codeRange = document.createRange();
      codeRange.selectNodeContents(codeEl);
      sel.removeAllRanges();
      sel.addRange(codeRange);

      syncCodeBlockAssets();
      editor.handleContentChange();
    };

    const codeBlockBtn = editor.createToolButton({
      title: 'درج بلوک کد (Code Block)',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 10l-2 2 2 2M15 10l2 2-2 2"/></svg>`,
      onClick: insertCodeBlock
    });

    editor.addToolbarGroup([codeBlockBtn]);

    // رویدادهای داخل بلوک کد (تغییر زبان، کپی و حذف)
    editor.workspace.addEventListener('change', (e) => {
      if (e.target.classList.contains('tn-cb-lang-select')) {
        const block = e.target.closest('.tn-codeblock');
        if (block) {
          block.dataset.lang = e.target.value;
          block.querySelector('.tn-codeblock-lang').textContent = e.target.value;
          editor.handleContentChange();
        }
      }
    });

    editor.workspace.addEventListener('click', (e) => {
      const copyBtn = e.target.closest('.tn-codeblock-copy');
      if (copyBtn) {
        e.preventDefault();
        const code = copyBtn.closest('.tn-codeblock')?.querySelector('code');
        if (code) {
          navigator.clipboard?.writeText(code.innerText).then(() => {
            const old = copyBtn.textContent;
            copyBtn.textContent = 'کپی شد ✓';
            setTimeout(() => (copyBtn.textContent = old), 1400);
          });
        }
        return;
      }

      const delBtn = e.target.closest('.tn-cb-del');
      if (delBtn) {
        e.preventDefault();
        delBtn.closest('.tn-codeblock')?.remove();
        syncCodeBlockAssets();
        editor.handleContentChange();
      }
    });

    // مدیریت کلیدهای Tab و Enter داخل بلوک کد
    editor.workspace.addEventListener('keydown', (e) => {
      const codeEl = e.target.closest?.('.tn-codeblock code');
      if (!codeEl) return;

      if (e.key === 'Tab') {
        e.preventDefault();
        document.execCommand('insertText', false, '  ');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        document.execCommand('insertText', false, '\n');
      }
    });

    editor.workspace.addEventListener('input', syncCodeBlockAssets);
  }
});