"use server";

import { redirect } from "next/navigation";
import { revalidateWorkspaceCache } from "@/lib/dal/cache-tags";
import { requireEnrichedAuthContext } from "@/lib/firebase/auth";
import { requireWorkspaceAdmin } from "@/lib/firebase/workspace-access";
import { workspaceInvitesRepository } from "@/lib/repositories/workspace-invites-repository";
import { deliverWorkspaceInvite } from "@/lib/workspace/invite-delivery";
import type { WorkspaceInvite } from "@/lib/types/workspace-lifecycle";

export type ActionState = { ok: true } | { ok: false; error: string };

export async function createWorkspaceInvite(formData: FormData): Promise<ActionState> {
  const auth = await requireEnrichedAuthContext();
  await requireWorkspaceAdmin(auth);
  const email = String(formData.get("email") || "").trim();
  if (!email) {
    return { ok: false, error: "INVITE_EMAIL_REQUIRED" };
  }

  await deliverWorkspaceInvite({
    email,
    invitedBy: auth.userId,
    role: "member",
    workspaceId: auth.workspaceId,
  });

  revalidateWorkspaceCache({
    entity: "workspace-invites",
    paths: ["/workspace/settings", "/team"],
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
  return { ok: true };
}

export async function createWorkspaceInviteFromForm(formData: FormData): Promise<void> {
  await createWorkspaceInvite(formData);
}

export async function revokeWorkspaceInvite(inviteId: string): Promise<void> {
  const auth = await requireEnrichedAuthContext();
  await requireWorkspaceAdmin(auth);
  await workspaceInvitesRepository.revokeInvite(auth.workspaceId, inviteId);
  revalidateWorkspaceCache({
    entity: "workspace-invites",
    paths: ["/workspace/settings", "/team"],
    recordId: inviteId,
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
}

export async function revokeWorkspaceInviteFromForm(formData: FormData): Promise<ActionState> {
  const inviteId = String(formData.get("inviteId") || "");
  if (!inviteId) {
    return { ok: false, error: "INVITE_ID_REQUIRED" };
  }

  await revokeWorkspaceInvite(inviteId);
  return { ok: true };
}

export async function revokeWorkspaceInviteFromFormAction(formData: FormData): Promise<void> {
  await revokeWorkspaceInviteFromForm(formData);
}

export async function listWorkspaceInvites(): Promise<WorkspaceInvite[]> {
  const auth = await requireEnrichedAuthContext();
  await requireWorkspaceAdmin(auth);
  return workspaceInvitesRepository.listPendingByWorkspace(auth.workspaceId);
}

export async function acceptWorkspaceInvite(token: string): Promise<{ workspaceId: string }> {
  const auth = await requireEnrichedAuthContext();
  const result = await workspaceInvitesRepository.acceptInvite({
    email: auth.email,
    token,
    userId: auth.userId,
  });

  const { cookies } = await import("next/headers");
  const jar = await cookies();
  jar.set("tk_workspace_id", result.workspaceId, { httpOnly: true, path: "/" });
  await import("@/lib/workspace/workspace-cookies").then((mod) => mod.setWorkspaceStatusCookie("active"));
  revalidateWorkspaceCache({
    entity: "workspace-invites",
    paths: ["/workspace/settings", "/team", "/"],
    userId: auth.userId,
    workspaceId: result.workspaceId,
  });

  return { workspaceId: result.workspaceId };
}

export async function acceptWorkspaceInviteFromForm(formData: FormData): Promise<never> {
  await acceptWorkspaceInvite(String(formData.get("token") || ""));
  redirect("/knowledge");
}
