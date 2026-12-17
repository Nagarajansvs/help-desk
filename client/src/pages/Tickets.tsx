import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getFormErrors } from '../api/errors';
import { getTickets } from '../api/tickets';
import ErrorAlert from '../components/ErrorAlert';
import Loading from '../components/Loading';
import TicketBadges from '../components/TicketBadges';
import TicketOwner from '../components/TicketOwner';
import { useAuth } from '../context/AuthContext';
import type { Ticket } from '../types/ticket';

// Users see their own tickets here. Admins see every ticket and who created it.
export default function Tickets() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [tickets, setTickets] = useState<Ticket[] | null>(null); // null = not loaded yet
  const [error, setError] = useState('');

  const loadTickets = useCallback(async () => {
    setError('');
    try {
      setTickets(await getTickets());
    } catch (err) {
      setError(getFormErrors(err).message);
    }
  }, []);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h1 className="h3 mb-0">{isAdmin ? 'All tickets' : 'My tickets'}</h1>
        {!isAdmin && (
          <Link className="btn btn-primary" to="/tickets/new">
            New ticket
          </Link>
        )}
      </div>

      {error && <ErrorAlert message={error} onRetry={() => void loadTickets()} />}
      {!error && !tickets && <Loading />}

      {!error && tickets?.length === 0 && (
        <div className="text-center text-secondary border rounded p-5">
          {isAdmin
            ? 'No one has created a ticket yet.'
            : 'You have no tickets yet. Create one when you need help.'}
        </div>
      )}

      {!error && tickets && tickets.length > 0 && (
        <div className="list-group">
          {tickets.map((ticket) => (
            <Link
              key={ticket._id}
              to={`/tickets/${ticket._id}`}
              className="list-group-item list-group-item-action py-3"
            >
              <div className="d-flex flex-column flex-md-row justify-content-between gap-2">
                <div className="text-break">
                  <div className="fw-semibold">{ticket.title}</div>
                  {isAdmin && <TicketOwner ticket={ticket} />}
                  <small className="text-secondary">
                    Created {new Date(ticket.createdAt).toLocaleString()}
                  </small>
                </div>
                <div className="flex-shrink-0">
                  <TicketBadges ticket={ticket} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
