import { Link, useLocation } from 'react-router-dom';
import type { Ticket } from '../types/ticket';
import { PriorityBadge, StatusBadge } from './TicketBadges';

interface Props {
  tickets: Ticket[];
  showOwner: boolean; // admins also see who created each ticket
}

export default function TicketTable({ tickets, showOwner }: Props) {
  const location = useLocation();

  return (
    // On a small screen, table-responsive lets the table scroll sideways inside its box
    <div className="table-responsive border rounded">
      <table className="table table-hover align-middle mb-0">
        <thead>
          <tr>
            <th scope="col">Title</th>
            {showOwner && <th scope="col">Created by</th>}
            <th scope="col">Status</th>
            <th scope="col">Priority</th>
            <th scope="col">Created</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket._id}>
              <td className="text-break" style={{ minWidth: 160 }}>
                <Link
                  to={`/tickets/${ticket._id}`}
                  // Lets the "Back" link on the ticket page return to this same list
                  state={{ listSearch: location.search }}
                >
                  {ticket.title}
                </Link>
              </td>
              {showOwner && (
                <td className="text-break" style={{ minWidth: 180 }}>
                  {ticket.createdBy?.name ?? 'Deleted user'}
                  <div className="small text-body-secondary">{ticket.createdBy?.email}</div>
                </td>
              )}
              <td>
                <StatusBadge status={ticket.status} />
              </td>
              <td>
                <PriorityBadge priority={ticket.priority} />
              </td>
              <td className="text-nowrap small text-body-secondary">
                {new Date(ticket.createdAt).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
