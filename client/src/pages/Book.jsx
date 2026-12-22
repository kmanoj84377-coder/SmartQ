import { useEffect, useState } from 'react';
import { api } from '../api'; import { QRCodeSVG } from 'qrcode.react';

export default function Book() {
  const [services, setServices] = useState([]);
  const [service, setService] = useState('');
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [time, setTime] = useState('');
  const [mine, setMine] = useState([]);
  const [msg, setMsg] = useState('');
  const fail = e => setMsg(e.response?.data?.message || 'Error');
  const loadMine = () => api.get('/appointments/mine').then(r => setMine(r.data)).catch(fail);
  const loadSlots = () => {
    setTime('');
    if (service && date) api.get('/appointments/slots', { params: { service, date } }).then(r => setSlots(r.data)).catch(fail);
    else setSlots([]);
  };
  useEffect(() => { api.get('/appointments/services').then(r => setServices(r.data)).catch(fail); loadMine(); }, []);
  useEffect(loadSlots, [service, date]);
  const run = (request, text) => request.then(() => { setMsg(text); loadMine(); loadSlots(); }).catch(fail);

  return (
    <div>
      <h2>Book appointment</h2>
      <select value={service} onChange={e => setService(e.target.value)}>
        <option value="">Select service</option>
        {services.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
      </select>
      <input type="date" value={date} onChange={e => setDate(e.target.value)} />
      <select value={time} onChange={e => setTime(e.target.value)}>
        <option value="">Select time</option>
        {slots.map(s => <option key={s.time} value={s.time} disabled={s.free < 1}>{s.time} ({s.free} left)</option>)}
      </select>
      <button onClick={() => run(api.post('/appointments', { service, date, time }), 'Booked')}>Book</button>
      <p>{msg}</p>
      {mine.map(a => (
        <p key={a._id}>
          <QRCodeSVG value={a._id} size={160} marginSize={2} /><br />{a.service?.name}: {a.date} {a.time}<br />Code: {a._id}<br />
          <button onClick={() => run(api.patch('/appointments/' + a._id, { date, time }), 'Rescheduled')}>Move to selected time</button>
          <button onClick={() => run(api.delete('/appointments/' + a._id), 'Cancelled')}>Cancel</button>
        </p>
      ))}
    </div>
  );
}

