import User from '../models/User.js';
import { generateToken } from '../utils/generateToken.js';

// Choose exactly which fields are sent to the client (never the password)
function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

// POST /api/auth/register
export async function register(req, res) {
  // Take only these three fields. A "role" in the request is ignored.
  const { name, email, password } = req.body;

  let user;
  try {
    user = await User.create({ name, email, password, role: 'user' });
  } catch (error) {
    // 11000 is MongoDB's code for "this unique value already exists"
    if (error.code === 11000) {
      return res.status(409).json({ message: 'This email is already registered' });
    }
    throw error;
  }

  res.status(201).json({ token: generateToken(user._id), user: publicUser(user) });
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  // Same message for both cases, so nobody can tell which part was wrong
  if (!user || !(await user.checkPassword(password))) {
    return res.status(401).json({ message: 'Wrong email or password' });
  }

  res.json({ token: generateToken(user._id), user: publicUser(user) });
}

// GET /api/auth/me
export function getMe(req, res) {
  res.json({ user: publicUser(req.user) });
}
