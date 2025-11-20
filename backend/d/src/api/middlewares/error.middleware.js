// src/api/middlewares/error.middleware.js
export function notFound(_req, res, _next) {
  res.status(404).json({ status: "fail", message: "Not Found" });
}

export function errorHandler(err, _req, res, _next) {
  const code = err.statusCode || err.status || 500;
  const msg = err.message || "Internal Server Error";
  // Optionally log: console.error(err);
  res.status(code).json({ success: false, message: msg });
}

// default export for your server.js import
export default errorHandler;
