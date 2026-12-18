// Turns characters that mean something in HTML into safe text.
// Without this, a ticket title like "<script>" would become real HTML in the email.
const REPLACEMENTS = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (character) => REPLACEMENTS[character]);
}
