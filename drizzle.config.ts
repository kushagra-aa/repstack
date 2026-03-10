import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/models/index.ts",
  out: "./drizzle",
  dialect: "sqlite",
  driver: "expo",
});
