import { useEffect, useState } from 'react';
import { getHealth } from './api/health';

type Status = 'loading' | 'connected' | 'error';

export default function App() {
  const [status, setStatus] = useState<Status>('loading');

  useEffect(() => {
    getHealth()
      // Check the message too, so a wrong API address is not reported as connected
      .then((data) => setStatus(data.message === 'API is running' ? 'connected' : 'error'))
      .catch(() => setStatus('error'));
  }, []);

  return (
    <main className="container py-5">
      <h1 className="mb-4">Help Desk</h1>

      {status === 'loading' && <div className="alert alert-secondary">Checking the API...</div>}
      {status === 'connected' && <div className="alert alert-success">API is connected</div>}
      {status === 'error' && (
        <div className="alert alert-danger">
          Cannot reach the API. Is the server running, and is VITE_API_URL set in client/.env?
        </div>
      )}
    </main>
  );
}
