// Creates or removes sample tickets, to test search and pagination.
//   Create 25 for a normal user: npm run sample:create user@example.com
//   Remove all sample tickets:   npm run sample:remove
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Comment from '../models/Comment.js';
import Ticket from '../models/Ticket.js';
import User from '../models/User.js';

const COUNT = 25;

// Every sample ticket is saved with this extra field, so we can find exactly those later.
// It is not in the Ticket model, so the app itself can never create it.
const SAMPLE = { isSample: true };

const TOPICS = [
  ['Printer not working', 'The office printer shows a paper jam, but there is no paper inside.'],
  ['Laptop is slow (very slow)', 'Opening any file takes more than 5 minutes.'],
  ['Cannot connect to Wi-Fi', 'The network asks for a password again and again.'],
  ['Install C++ tools', 'Please install the tools I need for the new project.'],
  ['Email not syncing', 'New messages reach my phone, but not my computer.'],
];
const STATUSES = ['Open', 'Open', 'In Progress', 'Resolved'];
const PRIORITIES = ['Medium', 'Low', 'High'];
const ONE_HOUR = 60 * 60 * 1000;

async function createSamples(email) {
  if (!email) throw new Error('Add an email: npm run sample:create user@example.com');

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user) throw new Error('No user has this email. Register it in the app first.');
  if (user.role !== 'user') throw new Error('This is an admin. Use the email of a normal user.');

  // Ticket.collection talks to MongoDB directly, because Mongoose would ignore "isSample"
  if (await Ticket.collection.findOne(SAMPLE)) {
    throw new Error('Sample tickets already exist. Run "npm run sample:remove" first.');
  }

  const tickets = Array.from({ length: COUNT }, (_, index) => {
    const [title, description] = TOPICS[index % TOPICS.length];
    // Number 1 is the newest, and each next ticket is one hour older
    const createdAt = new Date(Date.now() - index * ONE_HOUR);
    return {
      title: `Sample ${index + 1}: ${title}`,
      description,
      status: STATUSES[index % STATUSES.length],
      priority: PRIORITIES[index % PRIORITIES.length],
      createdBy: user._id,
      createdAt,
      updatedAt: createdAt,
      ...SAMPLE,
    };
  });

  await Ticket.collection.insertMany(tickets);
  console.log(`Created ${COUNT} sample tickets.`);
}

async function removeSamples() {
  const samples = await Ticket.collection.find(SAMPLE).toArray();
  const ids = samples.map((ticket) => ticket._id);

  // Also remove comments on the sample tickets, because they belong to nothing afterwards
  const comments = await Comment.deleteMany({ ticket: { $in: ids } });
  const tickets = await Ticket.collection.deleteMany({ _id: { $in: ids }, ...SAMPLE });
  console.log(
    `Removed ${tickets.deletedCount} sample tickets and ${comments.deletedCount} comments on them.`,
  );
}

try {
  const [action, email] = process.argv.slice(2);
  if (action !== 'create' && action !== 'remove') {
    throw new Error('Use "npm run sample:create user@example.com" or "npm run sample:remove"');
  }

  await connectDB();
  if (action === 'create') await createSamples(email);
  else await removeSamples();
} catch (error) {
  console.error('Sample tickets script failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
