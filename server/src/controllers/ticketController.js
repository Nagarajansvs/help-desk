import Ticket from '../models/Ticket.js';

// POST /api/tickets
export async function createTicket(req, res) {
  // Take only these two fields. A "status" or "priority" in the request is ignored.
  const { title, description } = req.body;

  const ticket = await Ticket.create({ title, description, createdBy: req.user._id });
  res.status(201).json({ ticket });
}

// GET /api/tickets
export async function getTickets(req, res) {
  const tickets = await Ticket.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
  res.json({ tickets });
}

// GET /api/tickets/:id (loadTicket has already found the ticket)
export function getTicket(req, res) {
  res.json({ ticket: req.ticket });
}
