// src/api/models/caseStudy.model.js
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const CaseStudySchema = new Schema(
  {
    // ─────────────────────────────
    // RELATIONSHIPS
    // ─────────────────────────────
    teacherId: { type: Schema.Types.ObjectId, ref: "Teacher", required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    lessonId: { type: Schema.Types.ObjectId, ref: "Lesson" }, // optional if linked to lesson
    assignedTo: [{ type: Schema.Types.ObjectId, ref: "User" }], // specific students (optional)

    // ─────────────────────────────
    // CASE STUDY DETAILS
    // ─────────────────────────────
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    problemStatement: { type: String, trim: true },
    instructions: { type: String, trim: true },
    referenceMaterials: [{ type: String }], // file URLs or document links
    totalMarks: { type: Number, default: 100 },
    dueDate: { type: Date },
    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "beginner",
    },

    // ─────────────────────────────
    // STUDENT SUBMISSIONS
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
    // PUBLISHING STATUS
    // ─────────────────────────────
    isPublished: { type: Boolean, default: false },
    publishedAt: { type: Date },
    createdBy: { type: String, default: "teacher" },
  },
  { timestamps: true }
);

// Auto-set publish date
CaseStudySchema.pre("save", function (next) {
  if (this.isPublished && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

export default model("CaseStudy", CaseStudySchema);
