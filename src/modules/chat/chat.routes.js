import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { answer } from "./chat.service.js";

const chatBody = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        text: z.string().trim().min(1, "Write a question").max(2000, "That message is too long"),
      }),
    )
    .min(1, "Write a question")
    .max(12)
    .refine((messages) => messages[0]?.role === "user" && messages.at(-1)?.role === "user", {
      message: "Write a question",
    }),
});

// The chat is open to guests, so this protects the Gemini quota.
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "You have asked a lot of questions. Please try again in a few minutes." },
});

const router = Router();

router.post("/", limiter, async (req, res) => {
  res.json({ text: await answer(chatBody.parse(req.body).messages) });
});

export default router;
