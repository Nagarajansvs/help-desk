import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getFormErrors } from '../api/errors';
import { getComments, getTicket } from '../api/tickets';
import AdminControls from '../components/AdminControls';
import CommentForm from '../components/CommentForm';
import ErrorAlert from '../components/ErrorAlert';
import Loading from '../components/Loading';
import TicketBadges from '../components/TicketBadges';
import TicketOwner from '../components/TicketOwner';
import { useAuth } from '../context/AuthContext';
import type { Comment, Ticket } from '../types/ticket';

export default function TicketDetail() {
  const { id = '' } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [error, setError] = useState('');

  const loadTicket = useCallback(async () => {
    setError('');
    try {
      // Ask for both at the same time, which is faster than one after the other
      const [ticketData, commentData] = await Promise.all([getTicket(id), getComments(id)]);
      setTicket(ticketData);
      setComments(commentData);
    } catch (err) {
      setError(getFormErrors(err).message);
    }
  }, [id]);

  useEffect(() => {
    void loadTicket();
  }, [loadTicket]);

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <Link className="d-inline-block mb-3" to={`/tickets${location.state?.listSearch ?? ''}`}>
          &larr; {isAdmin ? 'Back to all tickets' : 'Back to my tickets'}
        </Link>

        {error && <ErrorAlert message={error} onRetry={() => void loadTicket()} />}
        {!error && !ticket && <Loading />}

        {!error && ticket && (
          <>
            <div className="card mb-4">
              <div className="card-body">
                <h1 className="h4 text-break">{ticket.title}</h1>
                {isAdmin && <TicketOwner ticket={ticket} />}
                <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                  <TicketBadges ticket={ticket} />
                  <small className="text-body-secondary">
                    Created {new Date(ticket.createdAt).toLocaleString()}
                  </small>
                </div>
                {/* pre-wrap keeps the line breaks the user typed */}
                <p className="mb-0 text-break" style={{ whiteSpace: 'pre-wrap' }}>
                  {ticket.description}
                </p>
              </div>
            </div>

            {/* Only hides the form. The server also refuses changes from normal users. */}
            {isAdmin && <AdminControls ticket={ticket} onUpdated={setTicket} />}

            <h2 className="h5">Comments ({comments.length})</h2>
            {comments.length === 0 && <p className="text-body-secondary">No comments yet.</p>}
            {comments.map((comment) => (
              <div key={comment._id} className="border rounded p-3 mb-2">
                <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                  <strong className="text-break">{comment.author?.name ?? 'Deleted user'}</strong>
                  {comment.author?.role === 'admin' && (
                    <span className="badge text-bg-light">Admin</span>
                  )}
                  <small className="text-body-secondary">
                    {new Date(comment.createdAt).toLocaleString()}
                  </small>
                </div>
                <div className="text-break" style={{ whiteSpace: 'pre-wrap' }}>
                  {comment.message}
                </div>
              </div>
            ))}

            <CommentForm
              ticketId={ticket._id}
              label={isAdmin ? 'Reply to this ticket' : 'Add a comment'}
              onAdded={(comment) => setComments((current) => [...current, comment])}
            />
          </>
        )}
      </div>
    </div>
  );
}
