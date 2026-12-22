import { useEffect, useState } from 'react';
import { api, socket } from '../api';
const ID = '000000000000000000000001';

const getRole = () => {
  try {
    const part = localStorage.getItem('token').split('.')[1];
    return JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/'))).role;
  } catch { return null; }
};

export default function Queue() {
  const [now, setNow] = useState('-');
  const [msg, setMsg] = useState('');
  const role = getRole();
  useEffect(() => {
    const watch = () => socket.emit('watch', ID);
    watch();
    socket.on('connect', watch);
    socket.on('nowServing', setNow);
    return () => { socket.off('connect', watch); socket.off('nowServing', setNow); };
  }, []);
  const act = async a => {
    try {
      const { data } = await api.post(`/queue/${ID}/${a}`);
      setMsg((a === 'join' ? 'Your token: ' : 'Called token: ') + data.number);
    } catch (e) { setMsg(e.response?.data?.message || 'Error'); }
  };
  return (
    <div>
      <h2>Now Serving: {now}</h2>
      {role === 'customer' && <button onClick={() => act('join')}>Join queue</button>}
      {role === 'staff' && <button onClick={() => act('next')}>Call next</button>}
      {!role && <p>Please log in first.</p>}
      <p>{msg}</p>
    </div>
  );
}