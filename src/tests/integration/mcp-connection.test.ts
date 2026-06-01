import { beforeEach, describe, expect, it, vi } from "vitest";
import { generateApiKey, hashApiKey } from "@/lib/mcp/key-hash";
import type { McpApiKeyRecord, McpWorkspaceSettings } from "@/lib/types/mcp";

const records = {
  settings: null as McpWorkspaceSettings | null,
  key: null as McpApiKeyRecord | null,
};

const authState = vi.hoisted(() => ({
  requireAuthContext: vi.fn(async () => ({ userId: "admin-1", workspaceId: "w1" })),
  requireWorkspaceAdmin: vi.fn(async () => ({ role: "admin", status: "active", userId: "admin-1" })),
}));

vi.mock("@/lib/firebase/auth", () => ({
  requireAuthContext: authState.requireAuthContext,
}));

vi.mock("@/lib/firebase/workspace-access", () => ({
  requireWorkspaceAdmin: authState.requireWorkspaceAdmin,
}));

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

vi.mock("@/lib/repositories/mcp-repository", () => ({
  mcpRepository: {
    async setWorkspaceMcp(input: McpWorkspaceSettings) {
      records.settings = input;
      return input;
    },
    async getWorkspaceMcp(workspaceId: string) {
      return records.settings?.workspaceId === workspaceId ? records.settings : null;
    },
    async createKey(input: Omit<McpApiKeyRecord, "id" | "createdAt">) {
      records.key = { ...input, id: "key-1", createdAt: new Date().toISOString() };
      return records.key;
    },
    async findActiveByPrefix(workspaceId: string, keyPrefix: string) {
      if (records.key?.workspaceId !== workspaceId || records.key.keyPrefix !== keyPrefix || records.key.status !== "active") {
        return null;
      }
      return records.key;
    },
  },
}));

describe("mcp connection", () => {
  beforeEach(() => {
    vi.resetModules();
    authState.requireAuthContext.mockReset();
    authState.requireAuthContext.mockResolvedValue({ userId: "admin-1", workspaceId: "w1" });
    authState.requireWorkspaceAdmin.mockReset();
    authState.requireWorkspaceAdmin.mockResolvedValue({ role: "admin", status: "active", userId: "admin-1" });
    records.settings = null;
    records.key = null;
  });

  it("accepts valid key for enabled workspace", async () => {
    const { mcpRepository } = await import("@/lib/repositories/mcp-repository");
    const { validateMcpConnection } = await import("@/lib/mcp/validator");

    const key = generateApiKey();
    await mcpRepository.setWorkspaceMcp({
      workspaceId: "w1",
      enabled: true,
      updatedAt: new Date().toISOString(),
      updatedBy: "u1",
    });

    await mcpRepository.createKey({
      workspaceId: "w1",
      keyPrefix: key.slice(0, 12),
      keyHash: hashApiKey(key),
      status: "active",
      createdBy: "u1",
    });

    const result = await validateMcpConnection({ workspaceId: "w1", apiKey: key });
    expect(result.ok).toBe(true);
  });

  it("keeps the MCP connect API as an external apiKey + workspaceId contract", async () => {
    const { mcpRepository } = await import("@/lib/repositories/mcp-repository");
    const { POST } = await import("@/app/api/mcp/connect/route");

    const key = generateApiKey();
    await mcpRepository.setWorkspaceMcp({
      workspaceId: "w1",
      enabled: true,
      updatedAt: new Date().toISOString(),
      updatedBy: "u1",
    });
    await mcpRepository.createKey({
      workspaceId: "w1",
      keyPrefix: key.slice(0, 12),
      keyHash: hashApiKey(key),
      status: "active",
      createdBy: "u1",
    });

    const response = await POST(
      new Request("http://localhost/api/mcp/connect", {
        body: JSON.stringify({ apiKey: key, workspaceId: "w1" }),
        method: "POST",
      })
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ ok: true, code: "OK" });
  });

  it("requires workspace admin before changing MCP settings", async () => {
    authState.requireWorkspaceAdmin.mockRejectedValueOnce(new Error("ADMIN_REQUIRED"));
    const { setMcpEnabled } = await import("@/app/actions/mcp-connections");

    await expect(setMcpEnabled(true)).rejects.toThrow("ADMIN_REQUIRED");
    expect(records.settings).toBeNull();
    expect(authState.requireWorkspaceAdmin).toHaveBeenCalledWith({ userId: "admin-1", workspaceId: "w1" });
  });

  it("creates MCP keys scoped to the authenticated workspace after admin gate", async () => {
    const { createMcpKey } = await import("@/app/actions/mcp-keys");

    const result = await createMcpKey();

    expect(result.workspaceId).toBe("w1");
    expect(result.createdBy).toBe("admin-1");
    expect(result.plainKey).toMatch(/^mcp_/);
    expect(authState.requireWorkspaceAdmin).toHaveBeenCalledWith({ userId: "admin-1", workspaceId: "w1" });
  });
});
