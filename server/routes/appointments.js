import { Router } from 'express';
import Appointment from '../models/Appointment.js';
import Organization from '../models/Organization.js';
import { Service } from '../models/Catalog.js';
import { auth } from '../middleware/auth.js';
const r = Router();
const CAPACITY = 2;
const TIMES = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];
const now = () => new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Kolkata' }).slice(0, 16);
const valid = (date, time) => /^\d{4}-\d{2}-\d{2}$/.test(date) && !isNaN(Date.parse(date)) && new Date(date).toISOString().startsWith(date) && TIMES.includes(time) && `${date} ${time}` > now();
const approved = async () => ({ $in: (await Organization.find({ status: 'approved' })).map(o => o._id) });

async function takeSeat(res, save) {
  for (let seat = 1; seat <= CAPACITY; seat++) {
    try { return res.json(await save(seat)); }
    catch (e) {
      if (e.code !== 11000) throw e;
      if (e.keyPattern?.customer) return res.status(409).json({ message: 'You already have a booking at this time' });
    }
  }
  res.status(409).json({ message: 'Slot is full' });
}

r.use(auth('customer'));
r.get('/services', async (req, res) => res.json(await Service.find({ mode: 'slot', org: await approved() })));
r.get('/slots', async (req, res) => {
  const { service, date } = req.query;
  const booked = await Appointment.find({ service, date, status: 'booked' });
  res.json(TIMES.filter(t => valid(date, t)).map(time => ({ time, free: CAPACITY - booked.filter(a => a.time === time).length })));
});
r.get('/mine', async (req, res) => res.json(await Appointment.find({ customer: req.user.id, status: 'booked' }).populate('service', 'name').sort({ date: 1, time: 1 })));
r.post('/', async (req, res) => {
  const { service, date, time } = req.body;
  if (!(await Service.findOne({ _id: service, mode: 'slot', org: await approved() })) || !valid(date, time))
    return res.status(400).json({ message: 'Choose a valid service, date and time' });
  await takeSeat(res, seat => Appointment.create({ service, date, time, seat, customer: req.user.id }));
});
r.patch('/:id', async (req, res) => {
  const { date, time } = req.body;
  const mine = { _id: req.params.id, customer: req.user.id, status: 'booked' };
  if (!(await Appointment.findOne(mine)) || !valid(date, time)) return res.status(400).json({ message: 'Choose a valid date and time' });
  await takeSeat(res, seat => Appointment.findOneAndUpdate(mine, { date, time, seat, $unset: { checkedInAt: 1 } }, { returnDocument: 'after' }));
});
r.delete('/:id', async (req, res) => {
  await Appointment.updateOne({ _id: req.params.id, customer: req.user.id, status: 'booked' }, { status: 'cancelled' });
  res.json({ ok: true });
});
export default r;

