import { useState } from 'react';
import { api } from '../api';
export default function Login() {
  const [f, setF] = useState({ name: '', phone: '', password: '' });
  const [msg, setMsg] = useState('');
  const send = async path => {
    try {
      const { data } = await api.post('/auth/' + path, f);
      localStorage.setItem('token', data.token); window.dispatchEvent(new Event('auth'));
      setMsg('Logged in as ' + data.role);
    } catch (e) { setMsg(e.response?.data?.message || 'Server not reachable'); }
  };
  return (
    <div>
      <h1>SmartQ</h1>
      {Object.keys(f).map(k => (
        <input key={k} placeholder={k} type={k === 'password' ? 'password' : 'text'}
          value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} />
      ))}
      <button onClick={() => send('register')}>Register</button>
      <button onClick={() => send('login')}>Login</button>
      <p>{msg}</p>
    </div>
  );
}

