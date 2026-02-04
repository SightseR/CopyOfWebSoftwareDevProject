// src/api/auth.js
import { apiFetch } from "./client";

export function register({ email, password, name }) {
  return apiFetch("/auth/register", {
    method: "POST",
    body: { email, password, name },
  });
}

export function login({ email, password }) {
  return apiFetch("/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

export function me(token) {
  return apiFetch("/auth/me", { token });
}
