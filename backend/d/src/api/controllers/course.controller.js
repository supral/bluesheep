// src/api/controllers/course.controller.js
import Course from "../../models/course.model.js";
import Teacher from "../../models/teacher.model.js";
import ApiError from "../../utils/ApiError.js";
import Lesson from "../../models/lesson.model.js"
/**
 * ─────────────────────────────
 * TEACHER-SIDE COURSE CONTROLLERS
 * ─────────────────────────────
 */

// Create a new course
export const createCourse = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id });
    if (!teacher) throw new ApiError(403, "Teacher profile not found or not approved");

    const course = await Course.create({
      teacherId: teacher._id,
      title: req.body.title,
      description: req.body.description,
      difficulty: req.body.difficulty,
      language: req.body.language,
      price: req.body.price || 0,
      isPublished: false,
    });

    teacher.courses.push(course._id);
    await teacher.save();

    res.status(201).json({ success: true, data: course });
  } catch (err) {
    next(err);
  }
};

// Get all courses created by the logged-in teacher
export const getMyCourses = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id });
    if (!teacher) throw new ApiError(403, "Teacher not found");

    const courses = await Course.find({ teacherId: teacher._id });
    res.json({ success: true, data: courses });
  } catch (err) {
    next(err);
  }
};

// Get a specific course
export const getCourseById = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id });
    const course = await Course.findOne({
      _id: req.params.id,
      teacherId: teacher._id,
    });

    if (!course) throw new ApiError(404, "Course not found");
    res.json({ success: true, data: course });
  } catch (err) {
    next(err);
  }
};

// Update a specific course
export const updateCourse = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id });

    const course = await Course.findOneAndUpdate(
      { _id: req.params.id, teacherId: teacher._id },
      {
        title: req.body.title,
        description: req.body.description,
        difficulty: req.body.difficulty,
        language: req.body.language,
        price: req.body.price,
      },
      { new: true }
    );

    if (!course) throw new ApiError(404, "Course not found or unauthorized");
    res.json({ success: true, data: course });
  } catch (err) {
    next(err);
  }
};

// Publish / unpublish course
export const publishCourse = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id });
    const { isPublished } = req.body;

    const course = await Course.findOneAndUpdate(
      { _id: req.params.id, teacherId: teacher._id },
      { isPublished },
      { new: true }
    );

    if (!course) throw new ApiError(404, "Course not found");
    res.json({
      success: true,
      message: isPublished ? "Course published" : "Course unpublished",
      data: course,
    });
  } catch (err) {
    next(err);
  }
};

// Delete course
export const deleteCourse = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id });

    const course = await Course.findOneAndDelete({
      _id: req.params.id,
      teacherId: teacher._id,
    });

    if (!course) throw new ApiError(404, "Course not found");

    // also remove from teacher’s list
    await Teacher.findByIdAndUpdate(teacher._id, {
      $pull: { courses: course._id },
    });

    res.json({ success: true, message: "Course deleted successfully" });
  } catch (err) {
    next(err);
  }
};
export const addLesson = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id });
    const { courseId } = req.params;

    // Verify teacher owns the course
    const course = await Course.findOne({ _id: courseId, teacherId: teacher._id });
    if (!course) throw new ApiError(404, "Course not found or unauthorized");

    const lesson = await Lesson.create({
      courseId,
      title: req.body.title,
      type: req.body.type,
      contentUrl: req.body.contentUrl,
      description: req.body.description,
      duration: req.body.duration,
      order: req.body.order,
    });

    res.status(201).json({ success: true, data: lesson });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc Get all lessons for a course
 * @route GET /api/teacher/courses/:courseId/lessons
 */
export const getLessonsByCourse = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id });
    const { courseId } = req.params;

    // Ensure teacher owns this course
    const course = await Course.findOne({ _id: courseId, teacherId: teacher._id });
    if (!course) throw new ApiError(404, "Unauthorized access or course not found");

    const lessons = await Lesson.find({ courseId }).sort({ order: 1 });
    res.json({ success: true, data: lessons });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc Update a lesson
 * @route PATCH /api/teacher/courses/:courseId/lessons/:lessonId
 */
export const updateLesson = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id });
    const { courseId, lessonId } = req.params;

    const course = await Course.findOne({ _id: courseId, teacherId: teacher._id });
    if (!course) throw new ApiError(404, "Course not found or unauthorized");

    const lesson = await Lesson.findOneAndUpdate(
      { _id: lessonId, courseId },
      req.body,
      { new: true }
    );

    if (!lesson) throw new ApiError(404, "Lesson not found");
    res.json({ success: true, data: lesson });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc Delete a lesson
 * @route DELETE /api/teacher/courses/:courseId/lessons/:lessonId
 */
export const deleteLesson = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id });
    const { courseId, lessonId } = req.params;

    const course = await Course.findOne({ _id: courseId, teacherId: teacher._id });
    if (!course) throw new ApiError(404, "Course not found or unauthorized");

    const deleted = await Lesson.findOneAndDelete({ _id: lessonId, courseId });
    if (!deleted) throw new ApiError(404, "Lesson not found");

    res.json({ success: true, message: "Lesson deleted successfully" });
  } catch (err) {
    next(err);
  }
};