import type { ChangeEvent } from 'react';
import type { Filters } from '../types/task';

interface Props { filters: Filters; onChange: (f: Filters) => void; }

export default function FilterBar({ filters, onChange }: Props) {
  const set = (k: keyof Filters) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    onChange({ ...filters, [k]: e.target.value } as Filters);

  return (
    <form className="toolbar" role="search" aria-label="Filter tasks" onSubmit={(e) => e.preventDefault()}>
      <div className="field"><label htmlFor="fSearch">Search</label>
        <input id="fSearch" type="search" placeholder="Title or notes" value={filters.q} onChange={set('q')} /></div>
      <div className="field"><label htmlFor="fStatus">Status</label>
        <select id="fStatus" value={filters.status} onChange={set('status')}>
          <option value="all">All</option><option value="active">Active</option>
          <option value="done">Completed</option><option value="overdue">Overdue</option>
        </select></div>
      <div className="field"><label htmlFor="fPriority">Priority</label>
        <select id="fPriority" value={filters.priority} onChange={set('priority')}>
          <option value="all">All</option><option value="high">High</option>
          <option value="medium">Medium</option><option value="low">Low</option>
        </select></div>
      <div className="field"><label htmlFor="fSort">Sort by</label>
        <select id="fSort" value={filters.sort} onChange={set('sort')}>
          <option value="due">Due date</option><option value="priority">Priority</option>
          <option value="title">Title (A–Z)</option><option value="newest">Newest</option>
        </select></div>
    </form>
  );
}
