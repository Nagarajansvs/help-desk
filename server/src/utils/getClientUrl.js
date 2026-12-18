// The address of the frontend, without a "/" at the end
export function getClientUrl() {
  return process.env.CLIENT_URL?.replace(/\/+$/, '');
}
