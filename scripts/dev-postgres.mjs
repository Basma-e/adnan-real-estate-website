import fs from "node:fs";
import path from "node:path";
import EmbeddedPostgres from "embedded-postgres";

const databaseDir = path.join(process.env.LOCALAPPDATA || process.cwd(), "adnan-realty-pg");
fs.mkdirSync(databaseDir, { recursive: true });

const postgres = new EmbeddedPostgres({
  databaseDir,
  user: "postgres",
  password: "postgres",
  port: 5432,
  persistent: true,
  initdbFlags: ["--encoding=UTF8", "--locale=C"],
});

if (!fs.existsSync(path.join(databaseDir, "PG_VERSION"))) {
  await postgres.initialise();
}

await postgres.start();

try {
  await postgres.createDatabase("adnan_realty");
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  if (!/already exists/i.test(message)) {
    console.error(message);
    process.exit(1);
  }
}

console.log("Postgres listening on localhost:5432 database adnan_realty");

await new Promise(() => {});
