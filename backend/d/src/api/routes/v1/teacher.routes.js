import { Router } from "express";
import auth from "../../middlewares/auth.middleware.js";
import { permit } from "../../middlewares/rbac.middleware.js";
import {
  getTeacherProfile,
  updateTeacherProfile,
  getTeacherDashboard,
  teacherChangePassword,
} from "../../controllers/teacher.controller.js";

const r = Router();

// Require auth + teacher role for all teacher endpoints
r.use(auth, permit("teacher"));

/**
 * @route   GET /api/v1/teachers/me
 * @desc    Get logged-in teacher profile
 * @access  Teacher only
 */
r.get("/me", getTeacherProfile);

/**
 * @route   PATCH /api/v1/teachers/me
 * @desc    Update teacher profile (bio, qualifications, experience)
 * @access  Teacher only
 */
r.patch("/me", updateTeacherProfile);

/**
 * @route   PATCH /api/v1/teachers/me/password
 * @desc    Change own password (oldPassword, newPassword)
 * @access  Teacher only
 */
r.patch("/me/password", teacherChangePassword);

/**
 * @route   GET /api/v1/teachers/dashboard
 * @desc    Get teacher dashboard (courses, enrollments, etc.)
 * @access  Teacher only
 */
r.get("/dashboard", getTeacherDashboard);

export default r;
