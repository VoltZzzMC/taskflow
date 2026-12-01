import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTasks } from '../hooks/useTasks';
import { applyFilters, defaultFilters, type Filters } from '../types/task';
import FilterBar from '../components/FilterBar';
import TaskCard from '../components/TaskCard';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

export default function Tasks() {
  const { tasks, loading, error, toast, notify, clearToast, reload, toggle, remove, clearDone } = useTasks();
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const location = useLocation();
  const list = useMemo(() => applyFilters(tasks, filters), [tasks, filters]);

  useEffect(() => {
    const msg = (location.state as { msg?: string } | null)?.msg;
    if (msg) notify(msg);
  }, [location.state, notify]);

  return (
    <section>
      <h1>My tasks</h1>
      <FilterBar filters={filters} onChange={setFilters} />
      {loading && <Spinner />}
      {error && <p className="banner" role="alert">{error} <button className="link-btn" onClick={reload}>Try again</button></p>}
      {!loading && !error && (
        <>
          <p className="muted" aria-live="polite">Showing {list.length} of {tasks.length} tasks</p>
          <ul className="task-list">
            {list.length ? list.map((t) => (
              <TaskCard key={t.id} task={t} onToggle={toggle} onDelete={(x) => confirm(`Delete “${x.title}”? This cannot be undone.`) && remove(x)} />
            )) : <li className="empty">{tasks.length ? 'No tasks match these filters.' : 'No tasks yet. Use “Add Task” to create one.'}</li>}
          </ul>
          <p><button className="btn ghost" onClick={() => confirm('Remove all completed tasks?') && clearDone()}>Clear completed tasks</button></p>
        </>
      )}
      <Toast toast={toast} onClose={clearToast} />
    </section>
  );
}
