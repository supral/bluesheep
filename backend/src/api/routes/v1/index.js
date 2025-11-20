import { Router } from "express";

import authRoutes from "./auth.routes.js";
import adminRoutes from "./admin.routes.js";
import courseRoutes from "./course.routes.js";
import paymentRoutes from "./payment.routes.js";
import studentRoutes from "./student.routes.js";
import teacherRoutes from "./teacher.routes.js";
import healthRoutes from "./health.routes.js";
import quizRoutes from "./quiz.routes.js";

const router = Router();

// Quick v1 status/version endpoint
router.get("/", (_req, res) => {
  res.json({
    status: "ok",
    version: "v1",
    routes: [
      "/auth",
      "/admin",
      "/courses",
      "/payments",
      "/students",
      "/teachers",
      "/quizzes",
      "/health",
    ],
  });
});

// Mount feature routers
router.use("/auth", authRoutes);
router.use("/admin", adminRoutes);
router.use("/courses", courseRoutes);
router.use("/payments", paymentRoutes);
router.use("/students", studentRoutes);
router.use("/teachers", teacherRoutes);
router.use("/quizzes", quizRoutes);
router.use("/health", healthRoutes);

export default router;
