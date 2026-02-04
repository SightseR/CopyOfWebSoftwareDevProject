// backend/src/controllers/team.controller.js
import { z } from "zod";
import Team from "../models/team.model.js";

const { createTeam, addMember, getUserTeams, getTeamById, removeMember, getTeamMembers } = Team;


const createSchema = z.object({
  name: z.string().min(3).max(100),
  description: z.string().optional(),
});

const inviteSchema = z.object({
  email: z.string().email(),
});

export async function create(req, res) {
  try {
    const body = createSchema.parse(req.body);
    const team = await createTeam({
      ...body,
      ownerId: req.user.userId,
    });
    res.status(201).json({ team });
  } catch (error) {
    if (error instanceof z.ZodError) return res.status(400).json({ error: error.errors });
    res.status(500).json({ error: error.message || "Server error" });
  }
}

export async function list(req, res) {
  const teams = await getUserTeams(req.user.userId);
  res.json({ teams });
}

export async function get(req, res) {
  const team = await getTeamById(req.params.id, req.user.userId);
  if (!team) return res.status(404).json({ error: "Team not found or access denied" });

  const members = await getTeamMembers(req.params.id);
  res.json({ team: { ...team, members } });
}

export async function inviteMember(req, res) {
  try {
    const { email } = inviteSchema.parse(req.body);
    await addMember(req.params.id, email, req.user.userId);
    res.json({ message: "Member invited successfully" });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

export async function kickMember(req, res) {
  try {
    await removeMember(req.params.id, req.params.userId, req.user.userId);
    res.json({ message: "Member removed" });
  } catch (error) {
    res.status(403).json({ error: error.message });
  }
}