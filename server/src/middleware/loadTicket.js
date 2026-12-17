import mongoose from 'mongoose';
import Ticket from '../models/Ticket.js';

// Finds the ticket in the URL, but only if it belongs to the logged-in user.
// Someone else's ticket gives the same 404 as a ticket that does not exist.
export async function loadTicket(req, res, next) {
  const { id } = req.params;

  const ticket = mongoose.isValidObjectId(id)
    ? await Ticket.findOne({ _id: id, createdBy: req.user._id })
    : null;

  if (!ticket) {
    return res.status(404).json({ message: 'Ticket not found' });
  }

  req.ticket = ticket; // the controllers can now use req.ticket
  next();
}
