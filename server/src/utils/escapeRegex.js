// A regex gives some characters a special meaning, e.g. "." means "any character".
// This puts a backslash before them, so they are searched as normal text.
export function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
