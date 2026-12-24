import "dotenv/config";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";
 
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set in .env");
}
 
// Neon serverless driver — works in Node.js, serverless functions,
// and edge runtimes. Faster than pg Pool for short-lived connections.
const sql = neon(process.env.DATABASE_URL);
 
export const db = drizzle(sql, { schema });
 