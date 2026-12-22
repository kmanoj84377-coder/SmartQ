import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '../api';

export default function Reports() {
  const [d, setD] = useState(null);
  const [msg, setMsg] = useState('Loading');
  useEffect(() => { api.get('/reports').then(r => setD(r.data)).catch(e => setMsg(e.response?.data?.message || 'Error')); }, []);
  if (!d) return <p>{msg}</p>;
  const counts = (rows, id) => rows.filter(x => x._id.service === id).map(x => `${x._id.status}: ${x.count}`).join(', ') || 'none';
  return (
    <div>
      <h2>Reports</h2>
      {d.services.map(s => (
        <div key={s._id}>
          <h3>{s.name}</h3>
          <p>{s.mode === 'queue' ? 'Tokens' : 'Appointments'}: {counts(s.mode === 'queue' ? d.tokens : d.appointments, s._id)}</p>
          {s.mode === 'queue' && <>
            <QRCodeSVG value={`${window.location.origin}/queue?service=${s._id}`} size={140} marginSize={2} />
            <p>{window.location.origin}/queue?service={s._id}</p>
          </>}
        </div>
      ))}
      <h3>Recent activity</h3>
      {d.logs.map(l => <p key={l._id}>{new Date(l.createdAt).toLocaleString()} - {l.user?.name}: {l.action}</p>)}
    </div>
  );
}
