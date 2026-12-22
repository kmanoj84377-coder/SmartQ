import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Setup() {
  const [d, setD] = useState({ branches: [], departments: [], services: [] });
  const [f, setF] = useState({});
  const [msg, setMsg] = useState('');
  const fail = e => setMsg(e.response?.data?.message || 'Error');
  const load = () => api.get('/catalog').then(r => setD(r.data)).catch(fail);
  useEffect(() => { load(); }, []);
  const add = type => api.post('/catalog/' + type, { name: f[type], parent: f[type + 'Parent'], mode: f.mode })
    .then(() => { setMsg('Added'); load(); }).catch(fail);
  const input = key => <input placeholder={'New ' + key.slice(0, key === 'branches' ? -2 : -1)} onChange={e => setF({ ...f, [key]: e.target.value })} />;
  const pick = (key, list) => (
    <select onChange={e => setF({ ...f, [key]: e.target.value })}>
      <option value="">Select</option>
      {list.map(x => <option key={x._id} value={x._id}>{x.name}</option>)}
    </select>
  );
  return (
    <div>
      <h2>Organization setup</h2>
      <p>{input('branches')}<button onClick={() => add('branches')}>Add</button></p>
      <p>{pick('departmentsParent', d.branches)}{input('departments')}<button onClick={() => add('departments')}>Add</button></p>
      <p>
        {pick('servicesParent', d.departments)}{input('services')}
        <select onChange={e => setF({ ...f, mode: e.target.value })}>
          <option value="queue">Live queue</option>
          <option value="slot">Time slot</option>
        </select>
        <button onClick={() => add('services')}>Add</button>
      </p>
      <p>{msg}</p>
      <p>Branches: {d.branches.map(x => x.name).join(', ')}</p>
      <p>Departments: {d.departments.map(x => x.name).join(', ')}</p>
      <p>Services: {d.services.map(x => `${x.name} (${x.mode})`).join(', ')}</p>
    </div>
  );
}
