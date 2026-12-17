import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Migrations use Neon's direct (unpooled) connection when it's available: the
    // migration lock can get stuck behind the connection pooler. The app itself still
    // uses DATABASE_URL.
    url:
      process.env.DATABASE_URL_UNPOOLED ||
      process.env.POSTGRES_URL_NON_POOLING ||
      env("DATABASE_URL"),
  },
});
