import type { Ticket, TicketPriority, TicketStatus } from '../types/ticket';

const statusColors: Record<TicketStatus, string> = {
  Open: 'text-bg-primary',
  'In Progress': 'text-bg-warning',
  Resolved: 'text-bg-success',
};

const priorityColors: Record<TicketPriority, string> = {
  Low: 'bg-body-secondary text-body border',
  Medium: 'text-bg-secondary',
  High: 'text-bg-danger',
};

export default function TicketBadges({ ticket }: { ticket: Ticket }) {
  return (
    <span className="d-inline-flex flex-wrap gap-1">
      <span className={`badge ${statusColors[ticket.status]}`}>{ticket.status}</span>
      <span className={`badge ${priorityColors[ticket.priority]}`}>
        {ticket.priority} priority
      </span>
    </span>
  );
}
