TNEditor.register({
  name: 'slash-commands',
  init(editor) {
    let menu = null;
    let filteredItems = [];
    let selectedIndex = 0;
    let activeSlashRange = null;

    const COMMANDS = [
      {
        id: 'h1',
        icon: 'H1',
        title: 'تیتر اصلی',
        desc: 'عنوان بزرگ بخش یا مقاله',
        keywords: 'h1 title heading تیتر عنوان',
        run: () => editor.exec('formatBlock', '<H1>')
      },
      {
        id: 'h2',
        icon: 'H2',
        title: 'تیتر بخش',
        desc: 'زیرعنوان اصلی متن',
        keywords: 'h2 heading تیتر سرفصل',
        run: () => editor.exec('formatBlock', '<H2>')
      },
      {
        id: 'h3',
        icon: 'H3',
        title: 'زیرتیتر',
        desc: 'عنوان فرعی پاراگراف',
        keywords: 'h3 subheading زیرتیتر',
        run: () => editor.exec('formatBlock', '<H3>')
      },
      {
        id: 'callout',
        icon: '!',
        title: 'باکس نکته',
        desc: 'کادر رنگی برای برجسته‌سازی متن',
        keywords: 'callout note warning نکته هشدار باکس',
        run: () => {
          if (typeof editor.insertCallout === 'function') {
            editor.insertCallout('info', 'نکته مهم', 'متن نکته را اینجا بنویسید...');
          } else {
            editor.insertHTML('<blockquote><strong>نکته:</strong> متن خود را بنویسید...</blockquote>');
          }
        }
      },
      {
        id: 'table',
        icon: '⊞',
        title: 'جدول',
        desc: 'درج جدول ۳×۳ با سرستون',
        keywords: 'table grid جدول',
        run: () => {
          editor.insertHTML(
            '<table><tr><th>ستون ۱</th><th>ستون ۲</th><th>ستون ۳</th></tr>' +
            '<tr><td>متن</td><td>متن</td><td>متن</td></tr>' +
            '<tr><td>متن</td><td>متن</td><td>متن</td></tr></table><p><br></p>'
          );
        }
      },
      {
        id: 'image',
        icon: '🖼',
        title: 'تصویر',
        desc: 'آپلود تصویر یا درج از طریق لینک',
        keywords: 'image photo img تصویر عکس',
        run: () => {
          const imgBtn = editor.toolbarEl.querySelector('[aria-label*="تصویر"]');
          if (imgBtn) imgBtn.click();
        }
      },
      {
        id: 'code',
        icon: '</>',
        title: 'بلوک کد',
        desc: 'باکس کدنویسی با دکمه کپی',
        keywords: 'code pre snippet کد برنامه',
        run: () => {
          const codeBtn = editor.toolbarEl.querySelector('[aria-label*="بلوک کد"]');
          if (codeBtn) {
            codeBtn.click();
          } else {
            editor.insertHTML('<pre><code>// کد خود را بنویسید</code></pre><p><br></p>');
          }
        }
      },
      {
        id: 'quote',
        icon: '”',
        title: 'نقل‌قول',
        desc: 'کادر نقل‌قول متنی',
        keywords: 'quote blockquote نقل قول',
        run: () => editor.exec('formatBlock', '<BLOCKQUOTE>')
      },
      {
        id: 'hr',
        icon: '—',
        title: 'خط جداکننده',
        desc: 'خط افقی برای تفکیک بخش‌ها',
        keywords: 'divider hr line خط جداکننده',
        run: () => editor.insertHTML('<hr><p><br></p>')
      }
    ];

    const closeMenu = () => {
      menu?.remove();
      menu = null;
      activeSlashRange = null;
      selectedIndex = 0;
    };

    const executeItem = (item) => {
      if (!item) return;
      if (activeSlashRange) {
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(activeSlashRange);
        activeSlashRange.deleteContents();
        editor.saveSelection();
      }
      closeMenu();
      item.run();
      editor.workspace.dispatchEvent(new Event('input', { bubbles: true }));
    };

    const renderList = () => {
      if (!menu) return;
      if (!filteredItems.length) {
        closeMenu();
        return;
      }

      menu.innerHTML = `
        <div class="tn-slash-head">درج سریع بلوک</div>
        ${filteredItems.map((item, idx) => `
          <button type="button" class="tn-slash-item ${idx === selectedIndex ? 'is-selected' : ''}" data-idx="${idx}">
            <span class="tn-slash-icon">${item.icon}</span>
            <span class="tn-slash-meta">
              <strong>${item.title}</strong>
              <span>${item.desc}</span>
            </span>
          </button>
        `).join('')}
      `;

      menu.querySelectorAll('.tn-slash-item').forEach((btn) => {
        btn.addEventListener('mousedown', (e) => {
          e.preventDefault();
          const idx = parseInt(btn.dataset.idx, 10);
          executeItem(filteredItems[idx]);
        });
      });

      menu.querySelector('.is-selected')?.scrollIntoView({ block: 'nearest' });
    };

    const positionMenu = (caretRange) => {
      if (!menu) return;
      const containerRect = editor.container.getBoundingClientRect();
      let rect = caretRange.getBoundingClientRect();

      if (!rect || (rect.top === 0 && rect.left === 0)) {
        const block = caretRange.startContainer.parentElement;
        rect = block ? block.getBoundingClientRect() : containerRect;
      }

      const menuRect = menu.getBoundingClientRect();
      let top = rect.bottom - containerRect.top + 6;
      if (top + menuRect.height > containerRect.height - 10) {
        top = Math.max(10, rect.top - containerRect.top - menuRect.height - 6);
      }

      let left = rect.left - containerRect.left;
      left = Math.max(10, Math.min(containerRect.width - menuRect.width - 10, left));

      menu.style.top = `${top}px`;
      menu.style.left = `${left}px`;
    };

    const checkSlashTrigger = () => {
      if (editor.container.classList.contains('is-code-mode')) {
        closeMenu();
        return;
      }

      const sel = window.getSelection();
      if (!sel.rangeCount || !sel.isCollapsed) {
        closeMenu();
        return;
      }

      const range = sel.getRangeAt(0);
      const node = range.startContainer;
      if (node.nodeType !== Node.TEXT_NODE || !editor.workspace.contains(node)) {
        closeMenu();
        return;
      }

      if (node.parentElement?.closest('.tn-codeblock')) {
        closeMenu();
        return;
      }

      const block = node.parentElement?.closest('p, div, h1, h2, h3, li, blockquote');
      if (!block || block === editor.workspace) {
        closeMenu();
        return;
      }

      const preRange = document.createRange();
      preRange.selectNodeContents(block);
      preRange.setEnd(node, range.startOffset);
      const textBeforeCaret = preRange.toString().replace(/\u200B/g, '');

      const match = textBeforeCaret.match(/^\/([^\s/]*)$/);
      if (!match) {
        closeMenu();
        return;
      }

      const query = match[1].toLowerCase();
      filteredItems = query
        ? COMMANDS.filter((c) => c.title.includes(query) || c.keywords.includes(query))
        : COMMANDS;

      if (!filteredItems.length) {
        closeMenu();
        return;
      }

      activeSlashRange = preRange.cloneRange();
      selectedIndex = Math.min(selectedIndex, filteredItems.length - 1);

      if (!menu) {
        menu = document.createElement('div');
        menu.className = 'tn-slash-menu tn-scroll';
        editor.container.appendChild(menu);
      }

      renderList();
      positionMenu(range);
    };

    editor.workspace.addEventListener('keydown', (e) => {
      if (!menu) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIndex = (selectedIndex + 1) % filteredItems.length;
        renderList();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIndex = (selectedIndex - 1 + filteredItems.length) % filteredItems.length;
        renderList();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeItem(filteredItems[selectedIndex]);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu();
      }
    });

    editor.workspace.addEventListener('keyup', (e) => {
      if (['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(e.key)) return;
      checkSlashTrigger();
    });

    editor.workspace.addEventListener('scroll', closeMenu);
    document.addEventListener('click', (e) => {
      if (menu && !menu.contains(e.target)) closeMenu();
    });
  }
});