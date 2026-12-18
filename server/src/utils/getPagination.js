const DEFAULT_LIMIT = 5; // tickets per page
const MAX_LIMIT = 50; // stops someone asking for thousands of tickets at once

// Returns the value as a whole number of 1 or more, or the fallback if it is not one
function toPositiveInteger(value, fallback) {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 ? number : fallback;
}

// Turns the page and limit from the URL into safe numbers.
// "total" is how many items match, so we know which page is the last one.
export function getPagination(query, total) {
  const limit = Math.min(toPositiveInteger(query.limit, DEFAULT_LIMIT), MAX_LIMIT);
  const totalPages = Math.max(1, Math.ceil(total / limit)); // an empty list is "page 1 of 1"
  const page = Math.min(toPositiveInteger(query.page, 1), totalPages); // too high = last page

  return { page, limit, totalPages, skip: (page - 1) * limit };
}
