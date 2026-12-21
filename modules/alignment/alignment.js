TNEditor.register({
  name: 'alignment',
  init(editor) {
    const alignRight = editor.createToolButton({
      title: 'راست‌چین',
      command: 'justifyRight',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 6H3M21 12H9M21 18H7"/></svg>`
    });

    const alignCenter = editor.createToolButton({
      title: 'وسط‌چین',
      command: 'justifyCenter',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 6H3M17 12H7M19 18H5"/></svg>`
    });

    const alignLeft = editor.createToolButton({
      title: 'چپ‌چین',
      command: 'justifyLeft',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 6H3M15 12H3M17 18H3"/></svg>`
    });

    const alignFull = editor.createToolButton({
      title: 'تراز کامل',
      command: 'justifyFull',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 6H3M21 12H3M21 18H3"/></svg>`
    });

    const ulBtn = editor.createToolButton({
      title: 'لیست نقطه‌ای',
      command: 'insertUnorderedList',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>`
    });

    const olBtn = editor.createToolButton({
      title: 'لیست عددی',
      command: 'insertOrderedList',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/></svg>`
    });

    // تغییر جهت پاراگراف بین راست‌به‌چپ و چپ‌به‌راست
    const dirBtn = editor.createToolButton({
      title: 'تغییر جهت متن (RTL / LTR)',
      html: `<span class="tn-dir-badge">RTL/LTR</span>`,
      onClick: () => {
        const sel = window.getSelection();
        if (!sel.rangeCount) return;
        let node = sel.anchorNode;
        if (node.nodeType === 3) node = node.parentElement;
        const block = node.closest('p, div, h1, h2, h3, li, blockquote') || editor.workspace;
        const nextDir = block.getAttribute('dir') === 'ltr' ? 'rtl' : 'ltr';
        block.setAttribute('dir', nextDir);
      }
    });

    editor.addToolbarGroup([alignRight, alignCenter, alignLeft, alignFull, ulBtn, olBtn, dirBtn]);
  }
});