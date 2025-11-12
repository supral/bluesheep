import bcrypt from "bcryptjs";
import User from "../api/models/user.model.js";

export const seedAdmin = async () => {
  const exists = await User.findOne({ role: "admin" });
  if (exists) return console.log("[seed] Admin already exists:", exists.email);

  const passwordHash = await bcrypt.hash("Admin@123", 12);
  await User.create({
    name: "System Admin",
    email: "admin@bluesheep.com",
    role: "admin",
    provider: "local",
    passwordHash,
    isEmailVerified: true,
  });

  console.log("[seed] Admin created with email: admin@bluesheep.com / password: Admin@123");
};
