import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createTask, getTask, updateTask } from '../services/taskService';
import type { Task, TaskFormData } from '../types/task';
import TaskForm from '../components/TaskForm';
import Spinner from '../components/Spinner';
import Toast, { type ToastMsg } from '../components/Toast';

export default function AddTask() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMsg | null>(null);

  useEffect(() => {
    if (!id) { setTask(null); setLoading(false); return; }
    setLoading(true);
    getTask(id)
      .then((t) => (t && t.uid === user?.uid ? setTask(t) : setToast({ msg: 'Task not found.', type: 'error' })))
      .catch(() => setToast({ msg: 'Could not load the task.', type: 'error' }))
      .finally(() => setLoading(false));
  }, [id, user]);

  const save = async (data: TaskFormData) => {
    if (!user) return;
    setSaving(true);
    try {
      if (task) await updateTask(task.id, data);
      else await createTask({ ...data, uid: user.uid, done: false, created: Date.now() });
      navigate('/tasks', { state: { msg: task ? 'Task updated.' : 'Task added.' } });
    } catch {
      setToast({ msg: 'Could not save the task. Please try again.', type: 'error' });
      setSaving(false);
    }
  };

  return (
    <section>
      <h1>{id ? 'Edit task' : 'Add task'}</h1>
      {loading ? <Spinner /> : (!id || task) && (
        <TaskForm key={task?.id ?? 'new'} initial={task} saving={saving} onSubmit={save} onCancel={() => navigate(-1)} />
      )}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </section>
  );
}
