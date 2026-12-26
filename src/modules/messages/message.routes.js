import { Router } from "express";
import { z } from "zod";
import { collections } from "../../config/db.js";
import { text } from "../../utils/validation.js";

const messageBody = z.object({
  name: text("Name", 80),
  email: z.email("Enter a valid email").max(120),
  message: text("Message", 1000),
});

const router = Router();

router.post("/", async (req, res) => {
  await collections.messages.insertOne({ ...messageBody.parse(req.body), createdAt: new Date() });
  res.status(201).json({ message: "Message received" });
});

export default router;
