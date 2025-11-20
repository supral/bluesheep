import mongoose from "mongoose";

const { Schema, model } = mongoose;

const TeacherSchema = new Schema(
  {
    // Link to User
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    // Teacher info
    bio: { type: String, trim: true },
    qualifications: [String],
    experience: { type: String },
    mustChangePassword: { type: Boolean, default: true },  
    // Admin control fields
    status: {
      type: String,
      enum: ["pending", "approved", "suspended"],
      default: "approved",
    },
    createdByAdmin: { type: Boolean, default: true },

    // Teacher’s uploaded courses
    courses: [{ type: Schema.Types.ObjectId, ref: "Course" }],

    // Optional metadata
    profilePhoto: { type: String },
  },
  { timestamps: true }
  
);

export default model("Teacher", TeacherSchema);
