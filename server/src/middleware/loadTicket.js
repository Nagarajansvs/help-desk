import mongoose from 'mongoose';
import Ticket from '../models/Ticket.js';

// Finds the ticket in the URL. Admins can open any ticket, users only their own.
// For a user, someone else's ticket gives the same 404 as one that does not exist.
export async function loadTicket(req, res, next) {
  const { id } = req.params;
  const filter = req.user.role === 'admin' ? { _id: id } : { _id: id, createdBy: req.user._id };

  const ticket = mongoose.isValidObjectId(id) ? await Ticket.findOne(filter) : null;

  if (!ticket) {
    return res.status(404).json({ message: 'Ticket not found' });
  }

  req.ticket = ticket; // the controllers can now use req.ticket
  next();
}
