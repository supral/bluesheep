// src/config/env.js
import "dotenv/config";

// helper: required env var (or fallback)
const need = (key, fallback) => {
  const hasFallback = typeof fallback !== "undefined";
  const val = process.env[key];
  if (val !== undefined && val !== "") return val;
  if (hasFallback && fallback !== undefined) return fallback;
  throw new Error(`Missing required env var: ${key}`);
};

export const env = {
  // Environment
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: Number(process.env.PORT ?? 5000),

  // Database (accept either MONGO_URI or DB_URI)
  MONGO_URI: process.env.MONGO_URI || process.env.DB_URI || need("MONGO_URI"),

  // JWT
  JWT_ACCESS_SECRET: need("JWT_ACCESS_SECRET"),
  JWT_REFRESH_SECRET: need("JWT_REFRESH_SECRET"),
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN ?? "15m",
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN ?? "30d",

  // Google OAuth / One Tap
  GOOGLE_CLIENT_ID: need("GOOGLE_CLIENT_ID"),
  GOOGLE_CLIENT_SECRET: need("GOOGLE_CLIENT_SECRET"),
  // Make sure this matches your route: /api/v1/auth/google/callback
  GOOGLE_REDIRECT_URI: need("GOOGLE_REDIRECT_URI"),

  // SMTP (Mailer) — these must be present so we don't fall back to localhost
  SMTP_HOST: need("SMTP_HOST"),
  SMTP_PORT: Number(process.env.SMTP_PORT ?? 587),
  SMTP_USER: process.env.SMTP_USER, // optional for hosts that allow IP allowlisting
  SMTP_PASS: process.env.SMTP_PASS, // optional if no auth
  SMTP_FROM: process.env.SMTP_FROM ?? `"Bluesheep LMS" <no-reply@bluesheep.local>`,

  // Optional CORS
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? "*",
};

export default env;
