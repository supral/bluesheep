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

// Pull basic ones first so we can reuse
const NODE_ENV = process.env.NODE_ENV ?? "development";
const PORT = Number(process.env.PORT ?? 5000);

export const env = {
  // Environment
  NODE_ENV,
  PORT,

  // Base URL used in emails / links (fallback per environment)
  // On server, you should set API_BASE_URL in .env
  API_BASE_URL:
    process.env.API_BASE_URL ||
    (NODE_ENV === "production"
      ? "http://api.blueesheep.cloud-ip.cc"
      : `http://localhost:${PORT}`),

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
  // Must match /api/v1/auth/google/callback
  GOOGLE_REDIRECT_URI: need("GOOGLE_REDIRECT_URI"),

  // SMTP (Mailer)
  SMTP_HOST: need("SMTP_HOST"),
  SMTP_PORT: Number(process.env.SMTP_PORT ?? 587),
  SMTP_USER: process.env.SMTP_USER, // can be optional depending on provider
  SMTP_PASS: process.env.SMTP_PASS, // can be optional if IP-allowed
  SMTP_FROM:
    process.env.SMTP_FROM ?? `"Bluesheep LMS" <no-reply@bluesheep.local>`,

  // Optional CORS
  CORS_ORIGIN: process.env.CORS_ORIGIN ?? "*",
};

export default env;
