import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getFormErrors } from '../api/errors';
import type { FormErrors } from '../api/errors';
import { createTicket } from '../api/tickets';
import ErrorAlert from '../components/ErrorAlert';
import FormField from '../components/FormField';
import TextAreaField from '../components/TextAreaField';

export default function NewTicket() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<FormErrors | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrors(null);
    setSubmitting(true);
    try {
      const ticket = await createTicket(title, description);
      navigate(`/tickets/${ticket._id}`, { replace: true });
    } catch (error) {
      setErrors(getFormErrors(error));
      setSubmitting(false);
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <h1 className="h3 mb-4">New ticket</h1>
        {errors && <ErrorAlert message={errors.message} />}

        <form onSubmit={handleSubmit}>
          <FormField
            label="Title"
            required
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            error={errors?.fields.title}
          />
          <TextAreaField
            label="Describe the problem"
            required
            rows={6}
            maxLength={2000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            error={errors?.fields.description}
          />
          <div className="d-flex gap-2">
            <button className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create ticket'}
            </button>
            <Link className="btn btn-outline-secondary" to="/tickets">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
