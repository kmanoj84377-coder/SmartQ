import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Organization from '../models/Organization.js';
export const auth = (...roles) => async (req, res, next) => {
  try {
    req.user = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Please log in' });
  }
  if (roles.length && !roles.includes(req.user.role))
    return res.status(403).json({ message: 'Not allowed' });
  if (req.user.role === 'staff') {
    const me = await User.findById(req.user.id);
    if (me?.org && !(await Organization.findOne({ _id: me.org, status: 'approved' })))
      return res.status(403).json({ message: 'Organization is not active' });
  }
  next();
};
