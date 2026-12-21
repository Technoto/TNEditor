TNEditor.register({
  name: 'source',
  init(editor) {
    let isCodeMode = false;
    let activeTab = 'html';

    // مرتب‌سازی ساده HTML برای خوانایی بهتر
    const formatHTML = (raw) => {
      return raw
        .replace(/>\s+</g, '><')
        .replace(/(<\/?(?:p|div|h[1-6]|ul|ol|li|table|thead|tbody|tr|th|td|blockquote|section|article|header|footer)[^>]*>)/gi, '\n$1')
        .replace(/\n{2,}/g, '\n')
        .trim();
    };

    // ساخت پنل کدنویسی
    const panel = document.createElement('div');
    panel.className = 'tn-code-panel';
    panel.innerHTML = `
      <div class="tn-code-bar">
        <div class="tn-code-tabs">
          <button type="button" class="tn-code-tab is-active" data-tab="html">HTML</button>
          <button type="button" class="tn-code-tab" data-tab="css">CSS</button>
          <button type="button" class="tn-code-tab" data-tab="js">JS</button>
        </div>
        <div class="tn-code-tools">
          <button type="button" class="tn-code-action" data-act="format">مرتب‌سازی HTML</button>
          <button type="button" class="tn-code-action" data-act="preview">پیش‌نمایش زنده</button>
          <button type="button" class="tn-code-action" data-act="copy">کپی خروجی کامل</button>
          <button type="button" class="tn-code-action is-primary" data-act="download">دانلود .html</button>
        </div>
      </div>
      <textarea class="tn-code-area tn-scroll" spellcheck="false" placeholder="کد خود را اینجا بنویسید..."></textarea>
    `;

    editor.workspace.insertAdjacentElement('afterend', panel);

    const textarea = panel.querySelector('.tn-code-area');
    const tabs = panel.querySelectorAll('.tn-code-tab');

    const updateTabDots = () => {
      tabs.forEach((t) => {
        const key = t.dataset.tab;
        const val = key === 'html' ? editor.getHTML() : key === 'css' ? editor.getCSS() : editor.getJS();
        t.classList.toggle('has-content', Boolean(val));
      });
    };

    const loadTabContent = (tab) => {
      activeTab = tab;
      tabs.forEach((t) => t.classList.toggle('is-active', t.dataset.tab === tab));

      if (tab === 'html') {
        textarea.value = formatHTML(editor.workspace.innerHTML);
        textarea.placeholder = '<p>کد HTML محتوا...</p>';
      } else if (tab === 'css') {
        textarea.value = editor.customCSS;
        textarea.placeholder = '/* استایل‌های اختصاصی CSS */\np { color: #4f46e5; }';
      } else {
        textarea.value = editor.customJS;
        textarea.placeholder = '// اسکریپت اختصاصی JS\nconsole.log("TNEditor Ready");';
      }
      updateTabDots();
    };

    const saveCurrentTab = () => {
      if (activeTab === 'html') {
        editor.workspace.innerHTML = textarea.value;
        editor.updateStats();
      } else if (activeTab === 'css') {
        editor.customCSS = textarea.value;
      } else {
        editor.customJS = textarea.value;
      }
      updateTabDots();
    };

    // پشتیبانی از کلید Tab برای تورفتگی استاندارد کد
    textarea.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        textarea.value = textarea.value.substring(0, start) + '  ' + textarea.value.substring(end);
        textarea.selectionStart = textarea.selectionEnd = start + 2;
        saveCurrentTab();
      }
    });

    textarea.addEventListener('input', saveCurrentTab);

    tabs.forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        saveCurrentTab();
        loadTabContent(tabBtn.dataset.tab);
        textarea.focus();
      });
    });

    // پیش‌نمایش زنده ایزوله (HTML + CSS + JS)
    const openPreview = () => {
      saveCurrentTab();
      const backdrop = document.createElement('div');
      backdrop.className = 'tn-modal-backdrop';
      backdrop.innerHTML = `
        <div class="tn-modal tn-preview-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h3>پیش‌نمایش زنده (HTML + CSS + JS)</h3>
            <button type="button" class="tn-btn-ghost" data-close>بستن</button>
          </div>
          <iframe class="tn-preview-frame" sandbox="allow-scripts"></iframe>
        </div>
      `;
      const close = () => backdrop.remove();
      backdrop.querySelector('[data-close]').addEventListener('click', close);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

      editor.container.appendChild(backdrop);
      backdrop.querySelector('iframe').srcdoc = editor.getFullDocument();
    };

    panel.querySelector('[data-act="format"]').addEventListener('click', () => {
      if (activeTab !== 'html') loadTabContent('html');
      textarea.value = formatHTML(textarea.value);
      saveCurrentTab();
    });

    panel.querySelector('[data-act="preview"]').addEventListener('click', openPreview);

    panel.querySelector('[data-act="copy"]').addEventListener('click', async (e) => {
      saveCurrentTab();
      const btn = e.currentTarget;
      const oldText = btn.textContent;
      try {
        await navigator.clipboard.writeText(editor.getFullDocument());
        btn.textContent = 'کپی شد ✓';
        setTimeout(() => (btn.textContent = oldText), 1500);
      } catch (_) {
        textarea.select();
        document.execCommand('copy');
      }
    });

    panel.querySelector('[data-act="download"]').addEventListener('click', () => {
      saveCurrentTab();
      const blob = new Blob([editor.getFullDocument()], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'tn-editor-output.html';
      a.click();
      URL.revokeObjectURL(url);
    });

    // دکمه جابه‌جایی بین حالت دیداری و حالت کد
    const toggleBtn = editor.createToolButton({
      title: 'نمایش و ویرایش کد (HTML / CSS / JS)',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg><span>کد و خروجی</span>`,
      onClick: (btn) => {
        isCodeMode = !isCodeMode;
        editor.container.classList.toggle('is-code-mode', isCodeMode);
        btn.classList.toggle('is-active', isCodeMode);

        if (isCodeMode) {
          loadTabContent(activeTab);
          textarea.focus();
          if (editor.statusEl) editor.statusEl.textContent = 'حالت کد (HTML/CSS/JS) • آفلاین';
        } else {
          saveCurrentTab();
          editor.workspace.focus();
          if (editor.statusEl) editor.statusEl.textContent = 'حالت دیداری • آفلاین';
        }
      }
    });
    toggleBtn.classList.add('tn-source-btn');

    editor.addToolbarGroup([toggleBtn]);
  }
});