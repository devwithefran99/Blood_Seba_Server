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
  port: Number(process.env.PORT) || 5000,
};
