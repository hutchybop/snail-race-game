class ExpressError extends Error {
  constructor(message, statusCode) {
    super(message);
    // HTTP status code used by the shared error handler.
    this.statusCode = statusCode;
  }
}

module.exports = ExpressError;
