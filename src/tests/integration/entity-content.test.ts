import { beforeEach, describe, expect, it, vi } from "vitest";
import { buildSummary } from "@/lib/markdown";

const mocks = vi.hoisted(() => {
  const cache = new Map<string, unknown>();

  return {
    cache,
    auth: {
      authorizeWorkspaceForCachedRead: vi.fn(),
    },
    repositories: {
      agents: {
        get: vi.fn(),
        getContent: vi.fn(),
      },
      comments: {
        listByEntity: vi.fn(),
      },
      knowledge: {
        get: vi.fn(),
        getContent: vi.fn(),
      },
      skills: {
        get: vi.fn(),
        getContent: vi.fn(),
      },
      users: {
        getUserProfileByWorkspace: vi.fn(),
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

vi.mock("@/lib/repositories/skills-repository", () => ({
  skillsRepository: mocks.repositories.skills,
}));

vi.mock("@/lib/repositories/users-repository", () => ({
  usersRepository: mocks.repositories.users,
}));

describe("entity content helpers", () => {
  beforeEach(() => {
    mocks.cache.clear();
    vi.clearAllMocks();
    mocks.auth.authorizeWorkspaceForCachedRead.mockResolvedValue({
      auth: {
        userId: "user-1",
        workspaceId: "ws-1",
      },
      member: {
        role: "member",
        status: "active",
        userId: "user-1",
      },
      workspaceId: "ws-1",
    });
    mocks.repositories.comments.listByEntity.mockResolvedValue([]);
    mocks.repositories.users.getUserProfileByWorkspace.mockResolvedValue({
      id: "author-1",
      name: "Author One",
    });
  });

  it("builds a summary capped at 240 characters", () => {
    const long = "word ".repeat(80).trim();
    const summary = buildSummary(long);

    expect(summary.length).toBeLessThanOrEqual(241);
    expect(summary.endsWith("…")).toBe(true);
  });

  it("returns short content unchanged", () => {
    expect(buildSummary("Hello world")).toBe("Hello world");
  });

  it("loads entity markdown content through the authorized workspace", async () => {
    mocks.repositories.knowledge.get.mockResolvedValue({
      body: "Fallback body",
      createdAt: "2026-05-31T00:00:00.000Z",
      createdBy: "author-1",
      id: "k-1",
      tags: ["ops"],
      title: "Runbook",
      updatedAt: "2026-05-31T00:00:00.000Z",
      workspaceId: "ws-1",
    });
    mocks.repositories.knowledge.getContent.mockResolvedValue("# Full content");

    const { loadEntityMarkdownContentData } = await import("@/lib/dal/entity-data");

    await expect(loadEntityMarkdownContentData("knowledge", "k-1", "ws-1")).resolves.toEqual({
      content: "# Full content",
      currentUserId: "user-1",
      entityId: "k-1",
      entityType: "knowledge",
      workspaceId: "ws-1",
    });
    expect(mocks.auth.authorizeWorkspaceForCachedRead).toHaveBeenCalledWith("ws-1");
    expect(mocks.repositories.knowledge.get).toHaveBeenCalledWith("ws-1", "k-1");
    expect(mocks.repositories.knowledge.getContent).toHaveBeenCalledWith("ws-1", "k-1");
  });

  it("uses entity fallback content without leaking cache entries across workspaces", async () => {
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
    mocks.repositories.agents.get.mockImplementation(async (workspaceId: string) => ({
      createdAt: "2026-05-31T00:00:00.000Z",
      createdBy: "author-1",
      id: "agent-1",
      name: "Agent",
      summary: `summary-${workspaceId}`,
      updatedAt: "2026-05-31T00:00:00.000Z",
      workspaceId,
    }));
    mocks.repositories.agents.getContent.mockResolvedValue(null);

    const { loadAgentDetailData } = await import("@/lib/dal/entity-data");

    const firstA = await loadAgentDetailData("agent-1", "ws-a");
    const secondA = await loadAgentDetailData("agent-1", "ws-a");
    const firstB = await loadAgentDetailData("agent-1", "ws-b");

    expect(firstA?.content).toBe("summary-ws-a");
    expect(secondA?.content).toBe("summary-ws-a");
    expect(firstB?.content).toBe("summary-ws-b");
    expect(mocks.repositories.agents.get).toHaveBeenCalledTimes(2);
    expect(mocks.repositories.agents.get).toHaveBeenNthCalledWith(1, "ws-a", "agent-1");
    expect(mocks.repositories.agents.get).toHaveBeenNthCalledWith(2, "ws-b", "agent-1");
  });
});
