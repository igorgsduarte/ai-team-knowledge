import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: {
    requireEnrichedAuthContext: vi.fn(),
    requireWorkspaceAdmin: vi.fn(),
    requireWorkspaceOwner: vi.fn(),
  },
  delivery: {
    deliverWorkspaceInvite: vi.fn(),
  },
  repositories: {
    workspaces: {
      updateName: vi.fn(),
    },
  },
  revalidateWorkspaceCache: vi.fn(),
}));

vi.mock("@/lib/firebase/auth", () => ({
  requireEnrichedAuthContext: mocks.auth.requireEnrichedAuthContext,
}));

vi.mock("@/lib/firebase/workspace-access", () => ({
  requireWorkspaceAdmin: mocks.auth.requireWorkspaceAdmin,
  requireWorkspaceOwner: mocks.auth.requireWorkspaceOwner,
}));

vi.mock("@/lib/repositories/workspaces-repository", () => ({
  workspacesRepository: mocks.repositories.workspaces,
}));

vi.mock("@/lib/workspace/invite-delivery", () => ({
  deliverWorkspaceInvite: mocks.delivery.deliverWorkspaceInvite,
}));

vi.mock("@/lib/workspace/workspace-cookies", () => ({
  setWorkspaceStatusCookie: vi.fn(),
}));

vi.mock("@/lib/dal/cache-tags", () => ({
  revalidateWorkspaceCache: mocks.revalidateWorkspaceCache,
}));

describe("server action form contracts", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    mocks.auth.requireEnrichedAuthContext.mockResolvedValue({
      email: "owner@example.com",
      role: "owner",
      userId: "user-1",
      workspaceId: "ws-1",
    });
    mocks.auth.requireWorkspaceAdmin.mockResolvedValue({
      role: "owner",
      status: "active",
      userId: "user-1",
    });
    mocks.auth.requireWorkspaceOwner.mockResolvedValue({
      role: "owner",
      status: "active",
      userId: "user-1",
    });
  });

  it("renames the authenticated workspace from FormData and invalidates workspace cache", async () => {
    const { renameWorkspace } = await import("@/app/actions/workspace-settings");
    const formData = new FormData();
    formData.set("name", "  Acme Knowledge  ");

    await expect(renameWorkspace(formData)).resolves.toEqual({ ok: true });

    expect(mocks.auth.requireWorkspaceOwner).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "user-1", workspaceId: "ws-1" })
    );
    expect(mocks.repositories.workspaces.updateName).toHaveBeenCalledWith(
      "ws-1",
      "Acme Knowledge",
      "user-1"
    );
    expect(mocks.revalidateWorkspaceCache).toHaveBeenCalledWith({
      entity: "workspace",
      paths: ["/workspace/settings", "/", "/team"],
      recordId: "ws-1",
      userId: "user-1",
      workspaceId: "ws-1",
    });
  });

  it("returns a form error for blank workspace names without mutating data", async () => {
    const { renameWorkspace } = await import("@/app/actions/workspace-settings");
    const formData = new FormData();
    formData.set("name", " ");

    await expect(renameWorkspace(formData)).resolves.toEqual({
      error: "WORKSPACE_NAME_REQUIRED",
      ok: false,
    });

    expect(mocks.repositories.workspaces.updateName).not.toHaveBeenCalled();
    expect(mocks.revalidateWorkspaceCache).not.toHaveBeenCalled();
  });

  it("normalizes invite form input and sends invites through the authenticated workspace", async () => {
    const { sendWorkspaceInvitesFromState } = await import("@/app/actions/team-members");
    const formData = new FormData();
    formData.set("emails", " Alice@Example.com, bob@example.com, alice@example.com ");
    formData.set("role", "admin");

    await expect(sendWorkspaceInvitesFromState({ error: "", ok: false }, formData)).resolves.toEqual({
      ok: true,
    });

    expect(mocks.delivery.deliverWorkspaceInvite).toHaveBeenCalledTimes(2);
    expect(mocks.delivery.deliverWorkspaceInvite).toHaveBeenNthCalledWith(1, {
      email: "alice@example.com",
      invitedBy: "user-1",
      role: "admin",
      workspaceId: "ws-1",
    });
    expect(mocks.delivery.deliverWorkspaceInvite).toHaveBeenNthCalledWith(2, {
      email: "bob@example.com",
      invitedBy: "user-1",
      role: "admin",
      workspaceId: "ws-1",
    });
    expect(mocks.revalidateWorkspaceCache).toHaveBeenCalledWith({
      entity: "workspace-invites",
      paths: ["/team", "/workspace/settings"],
      userId: "user-1",
      workspaceId: "ws-1",
    });
  });

  it("keeps admin invite restrictions observable through form state", async () => {
    mocks.auth.requireWorkspaceAdmin.mockResolvedValue({
      role: "admin",
      status: "active",
      userId: "user-1",
    });
    const { sendWorkspaceInvitesFromState } = await import("@/app/actions/team-members");
    const formData = new FormData();
    formData.set("emails", "member@example.com");
    formData.set("role", "admin");

    await expect(sendWorkspaceInvitesFromState({ error: "", ok: false }, formData)).resolves.toEqual({
      error: "ADMIN_CANNOT_INVITE_ADMIN",
      ok: false,
    });

    expect(mocks.delivery.deliverWorkspaceInvite).not.toHaveBeenCalled();
    expect(mocks.revalidateWorkspaceCache).not.toHaveBeenCalled();
  });
});
