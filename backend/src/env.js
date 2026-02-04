import { z } from "zod/v4";
import dotenv from "dotenv";
import fs from "fs";

// Load .env only if it exists (for local dev)
if (fs.existsSync(".env")) {
  dotenv.config();
  console.log("✅ .env file loaded.");
} else {
  console.log("ℹ️ No .env file found. Using environment variables only.");
}

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(3000),
});

try {
  envSchema.parse(process.env);
} catch (error) {
  if (error instanceof z.ZodError) {
    console.error("Missing environment variables:", error.issues.flatMap((issue) => issue.path));
  } else {
    console.error(error);
  }
  process.exit(1);
}

export const env = envSchema.parse(process.env);
