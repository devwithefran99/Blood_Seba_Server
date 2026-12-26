import { USER_STATUS } from "../constants/user.js";
import { ApiError } from "../utils/ApiError.js";

export const allowRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new ApiError(403, "You do not have permission to do this");
  }
  next();
};

export const requireActive = (req, res, next) => {
  if (req.user.status !== USER_STATUS.ACTIVE) {
    throw new ApiError(403, "Your account is blocked");
  }
  next();
};
