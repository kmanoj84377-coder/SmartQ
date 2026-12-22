import { Router } from 'express';
import { randomInt } from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import User from '../models/User.js';
import Otp from '../models/Otp.js';
const r = Router();
r.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, message: { message: 'Too many attempts, try later' } }));
const sign = u => jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

r.post('/register', async (req, res) => {
  const { name, password } = req.body, phone = String(req.body.phone);
  if (!name || !/^\d{10}$/.test(phone) || String(password || '').length < 6)
    return res.status(400).json({ message: 'Enter a name, 10-digit phone and password of 6+ characters' });
  if (await User.findOne({ phone })) return res.status(409).json({ message: 'Phone already registered' });
  const code = String(randomInt(100000, 1000000));
  await Otp.findOneAndUpdate({ phone }, { name, password: await bcrypt.hash(String(password), 10), code, attempts: 0, createdAt: new Date() }, { upsert: true });
  console.log(`OTP for ${phone}: ${code}`);
  res.json({ message: 'OTP sent' });
});
r.post('/verify', async (req, res) => {
  const phone = String(req.body.phone);
  const o = await Otp.findOneAndUpdate({ phone }, { $inc: { attempts: 1 } }, { returnDocument: 'after' });
  if (!o || o.attempts > 5 || Date.now() - o.createdAt > 300000 || o.code !== String(req.body.code))
    return res.status(400).json({ message: 'Wrong or expired OTP' });
  const user = await User.create({ name: o.name, phone, password: o.password });
  await o.deleteOne();
  res.status(201).json({ token: sign(user), role: user.role });
});
r.post('/login', async (req, res) => {
  const user = await User.findOne({ phone: String(req.body.phone) });
  if (!user || !(await bcrypt.compare(String(req.body.password), user.password)))
    return res.status(401).json({ message: 'Wrong phone or password' });
  res.json({ token: sign(user), role: user.role });
});
export default r;
