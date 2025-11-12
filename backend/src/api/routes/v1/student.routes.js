// src/api/routes/v1/student.routes.js
import { Router } from "express";
// import { getStudents, getStudentById, updateStudent } from "../../controllers/student.controller.js";

const r = Router();

// Example placeholder endpoints — replace with your actual controllers later
r.get("/", (_req, res) => res.json({ message: "All students endpoint" }));
r.get("/:id", (_req, res) => res.json({ message: "Single student endpoint" }));

export default r; // <-- this is the key
