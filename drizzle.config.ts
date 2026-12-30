import { defineConfig } from "drizzle-kit";
import { config } from "dotenv";

// Load Next.js .env.local first, then fall back to .env
config({ path: ".env.local" });
config({ path: ".env" });

const url =
  process.env.NEXT_DRIZZLE_DATABASE_URL ||
  process.env.DATABASE_URL;

if (!url) {
  throw new Error(
    "Missing database URL. Set NEXT_DRIZZLE_DATABASE_URL (or DATABASE_URL) in .env.local or .env."
  );
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./db/migrations",
  dbCredentials: { url },
});