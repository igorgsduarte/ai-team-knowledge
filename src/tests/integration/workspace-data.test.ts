import { beforeEach, describe, expect, it, vi } from "vitest";
import { buildStoragePath } from "@/lib/firebase/storage";

const mocks = vi.hoisted(() => {
  const cache = new Map<string, unknown>();

  return {
    cache,
    auth: {
      authorizeWorkspaceForCachedRead: vi.fn(),
    },
    repositories: {
      agents: {
        list: vi.fn(),
        listWithContent: vi.fn(),
      },
      comments: {
        countByEntities: vi.fn(),
        listByEntity: vi.fn(),
      },
      knowledge: {
        get: vi.fn(),
        getContent: vi.fn(),
        list: vi.fn(),
        listWithContent: vi.fn(),
      },
      mcp: {
        countActiveKeys: vi.fn(),
        getWorkspaceMcp: vi.fn(),
      },
      skills: {
        get: vi.fn(),
        getContent: vi.fn(),
        list: vi.fn(),
        listWithContent: vi.fn(),
      },
      userSkills: {
        countBySkills: vi.fn(),
        listByUser: vi.fn(),
      },
      users: {
        getUserProfileByWorkspace: vi.fn(),
        getUsersByWorkspace: vi.fn(),
      },
      workspaceInvites: {
        listPendingByWorkspace: vi.fn(),
      },
      workspaces: {
        getById: vi.fn(),
        getWorkspaceStats: vi.fn(),
      },
    },
  };
});

vi.mock("next/cache", () => ({
  unstable_cache:
    <T extends (...args: unknown[]) => Promise<unknown>>(callback: T, keyParts: string[] = []) =>
    (async (...args: Parameters<T>) => {
      const key = JSON.stringify([keyParts, args]);
      if (!mocks.cache.has(key)) {
        mocks.cache.set(key, await callback(...args));
      }

      return mocks.cache.get(key);
    }) as T,
}));

vi.mock("@/lib/dal/session", () => mocks.auth);

vi.mock("@/lib/repositories/agents-repository", () => ({
  agentsRepository: mocks.repositories.agents,
}));

vi.mock("@/lib/repositories/comments-repository", () => ({
  commentsRepository: mocks.repositories.comments,
}));

vi.mock("@/lib/repositories/knowledge-repository", () => ({
  knowledgeRepository: mocks.repositories.knowledge,
}));

vi.mock("@/lib/repositories/mcp-repository", () => ({
  mcpRepository: mocks.repositories.mcp,
}));

vi.mock("@/lib/repositories/skills-repository", () => ({
  skillsRepository: mocks.repositories.skills,
}));

vi.mock("@/lib/repositories/user-skills-repository", () => ({
  userSkillsRepository: mocks.repositories.userSkills,
}));

vi.mock("@/lib/repositories/users-repository", () => ({
  usersRepository: mocks.repositories.users,
}));

vi.mock("@/lib/repositories/workspace-invites-repository", () => ({
  workspaceInvitesRepository: mocks.repositories.workspaceInvites,
}));

vi.mock("@/lib/repositories/workspaces-repository", () => ({
  workspacesRepository: mocks.repositories.workspaces,
}));

describe("workspace isolation", () => {
  beforeEach(() => {
    mocks.cache.clear();
    vi.clearAllMocks();
  });

  it("builds storage path namespaced by workspace", () => {
    const pathA = buildStoragePath("wA", "knowledge", "k1", 1);
    const pathB = buildStoragePath("wB", "knowledge", "k1", 1);

    expect(pathA).toContain("workspaces/wA/");
    expect(pathB).toContain("workspaces/wB/");
    expect(pathA).not.toBe(pathB);
  });

  it("loads knowledge data through a cache key isolated by workspace", async () => {
    mocks.auth.authorizeWorkspaceForCachedRead.mockImplementation(async (workspaceId?: string) => ({
      auth: {
        userId: "user-1",
        workspaceId: workspaceId ?? "ws-a",
      },
      member: {
        role: "member",
        status: "active",
        userId: "user-1",
      },
      workspaceId: workspaceId ?? "ws-a",
    }));

    mocks.repositories.knowledge.listWithContent.mockImplementation(async (workspaceId: string) => [
      {
        body: "body",
        content: `content-${workspaceId}`,
        createdAt: "2026-05-31T00:00:00.000Z",
        createdBy: `author-${workspaceId}`,
        id: `knowledge-${workspaceId}`,
        summary: "summary",
        tags: [workspaceId],
        title: `Title ${workspaceId}`,
        updatedAt: "2026-05-31T00:00:00.000Z",
        workspaceId,
      },
    ]);
    mocks.repositories.users.getUsersByWorkspace.mockImplementation(async (workspaceId: string) => [
      {
        id: `author-${workspaceId}`,
        name: `Author ${workspaceId}`,
        role: "member",
        status: "active",
      },
    ]);
    mocks.repositories.comments.countByEntities.mockImplementation(
      async (workspaceId: string, _entityType: string, entityIds: string[]) =>
        Object.fromEntries(entityIds.map((entityId) => [entityId, workspaceId === "ws-a" ? 1 : 2]))
    );

    const { loadKnowledgePageData } = await import("@/lib/dal/workspace-data");

    const firstA = await loadKnowledgePageData("ws-a");
    const secondA = await loadKnowledgePageData("ws-a");
    const firstB = await loadKnowledgePageData("ws-b");

    expect(firstA.cards[0]?.content).toBe("content-ws-a");
    expect(secondA.cards[0]?.content).toBe("content-ws-a");
    expect(firstB.cards[0]?.content).toBe("content-ws-b");
    expect(firstB.cards[0]?.commentCount).toBe(2);
    expect(mocks.repositories.knowledge.listWithContent).toHaveBeenCalledTimes(2);
    expect(mocks.repositories.knowledge.listWithContent).toHaveBeenNthCalledWith(1, "ws-a");
    expect(mocks.repositories.knowledge.listWithContent).toHaveBeenNthCalledWith(2, "ws-b");
  });
});
