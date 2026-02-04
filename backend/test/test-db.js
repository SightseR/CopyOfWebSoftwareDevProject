import pkg from "pg";
const { Pool } = pkg;

const pool = new Pool({
  host: "localhost",
  port: 5432,
  user: "postgres",
  password: "<your_postgres_password>",
  database: "webcodex",
});

pool.connect()
  .then(client => {
    console.log("✅ PostgreSQL connected!");
    client.release();
    process.exit(0);
  })
  .catch(err => {
    console.error("❌ PostgreSQL connection failed:", err);
    process.exit(1);
  });
