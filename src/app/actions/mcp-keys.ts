"use server";

import { revalidateWorkspaceCache } from "@/lib/dal/cache-tags";
import { requireAuthContext } from "@/lib/firebase/auth";
import { requireWorkspaceAdmin } from "@/lib/firebase/workspace-access";
import { generateApiKey, hashApiKey } from "@/lib/mcp/key-hash";
import { mcpRepository } from "@/lib/repositories/mcp-repository";

export type McpKeyActionState =
  | { ok: true; plainKey: string }
  | { ok: false; error: string; plainKey?: undefined };

export async function createMcpKey(expiresAt?: string) {
  const auth = await requireAuthContext();
  await requireWorkspaceAdmin(auth);

  const plain = generateApiKey();
  const rec = await mcpRepository.createKey({
    workspaceId: auth.workspaceId,
    keyPrefix: plain.slice(0, 12),
    keyHash: hashApiKey(plain),
    status: "active",
    createdBy: auth.userId,
    expiresAt,
  });

  revalidateWorkspaceCache({
    entity: "mcp",
    paths: ["/workspace/settings"],
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
  return { ...rec, plainKey: plain };
}

export async function createMcpKeyFromState(
  _previousState: McpKeyActionState,
  formData: FormData
): Promise<McpKeyActionState> {
  const expiresAt = String(formData.get("expiresAt") || "") || undefined;
  const result = await createMcpKey(expiresAt);
  return { ok: true, plainKey: result.plainKey };
}

export async function revokeMcpKey(keyId: string) {
  const auth = await requireAuthContext();
  await requireWorkspaceAdmin(auth);
  const result = await mcpRepository.revokeKey(auth.workspaceId, keyId, auth.userId);
  revalidateWorkspaceCache({
    entity: "mcp",
    paths: ["/workspace/settings"],
    recordId: keyId,
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
  return result;
}

export async function rotateMcpKey(keyId: string) {
  await revokeMcpKey(keyId);
  return createMcpKey();
}
