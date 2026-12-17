// Creates the first admin. Run with: npm run seed:admin
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';

try {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Add ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD to server/.env');
  }

  await connectDB();

  const existing = await User.findOne({ email: ADMIN_EMAIL.trim().toLowerCase() });
  if (existing?.role === 'admin') {
    console.log('This admin already exists. Nothing was changed.');
  } else if (existing) {
    // Do not upgrade it: someone else may have registered this email
    throw new Error('ADMIN_EMAIL already belongs to a normal user. Use a different email.');
  } else {
    await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: 'admin',
    });
    console.log('Admin created. You can now log in.');
  }
} catch (error) {
  // For a short password, do not print Mongoose's message: it can contain the value
  const message = error.errors?.password
    ? 'ADMIN_PASSWORD must have at least 8 characters'
    : error.message;
  console.error('Could not create the admin:', message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
