import { Router } from "express";
import auth from "../../middlewares/auth.middleware.js";
import { permit } from "../../middlewares/rbac.middleware.js";
import { setUserRole } from "../../controllers/admin.controller.js";
import { adminCreateTeacher } from "../../controllers/teacher.controller.js";

const router = Router();

// Require authentication and admin privileges for all admin routes
router.use(auth, permit("admin"));

/**
 * @route   PATCH /api/v1/admin/users/:userId/role
 * @desc    Update any user's role
 */
router.patch("/users/:userId/role", setUserRole);

/**
 * @route   POST /api/v1/admin/teachers
 * @desc    Admin directly creates a teacher account with a password
 * @body    { name: string, email: string, password?: string }
 */
router.post("/teachers", adminCreateTeacher);

export default router;
