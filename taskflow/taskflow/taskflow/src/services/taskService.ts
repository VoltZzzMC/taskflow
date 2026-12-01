import { collection, addDoc, getDocs, getDoc, updateDoc, deleteDoc, doc, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import type { Task, TaskInput } from '../types/task';

const col = collection(db, 'tasks');

// CREATE
export const createTask = (t: TaskInput) => addDoc(col, t);

// READ (all tasks of one user)
export async function getTasks(uid: string): Promise<Task[]> {
  const snap = await getDocs(query(col, where('uid', '==', uid)));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as TaskInput) }));
}

// READ (single task)
export async function getTask(id: string): Promise<Task | null> {
  const snap = await getDoc(doc(db, 'tasks', id));
  return snap.exists() ? { id: snap.id, ...(snap.data() as TaskInput) } : null;
}

// UPDATE
export const updateTask = (id: string, data: Partial<TaskInput>) => updateDoc(doc(db, 'tasks', id), data);

// DELETE
export const deleteTask = (id: string) => deleteDoc(doc(db, 'tasks', id));
