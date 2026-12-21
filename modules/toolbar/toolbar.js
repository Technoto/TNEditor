TNEditor.register({
  name: 'toolbar',
  init(editor) {
    const topRow = document.createElement('div');
    topRow.className = 'tn-toolbar-row tn-toolbar-top';

    const bottomRow = document.createElement('div');
    bottomRow.className = 'tn-toolbar-row tn-toolbar-bottom';

    editor.toolbarEl.append(topRow, bottomRow);

    const isDropdownControl = (el) => {
      return el.tagName === 'SELECT' || el.classList.contains('tn-fontsize-box');
    };

    const appendGroupToRow = (row, elements) => {
      if (!elements.length) return null;
      if (row.children.length > 0) {
        const sep = document.createElement('span');
        sep.className = 'tn-sep';
        row.appendChild(sep);
      }
      const group = document.createElement('div');
      group.className = 'tn-tool-group';
      elements.forEach((el) => group.appendChild(el));
      row.appendChild(group);
      return group;
    };

    editor.addToolbarGroup = (elements = [], options = {}) => {
      if (options.row === 'top') return appendGroupToRow(topRow, elements);
      if (options.row === 'bottom') return appendGroupToRow(bottomRow, elements);

      const dropdowns = [];
      const buttons = [];

      elements.forEach((el) => {
        if (isDropdownControl(el)) {
          dropdowns.push(el);
        } else {
          buttons.push(el);
        }
      });

      const topGroup = appendGroupToRow(topRow, dropdowns);
      const bottomGroup = appendGroupToRow(bottomRow, buttons);
      return bottomGroup || topGroup;
    };

    editor.createToolButton = ({ title, html, command = null, onClick = null }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tn-tool-btn';
      btn.title = title;
      btn.setAttribute('aria-label', title);
      btn.innerHTML = html;

      btn.addEventListener('mousedown', (e) => e.preventDefault());

      btn.addEventListener('click', () => {
        if (command) editor.exec(command);
        if (onClick) onClick(btn);
      });

      if (command) {
        editor.onStateChange(() => {
          try {
            btn.classList.toggle('is-active', document.queryCommandState(command));
          } catch (_) {}
        });
      }
      return btn;
    };
  }
});