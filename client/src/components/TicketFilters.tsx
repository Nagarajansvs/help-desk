import { useEffect, useState } from 'react';
import { TICKET_STATUSES } from '../types/ticket';
import type { TicketStatus } from '../types/ticket';

const DEBOUNCE_MS = 400;

interface Props {
  search: string;
  status: TicketStatus | '';
  onSearch: (search: string) => void; // keep it stable with useCallback
  onStatus: (status: string) => void;
  onClear: () => void;
}

// The search box, the status dropdown and the "Clear filters" button
export default function TicketFilters({ search, status, onSearch, onStatus, onClear }: Props) {
  const [text, setText] = useState(search); // what is in the box right now

  // When the URL changes (e.g. the back button), show its search text in the box.
  // Leave the box alone if only spaces differ, so the user can keep typing.
  useEffect(() => {
    setText((current) => (current.trim() === search ? current : search));
  }, [search]);

  // Debounce: each key press cancels the old timer and starts a new one,
  // so onSearch runs only after the user stops typing
  useEffect(() => {
    const newSearch = text.trim();
    if (newSearch === search) return;
    const timer = setTimeout(() => onSearch(newSearch), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [text, search, onSearch]);

  function handleClear() {
    setText('');
    onClear();
  }

  return (
    <div className="row g-2 mb-3" role="search">
      <div className="col-md">
        <input
          type="search"
          className="form-control"
          placeholder="Search title or description"
          aria-label="Search tickets"
          maxLength={100}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </div>
      <div className="col-md-3">
        <select
          className="form-select"
          aria-label="Filter by status"
          value={status}
          onChange={(event) => onStatus(event.target.value)}
        >
          <option value="">All statuses</option>
          {TICKET_STATUSES.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </div>
      <div className="col-md-auto">
        <button
          type="button"
          className="btn btn-outline-secondary w-100"
          disabled={!text && !status}
          onClick={handleClear}
        >
          Clear filters
        </button>
      </div>
    </div>
  );
}
