import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' },
    priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
    // Stores the id of the User who created this ticket
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

// Indexes help MongoDB find and sort tickets quickly, like the index of a book
ticketSchema.index({ createdBy: 1, createdAt: -1 });
ticketSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Ticket', ticketSchema);
