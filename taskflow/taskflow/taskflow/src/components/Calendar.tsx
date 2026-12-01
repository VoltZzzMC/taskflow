import { useMemo, useState } from 'react';
import { fmtDate, toISO, today, type Task } from '../types/task';

interface Props { tasks: Task[]; selected: string | null; onSelect: (iso: string) => void; }
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Calendar({ tasks, selected, onSelect }: Props) {
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    tasks.forEach((t) => { c[t.due] = (c[t.due] ?? 0) + 1; });
    return c;
  }, [tasks]);

  const step = (delta: number) => { const d = new Date(ym.y, ym.m + delta, 1); setYm({ y: d.getFullYear(), m: d.getMonth() }); };
  const first = new Date(ym.y, ym.m, 1).getDay();
  const days = new Date(ym.y, ym.m + 1, 0).getDate();

  return (
    <>
      <div className="cal-head">
        <button className="btn ghost" onClick={() => step(-1)} aria-label="Previous month">Prev</button>
        <h2 aria-live="polite">{new Date(ym.y, ym.m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2>
        <button className="btn ghost" onClick={() => step(1)} aria-label="Next month">Next</button>
      </div>
      <div className="calendar">
        {DOW.map((d) => <div className="dow" key={d}>{d}</div>)}
        {Array.from({ length: first }, (_, i) => <div className="blank" key={`b${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const iso = toISO(new Date(ym.y, ym.m, i + 1));
          const n = counts[iso] ?? 0;
          return (
            <button key={iso} className={`day ${iso === today() ? 'today' : ''} ${iso === selected ? 'selected' : ''}`}
              onClick={() => onSelect(iso)} aria-label={`${fmtDate(iso)}, ${n} task${n === 1 ? '' : 's'}`}>
              <span>{i + 1}</span>{n > 0 && <i className="dot">{n}</i>}
            </button>
          );
        })}
      </div>
    </>
  );
}
