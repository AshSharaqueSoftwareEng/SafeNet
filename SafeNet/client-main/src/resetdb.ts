import 'dotenv/config';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

async function reset() {
  await db.execute(`
    DROP TABLE IF EXISTS supervisor_students CASCADE;
    DROP TABLE IF EXISTS users CASCADE;
    DROP TABLE IF EXISTS organizations CASCADE;
  `);
  console.log("All tables dropped successfully!");
  await pool.end();
}

reset();
