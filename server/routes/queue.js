import { Router } from 'express';
import { Token, Counter } from '../models/Token.js';
import { Service } from '../models/Catalog.js';
import Organization from '../models/Organization.js';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';
const r = Router();
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

r.get('/services', auth(), async (req, res) => {
  const me = await User.findById(req.user.id);
  const orgs = await Organization.find({ status: 'approved' });
  const q = { org: { $in: orgs.map(o => o._id) }, mode: 'queue' };
  if (me.role === 'staff') q._id = me.service || null;
  res.json(await Service.find(q));
});
r.get('/:serviceId/now', async (req, res) => {
  const t = await Token.findOne({ service: req.params.serviceId, day: today(), calledAt: { $ne: null } }).sort({ calledAt: -1 });
  res.json({ number: t?.number ?? '-' });
});
r.post('/:serviceId/join', auth('customer'), async (req, res) => {
  const service = req.params.serviceId, day = today();
  const s = await Service.findById(service);
  if (!s || !(await Organization.findOne({ _id: s.org, status: 'approved' }))) return res.status(404).json({ message: 'Service not available' });
  const c = await Counter.findByIdAndUpdate(`${service}:${day}`, { $inc: { seq: 1 } }, { upsert: true, returnDocument: 'after' });
  res.status(201).json(await Token.create({ service, day, number: c.seq, customer: req.user.id }));
});
r.post('/:serviceId/next', auth('staff'), async (req, res) => {
  const service = req.params.serviceId;
  if (!(await User.findOne({ _id: req.user.id, service }))) return res.status(403).json({ message: 'Not your service' });
  const t = await Token.findOneAndUpdate({ service, day: today(), status: 'waiting' }, { status: 'called', calledAt: new Date() }, { sort: { number: 1 }, returnDocument: 'after' });
  if (!t) return res.status(404).json({ message: 'Queue is empty' });
  req.app.get('io').to(service).emit('nowServing', t.number);
  res.json(t);
});
r.get('/:serviceId/mine', auth('customer'), async (req, res) => {
  const q = { service: req.params.serviceId, day: today() };
  const t = await Token.findOne({ ...q, customer: req.user.id, status: { $in: ['waiting', 'called', 'serving', 'skipped'] } }).sort({ number: 1 });
  if (!t) return res.json(null);
  const ahead = await Token.countDocuments({ ...q, status: 'waiting', number: { $lt: t.number } });
  res.json({ number: t.number, status: t.status, ahead });
});
export default r;


