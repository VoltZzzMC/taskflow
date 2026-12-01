import { useState, type FormEvent } from 'react';
import { today, type Priority, type Task, type TaskFormData } from '../types/task';

interface Props { initial?: Task | null; saving: boolean; onSubmit: (d: TaskFormData) => void; onCancel: () => void; }
type Errors = { title?: string; due?: string };

export default function TaskForm({ initial, saving, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState<TaskFormData>({
    title: initial?.title ?? '', notes: initial?.notes ?? '', category: initial?.category ?? 'School',
    priority: initial?.priority ?? 'medium', due: initial?.due ?? '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const editing = Boolean(initial);

  const validate = (f: TaskFormData): Errors => {
    const e: Errors = {};
    const title = f.title.trim();
    if (!title) e.title = 'Enter a task title.';
    else if (title.length < 3) e.title = 'Title must be at least 3 characters.';
    if (!f.due) e.due = 'Choose a due date.';
    else if (!editing && f.due < today()) e.due = 'Due date cannot be in the past.';
    return e;
  };

  const update = <K extends keyof TaskFormData>(k: K, v: TaskFormData[K]) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length === 0) onSubmit({ ...form, title: form.title.trim(), notes: form.notes.trim() });
  };

  return (
    <form id="taskForm" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="title">Title *</label>
        <input id="title" type="text" maxLength={80} value={form.title} aria-invalid={Boolean(errors.title)}
          onChange={(e) => update('title', e.target.value)} onBlur={() => setErrors((p) => ({ ...p, title: validate(form).title }))} />
        {errors.title && <p className="error" role="alert">{errors.title}</p>}
      </div>
      <div className="field">
        <label htmlFor="notes">Notes</label>
        <textarea id="notes" rows={3} maxLength={300} value={form.notes} onChange={(e) => update('notes', e.target.value)} />
        <p className="hint">{form.notes.length}/300 characters</p>
      </div>
      <div className="row">
        <div className="field">
          <label htmlFor="category">Category</label>
          <select id="category" value={form.category} onChange={(e) => update('category', e.target.value)}>
            {['School', 'Personal', 'Work', 'Errands'].map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="due">Due date *</label>
          <input id="due" type="date" value={form.due} min={editing ? undefined : today()} aria-invalid={Boolean(errors.due)}
            onChange={(e) => update('due', e.target.value)} />
          {errors.due && <p className="error" role="alert">{errors.due}</p>}
        </div>
      </div>
      <fieldset>
        <legend>Priority</legend>
        {(['low', 'medium', 'high'] as Priority[]).map((p) => (
          <label className="radio" key={p}>
            <input type="radio" name="priority" checked={form.priority === p} onChange={() => update('priority', p)} /> {p[0].toUpperCase() + p.slice(1)}
          </label>
        ))}
      </fieldset>
      <div className="actions-row">
        <button className="btn" type="submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Save task'}</button>
        <button className="btn ghost" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
