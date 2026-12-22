import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Organization from '../models/Organization.js';
import { Service } from '../models/Catalog.js';
import { auth } from '../middleware/auth.js';
const r = Router();

r.use(auth('orgadmin'), async (req, res, next) => {
  req.org = await Organization.findOne({ owner: req.user.id, status: 'approved' });
  if (!req.org) return res.status(403).json({ message: 'No approved organization' });
  next();
});
r.get('/', async (req, res) => res.json({
  services: await Service.find({ org: req.org._id }),
  staff: await User.find({ org: req.org._id, role: 'staff' }, 'name phone service')
}));
r.post('/', async (req, res) => {
  const { name, phone, password, service } = req.body;
  if (!name || !phone || !password || !service) return res.status(400).json({ message: 'All fields are required' });
  if (!(await Service.findOne({ _id: service, org: req.org._id }))) return res.status(400).json({ message: 'Invalid service' });
  if (await User.findOne({ phone: String(phone) })) return res.status(409).json({ message: 'Phone already registered' });
  await User.create({ name, phone, password: await bcrypt.hash(String(password), 10), role: 'staff', org: req.org._id, service });
  res.status(201).json({ ok: true });
});
export default r;
