// Runs when no route matched the URL
export function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

// Runs when any route throws an error.
// Express knows this is an error handler because it has 4 parameters,
// so keep "next" even though it is only used once.
export function errorHandler(err, req, res, next) {
  // If part of the response was already sent, let Express close it
  if (res.headersSent) return next(err);

  const status = err.status || 500;

  if (status >= 500) {
    // Log the details for us, but send the client a general message
    console.error(err);
    return res.status(status).json({ message: 'Something went wrong on the server' });
  }

  res.status(status).json({ message: err.message });
}
