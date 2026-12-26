import "dotenv/config";

const required = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
};

export const env = {
  mongoUri: required("MONGODB_URI"),
  dbName: process.env.DB_NAME || "fatickchari-blood-seba",
  clientUrl: required("CLIENT_URL").replace(/\/$/, ""),
  // Optional: without these two, funding and the chatbot answer with a clear message.
  stripeKey: process.env.STRIPE_SECRET_KEY,
  geminiKey: process.env.GEMINI_API_KEY,
  geminiModel: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  port: Number(process.env.PORT) || 5000,
};
