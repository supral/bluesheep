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
  addLesson,
  getLessonsByCourse,
  updateLesson,
  deleteLesson,
} from "../../controllers/course.controller.js";

const router = Router();

/**
 * ─────────────────────────────
 * TEACHER COURSE ROUTES
 * Base: /api/v1/courses
 * ─────────────────────────────
 */

router.use(auth, permit("teacher"));

// Courses
router.post("/", createCourse);           // POST /api/v1/courses
router.get("/", getMyCourses);            // GET  /api/v1/courses
router.get("/:id", getCourseById);        // GET  /api/v1/courses/:id
router.patch("/:id", updateCourse);       // PATCH /api/v1/courses/:id
router.patch("/:id/publish", publishCourse); // PATCH /api/v1/courses/:id/publish
router.delete("/:id", deleteCourse);      // DELETE /api/v1/courses/:id

// Lessons nested under courses
router.post("/:courseId/lessons", addLesson);                 // POST   /api/v1/courses/:courseId/lessons
router.get("/:courseId/lessons", getLessonsByCourse);         // GET    /api/v1/courses/:courseId/lessons
router.patch("/:courseId/lessons/:lessonId", updateLesson);   // PATCH  /api/v1/courses/:courseId/lessons/:lessonId
router.delete("/:courseId/lessons/:lessonId", deleteLesson);  // DELETE /api/v1/courses/:courseId/lessons/:lessonId

export default router;
