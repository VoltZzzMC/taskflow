import { useState } from 'react';
import { useTasks } from '../hooks/useTasks';
import { fmtDate } from '../types/task';
import Calendar from '../components/Calendar';
import TaskCard from '../components/TaskCard';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

export default function CalendarPage() {
  const { tasks, loading, error, toast, clearToast, toggle, remove } = useTasks();
  const [selected, setSelected] = useState<string | null>(null);
  if (loading) return <Spinner />;
  const dayTasks = tasks.filter((t) => t.due === selected);

  return (
    <section>
      <h1>Calendar</h1>
      {error && <p className="banner" role="alert">{error}</p>}
      <Calendar tasks={tasks} selected={selected} onSelect={setSelected} />
      <h2>{selected ? `Tasks due ${fmtDate(selected)}` : 'Select a day'}</h2>
      <ul className="task-list">
        {selected && (dayTasks.length
          ? dayTasks.map((t) => <TaskCard key={t.id} task={t} onToggle={toggle} onDelete={(x) => confirm(`Delete “${x.title}”?`) && remove(x)} />)
          : <li className="empty">No tasks due on this day.</li>)}
      </ul>
      <Toast toast={toast} onClose={clearToast} />
    </section>
  );
}
