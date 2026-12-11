import "dotenv/config";

// Parse the configured port or use the default.
const port: number = Number(process.env.PORT ?? 3000);

if (Number.isNaN(port) || port < 1 || port > 65535) {
  console.error("Invalid PORT configuration setting");
  process.exit(1);
}

export const PORT = port;

// Validate the configured application environment.
const allowedEnvironments: string[] = ["development", "production", "test"] as const;

const appEnvironment = process.env.NODE_ENV;

if (
  !appEnvironment ||
  !allowedEnvironments.includes(appEnvironment)
) {
  console.error("Invalid NODE_ENV configuration setting");
  process.exit(1);
}

export const NODE_ENV = appEnvironment;
