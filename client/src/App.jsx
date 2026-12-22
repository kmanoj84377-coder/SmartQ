import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, NavLink } from 'react-router-dom';
import { Ticket, Menu, X } from 'lucide-react';
import Home from './pages/Home';
import Login from './pages/Login';
import Queue from './pages/Queue';
import Organization from './pages/Organization';
import Setup from './pages/Setup';
import Staff from './pages/Staff';
import Console from './pages/Console';
import Book from './pages/Book';
import CheckIn from './pages/CheckIn';
import Reports from './pages/Reports';

const menu = { customer: ['queue', 'book', 'org'], staff: ['queue', 'console', 'checkin'], orgadmin: ['org', 'setup', 'staff', 'reports'], superadmin: ['org'] };
const labels = { queue: 'Queue', book: 'Book', org: 'Organization', setup: 'Setup', staff: 'Staff', console: 'Console', checkin: 'Check-in', reports: 'Reports' };
const sections = [['Home', 'top'], ['Features', 'features'], ['How it works', 'how'], ['About', 'about']];
const pages = { queue: Queue, book: Book, org: Organization, setup: Setup, staff: Staff, console: Console, checkin: CheckIn, reports: Reports };
const getRole = () => {
  try { return JSON.parse(atob(localStorage.getItem('token').split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role; }
  catch { return null; }
};

export default function App() {
  const [role, setRole] = useState(getRole);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const update = () => setRole(getRole());
    window.addEventListener('auth', update);
    return () => window.removeEventListener('auth', update);
  }, []);
  const logout = () => { localStorage.removeItem('token'); window.location.href = '/'; };
  const start = role ? '/' + menu[role][0] : '/login';
  return (
    <BrowserRouter>
      <header className="sticky top-0 z-20 border-b border-white/60 bg-white/75 backdrop-blur-xl" onClick={e => e.target.closest('a') && setOpen(false)}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/#top" className="flex items-center gap-2 text-xl font-extrabold text-indigo-950"><Ticket className="text-violet-600" /> SmartQ</Link>
          <button className="md:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
          <nav className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col items-center gap-4 bg-white p-5 text-sm font-semibold md:static md:flex md:flex-row md:bg-transparent md:p-0`}>
            {sections.map(([text, id]) => <Link key={id} to={'/#' + id} className="hover:text-violet-600">{text}</Link>)}
            {role
              ? <button className="cursor-pointer hover:text-violet-600" onClick={logout}>Log out</button>
              : <Link to="/login" className="hover:text-violet-600">Login</Link>}
            <Link to={start} className="btn">{role ? 'Open app' : 'Get started'}</Link>
          </nav>
        </div>
        {role && (
          <nav className="flex justify-center gap-2 overflow-x-auto px-4 pb-2 text-sm font-semibold">
            {menu[role].map(p => <NavLink key={p} to={'/' + p} className={({ isActive }) => `rounded-full px-4 py-1.5 whitespace-nowrap ${isActive ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-700'}`}>{labels[p]}</NavLink>)}
          </nav>
        )}
      </header>
      <Routes>
        <Route path="/" element={<Home start={start} />} />
        <Route path="/login" element={<main className="app"><Login /></main>} />
        {Object.entries(pages).map(([path, Page]) => <Route key={path} path={'/' + path} element={<main className="app"><Page /></main>} />)}
        <Route path="*" element={<main className="app"><div><h2>Page not found</h2></div></main>} />
      </Routes>
    </BrowserRouter>
  );
}
