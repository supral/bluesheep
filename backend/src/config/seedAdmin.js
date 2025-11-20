import bcrypt from "bcryptjs";
import User from "../api/models/user.model.js";

export const seedAdmin = async () => {
  const exists = await User.findOne({ role: "admin" });
  if (exists) return console.log("[seed] Admin already exists:", exists.email);

  const passwordHash = await bcrypt.hash("Random@nepali", 12);
  await User.create({
    name: "System Admin",
    email: "admin@bluesheep.com.np",
    role: "admin",
    provider: "local",
    passwordHash,
    isEmailVerified: true,
  });

  console.log("[seed] Admin created with email: admin@bluesheep.com.np / password: Random@nepali");
};
