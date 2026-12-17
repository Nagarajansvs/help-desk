import 'dotenv/config'; // loads .env, so this must be the first import
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;

try {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing. Add it to server/.env');
  }

  // Connect to the database first, then start accepting requests
  await connectDB();
  app.listen(PORT, (error) => {
    if (error) {
      console.error('Could not start the server:', error.message);
      process.exit(1);
    }
    console.log(`Server running on http://localhost:${PORT}`);
  });
} catch (error) {
  console.error('Could not start the server:', error.message);
  process.exit(1);
}
