import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/app-shell";
import { McpActivationForm } from "@/components/mcp/mcp-activation-form";
import { McpKeyPanel } from "@/components/mcp/mcp-key-panel";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { WorkspaceDangerZone } from "@/components/workspace/workspace-danger-zone";
import { WorkspaceMembersPanel } from "@/components/workspace/workspace-members-panel";
import { WorkspaceSettingsPanel } from "@/components/workspace/workspace-settings-panel";
import { UnauthenticatedError } from "@/lib/dal/session";
import { loadWorkspaceSettingsPageData } from "@/lib/dal/workspace-data";

export default async function WorkspaceSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ pending?: string }>;
}) {
  const t = await getTranslations("WorkspaceSettings");
  let data: Awaited<ReturnType<typeof loadWorkspaceSettingsPageData>>;

  try {
    data = await loadWorkspaceSettingsPageData();
  } catch (error) {
    if (error instanceof UnauthenticatedError) {
      redirect("/sign-in");
    }

    if (error instanceof Error && error.message === "WORKSPACE_OWNER_REQUIRED") {
      return (
        <AppShell section="workspaceSettings">
          <p>{t("forbidden")}</p>
        </AppShell>
      );
    }

    throw error;
  }

  if (!data) {
    return (
      <AppShell section="workspaceSettings">
        <p>{t("forbidden")}</p>
      </AppShell>
    );
  }

  const params = await searchParams;

  return (
    <AppShell section="workspaceSettings" workspaceName={data.workspace.name}>
      <div className="content-stack space-y-6">
        <PageHeader subtitle={t("subtitle")} title={t("pageTitle")} />
        {params.pending ? <p className="banner-warning">{t("pendingBanner")}</p> : null}
        <WorkspaceSettingsPanel stats={data.stats} />
        <WorkspaceMembersPanel invites={data.invites} members={data.workspace.members} />
        <Card>
          <CardHeader>
            <CardTitle>{t("mcpTitle")}</CardTitle>
            <CardDescription>{t("mcpDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <McpActivationForm enabled={data.mcpSettings?.enabled ?? false} />
          </CardContent>
        </Card>
        <McpKeyPanel keyCount={data.mcpKeyCount} />
        <WorkspaceDangerZone stats={data.stats} />
      </div>
    </AppShell>
  );
}
