"use server";

import { revalidateWorkspaceCache } from "@/lib/dal/cache-tags";
import { requireEnrichedAuthContext } from "@/lib/firebase/auth";
import { requireWorkspaceAdmin } from "@/lib/firebase/workspace-access";
import { usersRepository } from "@/lib/repositories/users-repository";
import { workspacesRepository } from "@/lib/repositories/workspaces-repository";
import { deliverWorkspaceInvite } from "@/lib/workspace/invite-delivery";
import type { WorkspaceMemberRole, WorkspaceMemberStatus } from "@/lib/types/domain";
import type { WorkspaceInviteRole } from "@/lib/types/workspace-lifecycle";

export type ActionState = { ok: true } | { ok: false; error: string };

function normalizeEmails(raw: string[]): string[] {
  const seen = new Set<string>();
  const emails: string[] = [];

  for (const value of raw) {
    const email = value.trim().toLowerCase();
    if (!email || seen.has(email)) {
      continue;
    }
    seen.add(email);
    emails.push(email);
  }

  return emails;
}

function parseInviteRole(value: string): WorkspaceInviteRole {
  if (value === "admin") {
    return "admin";
  }
  return "member";
}

function parseMemberRole(value: string): Extract<WorkspaceMemberRole, "admin" | "member"> {
  if (value === "admin") {
    return "admin";
  }
  return "member";
}

export async function sendWorkspaceInvites(input: {
  emails: string[];
  role: WorkspaceInviteRole;
}): Promise<ActionState> {
  const auth = await requireEnrichedAuthContext();
  const actor = await requireWorkspaceAdmin(auth);

  if (actor.role === "admin" && input.role === "admin") {
    return { ok: false, error: "ADMIN_CANNOT_INVITE_ADMIN" };
  }

  const emails = normalizeEmails(input.emails);
  if (emails.length === 0) {
    return { ok: false, error: "INVITE_EMAIL_REQUIRED" };
  }

  for (const email of emails) {
    await deliverWorkspaceInvite({
      email,
      invitedBy: auth.userId,
      role: input.role,
      workspaceId: auth.workspaceId,
    });
  }

  revalidateWorkspaceCache({
    entity: "workspace-invites",
    paths: ["/team", "/workspace/settings"],
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
  return { ok: true };
}

export async function updateWorkspaceMemberRole(
  userId: string,
  role: Extract<WorkspaceMemberRole, "admin" | "member">
): Promise<void> {
  const auth = await requireEnrichedAuthContext();
  const actor = await requireWorkspaceAdmin(auth);

  await workspacesRepository.updateMemberRole(
    auth.workspaceId,
    actor,
    auth.userId,
    userId,
    role,
    auth.userId
  );

  revalidateWorkspaceCache({
    entity: "team",
    paths: ["/team", "/workspace/settings"],
    recordId: userId,
    userId,
    workspaceId: auth.workspaceId,
  });
}

export async function setWorkspaceMemberStatus(
  userId: string,
  status: WorkspaceMemberStatus
): Promise<void> {
  const auth = await requireEnrichedAuthContext();
  const actor = await requireWorkspaceAdmin(auth);

  await workspacesRepository.setMemberStatus(
    auth.workspaceId,
    actor,
    auth.userId,
    userId,
    status,
    auth.userId
  );

  revalidateWorkspaceCache({
    entity: "team",
    paths: ["/team", "/workspace/settings"],
    recordId: userId,
    userId,
    workspaceId: auth.workspaceId,
  });
}

export async function removeWorkspaceMember(userId: string): Promise<void> {
  const auth = await requireEnrichedAuthContext();
  const actor = await requireWorkspaceAdmin(auth);

  await workspacesRepository.removeMember(
    auth.workspaceId,
    actor,
    auth.userId,
    userId,
    auth.userId
  );

  revalidateWorkspaceCache({
    entity: "team",
    paths: ["/team", "/workspace/settings"],
    recordId: userId,
    userId,
    workspaceId: auth.workspaceId,
  });
}

export async function updateWorkspaceMemberProfile(
  userId: string,
  input: { area: string; bio: string; name: string }
): Promise<void> {
  const auth = await requireEnrichedAuthContext();
  await requireWorkspaceAdmin(auth);

  await usersRepository.updateProfile(userId, input);
  revalidateWorkspaceCache({
    entity: "profile",
    paths: ["/team", "/profile"],
    recordId: userId,
    userId,
    workspaceId: auth.workspaceId,
  });
}

export async function updateWorkspaceMemberProfileFromForm(formData: FormData): Promise<ActionState> {
  const userId = String(formData.get("userId") || "");
  if (!userId) {
    return { ok: false, error: "USER_ID_REQUIRED" };
  }

  await updateWorkspaceMemberProfile(userId, {
    area: String(formData.get("area") || ""),
    bio: String(formData.get("bio") || ""),
    name: String(formData.get("name") || ""),
  });
  return { ok: true };
}

export async function updateWorkspaceMemberProfileFromState(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  return updateWorkspaceMemberProfileFromForm(formData);
}

export async function setWorkspaceMemberStatusFromForm(formData: FormData): Promise<void> {
  const userId = String(formData.get("userId") || "");
  const status = String(formData.get("status") || "active") as WorkspaceMemberStatus;
  if (!userId) {
    return;
  }

  await setWorkspaceMemberStatus(userId, status);
}

export async function removeWorkspaceMemberFromForm(formData: FormData): Promise<void> {
  const userId = String(formData.get("userId") || "");
  if (!userId) {
    return;
  }

  await removeWorkspaceMember(userId);
}

export async function sendWorkspaceInvitesFromForm(formData: FormData): Promise<ActionState> {
  const emailsRaw = String(formData.get("emails") || "");
  const emails = emailsRaw
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);
  const role = parseInviteRole(String(formData.get("role") || "member"));

  return sendWorkspaceInvites({ emails, role });
}

export async function sendWorkspaceInvitesFromState(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  return sendWorkspaceInvitesFromForm(formData);
}

export async function updateWorkspaceMemberRoleFromForm(formData: FormData): Promise<void> {
  const userId = String(formData.get("userId") || "");
  const role = parseMemberRole(String(formData.get("role") || "member"));
  await updateWorkspaceMemberRole(userId, role);
}
