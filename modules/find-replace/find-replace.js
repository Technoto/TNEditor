TNEditor.register({
  name: 'find-replace',
  init(editor) {
    let panel = null;
    let matches = [];
    let currentIndex = -1;
    let caseSensitive = false;

    const unwrapHighlights = () => {
      editor.workspace.querySelectorAll('mark[data-tn-find]').forEach((mark) => {
        const parent = mark.parentNode;
        mark.replaceWith(document.createTextNode(mark.textContent));
        parent?.normalize();
      });
      matches = [];
      currentIndex = -1;
    };

    const updateCounter = () => {
      const countEl = panel?.querySelector('[data-count]');
      if (!countEl) return;
      if (!matches.length) {
        countEl.textContent = '۰ از ۰';
      } else {
        countEl.textContent = `${(currentIndex + 1).toLocaleString('fa-IR')} از ${matches.length.toLocaleString('fa-IR')}`;
      }
    };

    const setActiveMatch = (idx) => {
      if (!matches.length) {
        currentIndex = -1;
        updateCounter();
        return;
      }
      matches.forEach((m) => m.classList.remove('is-current'));
      currentIndex = (idx + matches.length) % matches.length;
      const active = matches[currentIndex];
      active.classList.add('is-current');
      active.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      updateCounter();
    };

    const performSearch = () => {
      unwrapHighlights();
      if (!panel) return;

      const query = panel.querySelector('[data-search]').value;
      if (!query) {
        updateCounter();
        return;
      }

      const needle = caseSensitive ? query : query.toLowerCase();
      const walker = document.createTreeWalker(editor.workspace, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          const tag = node.parentElement?.tagName;
          if (tag === 'SCRIPT' || tag === 'STYLE') return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });

      const textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);

      textNodes.forEach((node) => {
        const text = node.nodeValue;
        const haystack = caseSensitive ? text : text.toLowerCase();
        let start = 0;
        let idx = haystack.indexOf(needle, start);
        if (idx === -1) return;

        const frag = document.createDocumentFragment();
        while (idx !== -1) {
          if (idx > start) {
            frag.appendChild(document.createTextNode(text.slice(start, idx)));
          }
          const mark = document.createElement('mark');
          mark.setAttribute('data-tn-find', '1');
          mark.textContent = text.slice(idx, idx + query.length);
          frag.appendChild(mark);
          matches.push(mark);

          start = idx + query.length;
          idx = haystack.indexOf(needle, start);
        }
        if (start < text.length) {
          frag.appendChild(document.createTextNode(text.slice(start)));
        }
        node.replaceWith(frag);
      });

      setActiveMatch(matches.length ? 0 : -1);
    };

    const replaceCurrent = () => {
      if (currentIndex < 0 || !matches[currentIndex]) return;
      const replacement = panel.querySelector('[data-replace]').value;
      const target = matches[currentIndex];
      const parent = target.parentNode;
      target.replaceWith(document.createTextNode(replacement));
      parent?.normalize();

      const nextIdx = currentIndex;
      performSearch();
      if (matches.length) setActiveMatch(nextIdx);
      editor.handleContentChange();
    };

    const replaceAll = () => {
      if (!matches.length) return;
      const replacement = panel.querySelector('[data-replace]').value;
      matches.forEach((mark) => {
        mark.replaceWith(document.createTextNode(replacement));
      });
      editor.workspace.normalize();
      matches = [];
      currentIndex = -1;
      updateCounter();
      editor.handleContentChange();
    };

    const closePanel = () => {
      unwrapHighlights();
      panel?.remove();
      panel = null;
      findBtn.classList.remove('is-active');
    };

    const openPanel = (focusReplace = false) => {
      if (editor.container.classList.contains('is-code-mode')) return;
      const selectedText = window.getSelection().toString().trim();

      if (!panel) {
        panel = document.createElement('div');
        panel.className = 'tn-find-panel';
        panel.innerHTML = `
          <div class="tn-find-row">
            <input type="text" class="tn-find-input" data-search placeholder="جستجو در متن...">
            <span class="tn-find-count" data-count>۰ از ۰</span>
            <button type="button" class="tn-find-btn" data-case title="حساسیت به حروف بزرگ و کوچک">Aa</button>
            <button type="button" class="tn-find-btn" data-prev title="مورد قبلی">▲</button>
            <button type="button" class="tn-find-btn" data-next title="مورد بعدی">▼</button>
            <button type="button" class="tn-find-btn" data-close title="بستن (Esc)">✕</button>
          </div>
          <div class="tn-find-row">
            <input type="text" class="tn-find-input" data-replace placeholder="جایگزینی با...">
            <button type="button" class="tn-find-btn" data-rep-one>جایگزین</button>
            <button type="button" class="tn-find-btn is-primary" data-rep-all>همه</button>
          </div>
        `;

        const searchInput = panel.querySelector('[data-search]');
        const replaceInput = panel.querySelector('[data-replace]');
        const caseBtn = panel.querySelector('[data-case]');

        searchInput.addEventListener('input', performSearch);
        searchInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            setActiveMatch(currentIndex + (e.shiftKey ? -1 : 1));
          } else if (e.key === 'Escape') {
            closePanel();
            editor.workspace.focus();
          }
        });

        replaceInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            replaceCurrent();
          } else if (e.key === 'Escape') {
            closePanel();
            editor.workspace.focus();
          }
        });

        caseBtn.addEventListener('click', () => {
          caseSensitive = !caseSensitive;
          caseBtn.classList.toggle('is-active', caseSensitive);
          performSearch();
        });

        panel.querySelector('[data-prev]').addEventListener('click', () => setActiveMatch(currentIndex - 1));
        panel.querySelector('[data-next]').addEventListener('click', () => setActiveMatch(currentIndex + 1));
        panel.querySelector('[data-rep-one]').addEventListener('click', replaceCurrent);
        panel.querySelector('[data-rep-all]').addEventListener('click', replaceAll);
        panel.querySelector('[data-close]').addEventListener('click', closePanel);

        editor.container.appendChild(panel);
        findBtn.classList.add('is-active');
      }

      const tbBottom = editor.toolbarEl.getBoundingClientRect().bottom - editor.container.getBoundingClientRect().top;
      panel.style.top = `${tbBottom + 8}px`;

      const searchInput = panel.querySelector('[data-search]');
      if (selectedText && !selectedText.includes('\n')) {
        searchInput.value = selectedText;
        performSearch();
      }

      if (focusReplace) {
        panel.querySelector('[data-replace]').focus();
      } else {
        searchInput.focus();
        searchInput.select();
      }
    };

    const findBtn = editor.createToolButton({
      title: 'جستجو و جایگزینی (Ctrl+F)',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>`,
      onClick: () => (panel ? closePanel() : openPanel(false))
    });

    editor.addToolbarGroup([findBtn]);

    // میانبر Ctrl+F و Ctrl+H
    editor.container.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.code === 'KeyF' || e.code === 'KeyH')) {
        e.preventDefault();
        openPanel(e.code === 'KeyH');
      }
    });
  }
});