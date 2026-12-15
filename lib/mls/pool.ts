import { Pool } from "pg";

// One small shared connection pool for the MLS® tables (plain SQL, no Prisma model needed at runtime).
const globalForPool = globalThis as unknown as { mlsPool?: Pool };

export const mlsPool =
  globalForPool.mlsPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 3,
    idleTimeoutMillis: 10_000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPool.mlsPool = mlsPool;
}
