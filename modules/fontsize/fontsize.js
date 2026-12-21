TNEditor.register({
  name: 'fontsize',
  init(editor) {
    const MIN_SIZE = 8;
    const MAX_SIZE = 200;
    const PRESETS = [12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 64];

    const listId = `tn-fs-presets-${Math.random().toString(36).slice(2, 7)}`;

    const box = document.createElement('div');
    box.className = 'tn-fontsize-box';
    box.title = 'سایز فونت (پیکسل)';
    box.innerHTML = `
      <button type="button" class="tn-fs-step" data-step="-1" aria-label="کاهش سایز فونت">−</button>
      <input type="number" class="tn-fs-input" min="${MIN_SIZE}" max="${MAX_SIZE}" value="16" list="${listId}" aria-label="عدد سایز فونت">
      <span class="tn-fs-unit">px</span>
      <button type="button" class="tn-fs-step" data-step="1" aria-label="افزایش سایز فونت">+</button>
      <datalist id="${listId}">
        ${PRESETS.map((n) => `<option value="${n}"></option>`).join('')}
      </datalist>
    `;

    const input = box.querySelector('.tn-fs-input');
    const stepBtns = box.querySelectorAll('.tn-fs-step');

    const clampSize = (val) => {
      const num = parseInt(val, 10);
      if (Number.isNaN(num)) return null;
      return Math.min(MAX_SIZE, Math.max(MIN_SIZE, num));
    };

    const applyFontSize = (rawVal, keepSelection = true) => {
      const size = clampSize(rawVal);
      if (!size) return;

      input.value = size;
      editor.restoreSelection();
      const sel = window.getSelection();
      if (!sel.rangeCount) return;

      // حالت مکان‌نمای خالی (بدون انتخاب متن)
      if (sel.isCollapsed) {
        let anchor = sel.anchorNode;
        if (anchor?.nodeType === 3) anchor = anchor.parentElement;

        if (anchor && anchor.tagName === 'SPAN' && anchor.textContent === '\u200B') {
          anchor.style.fontSize = `${size}px`;
        } else {
          const span = document.createElement('span');
          span.style.fontSize = `${size}px`;
          span.textContent = '\u200B';
          const range = sel.getRangeAt(0);
          range.insertNode(span);
          range.setStart(span.firstChild, 1);
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
        }
        editor.saveSelection();
        editor.handleContentChange();
        return;
      }

      // اعمال سایز عددی روی متن انتخاب‌شده و حذف تگ‌های font قدیمی
      document.execCommand('fontSize', false, '7');
      const createdSpans = [];

      editor.workspace.querySelectorAll('font[size="7"]').forEach((fontEl) => {
        const span = document.createElement('span');
        span.style.fontSize = `${size}px`;

        // پاک‌سازی سایزهای قبلی داخل محدوده انتخاب‌شده تا سایز جدید اعمال شود
        fontEl.querySelectorAll('[style*="font-size"]').forEach((child) => {
          child.style.removeProperty('font-size');
        });

        while (fontEl.firstChild) span.appendChild(fontEl.firstChild);
        fontEl.replaceWith(span);
        createdSpans.push(span);
      });

      // حفظ انتخاب متن برای تغییر پیاپی با دکمه‌های + و -
      if (keepSelection && createdSpans.length > 0) {
        const range = document.createRange();
        range.setStartBefore(createdSpans[0]);
        range.setEndAfter(createdSpans[createdSpans.length - 1]);
        sel.removeAllRanges();
        sel.addRange(range);
        editor.saveSelection();
      }

      editor.handleContentChange();
    };

    // ذخیره انتخاب متن پیش از تغییر فوکوس
    input.addEventListener('mousedown', () => editor.saveSelection());
    input.addEventListener('change', () => applyFontSize(input.value, true));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyFontSize(input.value, true);
        editor.workspace.focus();
      }
    });

    stepBtns.forEach((btn) => {
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        editor.saveSelection();
      });
      btn.addEventListener('click', () => {
        const delta = parseInt(btn.dataset.step, 10);
        const current = parseInt(input.value, 10) || 16;
        applyFontSize(current + delta, true);
      });
    });

    editor.addToolbarGroup([box]);

    // تشخیص خودکار سایز فونت متن زیر مکان‌نما
    editor.onStateChange(() => {
      if (document.activeElement === input) return;
      const sel = window.getSelection();
      if (!sel.rangeCount) return;

      let node = sel.anchorNode;
      if (!node) return;
      if (node.nodeType === 3) node = node.parentElement;
      if (!editor.workspace.contains(node)) return;

      const px = Math.round(parseFloat(window.getComputedStyle(node).fontSize));
      if (!Number.isNaN(px)) input.value = px;
    });
  }
});