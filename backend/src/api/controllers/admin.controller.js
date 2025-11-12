import { UserRepo } from "../../repositories/user.repository.js";
import Teacher from "../../models/teacher.model.js";
import ApiError from "../../utils/ApiError.js";

/**
 * PATCH /api/admin/users/:userId/role
 * Body: { role: "student" | "teacher" | "admin" }
 */
export const setUserRole = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!["student", "teacher", "admin"].includes(role)) {
      throw new ApiError(400, "Invalid role");
    }

    // Fetch user
    const user = await UserRepo.findById(userId);
    if (!user) throw new ApiError(404, "User not found");

    // If admin assigns 'teacher' role, ensure a Teacher profile exists
    if (role === "teacher") {
      let teacherProfile = await Teacher.findOne({ userId: user._id });

      if (!teacherProfile) {
        teacherProfile = await Teacher.create({
          userId: user._id,
          bio: user.bio || "",
          qualifications: [],
          experience: "",
          status: "approved",
          createdByAdmin: true,
        });
      }

      // Link teacher profile back to user
      user.teacherProfile = teacherProfile._id;
    } else {
      // If demoted from teacher to student/admin, unlink teacher profile
      user.teacherProfile = null;
    }

    user.role = role;
    await user.save();

    res.json({
      success: true,
      message: `Role updated to '${role}'`,
      data: user,
    });
  } catch (err) {
    next(err);
  }
};
