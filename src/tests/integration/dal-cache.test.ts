import { describe, expect, it } from "vitest";
import {
  workspaceCacheKey,
  workspaceCacheTag,
  workspaceCacheTags,
  workspaceEntityCacheTag,
  workspaceRecordCacheTag,
} from "@/lib/dal/cache-tags";

describe("DAL cache conventions", () => {
  it("namespaces tags by workspace, entity and record", () => {
    expect(workspaceCacheTag("ws-a")).toBe("team-ai-knowledge:workspace:ws-a");
    expect(workspaceEntityCacheTag("ws-a", "knowledge")).toBe(
      "team-ai-knowledge:workspace:ws-a:knowledge"
    );
    expect(workspaceRecordCacheTag("ws-a", "knowledge", "k-1")).toBe(
      "team-ai-knowledge:workspace:ws-a:knowledge:k-1"
    );
  });

  it("builds distinct cache keys for different workspaces with stable params", () => {
    const params = { filters: ["b", "a"], includeArchived: false };
    const keyA = workspaceCacheKey({ workspaceId: "ws-a", entity: "knowledge" }, params);
    const keyB = workspaceCacheKey({ workspaceId: "ws-b", entity: "knowledge" }, params);

    expect(keyA).not.toEqual(keyB);
    expect(keyA).toEqual([
      "team-ai-knowledge",
      "workspace",
      "ws-a",
      "knowledge",
      '{"filters":["b","a"],"includeArchived":false}',
    ]);
  });

  it("rejects empty or delimiter-bearing cache segments", () => {
    expect(() => workspaceCacheTags({ workspaceId: " " })).toThrow("workspaceId is required");
    expect(() => workspaceRecordCacheTag("ws-a", "knowledge", "k:1")).toThrow(
      "recordId cannot contain ':'"
    );
  });
});
