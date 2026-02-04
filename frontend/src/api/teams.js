// src/api/teams.js
import { apiFetch } from "./client";

export function listTeams(token) {
  return apiFetch("/teams", { token });
}

export function createTeam(token, { name, description }) {
  return apiFetch("/teams", {
    method: "POST",
    token,
    body: { name, description },
  });
}

export function getTeam(token, teamId) {
  return apiFetch(`/teams/${teamId}`, { token });
}

export function addMember(token, teamId, email) {
  return apiFetch(`/teams/${teamId}/members`, {
    method: "POST",
    token,
    body: { email },
  });
}

export function removeMember(token, teamId, userId) {
  return apiFetch(`/teams/${teamId}/members/${userId}`, {
    method: "DELETE",
    token,
  });
}
