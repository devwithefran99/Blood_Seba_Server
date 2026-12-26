import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";

const app = express();

app.use(cors({ origin: env.clientUrl }));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "FatickChari Blood-Seba API is running" });
});

app.use(notFound);
app.use(errorHandler);

export default app;
