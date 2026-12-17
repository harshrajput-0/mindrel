import { Pool } from "pg";

if (!process.env.DATABASE_URL)
  console.warn(
    "DATABASE_URL is not set: add it to your env file (.env, or .env.local if there is no .env)",
  );

export const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// An idle connection can drop, for example when the compute scales to zero.
// Without a listener, the pool's error event stops the server.
pool.on("error", (error) => console.error("Postgres pool error:", error.message));
