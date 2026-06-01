import "server-only";

import { revalidatePath, revalidateTag } from "next/cache";

type CacheScalar = string | number | boolean | null;
type CacheValue = CacheScalar | CacheValue[] | { [key: string]: CacheValue };

export type CacheParams = Record<string, CacheValue>;

export type WorkspaceCacheEntity =
  | "agents"
  | "board"
  | "comments"
  | "dashboard"
  | "knowledge"
  | "mcp"
  | "profile"
  | "skills"
  | "team"
  | "user-skills"
  | "workspace"
  | "workspace-invites";

export interface WorkspaceCacheScope {
  workspaceId: string;
  entity?: WorkspaceCacheEntity;
  recordId?: string;
}

export interface WorkspaceCacheInvalidationScope extends WorkspaceCacheScope {
  paths?: string[];
  userId?: string;
}

const CACHE_PREFIX = "team-ai-knowledge";

function assertCacheSegment(value: string, label: string): string {
  const segment = value.trim();
  if (!segment) {
    throw new Error(`${label} is required for cache tagging`);
  }

  if (segment.includes(":")) {
    throw new Error(`${label} cannot contain ':' in cache tagging`);
  }

  return segment;
}

function stableSerialize(value: CacheValue): string {
  if (Array.isArray(value)) {
    return `[${value.map(stableSerialize).join(",")}]`;
  }

  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableSerialize(value[key])}`)
      .join(",")}}`;
  }

  return JSON.stringify(value);
}

export function workspaceCacheTag(workspaceId: string): string {
  return `${CACHE_PREFIX}:workspace:${assertCacheSegment(workspaceId, "workspaceId")}`;
}

export function workspaceEntityCacheTag(workspaceId: string, entity: WorkspaceCacheEntity): string {
  return `${workspaceCacheTag(workspaceId)}:${assertCacheSegment(entity, "entity")}`;
}

export function workspaceRecordCacheTag(
  workspaceId: string,
  entity: WorkspaceCacheEntity,
  recordId: string
): string {
  return `${workspaceEntityCacheTag(workspaceId, entity)}:${assertCacheSegment(recordId, "recordId")}`;
}

export function workspaceUserCacheTag(workspaceId: string, userId: string): string {
  return `${workspaceCacheTag(workspaceId)}:user:${assertCacheSegment(userId, "userId")}`;
}

export function workspaceCacheTags(scope: WorkspaceCacheScope): string[] {
  const tags = [workspaceCacheTag(scope.workspaceId)];

  if (scope.entity) {
    tags.push(workspaceEntityCacheTag(scope.workspaceId, scope.entity));
  }

  if (scope.entity && scope.recordId) {
    tags.push(workspaceRecordCacheTag(scope.workspaceId, scope.entity, scope.recordId));
  }

  return tags;
}

export function workspaceCacheKey(
  scope: WorkspaceCacheScope,
  params: CacheParams = {}
): string[] {
  const key = [
    CACHE_PREFIX,
    "workspace",
    assertCacheSegment(scope.workspaceId, "workspaceId"),
  ];

  if (scope.entity) {
    key.push(assertCacheSegment(scope.entity, "entity"));
  }

  if (scope.recordId) {
    key.push(assertCacheSegment(scope.recordId, "recordId"));
  }

  const serializedParams = stableSerialize(params);
  if (serializedParams !== "{}") {
    key.push(serializedParams);
  }

  return key;
}

export function revalidateWorkspaceCache(scope: WorkspaceCacheInvalidationScope): void {
  const tags = new Set(workspaceCacheTags(scope));
  if (scope.userId) {
    tags.add(workspaceUserCacheTag(scope.workspaceId, scope.userId));
  }

  for (const tag of tags) {
    revalidateTag(tag, "max");
  }

  for (const path of new Set(scope.paths ?? [])) {
    revalidatePath(path);
  }
}
