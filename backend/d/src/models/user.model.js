import mongoose from "mongoose";

const { Schema, model } = mongoose;

const UserSchema = new Schema(
  {
    // ─────────────────────────────
    // BASIC INFO
    // ─────────────────────────────
    name: { type: String, trim: true, required: true },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    // ─────────────────────────────
    // AUTHENTICATION
    // ─────────────────────────────
    passwordHash: { type: String, select: false },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },

    // Password reset (forgot password flow)
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },

    // Account lockout / throttling
    loginAttempts: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, select: false },

    // Session hygiene
    tokenVersion: { type: Number, default: 0, select: false },

    // Last login/audit
    lastLoginAt: { type: Date },
    lastLoginIp: { type: String },

    // OAuth
    provider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
      required: true,
    },
    googleId: { type: String, index: true },

    // MFA
    mfaEnabled: { type: Boolean, default: true },
    mfaCode: { type: String, select: false },
    mfaExpiresAt: { type: Date, select: false },

    // ─────────────────────────────
    // ROLE & PROFILE
    // ─────────────────────────────
    role: {
      type: String,
      enum: ["student", "teacher", "admin"],
      default: "student",
      index: true,
    },
    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
      index: true,
    },

    // Link to Teacher Profile (if this user is a teacher)
    teacherProfile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      default: null,
    },

    avatar: { type: String },
    phone: { type: String, trim: true },

    // Optional student bio (teachers have their own bio in Teacher model)
    bio: { type: String, trim: true },

    // Preferences
    preferences: {
      notifications: {
        email: { type: Boolean, default: true },
        productUpdates: { type: Boolean, default: true },
        reminders: { type: Boolean, default: true },
      },
      locale: { type: String, default: "en-NP" },
      theme: { type: String, enum: ["light", "dark", "system"], default: "system" },
    },

    // Compliance / consent
    termsAcceptedAt: { type: Date },
    marketingOptInAt: { type: Date },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (_doc, ret) => {
        delete ret.passwordHash;
        delete ret.emailVerificationToken;
        delete ret.emailVerificationExpires;
        delete ret.passwordResetToken;
        delete ret.passwordResetExpires;
        delete ret.loginAttempts;
        delete ret.lockUntil;
        delete ret.tokenVersion;
        delete ret.mfaCode;
        delete ret.mfaExpiresAt;
        return ret;
      },
    },
  }
);

// ─────────────────────────────
// Virtuals
// ─────────────────────────────
UserSchema.virtual("isLocked").get(function () {
  return !!(this.lockUntil && this.lockUntil > new Date());
});

// Link to teacher details if populated
UserSchema.virtual("teacherDetails", {
  ref: "Teacher",
  localField: "_id",
  foreignField: "userId",
  justOne: true,
});

// ─────────────────────────────
// Instance methods
// ─────────────────────────────
UserSchema.methods.incrementLoginAttempts = async function () {
  const LOCK_TIME_MS = 15 * 60 * 1000;
  const MAX_ATTEMPTS = 5;

  if (this.lockUntil && this.lockUntil < new Date()) {
    this.loginAttempts = 1;
    this.lockUntil = undefined;
  } else {
    this.loginAttempts += 1;
    if (this.loginAttempts >= MAX_ATTEMPTS && !this.isLocked) {
      this.lockUntil = new Date(Date.now() + LOCK_TIME_MS);
    }
  }
  await this.save();
};

UserSchema.methods.resetLoginState = async function () {
  this.loginAttempts = 0;
  this.lockUntil = undefined;
  await this.save();
};

UserSchema.methods.bumpTokenVersion = async function () {
  this.tokenVersion += 1;
  await this.save();
};

// ─────────────────────────────
// Indexes
// ─────────────────────────────
UserSchema.index({ role: 1, status: 1 });

export default model("User", UserSchema);
