import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";
import donationRoutes from "./modules/donations/donation.routes.js";
import donorRoutes from "./modules/donors/donor.routes.js";
import fundRoutes from "./modules/funds/fund.routes.js";
import messageRoutes from "./modules/messages/message.routes.js";
import statsRoutes from "./modules/stats/stats.routes.js";
import userRoutes from "./modules/users/user.routes.js";

const app = express();

app.use(cors({ origin: env.clientUrl }));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "FatickChari Blood-Seba API is running" });
});

app.use("/users", userRoutes);
app.use("/donations", donationRoutes);
app.use("/donors", donorRoutes);
app.use("/funds", fundRoutes);
app.use("/messages", messageRoutes);
app.use("/stats", statsRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
