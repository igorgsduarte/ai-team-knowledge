"use server";

import { revalidateWorkspaceCache } from "@/lib/dal/cache-tags";
import { requireAuthContext } from "@/lib/firebase/auth";
import { requireWorkspaceAdmin } from "@/lib/firebase/workspace-access";
import { mcpRepository } from "@/lib/repositories/mcp-repository";

export async function setMcpEnabled(enabled: boolean) {
  const auth = await requireAuthContext();
  await requireWorkspaceAdmin(auth);

  const result = await mcpRepository.setWorkspaceMcp({
    workspaceId: auth.workspaceId,
    enabled,
    updatedAt: new Date().toISOString(),
    updatedBy: auth.userId,
  });
  revalidateWorkspaceCache({
    entity: "mcp",
    paths: ["/workspace/settings"],
    userId: auth.userId,
    workspaceId: auth.workspaceId,
  });
  return result;
}

export async function setMcpEnabledFromForm(formData: FormData): Promise<void> {
  await setMcpEnabled(String(formData.get("enabled")) === "true");
}
