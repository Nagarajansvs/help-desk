import Ticket from '../models/Ticket.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { getPagination } from '../utils/getPagination.js';
import { sendStatusEmail } from '../utils/statusEmail.js';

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

// GET /api/tickets?search=printer&status=Open&page=1&limit=10
export async function getTickets(req, res) {
  // An empty filter means "every ticket", so only admins may get it
  const filter = req.user.role === 'admin' ? {} : { createdBy: req.user._id };

  // Each of these makes the list smaller. They never replace the createdBy filter above.
  const search = req.query.search?.trim();
  if (search) {
    const pattern = { $regex: escapeRegex(search), $options: 'i' }; // i = ignore upper/lower case
    filter.$or = [{ title: pattern }, { description: pattern }];
  }
  if (req.query.status) filter.status = req.query.status;

  // Count every match first, then load only the tickets of one page
  const total = await Ticket.countDocuments(filter);
  const { page, limit, totalPages, skip } = getPagination(req.query, total);

  const tickets = await Ticket.find(filter)
    .sort({ createdAt: -1, _id: -1 }) // _id keeps the order fixed if two dates are equal
    .skip(skip)
    .limit(limit)
    .populate('createdBy', OWNER_FIELDS);
  res.json({ tickets, page, totalPages, total });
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
  const oldStatus = ticket.status; // remember it, to know if it really changed

  if (status) ticket.status = status;
  if (priority) ticket.priority = priority;
  await ticket.save();

  await ticket.populate('createdBy', OWNER_FIELDS);
  res.json({ ticket });

  // Email the owner only when the status is different, not for priority only or the same status.
  // No "await": the admin gets the answer above first, and a slow or failed email
  // cannot undo the change. sendStatusEmail never throws.
  if (ticket.status !== oldStatus) {
    void sendStatusEmail(ticket, oldStatus);
  }
}
