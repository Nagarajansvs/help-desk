const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';
const TIMEOUT_MS = 10000; // give up if Brevo has not answered after 10 seconds

// Sends one email with the Brevo HTTP API.
// It never throws: it returns true or false, so a failed email cannot break a request.
// It logs only short reasons, never the API key or the email content.
export async function sendEmail({ to, subject, html }) {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const fromEmail = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !fromEmail) {
    console.warn('Email not sent: BREVO_API_KEY or EMAIL_FROM is missing');
    return false;
  }

  try {
    const response = await fetch(BREVO_URL, {
      method: 'POST',
      headers: { 'api-key': apiKey, 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        sender: { email: fromEmail, name: process.env.EMAIL_FROM_NAME?.trim() || 'Help Desk' },
        to: [to], // e.g. { email: 'ann@example.com', name: 'Ann' }
        subject,
        htmlContent: html,
      }),
      // Cancels the request when the time is up, so a slow API cannot hang forever
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      // Brevo explains errors with a short code, e.g. "unauthorized"
      const { code } = await response.json().catch(() => ({}));
      console.error(`Email not sent: Brevo answered ${response.status}${code ? ` (${code})` : ''}`);
      return false;
    }
    return true;
  } catch (error) {
    // Log only the error type: some messages can contain the API key
    const reason = error.name === 'TimeoutError' ? 'Brevo did not answer in time' : error.name;
    console.error(`Email not sent: ${reason}`);
    return false;
  }
}
