import { useState } from 'react';
import type { FormEvent } from 'react';
import { getFormErrors } from '../api/errors';
import type { FormErrors } from '../api/errors';
import { addComment } from '../api/tickets';
import type { Comment } from '../types/ticket';
import ErrorAlert from './ErrorAlert';
import TextAreaField from './TextAreaField';

interface Props {
  ticketId: string;
  label: string;
  onAdded: (comment: Comment) => void;
}

export default function CommentForm({ ticketId, label, onAdded }: Props) {
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrors(null);
    setSubmitting(true);
    try {
      onAdded(await addComment(ticketId, message));
      setMessage('');
    } catch (error) {
      setErrors(getFormErrors(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="mt-4" onSubmit={handleSubmit}>
      {errors && <ErrorAlert message={errors.message} />}
      <TextAreaField
        label={label}
        required
        rows={3}
        maxLength={1000}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        error={errors?.fields.message}
      />
      <button className="btn btn-primary" disabled={submitting}>
        {submitting ? 'Sending...' : 'Send'}
      </button>
    </form>
  );
}
