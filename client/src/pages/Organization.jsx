import { useEffect, useState } from 'react';
import { api } from '../api';

const getRole = () => {
  try { return JSON.parse(atob(localStorage.getItem('token').split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role; }
  catch { return null; }
};

export default function Organization() {
  const role = getRole();
  const [list, setList] = useState([]);
  const [f, setF] = useState({ name: '', type: 'clinic' });
  const [msg, setMsg] = useState('');
  const fail = e => setMsg(e.response?.data?.message || 'Error');
  const load = () => api.get(role === 'superadmin' ? '/org' : '/org/mine').then(r => setList(r.data)).catch(fail);
  useEffect(() => { if (role) load(); }, []);
  const apply = () => api.post('/org', f).then(() => { setMsg('Application sent'); load(); }).catch(fail);
  const set = (id, status) => api.patch('/org/' + id, { status }).then(load).catch(fail);

  if (!role) return <p>Please log in first.</p>;
  return (
    <div>
      <h2>Organizations</h2>
      {role === 'customer' && list.length === 0 && (
        <div>
          <input placeholder="Organization name" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} />
          <select value={f.type} onChange={e => setF({ ...f, type: e.target.value })}>
            {['clinic', 'bank', 'salon', 'government'].map(t => <option key={t}>{t}</option>)}
          </select>
          <button onClick={apply}>Apply</button>
        </div>
      )}
      {list.map(o => (
        <p key={o._id}>
          {o.name} ({o.type}): <b>{o.status}</b>
          {role === 'superadmin' && ['approved', 'rejected', 'suspended'].map(s =>
            <button key={s} onClick={() => set(o._id, s)}>{s}</button>)}
        </p>
      ))}
      <p>{msg}</p>
    </div>
  );
}
