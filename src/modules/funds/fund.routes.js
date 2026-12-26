import { Router } from "express";
import { z } from "zod";
import { verifyToken } from "../../middlewares/verifyToken.js";
import { confirmCheckout, listFunds, startCheckout } from "./fund.service.js";

const listQuery = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  limit: z.coerce.number().int().min(1).max(50).catch(10),
});

const checkoutBody = z.object({
  amount: z
    .number({ error: "Enter an amount" })
    .int("Enter a whole number of taka")
    .min(100, "The smallest amount is 100 taka")
    .max(500_000, "The largest amount is 500,000 taka"),
});

const confirmBody = z.object({
  sessionId: z.string().regex(/^cs_\w+$/, "That is not a valid payment"),
});

const router = Router();

router.use(verifyToken);

router.get("/", async (req, res) => {
  res.json(await listFunds(listQuery.parse(req.query)));
});

router.post("/checkout", async (req, res) => {
  const { amount } = checkoutBody.parse(req.body);
  res.status(201).json({ url: await startCheckout(amount, req.user) });
});

router.post("/confirm", async (req, res) => {
  await confirmCheckout(confirmBody.parse(req.body).sessionId, req.user);
  res.json({ message: "Payment recorded" });
});

export default router;
