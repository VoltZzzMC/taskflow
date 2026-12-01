import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { getTasks, updateTask, deleteTask } from '../services/taskService';
import type { Task } from '../types/task';
import type { ToastMsg } from '../components/Toast';

// Loads the signed-in user's tasks and exposes loading / error / action helpers.
export function useTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<ToastMsg | null>(null);

  const notify = useCallback((msg: string, type: ToastMsg['type'] = 'ok') => setToast({ msg, type }), []);
  const clearToast = useCallback(() => setToast(null), []);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true); setError('');
    try { setTasks(await getTasks(user.uid)); }
    catch { setError('Could not load your tasks. Check your connection and Firestore rules.'); }
    finally { setLoading(false); }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const toggle = async (t: Task) => {
    try {
      await updateTask(t.id, { done: !t.done });
      setTasks((p) => p.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)));
      notify(t.done ? 'Task reopened.' : 'Task completed.');
    } catch { notify('Could not update the task.', 'error'); }
  };

  const remove = async (t: Task) => {
    try {
      await deleteTask(t.id);
      setTasks((p) => p.filter((x) => x.id !== t.id));
      notify('Task deleted.');
    } catch { notify('Could not delete the task.', 'error'); }
  };

  const clearDone = async () => {
    const done = tasks.filter((t) => t.done);
    if (!done.length) return notify('No completed tasks to clear.', 'error');
    try {
      await Promise.all(done.map((t) => deleteTask(t.id)));
      setTasks((p) => p.filter((t) => !t.done));
      notify('Completed tasks cleared.');
    } catch { notify('Could not clear completed tasks.', 'error'); }
  };

  return { tasks, loading, error, toast, notify, clearToast, reload: load, toggle, remove, clearDone };
}
