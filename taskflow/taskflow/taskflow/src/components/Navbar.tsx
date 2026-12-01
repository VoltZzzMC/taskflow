import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const close = () => setOpen(false);
  const handleLogout = async () => { await logOut(); close(); navigate('/login'); };

  return (
    <header className="site-header">
      <Link className="brand" to="/dashboard">Task<span>Flow</span></Link>
      <button className="icon-btn menu-btn" aria-expanded={open} aria-controls="mainNav" onClick={() => setOpen(!open)}>Menu</button>
      <nav id="mainNav" className={open ? 'open' : ''} aria-label="Main navigation">
        <ul>
          {user && (
            <>
              <li><NavLink to="/dashboard" onClick={close}>Dashboard</NavLink></li>
              <li><NavLink to="/tasks" onClick={close}>My Tasks</NavLink></li>
              <li><NavLink to="/add" end onClick={close}>Add Task</NavLink></li>
              <li><NavLink to="/calendar" onClick={close}>Calendar</NavLink></li>
            </>
          )}
          <li><NavLink to="/about" onClick={close}>About</NavLink></li>
          {!user && <li><NavLink to="/login" onClick={close}>Log in</NavLink></li>}
        </ul>
      </nav>
      {user && <span className="who">{user.displayName || user.email}</span>}
      {user && <button className="icon-btn" onClick={handleLogout}>Log out</button>}
      <button className="icon-btn" aria-pressed={dark} onClick={() => setDark(!dark)}>{dark ? 'Light mode' : 'Dark mode'}</button>
    </header>
  );
}
