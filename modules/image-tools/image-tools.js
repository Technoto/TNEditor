TNEditor.register({
  name: 'image-tools',
  init(editor) {
    let activeImg = null;
    let overlay = null;
    let bar = null;

    const getWrapper = (img) => img.closest('figure.tn-figure') || img;

    const destroyUI = () => {
      overlay?.remove();
      bar?.remove();
      overlay = null;
      bar = null;
      activeImg = null;
    };

    const positionUI = () => {
      if (!activeImg || !overlay || !bar || !editor.workspace.contains(activeImg)) {
        destroyUI();
        return;
      }

      const containerRect = editor.container.getBoundingClientRect();
      const wsRect = editor.workspace.getBoundingClientRect();
      const imgRect = activeImg.getBoundingClientRect();

      // مخفی کردن موقت اگر تصویر خارج از کادر اسکرول باشد
      if (imgRect.bottom < wsRect.top || imgRect.top > wsRect.bottom) {
        overlay.style.display = 'none';
        bar.style.display = 'none';
        return;
      }

      overlay.style.display = 'block';
      bar.style.display = 'inline-flex';

      const top = imgRect.top - containerRect.top;
      const left = imgRect.left - containerRect.left;

      overlay.style.top = `${top}px`;
      overlay.style.left = `${left}px`;
      overlay.style.width = `${imgRect.width}px`;
      overlay.style.height = `${imgRect.height}px`;

      const sizeBadge = overlay.querySelector('.tn-img-size-badge');
      if (sizeBadge) {
        sizeBadge.textContent = `${Math.round(imgRect.width)} × ${Math.round(imgRect.height)}`;
      }

      const barRect = bar.getBoundingClientRect();
      let barTop = top - barRect.height - 8;
      if (barTop < 8) barTop = top + 8;

      let barLeft = left + (imgRect.width - barRect.width) / 2;
      barLeft = Math.max(8, Math.min(containerRect.width - barRect.width - 8, barLeft));

      bar.style.top = `${barTop}px`;
      bar.style.left = `${barLeft}px`;
    };

    const applyAlignment = (align) => {
      if (!activeImg) return;
      const target = getWrapper(activeImg);
      target.dataset.align = align;
      target.style.display = target.tagName === 'FIGURE' ? 'table' : 'block';

      if (align === 'right') {
        target.style.marginLeft = 'auto';
        target.style.marginRight = '0';
      } else if (align === 'center') {
        target.style.marginLeft = 'auto';
        target.style.marginRight = 'auto';
      } else if (align === 'left') {
        target.style.marginLeft = '0';
        target.style.marginRight = 'auto';
      }

      updateBarStates();
      positionUI();
      editor.handleContentChange();
    };

    const toggleCaption = () => {
      if (!activeImg) return;
      const existingFigure = activeImg.closest('figure.tn-figure');

      if (existingFigure) {
        const align = existingFigure.dataset.align;
        existingFigure.replaceWith(activeImg);
        if (align) applyAlignment(align);
      } else {
        const figure = document.createElement('figure');
        figure.className = 'tn-figure';
        figure.style.margin = '12px 0';
        figure.style.display = 'table';

        const align = activeImg.dataset.align;
        if (align) {
          figure.dataset.align = align;
          figure.style.marginLeft = activeImg.style.marginLeft;
          figure.style.marginRight = activeImg.style.marginRight;
          activeImg.style.marginLeft = '';
          activeImg.style.marginRight = '';
        }

        const caption = document.createElement('figcaption');
        caption.className = 'tn-figcaption';
        caption.textContent = 'زیرنویس تصویر';

        activeImg.replaceWith(figure);
        figure.append(activeImg, caption);

        // قرار دادن مکان‌نما داخل زیرنویس برای تایپ سریع
        const range = document.createRange();
        range.selectNodeContents(caption);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }

      updateBarStates();
      positionUI();
      editor.handleContentChange();
    };

    const updateBarStates = () => {
      if (!bar || !activeImg) return;
      const target = getWrapper(activeImg);
      const currentAlign = target.dataset.align || '';
      bar.querySelectorAll('[data-align]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.align === currentAlign);
      });
      const capBtn = bar.querySelector('[data-act="caption"]');
      capBtn?.classList.toggle('is-active', Boolean(activeImg.closest('figure.tn-figure')));
    };

    const selectImage = (img) => {
      if (activeImg === img) {
        positionUI();
        return;
      }
      destroyUI();
      activeImg = img;

      overlay = document.createElement('div');
      overlay.className = 'tn-img-overlay';
      overlay.innerHTML = `
        <span class="tn-img-handle" data-dir="nw"></span>
        <span class="tn-img-handle" data-dir="ne"></span>
        <span class="tn-img-handle" data-dir="sw"></span>
        <span class="tn-img-handle" data-dir="se"></span>
        <span class="tn-img-size-badge"></span>
      `;

      bar = document.createElement('div');
      bar.className = 'tn-img-bar';
      bar.innerHTML = `
        <button type="button" data-align="right" title="راست‌چین">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 6H3M21 12H9M21 18H7"/></svg>
        </button>
        <button type="button" data-align="center" title="وسط‌چین">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 6H3M17 12H7M19 18H5"/></svg>
        </button>
        <button type="button" data-align="left" title="چپ‌چین">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 6H3M15 12H3M17 18H3"/></svg>
        </button>
        <button type="button" data-act="caption" title="افزودن یا حذف زیرنویس">زیرنویس</button>
        <button type="button" class="is-danger" data-act="delete" title="حذف تصویر">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
        </button>
      `;

      bar.addEventListener('mousedown', (e) => e.preventDefault());
      bar.querySelectorAll('[data-align]').forEach((btn) => {
        btn.addEventListener('click', () => applyAlignment(btn.dataset.align));
      });
      bar.querySelector('[data-act="caption"]').addEventListener('click', toggleCaption);
      bar.querySelector('[data-act="delete"]').addEventListener('click', () => {
        getWrapper(activeImg).remove();
        destroyUI();
        editor.handleContentChange();
      });

      // منطق کشیدن دستگیره‌ها برای تغییر سایز
      overlay.querySelectorAll('.tn-img-handle').forEach((handle) => {
        handle.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const dir = handle.dataset.dir;
          const startX = e.clientX;
          const startWidth = activeImg.getBoundingClientRect().width;
          const maxWidth = editor.workspace.clientWidth - 32;

          const onMove = (moveEvt) => {
            const dx = moveEvt.clientX - startX;
            const factor = dir.includes('e') ? 1 : -1;
            const nextWidth = Math.round(Math.min(maxWidth, Math.max(48, startWidth + dx * factor)));
            activeImg.style.width = `${nextWidth}px`;
            activeImg.style.height = 'auto';
            positionUI();
          };

          const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            editor.handleContentChange();
          };

          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        });
      });

      editor.container.append(overlay, bar);
      updateBarStates();
      positionUI();
    };

    editor.workspace.addEventListener('click', (e) => {
      if (e.target.tagName === 'IMG') {
        selectImage(e.target);
      } else if (!e.target.closest('figcaption.tn-figcaption')) {
        destroyUI();
      }
    });

    document.addEventListener('click', (e) => {
      if (activeImg && !editor.container.contains(e.target)) {
        destroyUI();
      }
    });

    editor.workspace.addEventListener('scroll', positionUI);
    window.addEventListener('resize', positionUI);
  }
});