/**
 * CET138 Full Stack Development - Interactive Demos Controller
 * Author: Kamana Acharya
 */

document.addEventListener('DOMContentLoaded', () => {
  const demoType = document.body.dataset.demo;
  if (!demoType) return;

  if (demoType === 'fullstack') initFullStackDemo();
  if (demoType === 'html') initHtmlDemo();
  if (demoType === 'css') initCssDemo();
  if (demoType === 'bootstrap') initBootstrapDemo();
  if (demoType === 'javascript') initJavaScriptDemo();
});

/* =========================================================
   DEMO 1: FULL STACK 3-TIER REQUEST & CRUD SIMULATOR
   ========================================================= */
function initFullStackDemo() {
  const FS_STORAGE_KEY = 'cet138_fullstack_demo_db';
  const defaultRecords = [
    { id: 101, company: 'Northstar Digital', role: 'Junior Full Stack Developer', status: 'Interview' },
    { id: 102, company: 'Tyne Cloud Systems', role: 'Graduate Web Engineer', status: 'Applied' }
  ];

  function loadRecords() {
    try {
      const saved = localStorage.getItem(FS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : defaultRecords.map((item) => ({ ...item }));
    } catch {
      return defaultRecords.map((item) => ({ ...item }));
    }
  }

  let database = loadRecords();
  let nextId = database.reduce((max, item) => Math.max(max, item.id), 102) + 1;

  function persistRecords() {
    try {
      localStorage.setItem(FS_STORAGE_KEY, JSON.stringify(database));
    } catch {
      // Ignore storage quota restrictions
    }
  }

  const form = document.getElementById('fsForm');
  const fetchBtn = document.getElementById('fsFetchBtn');
  const resetDbBtn = document.getElementById('fsResetBtn');
  const httpOutput = document.getElementById('fsHttpOutput');
  const dbTableBody = document.getElementById('fsDbTableBody');
  const steps = [
    document.getElementById('pipeClient'),
    document.getElementById('pipeApi'),
    document.getElementById('pipeDb')
  ];

  function animatePipeline(includeDb = true) {
    steps.forEach((s) => s && s.classList.remove('active'));
    if (steps[0]) steps[0].classList.add('active');
    setTimeout(() => {
      if (steps[1]) steps[1].classList.add('active');
    }, 140);
    if (includeDb) {
      setTimeout(() => {
        if (steps[2]) steps[2].classList.add('active');
      }, 280);
    }
  }

  function renderDb() {
    if (!dbTableBody) return;
    if (database.length === 0) {
      dbTableBody.innerHTML = '<tr><td colspan="5">No database records stored. Submit a POST request above to insert a record.</td></tr>';
      return;
    }

    dbTableBody.innerHTML = database
      .map(
        (row) => `
      <tr>
        <td>#${row.id}</td>
        <td>${escapeHtml(row.company)}</td>
        <td>${escapeHtml(row.role)}</td>
        <td><span class="status-pill status-ok">${escapeHtml(row.status)}</span></td>
        <td>
          <button type="button" class="btn btn-secondary btn-sm" data-action="advance" data-id="${row.id}">Next Stage</button>
          <button type="button" class="btn btn-secondary btn-sm" data-action="delete" data-id="${row.id}">Delete</button>
        </td>
      </tr>`
      )
      .join('');
  }

  function logHttp(method, endpoint, status, requestBody, responseBody) {
    if (!httpOutput) return;
    const payload = {
      timestamp: new Date().toLocaleTimeString(),
      request: {
        method,
        endpoint,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: requestBody
      },
      response: {
        status,
        body: responseBody
      }
    };
    httpOutput.textContent = JSON.stringify(payload, null, 2);
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const company = document.getElementById('fsCompany').value.trim();
      const role = document.getElementById('fsRole').value.trim();
      const status = document.getElementById('fsStatus').value;
      const forceError = document.getElementById('fsSimulateError').checked;

      if (forceError || !company || !role) {
        animatePipeline(false);
        logHttp(
          'POST',
          '/api/v1/applications',
          '400 Bad Request',
          { company, role, status },
          { error: 'ValidationError', message: 'Valid company and role fields are required by server middleware.' }
        );
        return;
      }

      const newRecord = {
        id: nextId++,
        company,
        role,
        status
      };
      database.unshift(newRecord);
      persistRecords();
      animatePipeline(true);
      renderDb();
      logHttp('POST', '/api/v1/applications', '201 Created', { company, role, status }, { created: newRecord });
      form.reset();
    });
  }

  if (fetchBtn) {
    fetchBtn.addEventListener('click', () => {
      animatePipeline(true);
      logHttp('GET', '/api/v1/applications', '200 OK', null, { count: database.length, records: database });
    });
  }

  if (resetDbBtn) {
    resetDbBtn.addEventListener('click', () => {
      database = defaultRecords.map((item) => ({ ...item }));
      nextId = 103;
      persistRecords();
      animatePipeline(true);
      renderDb();
      logHttp('POST', '/api/v1/applications/seed', '200 OK', null, { message: 'Database reset to default seed records', count: database.length });
    });
  }

  if (dbTableBody) {
    dbTableBody.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const id = Number(btn.dataset.id);
      const action = btn.dataset.action;
      const record = database.find((r) => r.id === id);
      if (!record) return;

      if (action === 'advance') {
        const stages = ['Applied', 'Interview', 'Technical Test', 'Offer'];
        const nextIdx = (stages.indexOf(record.status) + 1) % stages.length;
        record.status = stages[nextIdx];
        persistRecords();
        animatePipeline(true);
        renderDb();
        logHttp('PATCH', `/api/v1/applications/${id}`, '200 OK', { status: record.status }, { updated: record });
      } else if (action === 'delete') {
        database = database.filter((r) => r.id !== id);
        persistRecords();
        animatePipeline(true);
        renderDb();
        logHttp('DELETE', `/api/v1/applications/${id}`, '204 No Content', null, null);
      }
    });
  }

  renderDb();
  logHttp('GET', '/api/v1/applications', '200 OK', null, { count: database.length, records: database });
}

/* =========================================================
   DEMO 2: HTML5 SEMANTIC LANDMARKS & CONSTRAINT VALIDATION
   ========================================================= */
function initHtmlDemo() {
  const toggleBtn = document.getElementById('toggleOutlinesBtn');
  const playground = document.getElementById('semanticPlayground');
  const form = document.getElementById('htmlValidationForm');
  const reportEl = document.getElementById('validityReport');
  const feedbackEl = document.getElementById('htmlFormFeedback');

  if (toggleBtn && playground) {
    toggleBtn.addEventListener('click', () => {
      const active = playground.classList.toggle('show-landmarks');
      toggleBtn.textContent = active ? 'Hide Semantic Outlines' : 'Highlight Semantic Landmarks';
    });
  }

  function updateValidityReport() {
    if (!form || !reportEl) return;
    const fields = Array.from(form.querySelectorAll('input, select'));
    const report = fields.map((field) => ({
      name: field.name,
      type: field.type || field.tagName.toLowerCase(),
      valid: field.validity.valid,
      valueMissing: field.validity.valueMissing,
      tooShort: field.validity.tooShort,
      typeMismatch: field.validity.typeMismatch,
      patternMismatch: field.validity.patternMismatch,
      validationMessage: field.validationMessage || 'Valid'
    }));
    reportEl.textContent = JSON.stringify(report, null, 2);
  }

  if (form) {
    form.addEventListener('input', () => {
      if (feedbackEl) feedbackEl.classList.add('is-hidden');
      updateValidityReport();
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      updateValidityReport();
      if (form.checkValidity()) {
        if (feedbackEl) {
          feedbackEl.textContent = 'Success: All native HTML5 Constraint Validation checks passed.';
          feedbackEl.className = 'feedback-banner feedback-ok';
        }
      } else {
        if (feedbackEl) {
          feedbackEl.textContent = 'Validation failed: Inspect the ValidityState flags below to see which constraint failed.';
          feedbackEl.className = 'feedback-banner feedback-err';
        }
        form.reportValidity();
      }
    });

    updateValidityReport();
  }
}

/* =========================================================
   DEMO 3: CSS3 BOX MODEL, FLEXBOX & GRID STUDIO
   ========================================================= */
function initCssDemo() {
  const padSlider = document.getElementById('padSlider');
  const borderSlider = document.getElementById('borderSlider');
  const marginSlider = document.getElementById('marginSlider');
  const boxSizingSelect = document.getElementById('boxSizingSelect');

  const padVal = document.getElementById('padVal');
  const borderVal = document.getElementById('borderVal');
  const marginVal = document.getElementById('marginVal');
  const marginLayer = document.getElementById('boxMarginWrapper');
  const contentLayer = document.getElementById('boxDemoTarget');
  const metricsEl = document.getElementById('computedMetrics');

  function updateBoxModel() {
    if (!padSlider || !contentLayer) return;
    const pad = Number(padSlider.value);
    const border = Number(borderSlider.value);
    const margin = Number(marginSlider.value);
    const sizing = boxSizingSelect.value;

    padVal.textContent = `${pad}px`;
    borderVal.textContent = `${border}px`;
    marginVal.textContent = `${margin}px`;

    marginLayer.style.padding = `${margin}px`;
    contentLayer.style.boxSizing = sizing;
    contentLayer.style.padding = `${pad}px`;
    contentLayer.style.border = `${border}px solid #0f172a`;

    const calculatedBorderBoxWidth = sizing === 'border-box' ? 180 : 180 + pad * 2 + border * 2;
    const actualRenderedWidth = Math.round(contentLayer.getBoundingClientRect().width);
    metricsEl.textContent = `box-sizing: ${sizing} | Declared Width: 180px | Calculated Outer Width: ${calculatedBorderBoxWidth}px (Rendered: ${actualRenderedWidth}px) | Margin: ${margin}px`;
  }

  [padSlider, borderSlider, marginSlider, boxSizingSelect].forEach((el) => {
    if (el) el.addEventListener('input', updateBoxModel);
  });
  updateBoxModel();

  const layoutMode = document.getElementById('layoutModeSelect');
  const justifySelect = document.getElementById('justifySelect');
  const alignSelect = document.getElementById('alignSelect');
  const gridColsSelect = document.getElementById('gridColsSelect');
  const gapSlider = document.getElementById('gapSlider');
  const gapVal = document.getElementById('gapVal');
  const stage = document.getElementById('layoutStage');
  const cssCodeOut = document.getElementById('generatedCssCode');
  const flexControls = document.getElementById('flexControls');
  const gridControls = document.getElementById('gridControls');

  function updateLayoutPlayground() {
    if (!layoutMode || !stage) return;
    const mode = layoutMode.value;
    const gap = `${gapSlider.value}px`;
    gapVal.textContent = gap;

    if (mode === 'flex') {
      flexControls.classList.remove('is-hidden');
      gridControls.classList.add('is-hidden');
      const jc = justifySelect.value;
      const ai = alignSelect.value;

      stage.style.display = 'flex';
      stage.style.flexWrap = 'wrap';
      stage.style.justifyContent = jc;
      stage.style.alignItems = ai;
      stage.style.gridTemplateColumns = '';
      stage.style.gap = gap;

      cssCodeOut.textContent = `.container {\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: ${jc};\n  align-items: ${ai};\n  gap: ${gap};\n}`;
    } else {
      flexControls.classList.add('is-hidden');
      gridControls.classList.remove('is-hidden');
      const cols = gridColsSelect.value;

      stage.style.display = 'grid';
      stage.style.gridTemplateColumns = cols;
      stage.style.justifyContent = '';
      stage.style.alignItems = '';
      stage.style.gap = gap;

      cssCodeOut.textContent = `.container {\n  display: grid;\n  grid-template-columns: ${cols};\n  gap: ${gap};\n}`;
    }
  }

  [layoutMode, justifySelect, alignSelect, gridColsSelect, gapSlider].forEach((el) => {
    if (el) el.addEventListener('input', updateLayoutPlayground);
  });
  updateLayoutPlayground();
}

/* =========================================================
   DEMO 4: BOOTSTRAP 5 BREAKPOINT, GRID & VALIDATION DEMO
   ========================================================= */
function initBootstrapDemo() {
  const bpBadge = document.getElementById('bpBadge');
  const colSwitcher = document.getElementById('gridLayoutButtons');
  const projectCols = document.querySelectorAll('.demo-project-col');
  const triggerAlertBtn = document.getElementById('triggerAlertBtn');
  const alertPlaceholder = document.getElementById('liveAlertPlaceholder');
  const bsForm = document.getElementById('bsValidationForm');
  const bsFormStatus = document.getElementById('bsFormStatus');

  function updateBreakpointBadge() {
    if (!bpBadge) return;
    const w = window.innerWidth;
    let label = 'XS (<576px)';
    if (w >= 1400) label = 'XXL (≥1400px)';
    else if (w >= 1200) label = 'XL (≥1200px)';
    else if (w >= 992) label = 'LG (≥992px)';
    else if (w >= 768) label = 'MD (≥768px)';
    else if (w >= 576) label = 'SM (≥576px)';

    bpBadge.textContent = `Active Breakpoint: ${label} • ${w}px`;
  }

  window.addEventListener('resize', updateBreakpointBadge);
  updateBreakpointBadge();

  if (colSwitcher) {
    colSwitcher.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-cols]');
      if (!btn) return;
      const colClass = btn.dataset.cols;
      projectCols.forEach((col) => {
        col.className = `demo-project-col ${colClass}`;
      });
      colSwitcher.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  }

  if (triggerAlertBtn && alertPlaceholder) {
    triggerAlertBtn.addEventListener('click', () => {
      alertPlaceholder.innerHTML = `
        <div class="alert alert-success alert-dismissible fade show mt-3" role="alert">
          <strong>Bootstrap 5 Alert Triggered!</strong> Dismissible alerts use ARIA roles and Bootstrap's JS plugin automatically.
          <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>`;
    });
  }

  if (bsForm) {
    bsForm.addEventListener('submit', (e) => {
      e.preventDefault();
      bsForm.classList.add('was-validated');
      if (bsFormStatus) {
        bsFormStatus.textContent = bsForm.checkValidity()
          ? 'Valid Bootstrap form state (.was-validated).'
          : 'Invalid fields highlighted with .invalid-feedback.';
      }
    });
  }
}

/* =========================================================
   DEMO 5: JAVASCRIPT STATE, DOM & LOCALSTORAGE TASK APP
   ========================================================= */
function initJavaScriptDemo() {
  const STORAGE_KEY = 'cet138_js_demo_tasks';
  const defaultTasks = [
    { id: 1003, title: 'Build ES6+ array filter and LocalStorage sync', category: 'JavaScript', priority: 'High', completed: false },
    { id: 1002, title: 'Implement CSS Grid responsive cards', category: 'HTML/CSS', priority: 'Medium', completed: false },
    { id: 1001, title: 'Validate semantic HTML5 landmarks', category: 'HTML/CSS', priority: 'High', completed: true }
  ];

  let tasks = loadTasks();

  const taskForm = document.getElementById('taskForm');
  const taskSearch = document.getElementById('taskSearch');
  const taskFilter = document.getElementById('taskFilter');
  const taskSort = document.getElementById('taskSort');
  const resetBtn = document.getElementById('resetTasksBtn');
  const taskListEl = document.getElementById('taskList');
  const taskStatsEl = document.getElementById('taskStats');
  const statePreviewEl = document.getElementById('jsStatePreview');
  const eventLogEl = document.getElementById('jsEventLog');

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : defaultTasks.map((t) => ({ ...t }));
    } catch {
      return defaultTasks.map((t) => ({ ...t }));
    }
  }

  function persistTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota restrictions
    }
  }

  function logEvent(message) {
    if (!eventLogEl) return;
    const time = new Date().toLocaleTimeString();
    eventLogEl.textContent = `[${time}] ${message}\n` + eventLogEl.textContent;
  }

  function renderTasks(reason) {
    if (reason) logEvent(reason);

    const query = (taskSearch?.value || '').toLowerCase().trim();
    const filter = taskFilter?.value || 'all';
    const sortBy = taskSort?.value || 'newest';

    let visible = tasks.filter((t) => {
      const matchesQuery = t.title.toLowerCase().includes(query) || t.category.toLowerCase().includes(query);
      if (filter === 'active') return matchesQuery && !t.completed;
      if (filter === 'completed') return matchesQuery && t.completed;
      return matchesQuery;
    });

    if (sortBy === 'priority') {
      const rank = { High: 1, Medium: 2, Low: 3 };
      visible = [...visible].sort((a, b) => rank[a.priority] - rank[b.priority] || b.id - a.id);
    } else {
      visible = [...visible].sort((a, b) => b.id - a.id);
    }

    const completedCount = tasks.filter((t) => t.completed).length;
    if (taskStatsEl) {
      taskStatsEl.textContent = `Total: ${tasks.length} • Completed: ${completedCount} • Remaining: ${tasks.length - completedCount}`;
    }

    if (taskListEl) {
      if (visible.length === 0) {
        taskListEl.innerHTML = '<p class="muted-note">No tasks match the current filter.</p>';
      } else {
        taskListEl.innerHTML = visible
          .map((task) => {
            const pillClass =
              task.priority === 'High' ? 'status-err' : task.priority === 'Medium' ? 'status-warn' : 'status-ok';
            return `
            <div class="task-row ${task.completed ? 'done' : ''}">
              <div class="task-meta">
                <input type="checkbox" data-action="toggle" data-id="${task.id}" ${task.completed ? 'checked' : ''} aria-label="Mark ${escapeHtml(task.title)} complete">
                <span class="task-title"><strong>${escapeHtml(task.title)}</strong></span>
                <span class="status-pill ${pillClass}">${escapeHtml(task.priority)}</span>
                <code>${escapeHtml(task.category)}</code>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" data-action="remove" data-id="${task.id}">Remove</button>
            </div>`;
          })
          .join('');
      }
    }

    if (statePreviewEl) {
      statePreviewEl.textContent = JSON.stringify(tasks, null, 2);
    }
  }

  function mutateAndRender(reason) {
    persistTasks();
    renderTasks(reason);
  }

  if (taskForm) {
    taskForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const titleInput = document.getElementById('taskTitle');
      const categoryInput = document.getElementById('taskCategory');
      const priorityInput = document.getElementById('taskPriority');
      const title = titleInput.value.trim();
      if (!title) return;

      tasks.unshift({
        id: Date.now(),
        title,
        category: categoryInput.value,
        priority: priorityInput.value,
        completed: false
      });

      taskForm.reset();
      mutateAndRender(`SUBMIT -> Added task "${title}" & synced localStorage`);
    });
  }

  if (taskListEl) {
    taskListEl.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const id = Number(target.dataset.id);
      const action = target.dataset.action;

      if (action === 'toggle') {
        tasks = tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
        mutateAndRender(`CLICK -> Toggled completion for task #${id}`);
      } else if (action === 'remove') {
        tasks = tasks.filter((t) => t.id !== id);
        mutateAndRender(`CLICK -> Deleted task #${id} from state`);
      }
    });
  }

  [taskSearch, taskFilter, taskSort].forEach((control) => {
    if (control) {
      control.addEventListener('input', () => renderTasks('FILTER/SORT -> Re-evaluated view pipeline'));
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      tasks = defaultTasks.map((t) => ({ ...t }));
      mutateAndRender('RESET -> Restored default sample dataset');
    });
  }

  renderTasks('INIT -> Loaded state from localStorage');
}

function escapeHtml(str) {
  const htmlEntities = {
    '&': '\x26amp;',
    '<': '\x26lt;',
    '>': '\x26gt;',
    '"': '\x26quot;',
    "'": '\x26#39;'
  };
  return String(str).replace(/[&<>"']/g, (char) => htmlEntities[char]);
}