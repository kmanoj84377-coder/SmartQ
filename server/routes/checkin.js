import { Router } from 'express';
import mongoose from 'mongoose';
import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';
const r = Router();
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

r.use(auth('staff'), async (req, res, next) => {
  const me = await User.findById(req.user.id);
  if (!me?.service) return res.status(403).json({ message: 'No service assigned' });
  req.q = { service: me.service, date: today(), status: 'booked' };
  next();
});
r.get('/', async (req, res) => res.json(await Appointment.find(req.q).populate('customer', 'name phone').sort({ time: 1 })));
r.post('/:id/:action', async (req, res) => {
  const { id, action } = req.params;
  const changes = { arrive: { checkedInAt: new Date() }, done: { status: 'done' }, noshow: { status: 'noshow' } };
  if (!mongoose.isValidObjectId(id) || !Object.hasOwn(changes, action)) return res.status(400).json({ message: 'Invalid code' });
  const q = { ...req.q, _id: id };
  if (action === 'done') q.checkedInAt = { $ne: null };
  const a = await Appointment.findOneAndUpdate(q, changes[action], { returnDocument: 'after' });
  if (!a) return res.status(404).json({ message: 'No matching appointment for this counter today' });
  res.json(a);
});
export default r;
