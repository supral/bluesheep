// src/api/routes/v1/course.routes.js
import { Router } from "express";
import auth from "../../middlewares/auth.middleware.js";
import { permit } from "../../middlewares/rbac.middleware.js";
import {
  createCourse,
  updateCourse,
  publishCourse,
  getMyCourses,
  getCourseById,
  deleteCourse,
} from "../../controllers/course.controller.js";
import {
  addLesson,
  getLessonsByCourse,
  updateLesson,
  deleteLesson,
} from "../../controllers/course.controller.js";

const r = Router();

/**
 * ─────────────────────────────
 * TEACHER COURSE ROUTES
 * ─────────────────────────────
 */

r.use(auth, permit("teacher"));

r.post("/", createCourse);
r.get("/", getMyCourses);
r.get("/:id", getCourseById);
r.patch("/:id", updateCourse);
r.patch("/:id/publish", publishCourse);
r.delete("/:id", deleteCourse);
// LESSON MANAGEMENT ROUTES

// Lessons nested under courses
r.post("/:courseId/lessons", addLesson);
r.get("/:courseId/lessons", getLessonsByCourse);
r.patch("/:courseId/lessons/:lessonId", updateLesson);
r.delete("/:courseId/lessons/:lessonId", deleteLesson);

export default r;
