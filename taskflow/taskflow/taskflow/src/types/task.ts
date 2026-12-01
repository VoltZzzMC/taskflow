export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  uid: string;
  title: string;
  notes: string;
  category: string;
  priority: Priority;
  due: string; // YYYY-MM-DD
  done: boolean;
  created: number;
}
export type TaskInput = Omit<Task, 'id'>;
export type TaskFormData = Pick<Task, 'title' | 'notes' | 'category' | 'priority' | 'due'>;

export interface Filters {
  q: string;
  status: 'all' | 'active' | 'done' | 'overdue';
  priority: 'all' | Priority;
  sort: 'due' | 'priority' | 'title' | 'newest';
}
export const defaultFilters: Filters = { q: '', status: 'all', priority: 'all', sort: 'due' };

const RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

export const toISO = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
export const today = () => toISO(new Date());
export const isOverdue = (t: Task) => !t.done && t.due < today();
export const fmtDate = (iso: string) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });

export function applyFilters(tasks: Task[], f: Filters): Task[] {
  const q = f.q.trim().toLowerCase();
  const list = tasks.filter((t) => {
    if (q && !`${t.title} ${t.notes}`.toLowerCase().includes(q)) return false;
    if (f.priority !== 'all' && t.priority !== f.priority) return false;
    if (f.status === 'active') return !t.done;
    if (f.status === 'done') return t.done;
    if (f.status === 'overdue') return isOverdue(t);
    return true;
  });
  const sorters: Record<Filters['sort'], (a: Task, b: Task) => number> = {
    due: (a, b) => a.due.localeCompare(b.due),
    priority: (a, b) => RANK[a.priority] - RANK[b.priority],
    title: (a, b) => a.title.localeCompare(b.title),
    newest: (a, b) => b.created - a.created,
  };
  return list.sort(sorters[f.sort]);
}
