TNEditor.register({
  name: 'media',
  init(editor) {
    const OUTPUT_CSS = `/* === TNEditor Media Start === */
.tn-media-wrap{margin:14px 0;border-radius:14px;overflow:hidden;border:1px solid rgba(148,163,184,.28)}
.tn-media-ratio{position:relative;width:100%;padding-top:56.25%;background:#000}
.tn-media-ratio iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.tn-media-wrap video{display:block;width:100%;height:auto}
.tn-media-wrap audio{display:block;width:100%}
/* === TNEditor Media End === */`;

    const syncMediaCSS = () => {
      const hasMedia = Boolean(editor.workspace.querySelector('.tn-media-wrap'));
      const blockRe = /\/\*\s*===\s*TNEditor Media Start\s*===\s*\*\/[\s\S]*?\/\*\s*===\s*TNEditor Media End\s*===\s*\*\//g;
      let nextCSS = (editor.customCSS || '').replace(blockRe, '').trim();

      if (hasMedia) {
        nextCSS = nextCSS ? `${nextCSS}\n\n${OUTPUT_CSS}` : OUTPUT_CSS;
      }
      if (nextCSS !== (editor.customCSS || '').trim()) {
        editor.customCSS = nextCSS;
      }
    };

    // تشخیص خودکار لینک آپارات، یوتیوب یا فایل مستقیم
    const buildEmbedHTML = (type, src) => {
      if (type === 'audio') {
        return `<div class="tn-media-wrap" contenteditable="false"><audio controls preload="metadata" src="${src}"></audio></div><p><br></p>`;
      }

      // لینک آپارات (aparat.com/v/HASH)
      const aparatMatch = src.match(/aparat\.com\/v\/([a-zA-Z0-9_-]+)/i);
      if (aparatMatch) {
        const embedUrl = `https://www.aparat.com/video/video/embed/videohash/${aparatMatch[1]}/vt/frame`;
        return `<div class="tn-media-wrap" contenteditable="false"><div class="tn-media-ratio"><iframe src="${embedUrl}" allowfullscreen="true" webkitallowfullscreen="true" mozallowfullscreen="true"></iframe></div></div><p><br></p>`;
      }

      // لینک یوتیوب
      const ytMatch = src.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/i);
      if (ytMatch) {
        const embedUrl = `https://www.youtube.com/embed/${ytMatch[1]}`;
        return `<div class="tn-media-wrap" contenteditable="false"><div class="tn-media-ratio"><iframe src="${embedUrl}" allowfullscreen></iframe></div></div><p><br></p>`;
      }

      // ویدیوی مستقیم (mp4, webm, ...)
      return `<div class="tn-media-wrap" contenteditable="false"><video controls playsinline preload="metadata" src="${src}"></video></div><p><br></p>`;
    };

    const openMediaModal = () => {
      editor.saveSelection();
      let mediaType = 'video';

      const backdrop = document.createElement('div');
      backdrop.className = 'tn-modal-backdrop';
      backdrop.innerHTML = `
        <form class="tn-modal">
          <h3>درج ویدیو و صوت</h3>
          <div class="tn-media-tabs">
            <button type="button" class="tn-media-tab is-active" data-mtype="video">ویدیو / آپارات</button>
            <button type="button" class="tn-media-tab" data-mtype="audio">فایل صوتی / پادکست</button>
          </div>
          <label class="tn-field">
            لینک ویدیو (آپارات، یوتیوب یا لینک مستقیم فایل)
            <input type="url" name="url" dir="ltr" placeholder="https://www.aparat.com/v/...">
          </label>
          <label class="tn-field">
            یا انتخاب فایل محلی (آفلاین)
            <input type="file" name="file" accept="video/*,audio/*">
          </label>
          <div class="tn-modal-actions">
            <button type="button" class="tn-btn-ghost" data-cancel>انصراف</button>
            <button type="submit" class="tn-btn-primary">درج در متن</button>
          </div>
        </form>
      `;

      const urlInput = backdrop.querySelector('[name="url"]');
      backdrop.querySelectorAll('.tn-media-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          backdrop.querySelectorAll('.tn-media-tab').forEach((t) => t.classList.remove('is-active'));
          tab.classList.add('is-active');
          mediaType = tab.dataset.mtype;
          urlInput.placeholder = mediaType === 'video' ? 'https://www.aparat.com/v/...' : 'https://example.com/audio.mp3';
        });
      });

      const close = () => backdrop.remove();
      backdrop.querySelector('[data-cancel]').addEventListener('click', close);
      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

      backdrop.querySelector('form').addEventListener('submit', (e) => {
        e.preventDefault();
        const file = backdrop.querySelector('[name="file"]').files[0];
        const url = urlInput.value.trim();

        if (file) {
          const detectedType = file.type.startsWith('audio/') ? 'audio' : mediaType;
          const reader = new FileReader();
          reader.onload = () => {
            editor.insertHTML(buildEmbedHTML(detectedType, reader.result));
            syncMediaCSS();
            close();
          };
          reader.readAsDataURL(file);
        } else if (url) {
          editor.insertHTML(buildEmbedHTML(mediaType, url));
          syncMediaCSS();
          close();
        }
      });

      editor.container.appendChild(backdrop);
      urlInput.focus();
    };

    const mediaBtn = editor.createToolButton({
      title: 'درج ویدیو و صوت (آپارات / لینک / فایل)',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="3"/><polygon points="10 9 15 12 10 15 10 9" fill="currentColor"/></svg>`,
      onClick: openMediaModal
    });

    editor.addToolbarGroup([mediaBtn]);
    editor.workspace.addEventListener('input', syncMediaCSS);
  }
});