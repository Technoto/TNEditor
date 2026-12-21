TNEditor.register({
  name: 'fonts',
  init(editor) {
    const folder = (editor.options.fontsFolder || 'fonts').replace(/\/+$/, '');
    const FONT_EXT_RE = /\.(woff2|woff|ttf|otf|eot)$/i;
    const FORMAT_MAP = {
      woff2: 'woff2',
      woff: 'woff',
      ttf: 'truetype',
      otf: 'opentype',
      eot: 'embedded-opentype'
    };
    const WEIGHT_MAP = {
      thin: '100',
      extralight: '200',
      ultralight: '200',
      light: '300',
      regular: '400',
      normal: '400',
      medium: '500',
      semibold: '600',
      demibold: '600',
      bold: '700',
      extrabold: '800',
      ultrabold: '800',
      black: '900',
      heavy: '900'
    };

    const fontMap = new Map();
    const forcedFamilies = new Set();

    const parseFontEntry = (entry) => {
      if (!entry) return null;

      if (typeof entry === 'object') {
        const rawFile = entry.file || entry.path || entry.src;
        if (!rawFile) return null;
        const cleanPath = rawFile.includes('/') ? rawFile : `${folder}/${rawFile}`;
        const extMatch = cleanPath.match(FONT_EXT_RE);
        const ext = extMatch ? extMatch[1].toLowerCase() : 'woff2';

        return {
          family: (entry.name || entry.family || 'CustomFont').trim(),
          path: cleanPath,
          format: entry.format || FORMAT_MAP[ext] || ext,
          weight: String(entry.weight || '400'),
          style: entry.style || 'normal'
        };
      }

      const cleanPath = entry.includes('/') ? entry : `${folder}/${entry}`;
      const fileName = decodeURIComponent(cleanPath.split('/').pop().split('?')[0]);
      const extMatch = fileName.match(FONT_EXT_RE);
      if (!extMatch) return null;

      const ext = extMatch[1].toLowerCase();
      const baseName = fileName.slice(0, -extMatch[0].length);
      const parts = baseName.split(/[-_.]+/);

      let weight = '400';
      let style = 'normal';

      while (parts.length > 1) {
        const last = parts[parts.length - 1].toLowerCase();
        if (last === 'italic' || last === 'oblique') {
          style = 'italic';
          parts.pop();
        } else if (last.endsWith('italic') && WEIGHT_MAP[last.replace('italic', '')]) {
          style = 'italic';
          weight = WEIGHT_MAP[last.replace('italic', '')];
          parts.pop();
        } else if (WEIGHT_MAP[last]) {
          weight = WEIGHT_MAP[last];
          parts.pop();
        } else {
          break;
        }
      }

      const family = parts.join(' ').trim() || baseName;
      return {
        family,
        path: cleanPath,
        format: FORMAT_MAP[ext] || ext,
        weight,
        style
      };
    };

    const registerFonts = (list = []) => {
      list.forEach((item) => {
        const info = parseFontEntry(item);
        if (!info) return;
        if (!fontMap.has(info.family)) fontMap.set(info.family, []);
        const variants = fontMap.get(info.family);
        if (!variants.some((v) => v.path === info.path && v.weight === info.weight && v.style === info.style)) {
          variants.push(info);
        }
      });
    };

    const buildFontFaceCSS = (family) => {
      const variants = fontMap.get(family) || [];
      return variants.map((v) => [
        '@font-face {',
        `  font-family: '${family}';`,
        `  src: url('${v.path}') format('${v.format}');`,
        `  font-weight: ${v.weight};`,
        `  font-style: ${v.style};`,
        '  font-display: swap;',
        '}'
      ].join('\n')).join('\n');
    };

    const injectEditorStyles = () => {
      let styleEl = document.getElementById('tn-discovered-fonts');
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'tn-discovered-fonts';
        document.head.appendChild(styleEl);
      }
      const rules = [];
      fontMap.forEach((_, family) => rules.push(buildFontFaceCSS(family)));
      styleEl.textContent = rules.join('\n');
    };

    // تشخیص فونت‌های استفاده‌شده در HTML (با یا بدون کوتیشن) و افزودن @font-face به CSS
    const syncOutputFontCSS = () => {
      const html = editor.workspace.innerHTML;
      const activeFamilies = new Set();

      fontMap.forEach((_, family) => {
        const escaped = family.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`font-family\\s*:[^;"]*['"]?${escaped}['"]?`, 'i');
        if (re.test(html) || forcedFamilies.has(family)) {
          activeFamilies.add(family);
        }
      });

      const START = '/* === TNEditor Fonts Start === */';
      const END = '/* === TNEditor Fonts End === */';
      const blockRe = /\/\*\s*===\s*TNEditor Fonts Start\s*===\s*\*\/[\s\S]*?\/\*\s*===\s*TNEditor Fonts End\s*===\s*\*\//g;

      let baseCSS = (editor.customCSS || '').replace(blockRe, '').trim();

      if (activeFamilies.size > 0) {
        const generated = Array.from(activeFamilies).map(buildFontFaceCSS).join('\n\n');
        const fontBlock = `${START}\n${generated}\n${END}`;
        baseCSS = baseCSS ? `${fontBlock}\n\n${baseCSS}` : fontBlock;
      }

      if (baseCSS !== (editor.customCSS || '').trim()) {
        editor.customCSS = baseCSS;
      }
    };

    const fontSelect = document.createElement('select');
    fontSelect.className = 'tn-font-select';
    fontSelect.title = 'انتخاب فونت';
    fontSelect.setAttribute('aria-label', 'انتخاب فونت');

    const renderSelectOptions = () => {
      const currentVal = fontSelect.value;
      fontSelect.innerHTML = '<option value="">فونت پیش‌فرض</option>';
      fontMap.forEach((_, family) => {
        const opt = document.createElement('option');
        opt.value = family;
        opt.textContent = family;
        opt.style.fontFamily = `'${family}', sans-serif`;
        fontSelect.appendChild(opt);
      });
      if (fontMap.has(currentVal)) fontSelect.value = currentVal;
    };

    const normalizeFontTags = () => {
      editor.workspace.querySelectorAll('font[face]').forEach((fontEl) => {
        const span = document.createElement('span');
        span.style.fontFamily = `'${fontEl.getAttribute('face')}', sans-serif`;
        while (fontEl.firstChild) span.appendChild(fontEl.firstChild);
        fontEl.replaceWith(span);
      });
    };

    const applyFont = (family) => {
      editor.restoreSelection();
      const sel = window.getSelection();

      if (!family) {
        forcedFamilies.clear();
        editor.exec('removeFormat');
        syncOutputFontCSS();
        return;
      }

      forcedFamilies.add(family);

      if (sel.rangeCount && sel.isCollapsed) {
        let anchor = sel.anchorNode;
        if (anchor?.nodeType === 3) anchor = anchor.parentElement;

        // اگر مکان‌نما داخل یک span خالی قبلی بود، همان را به‌روز کن تا تو در تو نشود
        if (anchor && anchor.tagName === 'SPAN' && anchor.textContent === '\u200B') {
          anchor.style.fontFamily = `'${family}', sans-serif`;
        } else {
          const span = document.createElement('span');
          span.style.fontFamily = `'${family}', sans-serif`;
          span.textContent = '\u200B';
          const range = sel.getRangeAt(0);
          range.insertNode(span);
          range.setStart(span.firstChild, 1);
          range.collapse(true);
          sel.removeAllRanges();
          sel.addRange(range);
        }
      } else {
        document.execCommand('fontName', false, family);
        normalizeFontTags();
      }

      forcedFamilies.delete(family);
      syncOutputFontCSS();
      editor.handleContentChange();
    };

    fontSelect.addEventListener('mousedown', () => editor.saveSelection());
    fontSelect.addEventListener('change', (e) => applyFont(e.target.value));

    editor.addToolbarGroup([fontSelect]);

    editor.onStateChange(() => {
      const sel = window.getSelection();
      if (!sel.rangeCount) return;
      let node = sel.anchorNode;
      if (!node) return;
      if (node.nodeType === 3) node = node.parentElement;
      if (!editor.workspace.contains(node)) return;

      const computed = window.getComputedStyle(node).fontFamily || '';
      let matched = '';
      fontMap.forEach((_, family) => {
        if (computed.toLowerCase().includes(family.toLowerCase())) {
          matched = family;
        }
      });
      fontSelect.value = matched;
    });

    editor.workspace.addEventListener('input', syncOutputFontCSS);

    const loadFonts = () => {
      fontMap.clear();
      if (Array.isArray(window.TN_FONTS)) registerFonts(window.TN_FONTS);
      if (Array.isArray(editor.options.fonts)) registerFonts(editor.options.fonts);

      injectEditorStyles();
      renderSelectOptions();
      syncOutputFontCSS();
    };

    editor.refreshFonts = loadFonts;
    loadFonts();
  }
});