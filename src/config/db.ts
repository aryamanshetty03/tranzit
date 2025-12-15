import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const connectionString =
  process.env.SUPABASE_DB_URL || process.env.DATABASE_URL;

const pool = connectionString
  ? new Pool({
      connectionString,
      ssl: connectionString?.includes("supabase.co")
        ? { rejectUnauthorized: false }
        : undefined,
    })
  : null;

export { pool };
