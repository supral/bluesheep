import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

/**
 *  Create an access token — short-lived (default 15 minutes)
 *  Used for API authorization headers
 */
export const signAccessToken = (userId, role) => {
  try {
    return jwt.sign(
      { role },
      env.JWT_ACCESS_SECRET,
      {
        subject: String(userId),
        expiresIn: env.JWT_ACCESS_EXPIRES_IN || "15m", // customizable in .env
      }
    );
  } catch (err) {
    console.error("Error signing access token:", err.message);
    throw new Error("Failed to sign access token");
  }
};

/**
 *  Create a refresh token — long-lived (default 30 days)
 *  Used to get new access tokens when they expire
 */
export const signRefreshToken = (userId, role) => {
  try {
    return jwt.sign(
      { role },
      env.JWT_REFRESH_SECRET,
      {
        subject: String(userId),
        expiresIn: env.JWT_REFRESH_EXPIRES_IN || "30d",
      }
    );
  } catch (err) {
    console.error("Error signing refresh token:", err.message);
    throw new Error("Failed to sign refresh token");
  }
};

/**
 *  Verify Access Token
 *  Throws jwt.JsonWebTokenError / TokenExpiredError if invalid or expired
 */
export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, env.JWT_ACCESS_SECRET);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw new Error("Access token expired");
    }
    throw new Error("Invalid access token");
  }
};

/**
 *  Verify Refresh Token
 *  Throws jwt.JsonWebTokenError / TokenExpiredError if invalid or expired
 */
export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, env.JWT_REFRESH_SECRET);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw new Error("Refresh token expired");
    }
    throw new Error("Invalid refresh token");
  }
};

/**
 *  Generate both tokens at once
 *  Returns { accessToken, refreshToken }
 */
export const generateAuthTokens = (user) => {
  const accessToken = signAccessToken(user._id, user.role);
  const refreshToken = signRefreshToken(user._id, user.role);
  return { accessToken, refreshToken };
};
