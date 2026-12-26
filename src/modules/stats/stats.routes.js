import { Router } from "express";
import { z } from "zod";
import { ROLES } from "../../constants/user.js";
import { allowRoles, requireActive } from "../../middlewares/authorize.js";
import { verifyToken } from "../../middlewares/verifyToken.js";
import { getRequestTrend, getTotals } from "./stats.service.js";

const range = z.enum(["daily", "weekly", "monthly"]).catch("daily");

const router = Router();

router.use(verifyToken, requireActive, allowRoles(ROLES.ADMIN, ROLES.VOLUNTEER));

router.get("/", async (req, res) => {
  res.json(await getTotals());
});

router.get("/requests", async (req, res) => {
  res.json(await getRequestTrend(range.parse(req.query.range)));
});

export default router;
