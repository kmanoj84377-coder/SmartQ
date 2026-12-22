import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Login from './pages/Login';
import Queue from './pages/Queue';
import Organization from './pages/Organization';
export default function App() {
  return (
    <BrowserRouter>
      <nav><Link to="/">Login</Link> | <Link to="/queue">Queue</Link> | <Link to="/org">Organization</Link></nav>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/queue" element={<Queue />} />
        <Route path="/org" element={<Organization />} />
      </Routes>
    </BrowserRouter>
  );
}
