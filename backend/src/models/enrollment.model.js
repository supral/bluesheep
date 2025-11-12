// src/api/models/enrollment.model.js
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const LessonProgressSchema = new Schema({
  lessonId: { type: Schema.Types.ObjectId, ref: "Lesson", required: true },
  completed: { type: Boolean, default: false },
  completedAt: { type: Date },
  quizPassed: { type: Boolean, default: false },
  attempts: { type: Number, default: 0 },
  unlockPaid: { type: Boolean, default: false }, // if paid to unlock next lesson
});

const EnrollmentSchema = new Schema(
  {
    // ─────────────────────────────
    // RELATIONSHIPS
    // ─────────────────────────────
    studentId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    teacherId: { type: Schema.Types.ObjectId, ref: "Teacher", required: true },
    paymentId: { type: Schema.Types.ObjectId, ref: "Payment" }, // enrollment payment
    certificateId: { type: Schema.Types.ObjectId, ref: "Certificate" },

    // ─────────────────────────────
    // PROGRESS TRACKING
    // ─────────────────────────────
    enrollmentDate: { type: Date, default: Date.now },
    progress: [LessonProgressSchema],
    overallProgress: { type: Number, default: 0 }, // percentage
    completedLessons: { type: Number, default: 0 },
    totalLessons: { type: Number, default: 0 },
    lastAccessedLesson: { type: Schema.Types.ObjectId, ref: "Lesson" },
    lastAccessedAt: { type: Date },

    // ─────────────────────────────
    // STATUS & COMPLETION
    // ─────────────────────────────
    status: {
      type: String,
      enum: ["active", "completed", "dropped"],
      default: "active",
    },
    completedAt: { type: Date },
    isCertified: { type: Boolean, default: false },
    grade: { type: String, enum: ["A", "B", "C", "D", "F", "Pass", "Fail"], default: "Pass" },

    // ─────────────────────────────
    // ANALYTICS & FEEDBACK
    // ─────────────────────────────
    totalAttempts: { type: Number, default: 0 },
    totalPayments: { type: Number, default: 0 },
    ratingGiven: { type: Boolean, default: false },
    feedback: { type: String, trim: true },
  },
  { timestamps: true }
);

// ─────────────────────────────
// METHODS
// ─────────────────────────────

// Update progress percentage automatically
EnrollmentSchema.methods.updateProgress = async function () {
  if (this.progress.length > 0) {
    const completedCount = this.progress.filter(p => p.completed).length;
    this.completedLessons = completedCount;
    this.overallProgress = Math.round((completedCount / this.totalLessons) * 100);
    if (this.overallProgress === 100) {
      this.status = "completed";
      this.completedAt = new Date();
    }
    await this.save();
  }
};

// ─────────────────────────────
// HOOKS
// ─────────────────────────────

// Ensure totalLessons is set if not already
EnrollmentSchema.pre("save", async function (next) {
  if (!this.totalLessons && this.courseId) {
    const Course = mongoose.model("Course");
    const course = await Course.findById(this.courseId).populate("lessons");
    this.totalLessons = course?.lessons?.length || 0;
  }
  next();
});

export default model("Enrollment", EnrollmentSchema);
