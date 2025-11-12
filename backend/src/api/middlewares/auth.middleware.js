import ApiError from "../../utils/ApiError.js";
import { verifyAccessToken } from "../../utils/token.js";

export default function auth(req, _res, next) {
  const [type, token] = (req.headers.authorization || "").split(" ");
  if (type !== "Bearer" || !token)
    return next(new ApiError(401, "Missing or invalid authorization header"));

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    next(new ApiError(401, "Invalid or expired token"));
  }
}
