// server.js (root)
import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./src/config/db.js";
import mainRouter from "./src/api/routes/index.js";
import errorHandler from "./src/api/middlewares/error.middleware.js";
import courseRoutes from "./src/api/routes/v1/course.routes.js";
import { seedAdmin } from "./config/seedAdmin.js";

const app = express();

const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map(s => s.trim())
  : ["*"];

app.use(cors({ origin: corsOrigins, credentials: true }));
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/", (_req, res) => res.status(200).json({ message: "BlueSheep LMS API is running." }));

app.use("/api", mainRouter);
app.use("/api/teacher/courses", courseRoutes);
// 404 (optional, you also have a notFound in error.middleware if you prefer)
app.use((req, res) =>
  res.status(404).json({ status: "fail", message: `Can't find ${req.originalUrl} on this server!` })
);
await seedAdmin();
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

    app.listen(PORT, () => console.log(`Server is listening on http://localhost:${PORT}`));
  } catch (err) {
    console.error("Failed to connect to MongoDB", err);
    process.exit(1);
  }
};

startServer();
