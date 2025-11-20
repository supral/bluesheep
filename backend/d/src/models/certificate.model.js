// src/api/models/certificate.model.js
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const CertificateSchema = new Schema(
  {
    // ─────────────────────────────
    // RELATIONSHIPS
    // ─────────────────────────────
    studentId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    issuedBy: { type: Schema.Types.ObjectId, ref: "Teacher", required: true },
    enrollmentId: { type: Schema.Types.ObjectId, ref: "Enrollment" },

    // ─────────────────────────────
    // CERTIFICATE DETAILS
    // ─────────────────────────────
    certificateId: { type: String, unique: true, required: true }, // Unique serial
    issueDate: { type: Date, default: Date.now },
    expiryDate: { type: Date }, // Optional (for renewable certificates)
    certificateUrl: { type: String }, // download/view link (PDF)
    grade: { type: String, enum: ["A", "B", "C", "D", "F", "Pass", "Fail"], default: "Pass" },
    remarks: { type: String, trim: true },

    // ─────────────────────────────
    // VALIDATION & STATUS
    // ─────────────────────────────
    verified: { type: Boolean, default: false }, // admin verified
    revoked: { type: Boolean, default: false },
    verificationCode: { type: String, unique: true }, // public verification code
    verifiedAt: { type: Date },
    revokedAt: { type: Date },

    // ─────────────────────────────
    // METADATA
    // ─────────────────────────────
    templateUsed: { type: String, default: "default" }, // e.g. template name or version
    signatureUrl: { type: String }, // teacher or admin signature image
    institutionName: { type: String, default: "BlueSheep LMS" },
  },
  { timestamps: true }
);

// Generate unique certificate ID & verification code before save
CertificateSchema.pre("save", function (next) {
  if (!this.certificateId) {
    this.certificateId = "CERT-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }
  if (!this.verificationCode) {
    this.verificationCode = Math.random().toString(36).substring(2, 10).toUpperCase();
  }
  next();
});

export default model("Certificate", CertificateSchema);
