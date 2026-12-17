import mongoose from 'mongoose';

// The only allowed values. Validation and the dashboard use these lists too.
export const TICKET_STATUSES = ['Open', 'In Progress', 'Resolved'];
export const TICKET_PRIORITIES = ['Low', 'Medium', 'High'];

const ticketSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: TICKET_STATUSES, default: 'Open' },
    priority: { type: String, enum: TICKET_PRIORITIES, default: 'Medium' },
    // Stores the id of the User who created this ticket
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

// Indexes help MongoDB find and sort tickets quickly, like the index of a book
ticketSchema.index({ createdBy: 1, createdAt: -1 });
ticketSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Ticket', ticketSchema);
