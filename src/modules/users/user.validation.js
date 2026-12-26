import { z } from "zod";
import { ROLES, USER_STATUS } from "../../constants/user.js";

const statuses = Object.values(USER_STATUS);

export const listQuery = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  limit: z.coerce.number().int().min(1).max(50).catch(10),
  status: z.enum(statuses).optional().catch(undefined),
});

export const roleBody = z.object({
  role: z.enum([ROLES.VOLUNTEER, ROLES.ADMIN], { error: "That is not a valid role" }),
});

export const statusBody = z.object({
  status: z.enum(statuses, { error: "That is not a valid status" }),
});
