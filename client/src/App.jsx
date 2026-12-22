import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Login from './pages/Login';
import Queue from './pages/Queue';
import Organization from './pages/Organization';
import Setup from './pages/Setup';
import Staff from './pages/Staff';
import Console from './pages/Console';
export default function App() {
  return (
    <BrowserRouter>
      <nav><Link to="/">Login</Link> | <Link to="/queue">Queue</Link> | <Link to="/org">Organization</Link> | <Link to="/setup">Setup</Link> | <Link to="/staff">Staff</Link> | <Link to="/console">Console</Link></nav>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/queue" element={<Queue />} />
        <Route path="/org" element={<Organization />} />
        <Route path="/setup" element={<Setup />} />
        <Route path="/staff" element={<Staff />} />
        <Route path="/console" element={<Console />} />
      </Routes>
    </BrowserRouter>
  );
}
