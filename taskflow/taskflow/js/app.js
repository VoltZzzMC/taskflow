// app.js – views, rendering, forms, and events
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const VIEWS = ['dashboard', 'tasks', 'add', 'calendar', 'about'];
  const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

  let tasks = Storage.load();
  let editingId = null;
  let cal = { y: new Date().getFullYear(), m: new Date().getMonth(), selected: null };

  const today = () => Storage.toISO(new Date());
  const isOverdue = (t) => !t.done && t.due < today();
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
  const persist = () => Storage.save(tasks);

  /* ---------- Toast feedback ---------- */
  let toastTimer;
  function toast(msg, type = 'ok') {
    const el = $('#toast');
    el.textContent = msg;
    el.className = `toast show ${type}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = 'toast'; }, 2800);
  }

  /* ---------- Router ---------- */
  function route() {
    const name = (location.hash.replace('#/', '') || 'dashboard');
    const view = VIEWS.includes(name) ? name : 'dashboard';
    VIEWS.forEach((v) => { $(`#view-${v}`).hidden = v !== view; });
    $$('[data-nav]').forEach((a) => {
      if (a.dataset.nav === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (view !== 'add') editingId = null;
    if (view === 'add') prepareForm();
    renderAll();
    $('#mainNav').classList.remove('open');
    $('#menuBtn').setAttribute('aria-expanded', 'false');
    document.title = `${$(`#h-${view}`).textContent} – TaskFlow`;
    $(`#h-${view}`).focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  /* ---------- Rendering ---------- */
  function taskItem(t) {
    const overdue = isOverdue(t);
    return `<li class="task ${t.done ? 'done' : ''} ${overdue ? 'overdue' : ''}" data-id="${t.id}">
      <input type="checkbox" class="toggle" ${t.done ? 'checked' : ''} aria-label="Mark “${esc(t.title)}” as ${t.done ? 'not done' : 'done'}">
      <div class="info">
        <strong>${esc(t.title)}</strong>
        ${t.notes ? `<p>${esc(t.notes)}</p>` : ''}
        <div class="meta">
          <span class="badge p-${t.priority}">${t.priority}</span>
          <span class="badge">${esc(t.category)}</span>
          <span class="due">${overdue ? 'Overdue: ' : 'Due '}${fmtDate(t.due)}</span>
        </div>
      </div>
      <div class="row-actions">
        <button type="button" class="btn small ghost" data-act="edit" aria-label="Edit ${esc(t.title)}">Edit</button>
        <button type="button" class="btn small danger" data-act="delete" aria-label="Delete ${esc(t.title)}">Delete</button>
      </div>
    </li>`;
  }

  function renderList(el, list, emptyMsg) {
    el.innerHTML = list.length ? list.map(taskItem).join('') : `<li class="empty">${emptyMsg}</li>`;
  }

  function renderDashboard() {
    const total = tasks.length;
    const done = tasks.filter((t) => t.done).length;
    const overdue = tasks.filter(isOverdue).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    $('#pctDone').textContent = pct + '%';
    $('#barFill').style.width = pct + '%';
    $('.bar').setAttribute('aria-valuenow', pct);
    $('#stats').innerHTML = [
      ['Total', total], ['Active', total - done], ['Completed', done], ['Overdue', overdue]
    ].map(([l, n]) => `<div class="stat ${l === 'Overdue' && n ? 'alert' : ''}"><strong>${n}</strong><span>${l}</span></div>`).join('');
    const soon = tasks.filter((t) => !t.done).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 5);
    renderList($('#upcomingList'), soon, 'Nothing pending. Add a task to get started.');
  }

  function filteredTasks() {
    const q = $('#fSearch').value.trim().toLowerCase();
    const st = $('#fStatus').value, pr = $('#fPriority').value, sort = $('#fSort').value;
    let list = tasks.filter((t) => {
      if (q && !(t.title + ' ' + t.notes).toLowerCase().includes(q)) return false;
      if (pr !== 'all' && t.priority !== pr) return false;
      if (st === 'active') return !t.done;
      if (st === 'done') return t.done;
      if (st === 'overdue') return isOverdue(t);
      return true;
    });
    const sorters = {
      due: (a, b) => a.due.localeCompare(b.due),
      priority: (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority],
      title: (a, b) => a.title.localeCompare(b.title),
      newest: (a, b) => b.created - a.created
    };
    return list.sort(sorters[sort]);
  }

  function renderTasks() {
    const list = filteredTasks();
    $('#resultCount').textContent = `Showing ${list.length} of ${tasks.length} tasks`;
    renderList($('#taskList'), list, tasks.length ? 'No tasks match these filters.' : 'No tasks yet. Use “Add Task” to create one.');
  }

  function renderCalendar() {
    const { y, m } = cal;
    $('#monthLabel').textContent = new Date(y, m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const first = new Date(y, m, 1).getDay();
    const days = new Date(y, m + 1, 0).getDate();
    const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    let html = names.map((n) => `<div class="dow" role="columnheader">${n}</div>`).join('');
    html += '<div class="blank"></div>'.repeat(first);
    for (let d = 1; d <= days; d++) {
      const iso = Storage.toISO(new Date(y, m, d));
      const n = tasks.filter((t) => t.due === iso).length;
      const cls = ['day', iso === today() ? 'today' : '', iso === cal.selected ? 'selected' : ''].join(' ');
      html += `<button type="button" class="${cls}" data-date="${iso}" aria-label="${fmtDate(iso)}, ${n} task${n === 1 ? '' : 's'}">
        <span>${d}</span>${n ? `<i class="dot">${n}</i>` : ''}</button>`;
    }
    $('#calendar').innerHTML = html;
    renderDayList();
  }

  function renderDayList() {
    if (!cal.selected) { $('#dayLabel').textContent = 'Select a day'; $('#dayList').innerHTML = ''; return; }
    $('#dayLabel').textContent = `Tasks due ${fmtDate(cal.selected)}`;
    renderList($('#dayList'), tasks.filter((t) => t.due === cal.selected), 'No tasks due on this day.');
  }

  function renderAll() { renderDashboard(); renderTasks(); renderCalendar(); }

  /* ---------- Form ---------- */
  const f = {
    title: $('#title'), notes: $('#notes'), due: $('#due'), category: $('#category'), id: $('#taskId')
  };

  function validate() {
    const errors = {};
    const title = f.title.value.trim();
    if (!title) errors.title = 'Enter a task title.';
    else if (title.length < 3) errors.title = 'Title must be at least 3 characters.';
    if (!f.due.value) errors.due = 'Choose a due date.';
    else if (!editingId && f.due.value < today()) errors.due = 'Due date cannot be in the past.';
    return errors;
  }

  function showErrors(errors) {
    ['title', 'due'].forEach((k) => {
      $(`#err-${k}`).textContent = errors[k] || '';
      f[k].setAttribute('aria-invalid', errors[k] ? 'true' : 'false');
    });
  }

  function prepareForm() {
    const t = tasks.find((x) => x.id === editingId);
    $('#h-add').textContent = t ? 'Edit task' : 'Add task';
    $('#saveBtn').textContent = t ? 'Save changes' : 'Save task';
    f.title.value = t ? t.title : '';
    f.notes.value = t ? t.notes : '';
    f.category.value = t ? t.category : 'School';
    f.due.value = t ? t.due : '';
    f.due.min = t ? '' : today();
    $(`input[name="priority"][value="${t ? t.priority : 'medium'}"]`).checked = true;
    $('#notesCount').textContent = f.notes.value.length;
    showErrors({});
  }

  function onSubmit(e) {
    e.preventDefault();
    const errors = validate();
    showErrors(errors);
    if (Object.keys(errors).length) {
      toast('Please fix the highlighted fields.', 'error');
      $(`#${Object.keys(errors)[0]}`).focus();
      return;
    }
    const data = {
      title: f.title.value.trim(), notes: f.notes.value.trim(), category: f.category.value,
      due: f.due.value, priority: $('input[name="priority"]:checked').value
    };
    if (editingId) {
      tasks = tasks.map((t) => (t.id === editingId ? { ...t, ...data } : t));
      toast('Task updated.');
    } else {
      tasks.push({ id: Storage.uid(), done: false, created: Date.now(), ...data });
      toast('Task added.');
    }
    if (!persist()) toast('Could not save to browser storage.', 'error');
    editingId = null;
    location.hash = '#/tasks';
  }

  /* ---------- Events ---------- */
  function onListClick(e) {
    const li = e.target.closest('.task');
    if (!li) return;
    const id = li.dataset.id;
    const act = e.target.dataset.act;
    if (e.target.classList.contains('toggle')) {
      tasks = tasks.map((t) => (t.id === id ? { ...t, done: e.target.checked } : t));
      persist(); renderAll();
      toast(e.target.checked ? 'Task completed.' : 'Task reopened.');
    } else if (act === 'edit') {
      editingId = id;
      if (location.hash === '#/add') prepareForm(); else location.hash = '#/add';
    } else if (act === 'delete') {
      const t = tasks.find((x) => x.id === id);
      if (confirm(`Delete “${t.title}”? This cannot be undone.`)) {
        tasks = tasks.filter((x) => x.id !== id);
        persist(); renderAll(); toast('Task deleted.');
      }
    }
  }

  function bind() {
    window.addEventListener('hashchange', route);
    ['#taskList', '#upcomingList', '#dayList'].forEach((s) => $(s).addEventListener('click', onListClick));
    $('#taskForm').addEventListener('submit', onSubmit);
    $('#filterForm').addEventListener('input', renderTasks);
    $('#filterForm').addEventListener('submit', (e) => e.preventDefault());
    f.title.addEventListener('blur', () => showErrors({ ...validate(), due: $('#err-due').textContent }));
    f.due.addEventListener('change', () => showErrors({ ...validate(), title: $('#err-title').textContent }));
    f.notes.addEventListener('input', () => { $('#notesCount').textContent = f.notes.value.length; });
    $('#cancelBtn').addEventListener('click', () => { editingId = null; history.back(); });

    $('#clearDone').addEventListener('click', () => {
      const n = tasks.filter((t) => t.done).length;
      if (!n) return toast('No completed tasks to clear.', 'error');
      if (confirm(`Remove ${n} completed task${n === 1 ? '' : 's'}?`)) {
        tasks = tasks.filter((t) => !t.done); persist(); renderAll(); toast('Completed tasks cleared.');
      }
    });

    $('#resetBtn').addEventListener('click', () => {
      if (confirm('Replace all tasks with the sample data?')) {
        tasks = Storage.seed(); persist(); renderAll(); toast('Sample data restored.');
      }
    });

    $('#prevMonth').addEventListener('click', () => { cal.m--; if (cal.m < 0) { cal.m = 11; cal.y--; } renderCalendar(); });
    $('#nextMonth').addEventListener('click', () => { cal.m++; if (cal.m > 11) { cal.m = 0; cal.y++; } renderCalendar(); });
    $('#calendar').addEventListener('click', (e) => {
      const b = e.target.closest('.day');
      if (b) { cal.selected = b.dataset.date; renderCalendar(); }
    });

    $('#menuBtn').addEventListener('click', () => {
      const open = $('#mainNav').classList.toggle('open');
      $('#menuBtn').setAttribute('aria-expanded', open);
    });

    const applyTheme = (t) => {
      document.documentElement.dataset.theme = t;
      $('#themeBtn').setAttribute('aria-pressed', t === 'dark');
      $('#themeBtn').textContent = t === 'dark' ? 'Light mode' : 'Dark mode';
    };
    applyTheme(Storage.getTheme() || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    $('#themeBtn').addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next); Storage.setTheme(next);
    });
  }

  bind();
  route();
})();
