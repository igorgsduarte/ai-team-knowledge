"use server";

import { requireAuthContext } from "@/lib/firebase/auth";
import { requireWorkspaceAdmin } from "@/lib/firebase/workspace-access";
import { mcpRepository } from "@/lib/repositories/mcp-repository";

export async function setMcpEnabled(enabled: boolean) {
  const auth = await requireAuthContext();
  await requireWorkspaceAdmin(auth);

  return mcpRepository.setWorkspaceMcp({
    workspaceId: auth.workspaceId,
    enabled,
    updatedAt: new Date().toISOString(),
    updatedBy: auth.userId,
  });
}
