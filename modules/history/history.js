TNEditor.register({
  name: 'history',
  init(editor) {
    const undoBtn = editor.createToolButton({
      title: 'بازگشت (Ctrl+Z)',
      command: 'undo',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>`
    });

    const redoBtn = editor.createToolButton({
      title: 'تکرار (Ctrl+Y)',
      command: 'redo',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13"/></svg>`
    });

    editor.addToolbarGroup([undoBtn, redoBtn]);

    // میانبرهای صفحه‌کلید (سازگار با کیبورد فارسی و انگلیسی با استفاده از e.code)
    editor.workspace.addEventListener('keydown', (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;

      switch (e.code) {
        case 'KeyB':
          e.preventDefault();
          editor.exec('bold');
          break;
        case 'KeyI':
          e.preventDefault();
          editor.exec('italic');
          break;
        case 'KeyU':
          e.preventDefault();
          editor.exec('underline');
          break;
        case 'KeyZ':
          e.preventDefault();
          editor.exec(e.shiftKey ? 'redo' : 'undo');
          break;
        case 'KeyY':
          e.preventDefault();
          editor.exec('redo');
          break;
        case 'KeyS':
          e.preventDefault();
          editor.emit('save', editor.getBundle());
          if (editor.statusEl) {
            const prev = editor.statusEl.textContent;
            editor.statusEl.textContent = 'ذخیره شد ✓';
            editor.statusEl.classList.add('is-saved');
            setTimeout(() => {
              editor.statusEl.textContent = prev;
              editor.statusEl.classList.remove('is-saved');
            }, 1400);
          }
          break;
      }
    });
  }
});