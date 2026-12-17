import Ticket, { TICKET_PRIORITIES, TICKET_STATUSES } from '../models/Ticket.js';

// Counts tickets for each value of a field, e.g. { Open: 4, 'In Progress': 1, Resolved: 0 }
async function countBy(field, values) {
  // MongoDB does the grouping and counting, so we do not load every ticket.
  // Each result looks like { _id: 'Open', count: 4 }
  const groups = await Ticket.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }]);

  // MongoDB leaves out values that no ticket has, so fill those in with 0
  return Object.fromEntries(
    values.map((value) => [value, groups.find((group) => group._id === value)?.count ?? 0]),
  );
}

// GET /api/dashboard
export async function getDashboard(req, res) {
  const [total, byStatus, byPriority] = await Promise.all([
    Ticket.countDocuments(),
    countBy('status', TICKET_STATUSES),
    countBy('priority', TICKET_PRIORITIES),
  ]);
  res.json({ total, byStatus, byPriority });
}
