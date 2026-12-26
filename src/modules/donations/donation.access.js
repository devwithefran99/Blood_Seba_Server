import { ROLES } from "../../constants/user.js";
import { ApiError } from "../../utils/ApiError.js";
import { getDonation } from "./donation.service.js";

const load = (canUse) => async (req, res, next) => {
  const donation = await getDonation(req.params.id);
  if (!canUse(req.user, donation)) {
    throw new ApiError(403, "You do not have permission to do this");
  }
  req.donation = donation;
  next();
};

const isOwnerOrAdmin = (user, donation) =>
  user.role === ROLES.ADMIN || donation.requesterId === user.id;

/** Edit and delete: the person who made the request, or an admin. */
export const canManage = load(isOwnerOrAdmin);

/** Status changes: the same people, plus volunteers. */
export const canChangeStatus = load(
  (user, donation) => user.role === ROLES.VOLUNTEER || isOwnerOrAdmin(user, donation),
);
