import { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { api } from '../api';

export default function CheckIn() {
  const [list, setList] = useState([]);
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const scanner = useRef(null);
  const fail = e => setMsg(e.response?.data?.message || 'Error');
  const load = () => api.get('/checkin').then(r => setList(r.data)).catch(fail);
  const stop = () => { scanner.current?.clear().catch(() => {}); scanner.current = null; };
  const act = (id, action) => api.post(`/checkin/${id.trim()}/${action}`).then(() => { setMsg('Updated'); load(); }).catch(fail);
  useEffect(() => { load(); return stop; }, []);
  const scan = () => {
    if (scanner.current) return;
    scanner.current = new Html5QrcodeScanner('reader', { fps: 10, qrbox: 200 }, false);
    scanner.current.render(text => { stop(); act(text, 'arrive'); }, () => {});
  };
  return (
    <div>
      <h2>Check-in</h2>
      <button onClick={scan}>Scan QR</button>
      <input placeholder="or paste code" value={code} onChange={e => setCode(e.target.value)} />
      <button onClick={() => code && act(code, 'arrive')}>Check in</button>
      <div id="reader" />
      <p>{msg}</p>
      {list.map(a => (
        <p key={a._id}>
          {a.time} {a.customer?.name}: <b>{a.checkedInAt ? 'arrived' : 'booked'}</b>
          {a.checkedInAt && <button onClick={() => act(a._id, 'done')}>done</button>}
          <button onClick={() => act(a._id, 'noshow')}>noshow</button>
        </p>
      ))}
    </div>
  );
}
