import { UserRepo } from "../repositories/user.repository.js";
import ApiError from "../utils/ApiError.js";
import { signAccessToken, signRefreshToken } from "../utils/token.js";

/**
 * Creates or updates a user from Google profile.
 * Requires email_verified === true.
 * Default role = "student". Admins can change role later.
 */
export const AuthService = {
  async signInWithGoogle(googleProfile) {
    const {
      sub: googleId,
      email,
      email_verified: emailVerified,
      name,
      picture,
    } = googleProfile || {};

    if (!email) throw new ApiError(400, "Google did not return an email.");
    if (!emailVerified) throw new ApiError(403, "Email is not verified with Google.");

    let user = await UserRepo.findByEmail(email);

    if (!user) {
      user = await UserRepo.create({
        name: name || email.split("@")[0],
        email,
        emailVerified: true,
        provider: "google",
        googleId,
        role: "student",
        avatar: picture,
        status: "active",
      });
    } else {
      // Update linkage/metadata if missing
      const updates = {};
      if (!user.googleId) updates.googleId = googleId;
      if (!user.emailVerified && emailVerified) updates.emailVerified = true;
      if (!user.avatar && picture) updates.avatar = picture;
      if (Object.keys(updates).length) {
        user = await UserRepo.updateById(user.id, updates);
      }
      if (user.status !== "active") throw new ApiError(403, "Account is not active.");
    }

    const accessToken = signAccessToken(user.id, user.role);
    const refreshToken = signRefreshToken(user.id, user.role);

    return { user, accessToken, refreshToken };
  },
};
