import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
const r = Router();
const sign = u => jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

r.post('/register', async (req, res) => {
  const { name, phone, password } = req.body;
  if (!name || !phone || !password) return res.status(400).json({ message: 'All fields are required' });
  if (await User.findOne({ phone: String(phone) })) return res.status(409).json({ message: 'Phone already registered' });
  const user = await User.create({ name, phone, password: await bcrypt.hash(String(password), 10) });
  res.status(201).json({ token: sign(user), role: user.role });
});

r.post('/login', async (req, res) => {
  const user = await User.findOne({ phone: String(req.body.phone) });
  if (!user || !(await bcrypt.compare(String(req.body.password), user.password)))
    return res.status(401).json({ message: 'Wrong phone or password' });
  res.json({ token: sign(user), role: user.role });
});
export default r;