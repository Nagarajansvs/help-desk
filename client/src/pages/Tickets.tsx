import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { getFormErrors } from '../api/errors';
import { getTickets } from '../api/tickets';
import ErrorAlert from '../components/ErrorAlert';
import Loading from '../components/Loading';
import Pagination from '../components/Pagination';
import TicketBadges from '../components/TicketBadges';
import TicketFilters from '../components/TicketFilters';
import TicketOwner from '../components/TicketOwner';
import { useAuth } from '../context/AuthContext';
import { TICKET_STATUSES } from '../types/ticket';
import type { TicketPage } from '../types/ticket';

// Users see their own tickets here. Admins see every ticket and who created it.
export default function Tickets() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const location = useLocation();

  // The URL is the only place that stores the search, status and page,
  // e.g. /tickets?search=printer&status=Open&page=2
  const [params, setParams] = useSearchParams();
  const search = (params.get('search') ?? '').trim().slice(0, 100);
  const status = TICKET_STATUSES.find((value) => value === params.get('status')) ?? '';
  const page = params.get('page') ?? '1'; // the server corrects a wrong page

  const [result, setResult] = useState<TicketPage | null>(null); // null = not loaded yet
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0); // "Try again" adds 1, which loads the list again

  useEffect(() => {
    const controller = new AbortController();

    async function loadTickets() {
      setLoading(true);
      setError('');
      try {
        setResult(await getTickets({ search, status, page }, controller.signal));
      } catch (err) {
        if (controller.signal.aborted) return; // a newer request has replaced this one
        setError(getFormErrors(err).message);
      }
      setLoading(false);
    }

    void loadTickets();
    // Cancel the old request, so a slow old answer cannot replace a newer one
    return () => controller.abort();
  }, [search, status, page, attempt]);

  // Changes one value in the URL. An empty value is removed from it.
  const changeParam = useCallback(
    (name: 'search' | 'status' | 'page', value: string) => {
      const next = new URLSearchParams(params);
      if (name !== 'page') next.delete('page'); // a new search or status starts at page 1
      if (value) next.set(name, value);
      else next.delete(name);
      setParams(next);
    },
    [params, setParams],
  );

  const handleSearch = useCallback((value: string) => changeParam('search', value), [changeParam]);

  function changePage(newPage: number) {
    changeParam('page', String(newPage));
    window.scrollTo(0, 0);
  }

  function getEmptyMessage() {
    if (search || status) return 'No tickets found. Try a different search or status.';
    if (isAdmin) return 'No one has created a ticket yet.';
    return 'You have no tickets yet. Create one when you need help.';
  }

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

      <TicketFilters
        search={search}
        status={status}
        onSearch={handleSearch}
        onStatus={(value) => changeParam('status', value)}
        onClear={() => setParams({})}
      />

      {error && <ErrorAlert message={error} onRetry={() => setAttempt((n) => n + 1)} />}
      {!error && !result && <Loading />}

      {!error && result && (
        // While new tickets load, keep the old ones on screen but make them lighter
        <div className={loading ? 'opacity-50' : ''} aria-busy={loading}>
          <p className="text-body-secondary small" role="status">
            {result.total} {result.total === 1 ? 'ticket' : 'tickets'}
            {result.totalPages > 1 && `, page ${result.page} of ${result.totalPages}`}
          </p>

          {result.total === 0 && (
            <div className="text-center text-body-secondary border rounded p-5">{getEmptyMessage()}</div>
          )}

          <div className="list-group">
            {result.tickets.map((ticket) => (
              <Link
                key={ticket._id}
                to={`/tickets/${ticket._id}`}
                // Lets the "Back" link on the ticket page return to this same list
                state={{ listSearch: location.search }}
                className="list-group-item list-group-item-action py-3"
              >
                <div className="d-flex flex-column flex-md-row justify-content-between gap-2">
                  <div className="text-break">
                    <div className="fw-semibold">{ticket.title}</div>
                    {isAdmin && <TicketOwner ticket={ticket} />}
                    <small className="text-body-secondary">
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

          <Pagination page={result.page} totalPages={result.totalPages} onChange={changePage} />
        </div>
      )}
    </>
  );
}
