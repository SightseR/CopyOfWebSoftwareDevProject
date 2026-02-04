// backend/src/models/user.model.js
import pool from "../db.js";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 12;

export async function createUser({ email, password, name }) {
  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  const res = await pool.query(
    `INSERT INTO users (email, password_hash, name)
     VALUES ($1, $2, $3)
     RETURNING id, email, name, created_at`,
    [email.toLowerCase(), hashed, name]
  );
  return res.rows[0];
}

export async function findUserByEmail(email) {
  const res = await pool.query(`SELECT * FROM users WHERE email = $1`, [
    email.toLowerCase(),
  ]);
  return res.rows[0] || null;
}

export async function comparePassword(plain, hash) {
  return await bcrypt.compare(plain, hash);
}