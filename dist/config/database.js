import { Pool } from "pg";
import { DATABASE_URL } from "./env.js";
// Create a reusable PostgreSQL connection pool.
export const pool = new Pool({
    connectionString: DATABASE_URL,
});
// Test the PostgreSQL database connection.
export async function connectDatabase() {
    try {
        const result = await pool.query("SELECT NOW()");
        console.log("PostgreSQL database connected successfully.");
        console.log("Database server time:", result.rows[0].now);
    }
    catch (error) {
        console.error("Failed to connect to PostgreSQL:", error);
        process.exit(1);
    }
}
