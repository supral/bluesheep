import bcrypt from "bcryptjs";
import crypto from "crypto";

import Teacher from "../../models/teacher.model.js";
import Course from "../../models/course.model.js";
import Assignment from "../../models/assignment.model.js";
import CaseStudy from "../../models/caseStudy.model.js";
import Enrollment from "../../models/enrollment.model.js";
import Certificate from "../../models/certificate.model.js";
import User from "../../models/user.model.js";

import ApiError from "../../utils/ApiError.js";

/**
 * ========== ADMIN CREATES TEACHER ==========
 * POST /api/v1/admin/teachers
 * Body: { name, email, password? }
 * - Creates a User with role "teacher", verified=true, mustChangePassword=true
 * - Creates a Teacher profile document if missing
 */
export const adminCreateTeacher = async (req, res, next) => {
  try {
    let { name, email, password } = req.body;

    if (!name || !email) {
      throw new ApiError(400, "Name and email are required");
    }

    const emailRegex = /^[\w-.]+@[\w-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(email)) {
      throw new ApiError(400, "Invalid email format");
    }

    const exists = await User.findOne({ email });
    if (exists) {
      throw new ApiError(400, "A user with this email already exists");
    }

    // Generate a temp password if admin didn't provide one or it's too short
    if (!password || password.length < 8) {
      // ~10 chars, URL-safe
      password = crypto.randomBytes(8).toString("base64url");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Create the user as a teacher
    const user = await User.create({
      name,
      email,
      role: "teacher",
      provider: "local",
      isEmailVerified: true,      // admin-created → trust the email
      passwordHash,
      mustChangePassword: true,   // force change on first login
    });

    // Ensure a Teacher profile exists
    const teacherProfile =
      (await Teacher.findOne({ userId: user._id })) ||
      (await Teacher.create({ userId: user._id, bio: "", qualifications: [], experience: "" }));

    const response = {
      status: "success",
      message: "Teacher account created",
      teacher: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        profileId: teacherProfile?._id,
      },
    };

    // In dev, return temp password so admin can share it securely.
    // In production, DO NOT return passwords; notify teacher via email/SMS/portal.
    if (process.env.NODE_ENV !== "production") {
      response.tempPassword = password;
    }

    return res.status(201).json(response);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/teachers/me
 * Get logged-in teacher’s profile
 */
export const getTeacherProfile = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id }).populate("userId", "name email role mustChangePassword");
    if (!teacher) throw new ApiError(404, "Teacher profile not found");
    res.json({ success: true, data: teacher });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/teachers/dashboard
 * Fetch teacher’s stats
 */
export const getTeacherDashboard = async (req, res, next) => {
  try {
    const teacher = await Teacher.findOne({ userId: req.user.id });
    if (!teacher) throw new ApiError(404, "Teacher profile not found");

    const courses = await Course.find({ teacherId: teacher._id });
    const courseIds = courses.map((c) => c._id);

    const totalEnrollments = await Enrollment.countDocuments({ courseId: { $in: courseIds } });
    const totalAssignments = await Assignment.countDocuments({ teacherId: teacher._id });
    const totalCaseStudies = await CaseStudy.countDocuments({ teacherId: teacher._id });
    const totalCertificates = await Certificate.countDocuments({ issuedBy: teacher._id });

    res.json({
      success: true,
      data: {
        totalCourses: courses.length,
        totalAssignments,
        totalCaseStudies,
        totalEnrollments,
        totalCertificates,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/teachers/me
 * Update own teacher profile (bio, qualifications, experience)
 * Body: { bio?: string, qualifications?: array|string, experience?: string }
 */
export const updateTeacherProfile = async (req, res, next) => {
  try {
    const update = {};
    if (req.body.bio !== undefined) update.bio = req.body.bio;
    if (req.body.experience !== undefined) update.experience = req.body.experience;

    // Allow qualifications to be array or csv string
    if (req.body.qualifications !== undefined) {
      if (Array.isArray(req.body.qualifications)) {
        update.qualifications = req.body.qualifications;
      } else if (typeof req.body.qualifications === "string") {
        update.qualifications = req.body.qualifications
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      }
    }

    const teacher = await Teacher.findOneAndUpdate(
      { userId: req.user.id },
      update,
      { new: true }
    );

    if (!teacher) throw new ApiError(404, "Teacher profile not found");
    res.json({ success: true, data: teacher });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/v1/teachers/me/password
 * Change password (requires oldPassword, newPassword)
 */
export const teacherChangePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword || newPassword.length < 8) {
      throw new ApiError(400, "Old and new password (min 8 chars) are required");
    }

    const user = await User.findById(req.user.id).select("+passwordHash");
    if (!user || user.role !== "teacher") throw new ApiError(403, "Unauthorized");

    const ok = await bcrypt.compare(oldPassword, user.passwordHash || "");
    if (!ok) throw new ApiError(400, "Old password is incorrect");

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.mustChangePassword = false;
    user.passwordChangedAt = new Date();
    await user.save();

    res.json({ status: "success", message: "Password updated" });
  } catch (err) {
    next(err);
  }
};
