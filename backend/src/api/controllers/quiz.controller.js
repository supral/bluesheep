/**
 * @desc Get random subset of quiz questions for a student attempt
 * @route GET /api/student/quizzes/:quizId/start
 */
export const startQuiz = async (req, res, next) => {
  try {
    const { quizId } = req.params;
    const quiz = await Quiz.findById(quizId);

    if (!quiz) throw new ApiError(404, "Quiz not found");

    // Random shuffle
    const shuffled = quiz.questions.sort(() => Math.random() - 0.5);

    // Limit to N questions
    const limit = quiz.questionsLimit || 10;
    const selected = shuffled.slice(0, limit);

    // Remove correctAnswer for students (prevent cheating)
    const safeQuestions = selected.map((q) => ({
      _id: q._id,
      questionText: q.questionText,
      options: q.options,
      marks: q.marks,
    }));

    res.json({
      success: true,
      data: {
        quizId: quiz._id,
        title: quiz.title,
        totalQuestions: safeQuestions.length,
        questions: safeQuestions,
      },
    });
  } catch (err) {
    next(err);
  }
};
