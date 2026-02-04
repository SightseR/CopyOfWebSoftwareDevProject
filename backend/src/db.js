// backend/src/db.js
import pkg from "pg";
const { Pool } = pkg;
import dotenv from "dotenv";

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL, // or fallback to individual vars
  // Optional fallback:
  host: process.env.PGHOST || "db",
  user: process.env.PGUSER || "postgres",
  password: process.env.PGPASSWORD || "postgres",
  database: process.env.PGDATABASE || "webcodex",
  port: process.env.PGPORT || 5432,
  connectionTimeoutMillis: 2000,
  idleTimeoutMillis: 30000,
});

export default pool;
