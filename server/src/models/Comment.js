import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    // The Ticket this comment belongs to
    ticket: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true, index: true },
    // The User who wrote it
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true },
);

export default mongoose.model('Comment', commentSchema);
