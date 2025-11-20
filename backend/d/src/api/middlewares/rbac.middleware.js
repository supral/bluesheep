import ApiError from "../../utils/ApiError.js";
export const permit = (...roles) => (req, _res, next) => {
  const role = req.user?.role;
  if (!role || !roles.includes(role)) return next(new ApiError(403, "Forbidden"));
  next();
};
