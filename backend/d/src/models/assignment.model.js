// src/api/models/assignment.model.js
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const AssignmentSchema = new Schema(
  {
    // ─────────────────────────────
    // RELATIONSHIPS
    // ─────────────────────────────
    teacherId: { type: Schema.Types.ObjectId, ref: "Teacher", required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    lessonId: { type: Schema.Types.ObjectId, ref: "Lesson" }, // optional if assignment tied to a specific lesson
    assignedTo: [{ type: Schema.Types.ObjectId, ref: "User" }], // list of students

    // ─────────────────────────────
    // DETAILS
    // ─────────────────────────────
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    instructions: { type: String, trim: true },
    dueDate: { type: Date },
    totalMarks: { type: Number, default: 100 },
    attachments: [{ type: String }], // file URLs

    // ─────────────────────────────
    // SUBMISSION STATUS
    // ─────────────────────────────
    submissions: [
      {
        studentId: { type: Schema.Types.ObjectId, ref: "User" },
        submittedAt: { type: Date },
        fileUrl: { type: String },
        marksObtained: { type: Number, default: 0 },
        feedback: { type: String },
        status: {
          type: String,
          enum: ["pending", "submitted", "graded"],
          default: "pending",
        },
      },
    ],

    // ─────────────────────────────
    // ADMIN/TEACHER STATUS
    // ─────────────────────────────
    isPublished: { type: Boolean, default: false },
    publishedAt: { type: Date },
    createdBy: { type: String, default: "teacher" },
  },
  { timestamps: true }
);

// Auto-set publish date
AssignmentSchema.pre("save", function (next) {
  if (this.isPublished && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

export default model("Assignment", AssignmentSchema);
