/** Thin fetch wrapper: adds JWT, JSON-encodes the body, throws Error(message) on failure. */
export const call = async (path, { method = 'GET', body, token } = {}) => {
  const r = await fetch('/api' + path, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
  const d = r.status === 204 ? {} : await r.json();
  if (!r.ok) throw new Error(d.error || 'Request failed');
  return d;
};
