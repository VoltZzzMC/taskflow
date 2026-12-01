// storage.js – saving and loading tasks with localStorage
const Storage = (() => {
  const KEY = 'taskflow.tasks.v1';
  const THEME = 'taskflow.theme';

  const iso = (offset) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return toISO(d);
  };

  const seed = () => [
    { id: uid(), title: 'Finish HTML layout for midterm', notes: 'Semantic tags and responsive grid.', category: 'School', priority: 'high', due: iso(1), done: false, created: Date.now() - 5000 },
    { id: uid(), title: 'Write project paper, Chapter 1', notes: 'Background, objectives, scope.', category: 'School', priority: 'medium', due: iso(3), done: false, created: Date.now() - 4000 },
    { id: uid(), title: 'Buy printer ink', notes: '', category: 'Errands', priority: 'low', due: iso(6), done: false, created: Date.now() - 3000 },
    { id: uid(), title: 'Submit enrollment form', notes: 'Registrar window closes at 4 PM.', category: 'Personal', priority: 'high', due: iso(-2), done: false, created: Date.now() - 2000 },
    { id: uid(), title: 'Set up GitHub repository', notes: 'Invite all group members.', category: 'Work', priority: 'medium', due: iso(-1), done: true, created: Date.now() - 1000 }
  ];

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function toISO(d) {
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { console.warn('Could not read saved tasks', e); }
    const data = seed();
    save(data);
    return data;
  }

  function save(tasks) {
    try { localStorage.setItem(KEY, JSON.stringify(tasks)); return true; }
    catch (e) { console.warn('Could not save tasks', e); return false; }
  }

  function getTheme() { try { return localStorage.getItem(THEME); } catch (e) { return null; } }
  function setTheme(t) { try { localStorage.setItem(THEME, t); } catch (e) { /* ignore */ } }

  return { load, save, seed, uid, toISO, getTheme, setTheme };
})();
