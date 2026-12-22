import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Login from './pages/Login';
import Queue from './pages/Queue';
import Organization from './pages/Organization';
import Setup from './pages/Setup';
import Staff from './pages/Staff';
import Console from './pages/Console';
import Book from './pages/Book'; import CheckIn from './pages/CheckIn'; import Reports from './pages/Reports';

const menu = {
  customer: ['queue', 'book', 'org'],
  staff: ['queue', 'console', 'checkin'],
  orgadmin: ['org', 'setup', 'staff', 'reports'],
  superadmin: ['org']
};
const labels = { queue: 'Queue', book: 'Book', org: 'Organization', setup: 'Setup', staff: 'Staff', reports: 'Reports', console: 'Console', checkin: 'Check-in' };
const getRole = () => {
  try { return JSON.parse(atob(localStorage.getItem('token').split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role; }
  catch { return null; }
};

export default function App() {
  const [role, setRole] = useState(getRole);
  useEffect(() => {
    const update = () => setRole(getRole());
    window.addEventListener('auth', update);
    return () => window.removeEventListener('auth', update);
  }, []);
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">Login</Link>
        {(menu[role] || []).map(p => <span key={p}> | <Link to={'/' + p}>{labels[p]}</Link></span>)}
      </nav>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/queue" element={<Queue />} />
        <Route path="/org" element={<Organization />} />
        <Route path="/setup" element={<Setup />} />
        <Route path="/staff" element={<Staff />} />
        <Route path="/console" element={<Console />} />
        <Route path="/checkin" element={<CheckIn />} /><Route path="/reports" element={<Reports />} /><Route path="/book" element={<Book />} />
      <Route path="*" element={<div><h2>Page not found</h2></div>} /></Routes>
    </BrowserRouter>
  );
}




