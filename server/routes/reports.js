import { Router } from 'express';
import Organization from '../models/Organization.js';
import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';
import Appointment from '../models/Appointment.js';
import { Token } from '../models/Token.js';
import { Service } from '../models/Catalog.js';
import { auth } from '../middleware/auth.js';
const r = Router();

r.get('/', auth('orgadmin'), async (req, res) => {
  const org = await Organization.findOne({ owner: req.user.id, status: 'approved' });
  if (!org) return res.status(403).json({ message: 'No approved organization' });
  const services = await Service.find({ org: org._id });
  const group = [{ $match: { service: { $in: services.map(s => s._id) } } }, { $group: { _id: { service: '$service', status: '$status' }, count: { $sum: 1 } } }];
  const users = await User.find({ $or: [{ org: org._id }, { _id: org.owner }] });
  res.json({
    services,
    tokens: await Token.aggregate(group),
    appointments: await Appointment.aggregate(group),
    logs: await AuditLog.find({ user: { $in: users.map(u => u._id) } }).sort({ createdAt: -1 }).limit(20).populate('user', 'name')
  });
});
export default r;
