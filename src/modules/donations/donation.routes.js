import { Router } from "express";
import { ROLES } from "../../constants/user.js";
import { allowRoles, requireActive } from "../../middlewares/authorize.js";
import { verifyToken } from "../../middlewares/verifyToken.js";
import { canChangeStatus, canManage } from "./donation.access.js";
import * as controller from "./donation.controller.js";

const router = Router();

router.get("/pending", controller.listPending);

router.use(verifyToken);

router.get("/", requireActive, allowRoles(ROLES.ADMIN, ROLES.VOLUNTEER), controller.listAll);
router.post("/", requireActive, controller.create);
router.get("/mine", controller.listMine);
router.get("/:id", controller.getOne);
router.put("/:id", requireActive, canManage, controller.update);
router.delete("/:id", requireActive, canManage, controller.remove);
router.patch("/:id/donate", requireActive, controller.donate);
router.patch("/:id/status", requireActive, canChangeStatus, controller.changeStatus);

export default router;
