import { MongoClient } from "mongodb";
import { env } from "./env.js";

// The driver connects on the first query and reuses the pool afterwards,
// so a warm serverless instance does not open a new connection per request.
export const client = new MongoClient(env.mongoUri, { maxPoolSize: 10 });

export const db = client.db(env.dbName);

export const collections = {
  // Better Auth on the client app creates and owns this collection.
  users: db.collection("user"),
  donations: db.collection("donations"),
  funds: db.collection("funds"),
  messages: db.collection("messages"),
};
