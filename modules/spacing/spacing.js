TNEditor.register({
  name: 'spacing',
  init(editor) {
    const MIN_LH = 1.0;
    const MAX_LH = 4.0;
    const PRESETS = [1.0, 1.2, 1.5, 1.8, 2.0, 2.5, 3.0];
    const BLOCK_SELECTOR = 'p, h1, h2, h3, h4, h5, h6, li, blockquote, div';

    const listId = `tn-lh-presets-${Math.random().toString(36).slice(2, 7)}`;

    const box = document.createElement('div');
    box.className = 'tn-spacing-box';
    box.title = 'فاصله بین خطوط (Line Height)';
    box.innerHTML = `
      <span class="tn-sp-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M6 7l3-3 3 3M9 4v16M6 17l3 3 3-3M15 6h6M15 12h6M15 18h6"/>
        </svg>
      </span>
      <button type="button" class="tn-sp-step" data-step="-0.1" aria-label="کاهش فاصله خطوط">−</button>
      <input type="number" class="tn-sp-input" step="0.1" min="${MIN_LH}" max="${MAX_LH}" value="1.8" list="${listId}" aria-label="عدد فاصله خطوط">
      <button type="button" class="tn-sp-step" data-step="0.1" aria-label="افزایش فاصله خطوط">+</button>
      <datalist id="${listId}">
        ${PRESETS.map((n) => `<option value="${n}"></option>`).join('')}
      </datalist>
    `;

    const input = box.querySelector('.tn-sp-input');
    const stepBtns = box.querySelectorAll('.tn-sp-step');

    const clampLH = (val) => {
      const num = parseFloat(val);
      if (Number.isNaN(num)) return null;
      return Math.round(Math.min(MAX_LH, Math.max(MIN_LH, num)) * 10) / 10;
    };

    const getTargetBlocks = (range) => {
      const blocks = new Set();
      const addFromNode = (node) => {
        if (!node) return;
        const el = node.nodeType === 3 ? node.parentElement : node;
        const block = el?.closest(BLOCK_SELECTOR);
        if (block && block !== editor.workspace && editor.workspace.contains(block)) {
          blocks.add(block);
        }
      };

      addFromNode(range.startContainer);
      addFromNode(range.endContainer);

      editor.workspace.querySelectorAll(BLOCK_SELECTOR).forEach((el) => {
        if (el !== editor.workspace && range.intersectsNode(el)) {
          blocks.add(el);
        }
      });

      return Array.from(blocks);
    };

    const applyLineHeight = (rawVal) => {
      const lh = clampLH(rawVal);
      if (!lh) return;

      input.value = lh;
      editor.restoreSelection();
      const sel = window.getSelection();
      if (!sel.rangeCount) return;

      const range = sel.getRangeAt(0);
      const blocks = getTargetBlocks(range);

      if (blocks.length > 0) {
        blocks.forEach((b) => {
          b.style.lineHeight = String(lh);
        });
      } else {
        document.execCommand('formatBlock', false, '<p>');
        const afterSel = window.getSelection();
        if (afterSel.rangeCount) {
          getTargetBlocks(afterSel.getRangeAt(0)).forEach((b) => {
            b.style.lineHeight = String(lh);
          });
        }
      }

      editor.saveSelection();
      editor.handleContentChange();
    };

    input.addEventListener('mousedown', () => editor.saveSelection());
    input.addEventListener('change', () => applyLineHeight(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyLineHeight(input.value);
        editor.workspace.focus();
      }
    });

    stepBtns.forEach((btn) => {
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        editor.saveSelection();
      });
      btn.addEventListener('click', () => {
        const delta = parseFloat(btn.dataset.step);
        const current = parseFloat(input.value) || 1.8;
        applyLineHeight(current + delta);
      });
    });

    // قرارگیری کنترل فاصله خطوط در ردیف بالای نوار ابزار
    editor.addToolbarGroup([box], { row: 'top' });

    // دکمه‌های افزایش و کاهش تورفتگی در ردیف پایین نوار ابزار
    const indentBtn = editor.createToolButton({
      title: 'افزایش تورفتگی',
      command: 'indent',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 6H3M15 12H3M21 18H3M21 9l-3 3 3 3"/></svg>`
    });

    const outdentBtn = editor.createToolButton({
      title: 'کاهش تورفتگی',
      command: 'outdent',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 6H3M15 12H3M21 18H3M18 9l3 3-3 3"/></svg>`
    });

    editor.addToolbarGroup([indentBtn, outdentBtn], { row: 'bottom' });

    // تشخیص خودکار فاصله خطوط متن زیر مکان‌نما
    editor.onStateChange(() => {
      if (document.activeElement === input) return;
      const sel = window.getSelection();
      if (!sel.rangeCount) return;

      let node = sel.anchorNode;
      if (!node) return;
      if (node.nodeType === 3) node = node.parentElement;
      if (!editor.workspace.contains(node)) return;

      const styles = window.getComputedStyle(node);
      const lh = parseFloat(styles.lineHeight);
      const fs = parseFloat(styles.fontSize);
      if (!Number.isNaN(lh) && !Number.isNaN(fs) && fs > 0) {
        input.value = (Math.round((lh / fs) * 10) / 10);
      }
    });
  }
});