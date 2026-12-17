import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDashboard } from '../api/dashboard';
import { getFormErrors } from '../api/errors';
import CountCard from '../components/CountCard';
import ErrorAlert from '../components/ErrorAlert';
import Loading from '../components/Loading';
import type { DashboardCounts } from '../types/dashboard';
import { TICKET_PRIORITIES, TICKET_STATUSES } from '../types/ticket';

export default function Dashboard() {
  const [counts, setCounts] = useState<DashboardCounts | null>(null); // null = not loaded yet
  const [error, setError] = useState('');

  const loadCounts = useCallback(async () => {
    setError('');
    try {
      setCounts(await getDashboard());
    } catch (err) {
      setError(getFormErrors(err).message);
    }
  }, []);

  useEffect(() => {
    void loadCounts();
  }, [loadCounts]);

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h1 className="h3 mb-0">Admin dashboard</h1>
        <Link className="btn btn-primary" to="/tickets">
          View all tickets
        </Link>
      </div>

      {error && <ErrorAlert message={error} onRetry={() => void loadCounts()} />}
      {!error && !counts && <Loading />}

      {!error && counts && (
        <>
          <div className="row g-3 mb-4">
            <CountCard label="Total tickets" count={counts.total} />
            {TICKET_STATUSES.map((status) => (
              <CountCard key={status} label={status} count={counts.byStatus[status]} />
            ))}
          </div>

          <h2 className="h5 mb-3">By priority</h2>
          <div className="row g-3">
            {TICKET_PRIORITIES.map((priority) => (
              <CountCard key={priority} label={priority} count={counts.byPriority[priority]} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
