import { OAuth2Client } from "google-auth-library";
import { env } from "../config/env.js";

export const googleClient = new OAuth2Client({
  clientId: env.GOOGLE_CLIENT_ID,
  clientSecret: env.GOOGLE_CLIENT_SECRET,
  redirectUri: env.GOOGLE_REDIRECT_URI, // update in .env when server URL changes
});

// Verify One-Tap ID token sent from frontend
export async function verifyGoogleIdToken(idToken) {
  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: env.GOOGLE_CLIENT_ID,
  });
  return ticket.getPayload(); // { sub, email, email_verified, name, picture, ... }
}

// Classic OAuth "code" flow – exchange code for user info
export async function exchangeCodeForUser(code) {
  const { tokens } = await googleClient.getToken(code);

  const ticket = await googleClient.verifyIdToken({
    idToken: tokens.id_token,
    audience: env.GOOGLE_CLIENT_ID,
  });

  return ticket.getPayload();
}
