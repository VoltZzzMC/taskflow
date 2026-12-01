import { Link } from 'react-router-dom';
import { fmtDate, isOverdue, type Task } from '../types/task';

interface Props { task: Task; onToggle: (t: Task) => void; onDelete: (t: Task) => void; }

export default function TaskCard({ task, onToggle, onDelete }: Props) {
  const overdue = isOverdue(task);
  return (
    <li className={`task ${task.done ? 'done' : ''} ${overdue ? 'overdue' : ''}`}>
      <input type="checkbox" className="toggle" checked={task.done} onChange={() => onToggle(task)}
        aria-label={`Mark “${task.title}” as ${task.done ? 'not done' : 'done'}`} />
      <div className="info">
        <strong>{task.title}</strong>
        {task.notes && <p>{task.notes}</p>}
        <div className="meta">
          <span className={`badge p-${task.priority}`}>{task.priority}</span>
          <span className="badge">{task.category}</span>
          <span className="due">{overdue ? 'Overdue: ' : 'Due '}{fmtDate(task.due)}</span>
        </div>
      </div>
      <div className="row-actions">
        <Link className="btn small ghost" to={`/add/${task.id}`} aria-label={`Edit ${task.title}`}>Edit</Link>
        <button className="btn small danger" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`}>Delete</button>
      </div>
    </li>
  );
}
