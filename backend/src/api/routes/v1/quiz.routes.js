// src/api/routes/v1/quiz.routes.js
import { Router } from "express";
import auth from "../../middlewares/auth.middleware.js";
import { permit } from "../../middlewares/rbac.middleware.js";
import { startQuiz } from "../../controllers/course.controller.js"; // or quiz.controller.js

const router = Router();

// Only authenticated students can access quiz routes
router.use(auth, permit("student"));

/**
 * @route   GET /api/v1/quizzes/:quizId/start
 * @desc    Start a quiz (fetch random questions)
 * @access  Student only
 */
router.get("/:quizId/start", startQuiz);

export default router;
