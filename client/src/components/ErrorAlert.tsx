interface Props {
  message: string;
  onRetry?: () => void;
}

// A red error box, with a "Try again" button when onRetry is given
export default function ErrorAlert({ message, onRetry }: Props) {
  return (
    <div className="alert alert-danger" role="alert">
      {message}
      {onRetry && (
        <button type="button" className="btn btn-sm btn-danger ms-3" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
