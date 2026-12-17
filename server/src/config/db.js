import mongoose from 'mongoose';

// Connects to MongoDB using the address stored in .env
export async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing. Add it to server/.env');
  }

  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000, // give up after 10 seconds
  });
  console.log('MongoDB connected');
}
