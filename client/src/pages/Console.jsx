import { useEffect, useState } from 'react';
import { api } from '../api';
const buttons = { called: ['start', 'skip', 'noshow'], serving: ['complete'], skipped: ['recall', 'noshow'], waiting: [] };

export default function Console() {
  const [list, setList] = useState([]);
  const [service, setService] = useState(null);
  const [msg, setMsg] = useState('');
  const fail = e => setMsg(e.response?.data?.message || 'Error');
  const load = () => api.get('/console').then(r => setList(r.data)).catch(fail);
  useEffect(() => {
    api.get('/queue/services').then(r => setService(r.data[0])).catch(fail);
    load();
    const timer = setInterval(load, 3000);
    return () => clearInterval(timer);
  }, []);
  const post = url => api.post(url).then(() => { setMsg(''); load(); }).catch(fail);
  return (
    <div>
      <h2>Counter: {service?.name}</h2>
      <button onClick={() => service && post(`/queue/${service._id}/next`)}>Call next</button>
      <p>{msg}</p>
      {list.map(t => (
        <p key={t._id}>
          Token {t.number}: <b>{t.status}</b>
          {buttons[t.status].map(a => <button key={a} onClick={() => post(`/console/${t._id}/${a}`)}>{a}</button>)}
        </p>
      ))}
    </div>
  );
}
