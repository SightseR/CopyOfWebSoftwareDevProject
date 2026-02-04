// src/api/tasks.js
import { apiFetch } from "./client";

export function listTasks(token, teamId) {
  // backend likely supports this; if not, you can fall back to getTeam()
  return apiFetch(`/teams/${teamId}/tasks`, { token });
}

export function createTask(token, teamId, payload) {
  return apiFetch(`/teams/${teamId}/tasks`, {
    method: "POST",
    token,
    body: payload,
  });
}

export function updateTask(token, teamId, taskId, payload) {
  return apiFetch(`/teams/${teamId}/tasks/${taskId}`, {
    method: "PATCH",
    token,
    body: payload,
  });
}

export function deleteTask(token, teamId, taskId) {
  return apiFetch(`/teams/${teamId}/tasks/${taskId}`, {
    method: "DELETE",
    token,
  });
}
