// src/api/routes/v1/student.routes.js
import { Router } from "express";
// Later you can swap these placeholders for real controllers
// import { getStudents, getStudentById, updateStudent } from "../../controllers/student.controller.js";

const router = Router();

// Example placeholder endpoints — replace with your actual controllers later

// GET /api/v1/students
router.get("/", (_req, res) =>
  res.json({ message: "All students endpoint (placeholder)" })
);

// GET /api/v1/students/:id
router.get("/:id", (_req, res) =>
  res.json({ message: "Single student endpoint (placeholder)" })
);

export default router;
