// src/api/routes/v1/quiz.routes.js
import { Router } from "express";
import auth from "../../middlewares/auth.middleware.js";
import { permit } from "../../middlewares/rbac.middleware.js";
import { startQuiz } from "../../controllers/course.controller.js"; // or quiz.controller.js

const r = Router();

r.use(auth, permit("student"));

// Start a quiz (fetch random 10 questions)
r.get("/:quizId/start", startQuiz);

export default r;
