import Ticket from '../models/Ticket.js';

// populate() swaps the createdBy id for these details from the User collection
const OWNER_FIELDS = 'name email';

// POST /api/tickets
export async function createTicket(req, res) {
  // Take only these two fields. A "status" or "priority" in the request is ignored.
  const { title, description } = req.body;

  const ticket = await Ticket.create({ title, description, createdBy: req.user._id });
  await ticket.populate('createdBy', OWNER_FIELDS);
  res.status(201).json({ ticket });
}

// GET /api/tickets
export async function getTickets(req, res) {
  // An empty filter means "every ticket", so only admins may get it
  const filter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };

  const tickets = await Ticket.find(filter)
    .sort({ createdAt: -1 })
    .populate('createdBy', OWNER_FIELDS);
  res.json({ tickets });
}

// GET /api/tickets/:id (loadTicket has already found the ticket)
export async function getTicket(req, res) {
  await req.ticket.populate('createdBy', OWNER_FIELDS);
  res.json({ ticket: req.ticket });
}

// PATCH /api/tickets/:id (admins only, see ticketRoutes.js)
export async function updateTicket(req, res) {
  // Take only these two fields, so an admin cannot change the title or the owner
  const { status, priority } = req.body;
  const { ticket } = req;

  if (status) ticket.status = status;
  if (priority) ticket.priority = priority;
  await ticket.save();

  await ticket.populate('createdBy', OWNER_FIELDS);
  res.json({ ticket });
}
