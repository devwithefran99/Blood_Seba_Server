import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError.js";

export const notFound = (req, res) => {
  res.status(404).json({ message: `No route for ${req.method} ${req.path}` });
};

// Express recognises an error handler by its four arguments.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({ message: err.issues[0].message });
  }
  if (err instanceof ApiError) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body is not valid JSON" });
  }

  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server" });
};
