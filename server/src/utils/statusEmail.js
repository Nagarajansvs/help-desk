import { escapeHtml } from './escapeHtml.js';
import { getClientUrl } from './getClientUrl.js';
import { sendEmail } from './sendEmail.js';

// Builds the email that tells a user their ticket has a new status.
// Every value from the database goes through escapeHtml before it is put in the HTML.
function buildStatusEmail({ name, title, oldStatus, newStatus, link }) {
  const [safeName, safeTitle, safeOld, safeNew] = [name, title, oldStatus, newStatus].map(escapeHtml);

  // Emails need simple HTML: tables and inline styles work in most email apps.
  // max-width plus width:100% makes it fit on a phone screen.
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ticket status changed</title>
</head>
<body style="margin:0;padding:0;background:#f4f5f7;font-family:Arial,Helvetica,sans-serif;color:#212529;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f7;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:8px;">
<tr><td style="padding:24px;">
<h1 style="margin:0 0 16px;font-size:20px;">Your ticket has a new status</h1>
<p style="margin:0 0 16px;font-size:16px;line-height:1.5;">Hello ${safeName},</p>
<p style="margin:0 0 16px;font-size:16px;line-height:1.5;">The status of your ticket <strong style="word-break:break-word;">${safeTitle}</strong> has changed:</p>
<p style="margin:0 0 24px;font-size:16px;line-height:1.5;">
<span style="text-decoration:line-through;color:#6c757d;">${safeOld}</span> &rarr; <strong>${safeNew}</strong>
</p>
<a href="${escapeHtml(link)}" style="display:inline-block;padding:12px 20px;background:#0d6efd;color:#ffffff;text-decoration:none;border-radius:6px;font-size:16px;">View your ticket</a>
<p style="margin:24px 0 0;font-size:13px;line-height:1.5;color:#6c757d;">If the button does not work, copy this link: <span style="word-break:break-all;">${escapeHtml(link)}</span></p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

// Emails the ticket owner. The ticket must have "createdBy" filled in with name and email.
export function sendStatusEmail(ticket, oldStatus) {
  const owner = ticket.createdBy;
  if (!owner?.email) return Promise.resolve(false); // the user was deleted

  const link = `${getClientUrl()}/tickets/${ticket._id}`;
  // Spaces and line breaks are squeezed, because a subject must be one line
  const subject = `Your ticket is now ${ticket.status}: ${ticket.title}`.replace(/\s+/g, ' ');

  return sendEmail({
    to: { email: owner.email, name: owner.name },
    subject,
    html: buildStatusEmail({
      name: owner.name,
      title: ticket.title,
      oldStatus,
      newStatus: ticket.status,
      link,
    }),
  });
}
