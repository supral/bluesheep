import bcrypt from "bcryptjs";
import crypto from "crypto";
import { OAuth2Client } from "google-auth-library";
import User from "../../models/user.model.js";
import asyncHandler from "../../utils/asyncHandler.js";
import { generateAuthTokens, verifyRefreshToken } from "../../utils/token.js";
import { sendMail } from "../../utils/mailer.js";
import { env } from "../../config/env.js"; // 👈 use centralized env config

// One Tap verifier (ID token sent from client)
const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);

// Classic OAuth client (server-side redirect flow)
const oauthClient = new OAuth2Client({
  clientId: env.GOOGLE_CLIENT_ID,
  clientSecret: env.GOOGLE_CLIENT_SECRET,
  redirectUri: env.GOOGLE_REDIRECT_URI, // e.g. http://api.blueesheep.cloud-ip.cc/api/v1/auth/google/callback in prod
});

/** Build login response */
const buildLoginResponse = (user) => {
  const { accessToken, refreshToken } = generateAuthTokens(user);
  return {
    status: "success",
    accessToken,
    refreshToken,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

/** Issue OTP via email (for MFA/verification) */
const issueEmailOTP = async (user, reason = "Sign-in verification code") => {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  user.mfaCode = code;
  user.mfaExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 min
  await user.save();

  await sendMail({
    to: user.email,
    subject: `${reason} - ${code}`,
    html: `<p>Your verification code is <b>${code}</b>. It expires in 10 minutes.</p>`,
  });
};

/** Register a new student */
export const registerStudent = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const emailRegex = /^[\w-.]+@[\w-]+\.[a-zA-Z]{2,}$/;

  if (!name || !email || !password) {
    return res.status(400).json({
      status: "fail",
      message: "Name, email, and password are required.",
    });
  }

  if (!emailRegex.test(email)) {
    return res
      .status(400)
      .json({ status: "fail", message: "Invalid email format." });
  }

  const exists = await User.findOne({ email });
  if (exists) {
    return res
      .status(400)
      .json({ status: "fail", message: "User already exists." });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);

  await User.create({
    name,
    email,
    role: "student",
    provider: "local",
    passwordHash,
    isEmailVerified: false,
    emailVerificationToken: token,
    emailVerificationExpires: expires,
  });

  // ✅ Use API_BASE_URL from env so it works on server (api.blueesheep.cloud-ip.cc)
  const baseUrl = env.API_BASE_URL;
  const verifyUrl = `${baseUrl}/api/v1/auth/verify-email?token=${token}`;

  await sendMail({
    to: email,
    subject: "Verify your email",
    html: `<p>Hi ${name},</p><p>Click to verify your email:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p>`,
  });

  res.status(201).json({
    status: "success",
    message: "Registered successfully. Please verify your email.",
  });
});

/** Verify email token */
export const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.query;
  const user = await User.findOne({
    emailVerificationToken: token,
    emailVerificationExpires: { $gt: new Date() },
  });

  if (!user) {
    return res
      .status(400)
      .json({ status: "fail", message: "Invalid or expired token." });
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save();

  res.json({ status: "success", message: "Email verified successfully." });
});

/** Login (email + password) */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const emailRegex = /^[\w-.]+@[\w-]+\.[a-zA-Z]{2,}$/;

  if (!email || !password) {
    return res
      .status(400)
      .json({ status: "fail", message: "Email and password required." });
  }

  if (!emailRegex.test(email)) {
    return res
      .status(400)
      .json({ status: "fail", message: "Invalid email format." });
  }

  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !user.passwordHash) {
    return res
      .status(400)
      .json({ status: "fail", message: "Invalid credentials." });
  }

  if (!user.isEmailVerified) {
    return res.status(403).json({
      status: "fail",
      message: "Please verify your email first.",
    });
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res
      .status(400)
      .json({ status: "fail", message: "Invalid credentials." });
  }

  user.lastLoginAt = new Date();
  user.lastLoginIp = req.ip;
  await user.save();

  if (user.mfaEnabled) {
    await issueEmailOTP(user, "Your LMS login code");
    return res.json({
      status: "mfa_required",
      message: "Check your email for the 6-digit code.",
    });
  }

  res.json(buildLoginResponse(user));
});

/** Verify MFA (email OTP) */
export const verifyMfa = asyncHandler(async (req, res) => {
  const { email, code } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return res
      .status(400)
      .json({ status: "fail", message: "User not found." });
  }

  if (!user.mfaCode || !user.mfaExpiresAt || user.mfaExpiresAt < new Date()) {
    return res.status(400).json({
      status: "fail",
      message: "Code expired or not requested.",
    });
  }

  if (user.mfaCode !== String(code)) {
    return res
      .status(400)
      .json({ status: "fail", message: "Invalid code." });
  }

  user.mfaCode = undefined;
  user.mfaExpiresAt = undefined;
  user.lastLoginAt = new Date();
  user.lastLoginIp = req.ip;
  await user.save();

  res.json(buildLoginResponse(user));
});

/** Google One Tap login (ID token POST from client) */
export const googleOneTap = asyncHandler(async (req, res) => {
  const { credential } = req.body;
  if (!credential) {
    return res
      .status(400)
      .json({ status: "fail", message: "Missing Google credential." });
  }

  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  const { email, name, sub: googleId } = payload || {};
  if (!email) {
    return res
      .status(400)
      .json({ status: "fail", message: "Google payload missing email." });
  }

  let user = await User.findOne({ email });
  const isNew = !user;

  if (!user) {
    user = await User.create({
      name: name || email.split("@")[0],
      email,
      provider: "google",
      googleId,
      isEmailVerified: true,
      role: "student",
    });
  }

  if (isNew || user.mfaEnabled) {
    await issueEmailOTP(
      user,
      isNew ? "Welcome! Confirm your sign-in" : "Your LMS sign-in code"
    );
    return res.json({
      status: "mfa_required",
      message: "Check your email for the 6-digit code.",
    });
  }

  user.lastLoginAt = new Date();
  user.lastLoginIp = req.ip;
  await user.save();

  res.json(buildLoginResponse(user));
});

/** Classic Google OAuth — INIT: redirect to consent screen */
export const googleOAuthInit = asyncHandler(async (req, res) => {
  const scopes = ["openid", "email", "profile"];
  const url = oauthClient.generateAuthUrl({
    access_type: "offline", // to receive refresh_token (first consent)
    prompt: "consent", // force consent to ensure refresh token
    scope: scopes,
  });
  return res.redirect(url);
});

/** Classic Google OAuth — CALLBACK: exchange code -> tokens -> user */
export const googleOAuthCallback = asyncHandler(async (req, res) => {
  const { code } = req.query;
  if (!code) {
    return res
      .status(400)
      .json({ status: "fail", message: "Missing OAuth code." });
  }

  // Exchange authorization code for tokens
  const { tokens } = await oauthClient.getToken(code);
  await oauthClient.setCredentials(tokens);

  // Extract identity from ID token
  const ticket = await oauthClient.verifyIdToken({
    idToken: tokens.id_token,
    audience: env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  const { email, name, sub: googleId } = payload || {};
  if (!email) {
    return res
      .status(400)
      .json({ status: "fail", message: "Google payload missing email." });
  }

  let user = await User.findOne({ email });
  const isNew = !user;

  if (!user) {
    user = await User.create({
      name: name || email.split("@")[0],
      email,
      provider: "google",
      googleId,
      isEmailVerified: true,
      role: "student",
    });
  } else {
    user.lastLoginAt = new Date();
    user.lastLoginIp = req.ip;
    await user.save();
  }

  // (Optional) MFA on first-time or if enabled
  if (isNew || user.mfaEnabled) {
    await issueEmailOTP(
      user,
      isNew ? "Welcome! Confirm your sign-in" : "Your LMS sign-in code"
    );
    return res.json({
      status: "mfa_required",
      message: "Check your email for the 6-digit code.",
    });
  }

  // Send tokens for your app session
  return res.json(buildLoginResponse(user));
});

/** Refresh Access Token (using refresh token) */
export const refreshAccessToken = asyncHandler(async (req, res) => {
  // Accept from body, cookie, or header
  const refreshToken =
    req.body?.refreshToken ||
    req.cookies?.refreshToken ||
    req.headers["x-refresh-token"];

  if (!refreshToken) {
    return res
      .status(400)
      .json({ status: "fail", message: "Missing refresh token." });
  }

  // verifyRefreshToken should throw on invalid/expired
  const payload = await verifyRefreshToken(refreshToken); // { sub: userId, ... }
  if (!payload?.sub) {
    return res
      .status(401)
      .json({ status: "fail", message: "Invalid token payload." });
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    return res
      .status(401)
      .json({ status: "fail", message: "User not found." });
  }

  // Issue fresh tokens
  const data = buildLoginResponse(user);
  return res.json(data);
});
