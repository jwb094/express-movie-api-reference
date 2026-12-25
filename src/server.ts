import "dotenv/config";
import { NODE_ENV, PORT } from "./config/env.js";
import { connectDatabase } from "./config/database.js";
import app from "./app.js";

console.log(`Current environment: ${NODE_ENV}`);

// Start the application after connecting to PostgreSQL.
async function startServer(): Promise<void> {
  await connectDatabase();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();