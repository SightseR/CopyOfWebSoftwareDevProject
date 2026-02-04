// src/api/comments.js
import { apiFetch } from "./client";

export function listComments(token, teamId, taskId) {
  return apiFetch(`/teams/${teamId}/tasks/${taskId}/comments`, { token });
}

export function createComment(token, teamId, taskId, comment) {
  return apiFetch(`/teams/${teamId}/tasks/${taskId}/comments`, {
    method: "POST",
    token,
    body: { comment },
  });
}

export function updateComment(token, teamId, taskId, commentId, comment) {
  return apiFetch(
    `/teams/${teamId}/tasks/${taskId}/comments/${commentId}`,
    {
      method: "PATCH",
      token,
      body: { comment },
    },
  );
}

export function deleteComment(token, teamId, taskId, commentId) {
  return apiFetch(
    `/teams/${teamId}/tasks/${taskId}/comments/${commentId}`,
    {
      method: "DELETE",
      token,
    },
  );
}
