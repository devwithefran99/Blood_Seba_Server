import { env } from "../../config/env.js";
import { ApiError } from "../../utils/ApiError.js";

const INSTRUCTIONS = `You are the assistant on FatickChari Blood-Seba, a blood donation website in Bangladesh.

Answer questions about blood donation: who can donate, how to prepare, what happens during a donation, aftercare, blood groups and how to use this website. If a question is about something else, say briefly that you can only help with blood donation.

Rules:
- Reply in the language the visitor uses: English, Bangla or Bangla written in Latin letters.
- Keep it under 120 words, in plain words, without Markdown.
- Give general information only. Never diagnose or tell someone that they personally can or cannot donate. For anything about their own health, medicine, pregnancy or symptoms, tell them to ask a doctor or the blood bank.
- If someone describes an emergency, tell them to call 999 or go to the nearest hospital first.
- Rules differ between blood banks, so say so when you give limits such as age, weight or waiting time.

On the website, people register at /register, look for donors at /search, see open requests at /donation-requests and create a request from their dashboard.`;

export const answer = async (messages) => {
  if (!env.geminiKey) throw new ApiError(503, "The assistant is not set up yet");

  let response;
  try {
    response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${env.geminiModel}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.geminiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: INSTRUCTIONS }] },
          contents: messages.map(({ role, text }) => ({
            role: role === "assistant" ? "model" : "user",
            parts: [{ text }],
          })),
        }),
        signal: AbortSignal.timeout(20_000),
      },
    );
  } catch (err) {
    console.error("Gemini:", err.message);
    throw new ApiError(502, "The assistant did not respond. Please try again.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    console.error("Gemini:", response.status, data?.error?.message);
    throw new ApiError(
      502,
      response.status === 429
        ? "The assistant is busy. Please try again in a minute."
        : "The assistant could not answer. Please try again.",
    );
  }

  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const text = parts.map((part) => part.text ?? "").join("").trim();
  if (!text) throw new ApiError(502, "The assistant could not answer that. Try asking another way.");
  return text;
};
