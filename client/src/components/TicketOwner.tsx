import type { Ticket } from '../types/ticket';

// Shows admins who created a ticket
export default function TicketOwner({ ticket }: { ticket: Ticket }) {
  const owner = ticket.createdBy;
  return (
    <div className="small text-body-secondary text-break mb-1">
      {owner ? `From ${owner.name} (${owner.email})` : 'From a deleted user'}
    </div>
  );
}
