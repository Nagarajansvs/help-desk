import "dotenv/config"; // loads .env, so this must be the first import
import app from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = process.env.PORT || 5050;

try {
  // Without CLIENT_URL, CORS would allow every website
  for (const name of ["JWT_SECRET", "CLIENT_URL"]) {
    if (!process.env[name]) {
      throw new Error(`${name} is missing. Add it to server/.env`);
    }
  }

  // Connect to the database first, then start accepting requests
  await connectDB();
  app.listen(PORT, (error) => {
    if (error) {
      console.error("Could not start the server:", error.message);
      process.exit(1);
    }
    console.log(`Server running on http://localhost:${PORT}`);
  });
} catch (error) {
  console.error("Could not start the server:", error.message);
  process.exit(1);
}
