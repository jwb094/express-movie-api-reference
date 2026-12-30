import "dotenv/config";
import { NODE_ENV, PORT } from "./config/env.js";
import { connectDatabase, pool } from "./config/database.js";
import app from "./app.js";
import type { Server } from "node:http";

console.log(`Current environment: ${NODE_ENV}`);

function registerShutdownHandlers(server: Server): void {
  let shutdownPromise: Promise<void> | undefined;

  const shutdown = (signal: NodeJS.Signals): void => {
    if (shutdownPromise) {
      return;
    }

    console.log(`${signal} received. Shutting down gracefully...`);

    shutdownPromise = new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    })
      .finally(() => pool.end())
      .then(() => {
        console.log("HTTP server and PostgreSQL pool closed.");
      })
      .catch((error: unknown) => {
        console.error("Failed to shut down gracefully:", error);
        process.exitCode = 1;
      });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

// Start the application after connecting to PostgreSQL.
async function startServer(): Promise<void> {
  await connectDatabase();

  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  registerShutdownHandlers(server);
}

startServer();
