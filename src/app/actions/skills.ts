"use server";

import { revalidateWorkspaceCache } from "@/lib/dal/cache-tags";
import { requireEnrichedAuthContext } from "@/lib/firebase/auth";
import { requireActiveWorkspace, requireWorkspaceMember } from "@/lib/firebase/workspace-access";
import { skillsRepository } from "@/lib/repositories/skills-repository";

type ActionState = { ok: true } | { ok: false; error: string };

function parseTags(raw: FormDataEntryValue | null): string[] {
  return String(raw || "")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export async function createSkill(formData: FormData): Promise<ActionState> {
  const auth = await requireEnrichedAuthContext();
  await requireWorkspaceMember(auth);
  await requireActiveWorkspace(auth);
  const title = String(formData.get("title") || formData.get("name") || "Untitled").trim();
  await skillsRepository.create(auth.workspaceId, {
    body: String(formData.get("body") || ""),
    category: String(formData.get("category") || "") || undefined,
    createdBy: auth.userId,
    description: String(formData.get("description") || ""),
    installationNotes: String(formData.get("installationNotes") || ""),
    tags: parseTags(formData.get("tags")),
    title,
  });

  revalidateWorkspaceCache({
    entity: "skills",
    paths: ["/skills", "/", "/board"],
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
  return { ok: true };
}

export async function getSkillContent(skillId: string): Promise<string | null> {
  const auth = await requireEnrichedAuthContext();
  await requireWorkspaceMember(auth);
  return skillsRepository.getContent(auth.workspaceId, skillId);
}

export async function updateSkill(skillId: string, formData: FormData): Promise<void> {
  const auth = await requireEnrichedAuthContext();
  await requireWorkspaceMember(auth);
  await requireActiveWorkspace(auth);

  const item = await skillsRepository.get(auth.workspaceId, skillId);
  if (!item) {
    return;
  }

  if (item.createdBy !== auth.userId) {
    throw new Error("Forbidden");
  }

  await skillsRepository.update(auth.workspaceId, skillId, {
    authorId: auth.userId,
    body: String(formData.get("body") || ""),
    category: String(formData.get("category") || "") || undefined,
    description: String(formData.get("description") || ""),
    installationNotes: String(formData.get("installationNotes") || ""),
    tags: parseTags(formData.get("tags")),
    title: String(formData.get("title") || formData.get("name") || item.title || item.name),
  });

  revalidateWorkspaceCache({
    entity: "skills",
    paths: ["/skills", "/", "/board"],
    recordId: skillId,
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
}

export async function deleteSkill(skillId: string): Promise<void> {
  const auth = await requireEnrichedAuthContext();
  await requireWorkspaceMember(auth);
  await requireActiveWorkspace(auth);

  const item = await skillsRepository.get(auth.workspaceId, skillId);
  if (item && item.createdBy !== auth.userId) {
    throw new Error("Forbidden");
  }

  await skillsRepository.delete(auth.workspaceId, skillId);
  revalidateWorkspaceCache({
    entity: "skills",
    paths: ["/skills", "/", "/board"],
    recordId: skillId,
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
}
