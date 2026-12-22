import { Router } from 'express';
import Organization from '../models/Organization.js';
import { Branch, Department, Service } from '../models/Catalog.js';
import { auth } from '../middleware/auth.js';
const r = Router();

r.use(auth('orgadmin'), async (req, res, next) => {
  req.org = await Organization.findOne({ owner: req.user.id, status: 'approved' });
  if (!req.org) return res.status(403).json({ message: 'No approved organization' });
  next();
});

r.get('/', async (req, res) => {
  const q = { org: req.org._id };
  res.json({ branches: await Branch.find(q), departments: await Department.find(q), services: await Service.find(q) });
});
r.post('/branches', async (req, res) => res.status(201).json(await Branch.create({ name: req.body.name, org: req.org._id })));
r.post('/departments', async (req, res) => {
  const b = await Branch.findOne({ _id: req.body.parent, org: req.org._id });
  if (!b) return res.status(400).json({ message: 'Select a branch' });
  res.status(201).json(await Department.create({ name: req.body.name, branch: b._id, org: req.org._id }));
});
r.post('/services', async (req, res) => {
  const d = await Department.findOne({ _id: req.body.parent, org: req.org._id });
  if (!d) return res.status(400).json({ message: 'Select a department' });
  res.status(201).json(await Service.create({ name: req.body.name, mode: req.body.mode, department: d._id, org: req.org._id }));
});
export default r;
