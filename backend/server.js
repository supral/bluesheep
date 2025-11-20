// server.js (root)
import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./src/config/db.js";
import v1Router from "./src/api/routes/index.js";
import errorHandler from "./src/api/middlewares/error.middleware.js";
import { seedAdmin } from "./src/config/seedAdmin.js";

const app = express();

// ─────────────────────────────────────
// CORS
// ─────────────────────────────────────
const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((s) => s.trim())
  : ["*"];

app.use(
  cors({
    origin: corsOrigins,
    credentials: true,
  })
);

app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));

// Root route — Show API List
app.get("/", (_req, res) =>
  res.status(200).json({
    message: `
Welcome to BlueSheep LMS API

Available API Endpoints (v1):

AUTH
/auth/register                    POST
/auth/verify-email                GET
/auth/login                       POST
/auth/mfa/verify                  POST
/auth/refresh-token               POST
/auth/google/one-tap              POST
/auth/google                      GET
/auth/google/callback             GET

STUDENTS
/students                         GET
/students/:id                     GET

TEACHERS
/teachers/me                      GET
/teachers/me                      PATCH
/teachers/me/password             PATCH
/teachers/dashboard               GET

COURSES
/courses                          POST
/courses                          GET
/courses/:id                      GET
/courses/:id                      PATCH
/courses/:id/publish              PATCH
/courses/:id                      DELETE

LESSONS
/courses/:courseId/lessons        POST
/courses/:courseId/lessons        GET
/courses/:courseId/lessons/:id    PATCH
/courses/:courseId/lessons/:id    DELETE

QUIZZES
/quizzes/:quizId/start            GET

ADMIN
/admin/users/:userId/role         PATCH
/admin/teachers                   POST

PAYMENTS
/payments/checkout                POST
/payments/webhooks/stripe         POST
/payments/webhooks/khalti         POST

HEALTH
/health                           GET
`
  })
);

// ─────────────────────────────────────
// API v1 routes
// ─────────────────────────────────────
app.use("/api/v1", v1Router);

// ─────────────────────────────────────
// 404 handler
// ─────────────────────────────────────
app.use((req, res) =>
  res.status(404).json({
    status: "fail",
    message: `Can't find ${req.originalUrl} on this server!`,
  })
);

// ─────────────────────────────────────
// Central error handler
// ─────────────────────────────────────
app.use(errorHandler);

const PORT = Number(process.env.PORT || 5000);
const DB_URI = process.env.DB_URI || process.env.MONGO_URI;

const startServer = async () => {
  try {
    if (!DB_URI) {
      console.error("Missing DB_URI (or MONGO_URI) in .env");
      process.exit(1);
    }

    await connectDB(DB_URI);
    console.log("MongoDB connected successfully.");

    // Seed default admin once DB is connected
    await seedAdmin();

    app.listen(PORT, () => {
      console.log(`Server is listening on http://localhost:${PORT}`);
      console.log(`Base API: http://localhost:${PORT}/api/v1`);
    });
  } catch (err) {
    console.error("Failed to start server", err);
    process.exit(1);
  }
};

startServer();
