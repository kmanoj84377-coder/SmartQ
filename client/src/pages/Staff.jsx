import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Staff() {
  const [d, setD] = useState({ services: [], staff: [] });
  const [f, setF] = useState({ name: '', phone: '', password: '', service: '' });
  const [msg, setMsg] = useState('');
  const fail = e => setMsg(e.response?.data?.message || 'Error');
  const load = () => api.get('/staff').then(r => setD(r.data)).catch(fail);
  useEffect(() => { load(); }, []);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const add = () => api.post('/staff', f).then(() => { setMsg('Staff added'); load(); }).catch(fail);
  return (
    <div>
      <h2>Staff accounts</h2>
      <input placeholder="name" onChange={set('name')} />
      <input placeholder="phone" onChange={set('phone')} />
      <input placeholder="password" type="password" onChange={set('password')} />
      <select onChange={set('service')}>
        <option value="">Select service</option>
        {d.services.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
      </select>
      <button onClick={add}>Add staff</button>
      <p>{msg}</p>
      {d.staff.map(u => <p key={u._id}>{u.name} ({u.phone})</p>)}
    </div>
  );
}
