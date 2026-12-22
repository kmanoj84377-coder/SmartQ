import { Router } from 'express';
import Organization from '../models/Organization.js';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';
const r = Router();

r.post('/', auth('customer'), async (req, res) => {
  const { name, type } = req.body;
  if (!name || !type) return res.status(400).json({ message: 'Name and type are required' });
  if (await Organization.findOne({ owner: req.user.id })) return res.status(409).json({ message: 'You have already applied' });
  res.status(201).json(await Organization.create({ name, type, owner: req.user.id }));
});
r.get('/mine', auth(), async (req, res) => res.json(await Organization.find({ owner: req.user.id })));
r.get('/', auth('superadmin'), async (req, res) => res.json(await Organization.find()));
r.patch('/:id', auth('superadmin'), async (req, res) => {
  const { status } = req.body;
  if (!['approved', 'rejected', 'suspended'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const org = await Organization.findByIdAndUpdate(req.params.id, { status }, { returnDocument: 'after' });
  if (!org) return res.status(404).json({ message: 'Not found' });
  await User.findByIdAndUpdate(org.owner, { role: status === 'approved' ? 'orgadmin' : 'customer' });
  res.json(org);
});
export default r;
