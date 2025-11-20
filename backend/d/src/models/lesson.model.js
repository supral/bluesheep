// src/api/models/lesson.model.js
import mongoose from "mongoose";

const { Schema, model } = mongoose;

const LessonSchema = new Schema(
  {
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    title: { type: String, required: true },
    type: { type: String, enum: ["video", "pdf", "text"], default: "video" },
    contentUrl: { type: String }, // can be file path or text
    description: { type: String },
    duration: { type: Number }, // minutes (optional)
    order: { type: Number, default: 1 }, // lesson sequence
  },
  { timestamps: true }
);

export default model("Lesson", LessonSchema);
