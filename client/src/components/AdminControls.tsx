import { useState } from 'react';
import type { FormEvent } from 'react';
import { getFormErrors } from '../api/errors';
import type { FormErrors } from '../api/errors';
import { updateTicket } from '../api/tickets';
import { TICKET_PRIORITIES, TICKET_STATUSES } from '../types/ticket';
import type { Ticket, TicketChanges } from '../types/ticket';
import ErrorAlert from './ErrorAlert';
import SelectField from './SelectField';

interface Props {
  ticket: Ticket;
  onUpdated: (ticket: Ticket) => void;
}

// Lets an admin change the status and priority of a ticket
export default function AdminControls({ ticket, onUpdated }: Props) {
  // Holds only what the admin has changed but not saved yet
  const [changes, setChanges] = useState<TicketChanges>({});
  const [errors, setErrors] = useState<FormErrors | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  const status = changes.status ?? ticket.status;
  const priority = changes.priority ?? ticket.priority;
  const hasChanges = status !== ticket.status || priority !== ticket.priority;

  function change(newChanges: TicketChanges) {
    setSaved(false);
    setChanges((current) => ({ ...current, ...newChanges }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrors(null);
    setSubmitting(true);
    try {
      onUpdated(await updateTicket(ticket._id, changes));
      setChanges({});
      setSaved(true);
    } catch (error) {
      setErrors(getFormErrors(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card mb-4" onSubmit={handleSubmit}>
      <div className="card-body">
        <h2 className="h5">Admin controls</h2>
        {errors && <ErrorAlert message={errors.message} />}
        {/* While saving, disabled blocks every field inside the fieldset */}
        <fieldset disabled={submitting}>
          <div className="row g-3">
            <div className="col-sm-6">
              <SelectField
                label="Status"
                value={status}
                options={TICKET_STATUSES}
                onChange={(value) => change({ status: value })}
                error={errors?.fields.status}
              />
            </div>
            <div className="col-sm-6">
              <SelectField
                label="Priority"
                value={priority}
                options={TICKET_PRIORITIES}
                onChange={(value) => change({ priority: value })}
                error={errors?.fields.priority}
              />
            </div>
          </div>
          <div className="d-flex align-items-center gap-3 mt-3">
            <button className="btn btn-primary" disabled={!hasChanges}>
              {submitting ? 'Saving...' : 'Save changes'}
            </button>
            <span className="text-success-emphasis" role="status">
              {saved && 'Changes saved'}
            </span>
          </div>
        </fieldset>
      </div>
    </form>
  );
}
