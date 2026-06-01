"use server";

import { revalidateWorkspaceCache, type WorkspaceCacheEntity } from "@/lib/dal/cache-tags";
import { requireAuthContext } from "@/lib/firebase/auth";
import { commentsRepository } from "@/lib/repositories/comments-repository";
import type { Comment } from "@/lib/types/domain";

type ActionState = { ok: true } | { ok: false; error: string };

const ENTITY_CACHE: Record<Comment["entityType"], { entity: WorkspaceCacheEntity; path: string }> = {
  agent: { entity: "agents", path: "/agents" },
  knowledge: { entity: "knowledge", path: "/knowledge" },
  skill: { entity: "skills", path: "/skills" },
};

function parseEntityType(raw: FormDataEntryValue | null): Comment["entityType"] | null {
  const value = String(raw || "");
  if (value === "knowledge" || value === "skill" || value === "agent") {
    return value;
  }
  return null;
}

function revalidateCommentMutation(input: {
  entityId: string;
  entityType: Comment["entityType"];
  userId: string;
  workspaceId: string;
}): void {
  const target = ENTITY_CACHE[input.entityType];
  revalidateWorkspaceCache({
    entity: "comments",
    paths: [target.path],
    recordId: input.entityId,
    userId: input.userId,
    workspaceId: input.workspaceId,
  });
  revalidateWorkspaceCache({
    entity: target.entity,
    paths: [target.path],
    recordId: input.entityId,
    userId: input.userId,
    workspaceId: input.workspaceId,
  });
}

export async function createComment(formData: FormData): Promise<ActionState> {
  const auth = await requireAuthContext();
  const entityType = parseEntityType(formData.get("entityType"));
  const entityId = String(formData.get("entityId") || "").trim();
  const body = String(formData.get("body") || "").trim();
  if (!entityType || !entityId || !body) {
    return { ok: false, error: "COMMENT_REQUIRED_FIELDS" };
  }

  await commentsRepository.create(auth.workspaceId, {
    body,
    createdBy: auth.userId,
    entityId,
    entityType,
  });
  revalidateCommentMutation({
    entityId,
    entityType,
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
  return { ok: true };
}

export async function updateComment(commentId: string, formData: FormData): Promise<ActionState> {
  const auth = await requireAuthContext();
  const trimmed = String(formData.get("body") || "").trim();
  if (!commentId || !trimmed) {
    return { ok: false, error: "COMMENT_REQUIRED_FIELDS" };
  }

  const comment = await commentsRepository.getById(auth.workspaceId, commentId);
  if (!comment || comment.createdBy !== auth.userId) {
    return { ok: false, error: "COMMENT_NOT_FOUND" };
  }

  await commentsRepository.update(auth.workspaceId, commentId, trimmed);
  revalidateCommentMutation({
    entityId: comment.entityId,
    entityType: comment.entityType,
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
  return { ok: true };
}

export async function deleteComment(commentId: string): Promise<ActionState> {
  const auth = await requireAuthContext();
  if (!commentId) {
    return { ok: false, error: "COMMENT_ID_REQUIRED" };
  }

  const comment = await commentsRepository.getById(auth.workspaceId, commentId);
  if (!comment || comment.createdBy !== auth.userId) {
    return { ok: false, error: "COMMENT_NOT_FOUND" };
  }

  await commentsRepository.delete(auth.workspaceId, commentId);
  revalidateCommentMutation({
    entityId: comment.entityId,
    entityType: comment.entityType,
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
  return { ok: true };
}
