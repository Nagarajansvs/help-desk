const MAX_BUTTONS = 5;

interface Props {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

// Previous, up to 5 page numbers around the current page, and Next
export default function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;

  const first = Math.max(1, Math.min(page - 2, totalPages - MAX_BUTTONS + 1));
  const last = Math.min(totalPages, first + MAX_BUTTONS - 1);
  const pages = Array.from({ length: last - first + 1 }, (_, index) => first + index);

  return (
    <nav aria-label="Ticket pages" className="mt-4">
      <ul className="pagination justify-content-center flex-wrap">
        <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
          <button className="page-link" disabled={page === 1} onClick={() => onChange(page - 1)}>
            Previous
          </button>
        </li>
        {pages.map((number) => (
          <li key={number} className={`page-item ${number === page ? 'active' : ''}`}>
            <button
              className="page-link"
              aria-label={`Page ${number}`}
              aria-current={number === page ? 'page' : undefined}
              onClick={() => onChange(number)}
            >
              {number}
            </button>
          </li>
        ))}
        <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
          <button
            className="page-link"
            disabled={page === totalPages}
            onClick={() => onChange(page + 1)}
          >
            Next
          </button>
        </li>
      </ul>
    </nav>
  );
}
