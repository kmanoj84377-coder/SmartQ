import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Login from './pages/Login';
import Queue from './pages/Queue';
export default function App() {
  return (
    <BrowserRouter>
      <nav><Link to="/">Login</Link> | <Link to="/queue">Queue</Link></nav>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/queue" element={<Queue />} />
      </Routes>
    </BrowserRouter>
  );
}
