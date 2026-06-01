import { beforeEach, describe, expect, it, vi } from "vitest";

const authState = vi.hoisted(() => ({
  requireActiveWorkspace: vi.fn(),
  requireEnrichedAuthContext: vi.fn(),
  requireWorkspaceMember: vi.fn(),
}));

const agentsRepositoryMock = vi.hoisted(() => ({
  create: vi.fn(),
}));

const revalidateWorkspaceCacheMock = vi.hoisted(() => vi.fn());

vi.mock("@/lib/firebase/auth", () => ({
  requireEnrichedAuthContext: authState.requireEnrichedAuthContext,
}));

vi.mock("@/lib/firebase/workspace-access", () => ({
  requireActiveWorkspace: authState.requireActiveWorkspace,
  requireWorkspaceMember: authState.requireWorkspaceMember,
}));

vi.mock("@/lib/repositories/agents-repository", () => ({
  agentsRepository: agentsRepositoryMock,
}));

vi.mock("@/lib/dal/cache-tags", () => ({
  revalidateWorkspaceCache: revalidateWorkspaceCacheMock,
}));

describe("api agents auth", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    authState.requireEnrichedAuthContext.mockResolvedValue({ userId: "user-1", workspaceId: "ws-1" });
    authState.requireWorkspaceMember.mockResolvedValue({ role: "member", status: "active" });
    authState.requireActiveWorkspace.mockResolvedValue({ id: "ws-1", status: "active" });
    agentsRepositoryMock.create.mockResolvedValue({ id: "agent-1" });
  });

  it("creates agents through the server action scoped to the authenticated workspace", async () => {
    const { createAgent } = await import("@/app/actions/agents");
    const formData = new FormData();
    formData.set("title", "Support agent");
    formData.set("description", "Answers support questions");
    formData.set("installationNotes", "Connect support knowledge first.");
    formData.set("body", "Answer support questions");
    formData.set("tags", "support, internal");

    await expect(createAgent(formData)).resolves.toEqual({ ok: true });

    expect(authState.requireWorkspaceMember).toHaveBeenCalledWith({ userId: "user-1", workspaceId: "ws-1" });
    expect(authState.requireActiveWorkspace).toHaveBeenCalledWith({ userId: "user-1", workspaceId: "ws-1" });
    expect(agentsRepositoryMock.create).toHaveBeenCalledWith("ws-1", {
      body: "Answer support questions",
      createdBy: "user-1",
      description: "Answers support questions",
      installationNotes: "Connect support knowledge first.",
      tags: ["support", "internal"],
      title: "Support agent",
    });
    expect(revalidateWorkspaceCacheMock).toHaveBeenCalledWith(
      expect.objectContaining({ entity: "agents", workspaceId: "ws-1" })
    );
  });
});
