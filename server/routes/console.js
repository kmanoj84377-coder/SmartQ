import { Router } from 'express';
import { Token } from '../models/Token.js';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';
const r = Router();
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const moves = {
  start: [['called'], 'serving'],
  complete: [['serving'], 'done'],
  skip: [['called'], 'skipped'],
  recall: [['skipped'], 'called'],
  noshow: [['called', 'skipped'], 'noshow']
};

r.use(auth('staff'), async (req, res, next) => {
  req.me = await User.findById(req.user.id);
  if (!req.me?.service) return res.status(403).json({ message: 'No service assigned' });
  next();
});
r.get('/', async (req, res) => res.json(await Token.find({ service: req.me.service, day: today(), status: { $in: ['waiting', 'called', 'serving', 'skipped'] } }).sort({ number: 1 })));
r.post('/:id/:action', async (req, res) => {
  if (!Object.hasOwn(moves, req.params.action)) return res.status(400).json({ message: 'Unknown action' });
  const [from, to] = moves[req.params.action];
  const change = to === 'called' ? { status: to, calledAt: new Date() } : { status: to };
  const t = await Token.findOneAndUpdate({ _id: req.params.id, service: req.me.service, status: { $in: from } }, change, { returnDocument: 'after' });
  if (!t) return res.status(409).json({ message: 'Token has already changed' });
  if (to === 'called') req.app.get('io').to(String(t.service)).emit('nowServing', t.number);
  res.json(t);
});
export default r;
