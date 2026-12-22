import { Router } from 'express';
import { Token, Counter } from '../models/Token.js';
import { auth } from '../middleware/auth.js';
const r = Router();
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

r.post('/:serviceId/join', auth('customer'), async (req, res) => {
  const service = req.params.serviceId, day = today();
  const c = await Counter.findByIdAndUpdate(`${service}:${day}`, { $inc: { seq: 1 } }, { upsert: true, returnDocument: 'after' });
  res.status(201).json(await Token.create({ service, day, number: c.seq, customer: req.user.id }));
});

r.post('/:serviceId/next', auth('staff'), async (req, res) => {
  const service = req.params.serviceId;
  const t = await Token.findOneAndUpdate({ service, day: today(), status: 'waiting' }, { status: 'called' }, { sort: { number: 1 }, returnDocument: 'after' });
  if (!t) return res.status(404).json({ message: 'Queue is empty' });
  req.app.get('io').to(service).emit('nowServing', t.number);
  res.json(t);
});
export default r;
