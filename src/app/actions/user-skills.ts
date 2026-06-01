"use server";

import { revalidateWorkspaceCache } from "@/lib/dal/cache-tags";
import { requireAuthContext } from "@/lib/firebase/auth";
import { userSkillsRepository } from "@/lib/repositories/user-skills-repository";
import type { UserSkillLevel } from "@/lib/types/domain";

type ActionState = { ok: true } | { ok: false; error: string };

function parseLevel(raw: FormDataEntryValue | null): UserSkillLevel {
  const value = String(raw || "beginner");
  if (value === "intermediate" || value === "advanced") {
    return value;
  }
  return "beginner";
}

export async function addUserSkill(formData: FormData): Promise<ActionState> {
  const auth = await requireAuthContext();
  const skillId = String(formData.get("skillId") || "");
  if (!skillId) {
    return { ok: false, error: "SKILL_ID_REQUIRED" };
  }

  const existing = await userSkillsRepository.findByUserAndSkill(auth.workspaceId, auth.userId, skillId);
  if (existing) {
    return { ok: false, error: "USER_SKILL_EXISTS" };
  }

  await userSkillsRepository.add(auth.workspaceId, {
    userId: auth.userId,
    skillId,
    level: parseLevel(formData.get("level")),
  });

  revalidateWorkspaceCache({
    entity: "user-skills",
    paths: ["/skills", "/team", "/profile"],
    recordId: skillId,
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
  return { ok: true };
}

export async function removeUserSkill(userSkillId: string): Promise<void> {
  const auth = await requireAuthContext();
  await userSkillsRepository.remove(auth.workspaceId, userSkillId);
  revalidateWorkspaceCache({
    entity: "user-skills",
    paths: ["/skills", "/team", "/profile"],
    recordId: userSkillId,
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
}
