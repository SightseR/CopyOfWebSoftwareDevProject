// backend/src/controllers/auth.controller.js
import jwt from "jsonwebtoken";
import { createUser, findUserByEmail, comparePassword } from "../models/user.model.js";
import { z } from "zod";

const JWT_SECRET = process.env.JWT_SECRET || "super-secret-dev-key-change-in-prod";
const JWT_EXPIRES_IN = "7d";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export async function register(req, res) {
  try {
    const body = registerSchema.parse(req.body);
    const existing = await findUserByEmail(body.email);
    if (existing) {
      return res.status(409).json({ error: "Email already registered" });
    }

    const user = await createUser(body);

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.status(201).json({
      message: "User created successfully",
      user: { id: user.id, email: user.email, name: user.name },
      token,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

export async function login(req, res) {
  try {
    const body = loginSchema.parse(req.body);
    const user = await findUserByEmail(body.email);

    if (!user || !(await comparePassword(body.password, user.password_hash))) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      message: "Login successful",
      user: { id: user.id, email: user.email, name: user.name },
      token,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: error.errors });
    }
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
}

// Helper to get current user (used in protected routes)
export function me(req, res) {
  res.json({ user: req.user });
}