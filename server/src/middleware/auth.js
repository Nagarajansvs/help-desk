import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Allows the request only if it has a valid login token
export async function protect(req, res, next) {
  const [type, token] = (req.headers.authorization || '').split(' ');
  if (type !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Please log in' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ message: 'Your login has expired. Please log in again' });
  }

  // Load the user each time, so the role always comes from the database
  const user = await User.findById(payload.id);
  if (!user) {
    return res.status(401).json({ message: 'Please log in' });
  }

  req.user = user; // the next functions can now use req.user
  next();
}

// Use after protect. Allows the request only if the user is an admin
export function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Only admins can do this' });
  }
  next();
}

// Use after protect. Allows the request only if the user is not an admin
export function userOnly(req, res, next) {
  if (req.user.role !== 'user') {
    return res.status(403).json({ message: 'Only users can do this' });
  }
  next();
}
