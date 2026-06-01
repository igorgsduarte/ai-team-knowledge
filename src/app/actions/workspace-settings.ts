"use server";

import { revalidateWorkspaceCache } from "@/lib/dal/cache-tags";
import { requireEnrichedAuthContext } from "@/lib/firebase/auth";
import { requireWorkspaceOwner } from "@/lib/firebase/workspace-access";
import { workspacesRepository } from "@/lib/repositories/workspaces-repository";
import { setWorkspaceStatusCookie } from "@/lib/workspace/workspace-cookies";

export type ActionState = { ok: true } | { ok: false; error: string };

export type WorkspaceStats = {
  fileCount: number;
  memberCount: number;
  name: string;
  purgeScheduledAt?: string;
  status: string;
  workspaceId: string;
};

export async function getWorkspaceStats(): Promise<WorkspaceStats> {
  const auth = await requireEnrichedAuthContext();
  await requireWorkspaceOwner(auth);
  const workspace = await workspacesRepository.getById(auth.workspaceId);
  if (!workspace) {
    throw new Error("WORKSPACE_NOT_FOUND");
  }

  return {
    fileCount: await workspacesRepository.countFilesByWorkspace(auth.workspaceId),
    memberCount: workspace.members.length,
    name: workspace.name,
    purgeScheduledAt: workspace.purgeScheduledAt,
    status: workspace.status ?? "active",
    workspaceId: workspace.id,
  };
}

export async function renameWorkspace(formData: FormData): Promise<ActionState> {
  const auth = await requireEnrichedAuthContext();
  await requireWorkspaceOwner(auth);
  const name = String(formData.get("name") || "").trim();
  if (!name) {
    return { ok: false, error: "WORKSPACE_NAME_REQUIRED" };
  }

  await workspacesRepository.updateName(auth.workspaceId, name, auth.userId);
  revalidateWorkspaceCache({
    entity: "workspace",
    paths: ["/workspace/settings", "/", "/team"],
    recordId: auth.workspaceId,
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
  return { ok: true };
}

export async function renameWorkspaceFromForm(formData: FormData): Promise<void> {
  await renameWorkspace(formData);
}

export async function requestWorkspaceDeletion(): Promise<ActionState> {
  const auth = await requireEnrichedAuthContext();
  await requireWorkspaceOwner(auth);
  await workspacesRepository.markPendingDeletion(auth.workspaceId, auth.userId);
  await setWorkspaceStatusCookie("pending_deletion");
  revalidateWorkspaceCache({
    entity: "workspace",
    paths: ["/workspace/settings", "/", "/team"],
    recordId: auth.workspaceId,
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
  return { ok: true };
}

export async function requestWorkspaceDeletionFromForm(_formData: FormData): Promise<void> {
  await requestWorkspaceDeletion();
}

export async function restoreWorkspace(): Promise<ActionState> {
  const auth = await requireEnrichedAuthContext();
  await requireWorkspaceOwner(auth);
  await workspacesRepository.restoreActive(auth.workspaceId, auth.userId);
  await setWorkspaceStatusCookie("active");
  revalidateWorkspaceCache({
    entity: "workspace",
    paths: ["/workspace/settings", "/", "/team"],
    recordId: auth.workspaceId,
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
  return { ok: true };
}

export async function restoreWorkspaceFromForm(_formData: FormData): Promise<void> {
  await restoreWorkspace();
}
