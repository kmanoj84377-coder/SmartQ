import { useState } from 'react';
import { api } from '../api';
export default function Login() {
  const [f, setF] = useState({ name: '', phone: '', password: '', code: '' });
  const [otp, setOtp] = useState(false);
  const [msg, setMsg] = useState('');
  const send = async path => {
    try {
      const { data } = await api.post('/auth/' + path, f);
      if (path === 'register') { setOtp(true); return setMsg('Enter the OTP'); }
      localStorage.setItem('token', data.token);
      window.dispatchEvent(new Event('auth'));
      setOtp(false);
      setMsg('Logged in as ' + data.role);
    } catch (e) { setMsg(e.response?.data?.message || 'Server not reachable'); }
  };
  const input = k => <input key={k} placeholder={k === 'code' ? 'OTP' : k} type={k === 'password' ? 'password' : 'text'}
    value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} />;
  return (
    <div>
      <h1>SmartQ</h1>
      {['name', 'phone', 'password'].map(input)}
      <button onClick={() => send('register')}>Register</button>
      <button onClick={() => send('login')}>Login</button>
      {otp && <p>{input('code')}<button onClick={() => send('verify')}>Verify OTP</button></p>}
      <p>{msg}</p>
    </div>
  );
}
