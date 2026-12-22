import { useEffect, useState } from 'react';
import { api, socket } from '../api';

const getRole = () => {
  try { return JSON.parse(atob(localStorage.getItem('token').split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role; }
  catch { return null; }
};

export default function Queue() {
  const role = getRole();
  const [services, setServices] = useState([]);
  const [id, setId] = useState('');
  const [now, setNow] = useState('-');
  const [msg, setMsg] = useState(''); const [mine, setMine] = useState(null);
  useEffect(() => {
    if (role) api.get('/queue/services').then(r => { setServices(r.data); const q = new URLSearchParams(window.location.search).get('service'); setId(r.data.find(s => s._id === q)?._id || r.data[0]?._id || ''); });
  }, []);
  useEffect(() => {
    if (!id) return;
    const watch = () => {
      socket.emit('watch', id);
      api.get(`/queue/${id}/now`).then(r => setNow(r.data.number));
    };
    watch();
    socket.on('connect', watch);
    socket.on('nowServing', setNow);
    return () => { socket.off('connect', watch); socket.off('nowServing', setNow); };
  }, [id]);
  useEffect(() => {
    setMine(null);
    if (!id || role !== 'customer') return;
    const check = () => api.get(`/queue/${id}/mine`).then(r => setMine(r.data)).catch(() => {});
    check();
    const timer = setInterval(check, 3000);
    return () => clearInterval(timer);
  }, [id]);
  const act = async a => {
    try {
      const { data } = await api.post(`/queue/${id}/${a}`);
      setMsg((a === 'join' ? 'Your token: ' : 'Called token: ') + data.number);
    } catch (e) { setMsg(e.response?.data?.message || 'Error'); }
  };
  if (!role) return <p>Please log in first.</p>;
  return (
    <div>
      <select value={id} onChange={e => { setId(e.target.value); setMsg(''); }}>
        {services.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
      </select>
      <h2>Now Serving: {now}</h2>
      {id && role === 'customer' && <button onClick={() => act('join')}>Join queue</button>}
      {id && role === 'staff' && <button onClick={() => act('next')}>Call next</button>}
      <p>{msg}</p>
      {mine && <h3>Token {mine.number}: {mine.status === 'waiting' ? (mine.ahead <= 2 ? `Get ready! ${mine.ahead} ahead of you` : `${mine.ahead} ahead of you`) : mine.status === 'called' ? 'It is your turn!' : mine.status}</h3>}
    </div>
  );
}


