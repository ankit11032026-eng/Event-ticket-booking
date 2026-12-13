/** Error carrying an HTTP status so the web layer stays thin. */
class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
const bad = message => new HttpError(400, message);
module.exports = { HttpError, bad };
