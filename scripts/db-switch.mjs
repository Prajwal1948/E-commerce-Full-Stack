import fs from "node:fs";
import path from "node:path";

const envPath = path.resolve(process.cwd(), ".env");
const schemaPath = path.resolve(process.cwd(), "prisma", "schema.prisma");

function getDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, "utf-8");
    const match = content.match(/^DATABASE_URL\s*=\s*["']?([^"'\r\n]+)["']?/m);
    if (match) return match[1];
  }
  return "file:./dev.db";
}

const dbUrl = getDatabaseUrl();
const targetProvider = dbUrl.startsWith("postgres") ? "postgresql" : "sqlite";

const schema = fs.readFileSync(schemaPath, "utf-8");
const updated = schema.replace(
  /provider\s*=\s*"(sqlite|postgresql)"/,
  `provider = "${targetProvider}"`
);

if (schema !== updated) {
  fs.writeFileSync(schemaPath, updated, "utf-8");
  console.log(`[db-switch] Prisma provider set to "${targetProvider}" based on DATABASE_URL.`);
} else {
  console.log(`[db-switch] Prisma provider already "${targetProvider}".`);
}
