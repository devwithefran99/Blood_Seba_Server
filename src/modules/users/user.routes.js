import { Router } from "express";
import { ROLES } from "../../constants/user.js";
import { allowRoles, requireActive } from "../../middlewares/authorize.js";
import { verifyToken } from "../../middlewares/verifyToken.js";
import * as controller from "./user.controller.js";

const router = Router();

router.use(verifyToken);

router.get("/me", controller.getMe);

router.use(requireActive, allowRoles(ROLES.ADMIN));

router.get("/", controller.list);
router.patch("/:id/role", controller.notSelf, controller.changeRole);
router.patch("/:id/status", controller.notSelf, controller.changeStatus);

export default router;
