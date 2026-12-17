import { useEffect, useState } from 'react';
import api from '../api/client';

const SLOW_AFTER_MS = 3000;

// The free Render server sleeps when nobody uses it, and needs about a minute to start again.
// This shows a message when the API has not answered for 3 seconds.
export default function WakeUpNotice() {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    let waiting = 0; // how many requests have no answer yet
    let timer: ReturnType<typeof setTimeout> | undefined;

    function started() {
      waiting += 1;
      if (waiting === 1) timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    }

    function finished() {
      waiting -= 1;
      if (waiting === 0) {
        clearTimeout(timer);
        setSlow(false);
      }
    }

    const requests = api.interceptors.request.use((config) => {
      started();
      return config;
    });
    const responses = api.interceptors.response.use(
      (response) => {
        finished();
        return response;
      },
      (error: unknown) => {
        finished();
        return Promise.reject(error);
      },
    );

    // Wake the server as soon as the app opens, even on the login page.
    // Ignore an error here: the pages show their own message if the API is down.
    api.get('/health').catch(() => {});

    return () => {
      clearTimeout(timer);
      api.interceptors.request.eject(requests);
      api.interceptors.response.eject(responses);
    };
  }, []);

  return (
    <div role="status">
      {slow && (
        <div className="alert alert-info rounded-0 text-center mb-0">
          <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
          The server is waking up. This can take about a minute, please wait.
        </div>
      )}
    </div>
  );
}
