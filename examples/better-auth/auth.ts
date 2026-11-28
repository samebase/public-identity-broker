// Read only by Better Auth's CLI (`pnpm run generate`): it compares the options with an empty
// database and writes the SQL of the missing tables.
import { DatabaseSync } from "node:sqlite";
import { betterAuth } from "better-auth";
import { authOptions } from "./src/worker.ts";

export const auth = betterAuth({
  ...authOptions("https://app.example.com"),
  database: new DatabaseSync(":memory:"),
});
