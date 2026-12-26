import app from "./app.js";
import { env } from "./config/env.js";

// Vercel imports the app and handles the port itself.
if (!process.env.VERCEL) {
  app.listen(env.port, () => {
    console.log(`API listening on http://localhost:${env.port}`);
  });
}

export default app;
