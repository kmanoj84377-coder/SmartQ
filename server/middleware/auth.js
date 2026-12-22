import jwt from 'jsonwebtoken';
export const auth = (...roles) => (req, res, next) => {
  try {
    req.user = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: 'Please log in' });
  }
  if (roles.length && !roles.includes(req.user.role))
    return res.status(403).json({ message: 'Not allowed' });
  next();
};
