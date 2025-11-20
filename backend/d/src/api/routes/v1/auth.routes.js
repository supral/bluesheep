import { Router } from "express";
import {
  // Google
  googleOneTap,
  googleOAuthInit,
  googleOAuthCallback,
  // Local (email + password)
  registerStudent,
  verifyEmail,
  login,
  verifyMfa,
  // Tokens (keep only if implemented)
  refreshAccessToken,
} from "../../controllers/auth.controller.js";

const router = Router();

// ===== GOOGLE AUTH =====

// One Tap (frontend sends Google ID token / credential in req.body.credential)
router.post("/google/one-tap", googleOneTap);

// Optional: classic Google OAuth redirect flow
router.get("/google", googleOAuthInit);
router.get("/google/callback", googleOAuthCallback);

// ===== LOCAL AUTH (EMAIL + PASSWORD) =====

// Register student (sends email verification link)
router.post("/register", registerStudent);

// Verify email via link
router.get("/verify-email", verifyEmail);

// Login with email + password (may respond { status: "mfa_required" })
router.post("/login", login);

// Verify 6-digit MFA code (sent to email)
router.post("/mfa/verify", verifyMfa);

// ===== TOKENS (OPTIONAL) =====
// If you implemented refresh token logic in your controller, keep this.
// Otherwise, remove the import and this route.
router.post("/refresh-token", refreshAccessToken);

export default router;
