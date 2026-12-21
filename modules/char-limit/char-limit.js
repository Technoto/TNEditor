TNEditor.register({
  name: 'char-limit',
  init(editor) {
    const footer = editor.container.querySelector('.tn-footer');
    if (!footer) return;

    const initialCfg = editor.options.charLimit || {};
    let config = {
      maxChars: Number(editor.options.maxChars ?? initialCfg.maxChars) || 0,
      maxWords: Number(editor.options.maxWords ?? initialCfg.maxWords) || 0
    };

    const wrap = document.createElement('div');
    wrap.className = 'tn-limit-wrap';
    wrap.innerHTML = `
      <button type="button" class="tn-limit-btn" data-limit-btn title="تنظیم سقف مجاز کاراکتر و کلمه">
        <span data-limit-label>بدون سقف</span>
      </button>
      <div class="tn-limit-track" data-limit-track style="display:none;">
        <div class="tn-limit-fill" data-limit-fill></div>
      </div>
    `;

    footer.insertBefore(wrap, editor.statusEl);

    const btn = wrap.querySelector('[data-limit-btn]');
    const labelEl = wrap.querySelector('[data-limit-label]');
    const trackEl = wrap.querySelector('[data-limit-track]');
    const fillEl = wrap.querySelector('[data-limit-fill]');

    const getCounts = () => {
      const text = editor.workspace.innerText.replace(/\u200B/g, '').trim();
      const chars = text.length;
      const words = text ? text.split(/\s+/).length : 0;
      return { chars, words };
    };

    // بررسی و به‌روزرسانی نوار پیشرفت رنگی بدون مسدود کردن تایپ کاربر
    const updateLimitUI = () => {
      const { chars, words } = getCounts();
      const hasCharLimit = config.maxChars > 0;
      const hasWordLimit = config.maxWords > 0;

      btn.classList.remove('is-warn', 'is-over');
      fillEl.classList.remove('is-warn', 'is-over');

      if (!hasCharLimit && !hasWordLimit) {
        trackEl.style.display = 'none';
        labelEl.textContent = 'تنظیم سقف';
        return;
      }

      trackEl.style.display = 'block';

      const charRatio = hasCharLimit ? chars / config.maxChars : 0;
      const wordRatio = hasWordLimit ? words / config.maxWords : 0;
      const maxRatio = Math.max(charRatio, wordRatio);
      const pct = Math.min(100, Math.round(maxRatio * 100));

      fillEl.style.width = `${pct}%`;

      if (maxRatio > 1) {
        btn.classList.add('is-over');
        fillEl.classList.add('is-over');
      } else if (maxRatio >= 0.8) {
        btn.classList.add('is-warn');
        fillEl.classList.add('is-warn');
      }

      const parts = [];
      if (hasCharLimit) {
        const diff = chars - config.maxChars;
        parts.push(
          diff > 0
            ? `${chars.toLocaleString('fa-IR')}/${config.maxChars.toLocaleString('fa-IR')} کاراکتر (+${diff.toLocaleString('fa-IR')} اضافه)`
            : `${chars.toLocaleString('fa-IR')}/${config.maxChars.toLocaleString('fa-IR')} کاراکتر`
        );
      }
      if (hasWordLimit) {
        const diff = words - config.maxWords;
        parts.push(
          diff > 0
            ? `${words.toLocaleString('fa-IR')}/${config.maxWords.toLocaleString('fa-IR')} کلمه (+${diff.toLocaleString('fa-IR')} اضافه)`
            : `${words.toLocaleString('fa-IR')}/${config.maxWords.toLocaleString('fa-IR')} کلمه`
        );
      }

      labelEl.textContent = parts.join(' • ');
    };

    editor.setCharLimit = ({ maxChars = 0, maxWords = 0 } = {}) => {
      config.maxChars = Math.max(0, parseInt(maxChars, 10) || 0);
      config.maxWords = Math.max(0, parseInt(maxWords, 10) || 0);
      updateLimitUI();
    };

    editor.getLimitStatus = () => {
      const { chars, words } = getCounts();
      return {
        chars,
        maxChars: config.maxChars,
        words,
        maxWords: config.maxWords,
        isOverLimit: (config.maxChars > 0 && chars > config.maxChars) || (config.maxWords > 0 && words > config.maxWords)
      };
    };

    // پنجره تنظیم سریع سقف کاراکتر و کلمه با کلیک روی نشانگر فوتر
    btn.addEventListener('click', () => {
      const backdrop = document.createElement('div');
      backdrop.className = 'tn-modal-backdrop';
      backdrop.innerHTML = `
        <form class="tn-modal">
          <h3>سقف مجاز کاراکتر و کلمه</h3>
          <label class="tn-field">
            حداکثر تعداد کاراکتر (۰ = نامحدود)
            <input type="number" name="maxChars" min="0" value="${config.maxChars}">
          </label>
          <label class="tn-field">
            حداکثر تعداد کلمه (۰ = نامحدود)
            <input type="number" name="maxWords" min="0" value="${config.maxWords}">
          </label>
          <p class="tn-settings-hint">در صورت عبور از سقف مجاز، نوار فوتر هشدار می‌دهد اما امکان ادامه تایپ باز می‌ماند.</p>
          <div class="tn-modal-actions">
            <button type="button" class="tn-btn-ghost" data-cancel>انصراف</button>
            <button type="submit" class="tn-btn-primary">اعمال محدودیت</button>
          </div>
        </form>
      `;

      const close = () => backdrop.remove();
      backdrop.querySelector('[data-cancel]').addEventListener('click', close);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

      backdrop.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        editor.setCharLimit({
          maxChars: backdrop.querySelector('[name="maxChars"]').value,
          maxWords: backdrop.querySelector('[name="maxWords"]').value
        });
        close();
      });

      editor.container.appendChild(backdrop);
      backdrop.querySelector('[name="maxChars"]')?.focus();
    });

    editor.on('change', updateLimitUI);
    updateLimitUI();
  }
});