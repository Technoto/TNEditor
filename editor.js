class TNEditor {
  static plugins = [];

  static register(plugin) {
    this.plugins.push(plugin);
  }

  static create(target, options = {}) {
    return new TNEditor(target, options);
  }

  setUploadConfig(config = {}) {
    this.options.upload = { ...this.options.upload, ...config };
  }

  constructor(target, options = {}) {
    this.targetEl = typeof target === 'string' ? document.querySelector(target) : target;
    if (!this.targetEl) throw new Error('TNEditor: المان هدف پیدا نشد.');

    this.options = {
      title: 'TNEditor',
      logo: '',
      placeholder: 'متن خود را اینجا بنویسید...',
      direction: 'rtl',
      height: '350px',
      cookieName: 'tn_editor_theme',
      plugins: null,
      initialHTML: '',
      initialCSS: '',
      initialJS: '',
      cssInput: null,
      jsInput: null,
      onChange: null,
      onSave: null,
      fontsFolder: 'fonts',
      fonts: [],
      ...options,
      upload: {
        url: '',
        folder: '',
        fieldName: 'files',
        headers: {},
        multiple: true,
        parseResponse: null,
        ...(options.upload || {})
      }
    };

    this.isTextarea = this.targetEl.tagName === 'TEXTAREA';
    this.savedRange = null;
    this.stateListeners = [];
    this.events = {};
    this._css = this.options.initialCSS || '';
    this._js = this.options.initialJS || '';

    document.execCommand('defaultParagraphSeparator', false, 'p');

    this.render();
    this.loadInitialContent();
    this.initTheme();
    this.initPlugins();
    this.bindEvents();
    this.updateStats();
  }

  get customCSS() { return this._css; }
  set customCSS(val) {
    this._css = val;
    this.syncTarget();
    this.emit('change', this.getBundle());
  }

  get customJS() { return this._js; }
  set customJS(val) {
    this._js = val;
    this.syncTarget();
    this.emit('change', this.getBundle());
  }

  render() {
    const logoSrc = typeof this.options.logo === 'string' ? this.options.logo : this.options.logo?.src;
    const logoAlt = (typeof this.options.logo === 'object' && this.options.logo?.alt) || this.options.title || 'Logo';
    const logoHeight = (typeof this.options.logo === 'object' && this.options.logo?.height) || '';

    const brandVisual = logoSrc
      ? `<img class="tn-brand-logo" src="${logoSrc}" alt="${logoAlt}"${logoHeight ? ` style="height:${logoHeight}"` : ''} onerror="this.outerHTML='<span class=\\'tn-logo-dot\\'></span>'">`
      : `<span class="tn-logo-dot"></span>`;

    this.container = document.createElement('div');
    this.container.className = 'tn-editor';
    this.container.setAttribute('dir', this.options.direction);

    this.container.innerHTML = `
      <header class="tn-header">
        <div class="tn-brand">
          ${brandVisual}
          ${this.options.title ? `<h2>${this.options.title}</h2>` : ''}
        </div>
        <div class="tn-actions">
          <button type="button" class="tn-icon-btn" data-tn-theme aria-label="تغییر پوسته" title="تغییر دارک/لایت مود">
            <svg class="icon-sun" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="5"></circle>
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"></path>
            </svg>
            <svg class="icon-moon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          </button>
        </div>
      </header>
      <div class="tn-toolbar" role="toolbar" aria-label="نوار ابزار ویرایشگر"></div>
      <div class="tn-workspace tn-scroll" contenteditable="true" data-placeholder="${this.options.placeholder}" style="min-height:${this.options.height}"></div>
      <footer class="tn-footer">
        <span data-tn-words>۰ کلمه | ۰ کاراکتر</span>
        <span class="tn-status" data-tn-status>حالت دیداری • آفلاین</span>
      </footer>
    `;

    this.themeBtn = this.container.querySelector('[data-tn-theme]');
    this.toolbarEl = this.container.querySelector('.tn-toolbar');
    this.workspace = this.container.querySelector('.tn-workspace');
    this.wordCountEl = this.container.querySelector('[data-tn-words]');
    this.statusEl = this.container.querySelector('[data-tn-status]');

    if (this.isTextarea) {
      this.targetEl.style.display = 'none';
      this.targetEl.insertAdjacentElement('afterend', this.container);
    } else {
      this._originalHTML = this.targetEl.innerHTML;
      this.targetEl.innerHTML = '';
      this.targetEl.appendChild(this.container);
    }
  }

  loadInitialContent() {
    if (this.options.initialHTML) {
      this.workspace.innerHTML = this.options.initialHTML;
    } else if (this.isTextarea && this.targetEl.value.trim()) {
      this.workspace.innerHTML = this.targetEl.value;
    } else if (!this.isTextarea && this._originalHTML?.trim()) {
      this.workspace.innerHTML = this._originalHTML;
    }
    this.syncTarget();
  }

  syncTarget() {
    if (this.isTextarea) {
      this.targetEl.value = this.getHTML();
    }
    const cssEl = typeof this.options.cssInput === 'string' ? document.querySelector(this.options.cssInput) : this.options.cssInput;
    const jsEl = typeof this.options.jsInput === 'string' ? document.querySelector(this.options.jsInput) : this.options.jsInput;
    if (cssEl) cssEl.value = this.getCSS();
    if (jsEl) jsEl.value = this.getJS();
  }

  initPlugins() {
    const allowed = this.options.plugins;
    TNEditor.plugins.forEach((plugin) => {
      if (!allowed || allowed.includes(plugin.name)) {
        if (typeof plugin.init === 'function') plugin.init(this);
      }
    });
  }

  on(event, fn) {
    (this.events[event] ||= []).push(fn);
    return this;
  }

  emit(event, payload) {
    (this.events[event] || []).forEach((fn) => fn(payload, this));
    if (event === 'change' && typeof this.options.onChange === 'function') this.options.onChange(payload, this);
    if (event === 'save' && typeof this.options.onSave === 'function') this.options.onSave(payload, this);
  }

  onStateChange(fn) {
    this.stateListeners.push(fn);
  }

  notifyStateChange() {
    this.stateListeners.forEach((fn) => fn());
  }

  saveSelection() {
    const sel = window.getSelection();
    if (sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      if (this.workspace.contains(range.commonAncestorContainer)) {
        this.savedRange = range.cloneRange();
      }
    }
  }

  restoreSelection() {
    this.workspace.focus();
    const sel = window.getSelection();
    sel.removeAllRanges();
    if (this.savedRange) {
      sel.addRange(this.savedRange);
    } else {
      const range = document.createRange();
      range.selectNodeContents(this.workspace);
      range.collapse(false);
      sel.addRange(range);
    }
  }

  exec(command, value = null) {
    this.workspace.focus();
    document.execCommand(command, false, value);
    this.handleContentChange();
  }

  insertHTML(html) {
    this.restoreSelection();
    const sel = window.getSelection();
    if (!sel.rangeCount) return;

    const range = sel.getRangeAt(0);
    range.deleteContents();
    const fragment = range.createContextualFragment(html);
    const lastNode = fragment.lastChild;
    range.insertNode(fragment);

    if (lastNode) {
      range.setStartAfter(lastNode);
      range.collapse(true);
      sel.removeAllRanges();
      sel.addRange(range);
    }
    this.saveSelection();
    this.handleContentChange();
  }

  // پاک‌سازی کاراکترهای مخفی و تگ‌های اضافه مرورگر در خروجی HTML
  getHTML() {
    const clone = this.workspace.cloneNode(true);

    clone.querySelectorAll('span').forEach((span) => {
      if (span.style.fontSize === '1rem') {
        span.style.removeProperty('font-size');
      }
      if (!span.getAttribute('style')?.trim() && span.attributes.length <= 1) {
        span.replaceWith(...span.childNodes);
      }
    });

    return clone.innerHTML
      .replace(/\u200B/g, '')
      .replace(/<span[^>]*>\s*(<br\s*\/?>)\s*<\/span>/gi, '$1')
      .trim();
  }

  getCSS() { return this._css.trim(); }
  getJS() { return this._js.trim(); }
  getBundle() { return { html: this.getHTML(), css: this.getCSS(), js: this.getJS() }; }

  setHTML(html = '') {
    this.workspace.innerHTML = html;
    this.handleContentChange();
  }

  setCSS(css = '') { this.customCSS = css; }
  setJS(js = '') { this.customJS = js; }

  setData({ html = '', css = '', js = '' } = {}) {
    this._css = css;
    this._js = js;
    this.setHTML(html);
  }

  // خروجی استاندارد در چهارچوب اختصاصی برای قرارگیری درون صفحات HTML دیگر
  getOutput() {
    const { html, css, js } = this.getBundle();
    const safeJS = js.replace(/<\/script>/gi, '<\\/script>');
    return [
      css ? `<style>\n${css}\n</style>` : '',
      `<div class="tn-content" dir="${this.options.direction}">`,
      html,
      '</div>',
      safeJS ? `<script>\n${safeJS}\n<\/script>` : ''
    ].filter(Boolean).join('\n');
  }

  getFullDocument() {
    return this.getOutput();
  }

  setCookie(name, value, days = 365) {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
  }

  getCookie(name) {
    const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return match ? decodeURIComponent(match[1]) : null;
  }

  initTheme() {
    const savedTheme = this.getCookie(this.options.cookieName);
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.applyTheme(savedTheme || (systemDark ? 'dark' : 'light'), false);
  }

  applyTheme(theme, save = true) {
    document.documentElement.setAttribute('data-theme', theme);
    if (save) this.setCookie(this.options.cookieName, theme);
  }

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    this.applyTheme(current === 'dark' ? 'light' : 'dark', true);
  }

  updateStats() {
    const text = this.workspace.innerText.replace(/\u200B/g, '').trim();
    const chars = text.length;
    const words = text ? text.split(/\s+/).length : 0;
    this.wordCountEl.textContent = `${words.toLocaleString('fa-IR')} کلمه | ${chars.toLocaleString('fa-IR')} کاراکتر`;
  }

  handleContentChange() {
    this.updateStats();
    this.syncTarget();
    this.notifyStateChange();
    this.emit('change', this.getBundle());
  }

  bindEvents() {
    this.themeBtn?.addEventListener('click', () => this.toggleTheme());
    this.workspace?.addEventListener('input', () => this.handleContentChange());
    ['keyup', 'mouseup', 'focus'].forEach((evt) => {
      this.workspace?.addEventListener(evt, () => {
        this.saveSelection();
        this.notifyStateChange();
      });
    });
  }

  destroy() {
    this.container.remove();
    if (this.isTextarea) {
      this.targetEl.style.display = '';
    } else {
      this.targetEl.innerHTML = this._originalHTML || '';
    }
  }
}