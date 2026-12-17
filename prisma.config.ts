import "dotenv/config";
import { defineConfig, env } from "prisma/config";

function directUrl() {
  const explicit = process.env.DATABASE_URL_UNPOOLED || process.env.POSTGRES_URL_NON_POOLING;
  if (explicit) return explicit;
  const pooled = env("DATABASE_URL");
  // Neon's direct host is the pooled host without "-pooler".
  return pooled.replace(/-pooler\./, ".");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Migrations use Neon's direct connection, not the pooler: the migration lock can
    // get stuck behind the pooler. The app itself still uses DATABASE_URL as is.
    url: directUrl(),
  },
});
