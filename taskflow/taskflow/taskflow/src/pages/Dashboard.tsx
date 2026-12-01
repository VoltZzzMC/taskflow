import { Link } from 'react-router-dom';
import { useTasks } from '../hooks/useTasks';
import { isOverdue } from '../types/task';
import StatCard from '../components/StatCard';
import TaskCard from '../components/TaskCard';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

export default function Dashboard() {
  const { tasks, loading, error, toast, clearToast, toggle, remove } = useTasks();
  if (loading) return <Spinner />;

  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const soon = tasks.filter((t) => !t.done).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 5);

  return (
    <section>
      <h1>Dashboard</h1>
      {error && <p className="banner" role="alert">{error}</p>}
      <div className="hero">
        <div><p className="big">{pct}%</p><p className="muted">of your tasks are done</p></div>
        <div className="bar" role="progressbar" aria-label="Completion progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <span style={{ width: `${pct}%` }} />
        </div>
      </div>
      <div className="stats">
        <StatCard label="Total" value={total} />
        <StatCard label="Active" value={total - done} />
        <StatCard label="Completed" value={done} />
        <StatCard label="Overdue" value={tasks.filter(isOverdue).length} alert />
      </div>
      <h2>Due soon</h2>
      <ul className="task-list">
        {soon.length ? soon.map((t) => (
          <TaskCard key={t.id} task={t} onToggle={toggle} onDelete={(x) => confirm(`Delete “${x.title}”?`) && remove(x)} />
        )) : <li className="empty">Nothing pending. Add a task to get started.</li>}
      </ul>
      <p><Link className="btn" to="/add">Add a task</Link></p>
      <Toast toast={toast} onClose={clearToast} />
    </section>
  );
}
