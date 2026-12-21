TNEditor.register({
  name: 'table-tools',
  init(editor) {
    let activeCell = null;
    let activeTable = null;
    let bar = null;

    const hideBar = () => {
      bar?.remove();
      bar = null;
      activeCell = null;
      activeTable = null;
    };

    const positionBar = () => {
      if (!activeTable || !bar || !editor.workspace.contains(activeTable)) {
        hideBar();
        return;
      }

      const containerRect = editor.container.getBoundingClientRect();
      const wsRect = editor.workspace.getBoundingClientRect();
      const tblRect = activeTable.getBoundingClientRect();

      if (tblRect.bottom < wsRect.top || tblRect.top > wsRect.bottom) {
        bar.style.display = 'none';
        return;
      }

      bar.style.display = 'inline-flex';
      const barRect = bar.getBoundingClientRect();

      let top = tblRect.top - containerRect.top - barRect.height - 8;
      if (top < 8) top = Math.min(wsRect.bottom - containerRect.top - barRect.height - 8, tblRect.bottom - containerRect.top + 8);

      let left = tblRect.left - containerRect.left;
      left = Math.max(8, Math.min(containerRect.width - barRect.width - 8, left));

      bar.style.top = `${top}px`;
      bar.style.left = `${left}px`;
    };

    const getCellBorderCSS = (table) => {
      const style = table.dataset.borderStyle || '1px solid';
      const color = table.dataset.borderColor || '#cbd5e1';
      return style === 'none' ? 'none' : `${style} ${color}`;
    };

    const applyTableBorders = () => {
      if (!activeTable) return;
      const borderCSS = getCellBorderCSS(activeTable);
      activeTable.style.border = borderCSS;
      activeTable.querySelectorAll('th, td').forEach((cell) => {
        cell.style.border = borderCSS;
      });
      editor.handleContentChange();
    };

    const insertRow = (offset) => {
      if (!activeCell || !activeTable) return;
      const currentRow = activeCell.parentElement;
      const colCount = currentRow.cells.length;
      const targetIndex = currentRow.rowIndex + offset;
      const newRow = activeTable.insertRow(targetIndex);
      const borderCSS = getCellBorderCSS(activeTable);

      for (let i = 0; i < colCount; i++) {
        const cell = newRow.insertCell(i);
        cell.style.border = borderCSS;
        cell.innerHTML = '<br>';
      }
      positionBar();
      editor.handleContentChange();
    };

    const deleteRow = () => {
      if (!activeCell || !activeTable) return;
      const currentRow = activeCell.parentElement;
      if (activeTable.rows.length <= 1) {
        activeTable.remove();
        hideBar();
      } else {
        activeTable.deleteRow(currentRow.rowIndex);
        positionBar();
      }
      editor.handleContentChange();
    };

    const insertColumn = (offset) => {
      if (!activeCell || !activeTable) return;
      const colIndex = activeCell.cellIndex + offset;
      const borderCSS = getCellBorderCSS(activeTable);

      Array.from(activeTable.rows).forEach((row, rIdx) => {
        const isHeader = rIdx === 0 && row.cells[0]?.tagName === 'TH';
        const cell = isHeader ? document.createElement('th') : document.createElement('td');
        cell.style.border = borderCSS;
        cell.innerHTML = isHeader ? 'عنوان' : '<br>';

        if (colIndex >= row.cells.length) {
          row.appendChild(cell);
        } else {
          row.insertBefore(cell, row.cells[colIndex]);
        }
      });
      positionBar();
      editor.handleContentChange();
    };

    const deleteColumn = () => {
      if (!activeCell || !activeTable) return;
      const colIndex = activeCell.cellIndex;
      const colCount = activeCell.parentElement.cells.length;

      if (colCount <= 1) {
        activeTable.remove();
        hideBar();
      } else {
        Array.from(activeTable.rows).forEach((row) => {
          if (row.cells[colIndex]) row.deleteCell(colIndex);
        });
        positionBar();
      }
      editor.handleContentChange();
    };

    const showBarForCell = (cell) => {
      const table = cell.closest('table');
      if (!table) return;
      activeCell = cell;

      if (activeTable === table && bar) {
        positionBar();
        return;
      }

      hideBar();
      activeCell = cell;
      activeTable = table;

      const currentBorderStyle = table.dataset.borderStyle || '1px solid';
      const currentBorderColor = table.dataset.borderColor || '#cbd5e1';

      bar = document.createElement('div');
      bar.className = 'tn-table-bar';
      bar.innerHTML = `
        <button type="button" class="tn-tb-btn" data-act="row-above" title="افزودن سطر بالا">+ سطر بالا</button>
        <button type="button" class="tn-tb-btn" data-act="row-below" title="افزودن سطر پایین">+ سطر پایین</button>
        <button type="button" class="tn-tb-btn is-danger" data-act="del-row" title="حذف سطر">− سطر</button>
        <span class="tn-tb-sep"></span>
        <button type="button" class="tn-tb-btn" data-act="col-before" title="افزودن ستون قبل">+ ستون قبل</button>
        <button type="button" class="tn-tb-btn" data-act="col-after" title="افزودن ستون بعد">+ ستون بعد</button>
        <button type="button" class="tn-tb-btn is-danger" data-act="del-col" title="حذف ستون">− ستون</button>
        <span class="tn-tb-sep"></span>
        <label class="tn-tb-color" title="رنگ پس‌زمینه سلول">
          <span>رنگ سلول</span>
          <span class="tn-tb-swatch" data-cell-swatch style="background:#fef08a"></span>
          <input type="color" data-cell-bg value="#fef08a">
        </label>
        <button type="button" class="tn-tb-btn" data-act="clear-bg" title="حذف رنگ سلول">✕</button>
        <span class="tn-tb-sep"></span>
        <label class="tn-tb-color" title="رنگ حاشیه جدول">
          <span>حاشیه</span>
          <span class="tn-tb-swatch" data-border-swatch style="background:${currentBorderColor}"></span>
          <input type="color" data-border-color value="${currentBorderColor}">
        </label>
        <select class="tn-tb-select" data-border-style title="ضخامت و نوع حاشیه">
          <option value="1px solid" ${currentBorderStyle === '1px solid' ? 'selected' : ''}>عادی</option>
          <option value="2px solid" ${currentBorderStyle === '2px solid' ? 'selected' : ''}>ضخیم</option>
          <option value="1px dashed" ${currentBorderStyle === '1px dashed' ? 'selected' : ''}>خط‌چین</option>
          <option value="none" ${currentBorderStyle === 'none' ? 'selected' : ''}>بدون خط</option>
        </select>
        <button type="button" class="tn-tb-btn is-danger" data-act="del-table" title="حذف کل جدول">حذف جدول</button>
      `;

      bar.addEventListener('mousedown', (e) => {
        if (!['INPUT', 'SELECT'].includes(e.target.tagName)) e.preventDefault();
      });

      bar.querySelector('[data-act="row-above"]').addEventListener('click', () => insertRow(0));
      bar.querySelector('[data-act="row-below"]').addEventListener('click', () => insertRow(1));
      bar.querySelector('[data-act="del-row"]').addEventListener('click', deleteRow);
      bar.querySelector('[data-act="col-before"]').addEventListener('click', () => insertColumn(0));
      bar.querySelector('[data-act="col-after"]').addEventListener('click', () => insertColumn(1));
      bar.querySelector('[data-act="del-col"]').addEventListener('click', deleteColumn);

      const cellBgInput = bar.querySelector('[data-cell-bg]');
      const cellSwatch = bar.querySelector('[data-cell-swatch]');
      cellBgInput.addEventListener('input', (e) => {
        cellSwatch.style.background = e.target.value;
        if (activeCell) {
          activeCell.style.backgroundColor = e.target.value;
          editor.handleContentChange();
        }
      });

      bar.querySelector('[data-act="clear-bg"]').addEventListener('click', () => {
        if (activeCell) {
          activeCell.style.removeProperty('background-color');
          editor.handleContentChange();
        }
      });

      const borderColorInput = bar.querySelector('[data-border-color]');
      const borderSwatch = bar.querySelector('[data-border-swatch]');
      borderColorInput.addEventListener('input', (e) => {
        borderSwatch.style.background = e.target.value;
        if (activeTable) {
          activeTable.dataset.borderColor = e.target.value;
          applyTableBorders();
        }
      });

      bar.querySelector('[data-border-style]').addEventListener('change', (e) => {
        if (activeTable) {
          activeTable.dataset.borderStyle = e.target.value;
          applyTableBorders();
        }
      });

      bar.querySelector('[data-act="del-table"]').addEventListener('click', () => {
        activeTable?.remove();
        hideBar();
        editor.handleContentChange();
      });

      editor.container.appendChild(bar);
      positionBar();
    };

    const checkSelectionInTable = () => {
      const sel = window.getSelection();
      if (!sel.rangeCount) return;
      let node = sel.anchorNode;
      if (!node) return;
      if (node.nodeType === 3) node = node.parentElement;
      const cell = node?.closest('td, th');
      if (cell && editor.workspace.contains(cell)) {
        showBarForCell(cell);
      } else {
        hideBar();
      }
    };

    editor.workspace.addEventListener('click', (e) => {
      const cell = e.target.closest('td, th');
      if (cell) showBarForCell(cell);
      else hideBar();
    });

    editor.workspace.addEventListener('keyup', checkSelectionInTable);
    editor.workspace.addEventListener('scroll', positionBar);
    window.addEventListener('resize', positionBar);
  }
});