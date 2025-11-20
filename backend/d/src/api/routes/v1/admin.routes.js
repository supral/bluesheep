import { Router } from "express";
import auth from "../../middlewares/auth.middleware.js";
import { permit } from "../../middlewares/rbac.middleware.js";
import { setUserRole } from "../../controllers/admin.controller.js";
import { adminCreateTeacher } from "../../controllers/teacher.controller.js";

const router = Router();

// Require authentication and admin privileges for all admin routes
router.use(auth, permit("admin"));

/**
 * PATCH /api/v1/admin/users/:userId/role
 * Update any user's role (existing route you already had)
 */
router.patch("/users/:userId/role", setUserRole);

/**
 * POST /api/v1/admin/teachers
 * Admin directly creates a teacher account with a password
 * Body: { name: string, email: string, password?: string }
 * If password is omitted, a temp password is generated.
 */
router.post("/teachers", adminCreateTeacher);

export default router;
