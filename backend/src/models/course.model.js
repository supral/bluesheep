// src/api/models/course.model.js
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const CourseSchema = new Schema(
  {
    // ─────────────────────────────
    // BASIC METADATA
    // ─────────────────────────────
    teacherId: { type: Schema.Types.ObjectId, ref: "Teacher", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "beginner",
    },
    language: { type: String, default: "English" },
    category: { type: String, trim: true },
    thumbnail: { type: String, trim: true },

    // ─────────────────────────────
    // STRUCTURE
    // ─────────────────────────────
    lessons: [{ type: Schema.Types.ObjectId, ref: "Lesson" }],
    quizzes: [{ type: Schema.Types.ObjectId, ref: "Quiz" }],
    assignments: [{ type: Schema.Types.ObjectId, ref: "Assignment" }],
    caseStudies: [{ type: Schema.Types.ObjectId, ref: "CaseStudy" }],

    // ─────────────────────────────
    // ENROLLMENT & PRICING
    // ─────────────────────────────
    price: { type: Number, default: 0 },
    isFree: { type: Boolean, default: false },
    reUnlockFee: { type: Number, default: 0 }, // for failed-quiz unlock payments
    enrolledStudents: [{ type: Schema.Types.ObjectId, ref: "User" }],
    totalEnrollments: { type: Number, default: 0 },

    // ─────────────────────────────
    // STATUS & PUBLISHING
    // ─────────────────────────────
    isPublished: { type: Boolean, default: false },
    isApproved: { type: Boolean, default: false }, // admin approval
    publishedAt: { type: Date },
    lastUpdatedAt: { type: Date },

    // ─────────────────────────────
    // STATS & RATINGS
    // ─────────────────────────────
    averageRating: { type: Number, default: 0 },
    totalRatings: { type: Number, default: 0 },
    reviews: [
      {
        userId: { type: Schema.Types.ObjectId, ref: "User" },
        rating: { type: Number, min: 1, max: 5 },
        comment: { type: String, trim: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],

    // ─────────────────────────────
    // CERTIFICATION
    // ─────────────────────────────
    certificateEnabled: { type: Boolean, default: true },
    fastTrackEnabled: { type: Boolean, default: false }, // case study shortcut
    completionCriteria: {
      minLessons: { type: Number, default: 0 },
      minCaseStudies: { type: Number, default: 0 },
      requireFinalExam: { type: Boolean, default: false },
    },

    // ─────────────────────────────
    // METADATA & TRACKING
    // ─────────────────────────────
    totalDuration: { type: Number, default: 0 }, // minutes
    tags: [{ type: String, trim: true }],
    analytics: {
      totalViews: { type: Number, default: 0 },
      completionRate: { type: Number, default: 0 },
      passRate: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

// Auto-update lastUpdatedAt
CourseSchema.pre("save", function (next) {
  this.lastUpdatedAt = new Date();
  next();
});

export default model("Course", CourseSchema);
