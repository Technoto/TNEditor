TNEditor.register({
  name: 'symbols',
  init(editor) {
    const ZWNJ = '\u200C';
    const SYMBOLS = [
      '«', '»', '،', '؛', '؟', '…', '–',
      '—', '•', '◦', '▪', '✓', '✕', '★',
      '×', '÷', '±', '≈', '≠', '≤', '≥',
      '%', '‰', '←', '→', '↑', '↓', '©'
    ];

    let popover = null;

    const insertTextAtCursor = (char) => {
      editor.restoreSelection();
      const sel = window.getSelection();
      if (!sel.rangeCount) return;

      const range = sel.getRangeAt(0);
      range.deleteContents();
      const textNode = document.createTextNode(char);
      range.insertNode(textNode);
      range.setStartAfter(textNode);
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);

      editor.saveSelection();
      editor.handleContentChange();
    };

    const closePopover = () => {
      popover?.remove();
      popover = null;
    };

    const togglePopover = (anchorBtn) => {
      if (popover) {
        closePopover();
        return;
      }

      editor.saveSelection();
      popover = document.createElement('div');
      popover.className = 'tn-symbols-popover';
      popover.innerHTML = `
        <div class="tn-sym-head">
          <span>علائم و کاراکتر ویژه</span>
          <button type="button" class="tn-sym-zwnj-btn" data-zwnj>نیم‌فاصله (Ctrl+Space)</button>
        </div>
        <div class="tn-sym-grid">
          ${SYMBOLS.map((s) => `<button type="button" class="tn-sym-item" data-char="${s}">${s}</button>`).join('')}
        </div>
      `;

      popover.addEventListener('mousedown', (e) => e.preventDefault());
      popover.querySelector('[data-zwnj]').addEventListener('click', () => {
        insertTextAtCursor(ZWNJ);
        closePopover();
      });
      popover.querySelectorAll('.tn-sym-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          insertTextAtCursor(btn.dataset.char);
          closePopover();
        });
      });

      editor.container.appendChild(popover);

      const containerRect = editor.container.getBoundingClientRect();
      const btnRect = anchorBtn.getBoundingClientRect();
      const popRect = popover.getBoundingClientRect();

      let top = btnRect.bottom - containerRect.top + 6;
      let left = btnRect.left - containerRect.left;
      left = Math.max(8, Math.min(containerRect.width - popRect.width - 8, left));

      popover.style.top = `${top}px`;
      popover.style.left = `${left}px`;
    };

    const zwnjBtn = editor.createToolButton({
      title: 'درج نیم‌فاصله (Ctrl+Space)',
      html: `<span class="tn-zwnj-label">نیم‌فاصله</span>`,
      onClick: () => insertTextAtCursor(ZWNJ)
    });

    const symbolsBtn = editor.createToolButton({
      title: 'درج کاراکتر ویژه و علائم نگارشی',
      html: `<span style="font-weight:700;font-size:0.95rem;">«Ω»</span>`,
      onClick: (btn) => togglePopover(btn)
    });

    editor.addToolbarGroup([zwnjBtn, symbolsBtn]);

    // میانبر صفحه‌کلید Ctrl + Space برای نیم‌فاصله
    editor.workspace.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.code === 'Space') {
        e.preventDefault();
        editor.saveSelection();
        insertTextAtCursor(ZWNJ);
      }
    });

    document.addEventListener('click', (e) => {
      if (popover && !popover.contains(e.target) && !symbolsBtn.contains(e.target)) {
        closePopover();
      }
    });
  }
});