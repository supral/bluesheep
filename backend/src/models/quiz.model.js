// src/api/models/quiz.model.js
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const QuestionSchema = new Schema({
  questionText: { type: String, required: true },
  options: [{ type: String, required: true }], // multiple-choice options
  correctAnswer: { type: Number, required: true }, // index of correct option (0-3)
  marks: { type: Number, default: 1 },
});

const QuizSchema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    lessonId: { type: Schema.Types.ObjectId, ref: "Lesson", default: null },
    teacherId: { type: Schema.Types.ObjectId, ref: "Teacher", required: true },
    title: { type: String, required: true },
    totalMarks: { type: Number, default: 0 },
    questions: [QuestionSchema],
    questionsLimit: { type: Number, default: 10 }, // only 10 shown to each student
    attemptsAllowed: { type: Number, default: 3 },
    passMark: { type: Number, default: 70 },
  },
  { timestamps: true }
);

export default model("Quiz", QuizSchema);
