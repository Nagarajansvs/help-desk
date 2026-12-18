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

export function StatusBadge({ status }: { status: TicketStatus }) {
  return <span className={`badge ${statusColors[status]}`}>{status}</span>;
}

// "label" replaces the text, e.g. "High priority" where there is no column heading
export function PriorityBadge({ priority, label }: { priority: TicketPriority; label?: string }) {
  return <span className={`badge ${priorityColors[priority]}`}>{label ?? priority}</span>;
}

// Both badges next to each other
export default function TicketBadges({ ticket }: { ticket: Ticket }) {
  return (
    <span className="d-inline-flex flex-wrap gap-1">
      <StatusBadge status={ticket.status} />
      <PriorityBadge priority={ticket.priority} label={`${ticket.priority} priority`} />
    </span>
  );
}
