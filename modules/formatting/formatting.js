TNEditor.register({
  name: 'formatting',
  init(editor) {
    // انتخابگر تیتر و پاراگراف
    const blockSelect = document.createElement('select');
    blockSelect.className = 'tn-format-select';
    blockSelect.title = 'نوع متن';
    blockSelect.innerHTML = `
      <option value="P">پاراگراف</option>
      <option value="H1">تیتر ۱</option>
      <option value="H2">تیتر ۲</option>
      <option value="H3">تیتر ۳</option>
      <option value="BLOCKQUOTE">نقل‌قول</option>
    `;
    blockSelect.addEventListener('mousedown', () => editor.saveSelection());
    blockSelect.addEventListener('change', (e) => {
      editor.restoreSelection();
      editor.exec('formatBlock', `<${e.target.value}>`);
    });

    const boldBtn = editor.createToolButton({
      title: 'ضخیم (Bold)',
      command: 'bold',
      html: '<strong>B</strong>'
    });

    const italicBtn = editor.createToolButton({
      title: 'کج (Italic)',
      command: 'italic',
      html: '<em>I</em>'
    });

    const underlineBtn = editor.createToolButton({
      title: 'زیرخط (Underline)',
      command: 'underline',
      html: '<u>U</u>'
    });

    const strikeBtn = editor.createToolButton({
      title: 'خط‌خورده',
      command: 'strikeThrough',
      html: '<s>S</s>'
    });

    // انتخابگر رنگ متن و هایلایت
    const createColorPicker = (title, label, defaultColor, cmd) => {
      const wrap = document.createElement('label');
      wrap.className = 'tn-color-wrap';
      wrap.title = title;
      wrap.innerHTML = `
        <span style="font-size:0.82rem;font-weight:700;line-height:1">${label}</span>
        <span class="tn-color-bar" style="background:${defaultColor}"></span>
        <input type="color" value="${defaultColor}">
      `;
      const input = wrap.querySelector('input');
      const bar = wrap.querySelector('.tn-color-bar');
      wrap.addEventListener('mousedown', () => editor.saveSelection());
      input.addEventListener('input', (e) => {
        bar.style.background = e.target.value;
        editor.restoreSelection();
        editor.exec(cmd, e.target.value);
      });
      return wrap;
    };

    const textColor = createColorPicker('رنگ متن', 'A', '#4f46e5', 'foreColor');
    const bgColor = createColorPicker('رنگ پس‌زمینه متن', 'H', '#fde047', 'hiliteColor');

    const clearBtn = editor.createToolButton({
      title: 'پاک کردن فرمت',
      command: 'removeFormat',
      html: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7V4h16v3M9 20h6M12 4l-4 16M18 14l-4 4m0-4l4 4"/></svg>`
    });

    editor.addToolbarGroup([blockSelect, boldBtn, italicBtn, underlineBtn, strikeBtn, textColor, bgColor, clearBtn]);
  }
});