// src/utils/ApiError.js (ESM)
class ApiError extends Error {
  constructor(statusCode = 500, message = "Internal Server Error", details = null) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.details = details;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export default ApiError;
