import assert from "node:assert/strict";
import { after, test } from "node:test";
import request from "supertest";

// Empty keys stop a local .env from calling Stripe or Gemini. Nothing here reaches the database.
Object.assign(process.env, {
  MONGODB_URI: "mongodb://127.0.0.1:1/?serverSelectionTimeoutMS=500",
  CLIENT_URL: "http://localhost:3000",
  STRIPE_SECRET_KEY: "",
  GEMINI_API_KEY: "",
});
const { default: app } = await import("../src/app.js");
const { client } = await import("../src/config/db.js");
after(() => client.close());

const ask = (messages) => request(app).post("/chat").send({ messages });

test("the API answers and allows the client's origin", async () => {
  const res = await request(app).get("/").expect(200);
  assert.equal(res.headers["access-control-allow-origin"], "http://localhost:3000");
});

test("an unknown address returns 404", () => request(app).get("/nothing").expect(404));

test("private routes need a token", async () => {
  await request(app).get("/funds").expect(401);
  await request(app).post("/funds/checkout").send({ amount: 500 }).expect(401);
  await request(app).get("/users").set("Authorization", "Bearer not-a-token").expect(401);
});

test("chat refuses a conversation that does not end with a question", async () => {
  await ask([]).expect(400);
  await ask([{ role: "user", text: "   " }]).expect(400);
  await ask([
    { role: "user", text: "Who can donate?" },
    { role: "assistant", text: "Most healthy adults." },
  ]).expect(400);
});

test("chat explains itself when no Gemini key is set", async () => {
  const res = await ask([{ role: "user", text: "Who can donate?" }]).expect(503);
  assert.match(res.body.message, /not set up/);
});
