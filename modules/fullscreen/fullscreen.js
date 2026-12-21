TNEditor.register({
  name: 'fullscreen',
  init(editor) {
    const actionsWrap = editor.container.querySelector('.tn-actions');
    if (!actionsWrap) return;

    let isFullscreen = false;

    const fsBtn = document.createElement('button');
    fsBtn.type = 'button';
    fsBtn.className = 'tn-icon-btn';
    fsBtn.title = 'حالت تمام‌صفحه (F11)';
    fsBtn.setAttribute('aria-label', 'حالت تمام‌صفحه');
    fsBtn.innerHTML = `
      <svg class="icon-expand" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="15 3 21 3 21 9"></polyline>
        <polyline points="9 21 3 21 3 15"></polyline>
        <line x1="21" y1="3" x2="14" y2="10"></line>
        <line x1="3" y1="21" x2="10" y2="14"></line>
      </svg>
      <svg class="icon-compress" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
        <polyline points="4 14 10 14 10 20"></polyline>
        <polyline points="20 10 14 10 14 4"></polyline>
        <line x1="14" y1="10" x2="21" y2="3"></line>
        <line x1="3" y1="21" x2="10" y2="14"></line>
      </svg>
    `;

    const setFullscreen = (state) => {
      isFullscreen = Boolean(state);
      editor.container.classList.toggle('is-fullscreen', isFullscreen);
      document.body.classList.toggle('tn-editor-fullscreen-lock', isFullscreen);
      fsBtn.title = isFullscreen ? 'خروج از تمام‌صفحه (Esc)' : 'حالت تمام‌صفحه (F11)';
      window.dispatchEvent(new Event('resize'));
    };

    editor.toggleFullscreen = () => setFullscreen(!isFullscreen);

    fsBtn.addEventListener('click', () => {
      editor.toggleFullscreen();
      editor.workspace.focus();
    });

    // خروج از تمام‌صفحه با کلید Escape (در صورت باز نبودن مودال)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isFullscreen && !editor.container.querySelector('.tn-modal-backdrop')) {
        setFullscreen(false);
      }
    });

    actionsWrap.prepend(fsBtn);
  }
});