"use server";

import { revalidateWorkspaceCache } from "@/lib/dal/cache-tags";
import { requireEnrichedAuthContext } from "@/lib/firebase/auth";
import { requireActiveWorkspace, requireWorkspaceMember } from "@/lib/firebase/workspace-access";
import { agentsRepository } from "@/lib/repositories/agents-repository";

type ActionState = { ok: true } | { ok: false; error: string };

function parseTags(raw: FormDataEntryValue | null): string[] {
  return String(raw || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export async function createAgent(formData: FormData): Promise<ActionState> {
  const auth = await requireEnrichedAuthContext();
  await requireWorkspaceMember(auth);
  await requireActiveWorkspace(auth);
  const title = String(formData.get("title") || formData.get("name") || "Untitled").trim();
  await agentsRepository.create(auth.workspaceId, {
    body: String(formData.get("body") || ""),
    createdBy: auth.userId,
    description: String(formData.get("description") || ""),
    installationNotes: String(formData.get("installationNotes") || ""),
    tags: parseTags(formData.get("tags")),
    title,
  });

  revalidateWorkspaceCache({
    entity: "agents",
    paths: ["/agents", "/", "/board"],
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
  return { ok: true };
}

export async function getAgentContent(agentId: string): Promise<string | null> {
  const auth = await requireEnrichedAuthContext();
  await requireWorkspaceMember(auth);
  return agentsRepository.getContent(auth.workspaceId, agentId);
}

export async function updateAgent(agentId: string, formData: FormData): Promise<void> {
  const auth = await requireEnrichedAuthContext();
  await requireWorkspaceMember(auth);
  await requireActiveWorkspace(auth);

  const item = await agentsRepository.get(auth.workspaceId, agentId);
  if (!item) {
    return;
  }

  if (item.createdBy !== auth.userId) {
    throw new Error("Forbidden");
  }

  await agentsRepository.update(auth.workspaceId, agentId, {
    authorId: auth.userId,
    body: String(formData.get("body") || ""),
    description: String(formData.get("description") || ""),
    installationNotes: String(formData.get("installationNotes") || ""),
    tags: parseTags(formData.get("tags")),
    title: String(formData.get("title") || formData.get("name") || item.title || item.name),
  });

  revalidateWorkspaceCache({
    entity: "agents",
    paths: ["/agents", "/", "/board"],
    recordId: agentId,
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
}

export async function deleteAgent(agentId: string): Promise<void> {
  const auth = await requireEnrichedAuthContext();
  await requireWorkspaceMember(auth);
  await requireActiveWorkspace(auth);

  const item = await agentsRepository.get(auth.workspaceId, agentId);
  if (item && item.createdBy !== auth.userId) {
    throw new Error("Forbidden");
  }

  await agentsRepository.delete(auth.workspaceId, agentId);
  revalidateWorkspaceCache({
    entity: "agents",
    paths: ["/agents", "/", "/board"],
    recordId: agentId,
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
}
