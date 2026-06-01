import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/app-shell";
import { AgentCreateDrawer } from "@/components/agents/agent-create-drawer";
import { AgentsPageClient } from "@/components/agents/agents-page-client";
import { PageHeader } from "@/components/page-header";
import { UnauthenticatedError } from "@/lib/dal/session";
import { loadAgentsPageData } from "@/lib/dal/workspace-data";

export default async function Page() {
  const common = await getTranslations("Common");
  const t = await getTranslations("Agents");
  let data: Awaited<ReturnType<typeof loadAgentsPageData>>;

  try {
    data = await loadAgentsPageData();
  } catch (error) {
    if (!(error instanceof UnauthenticatedError)) {
      throw error;
    }

    return (
      <AppShell section="agents">
        <p>{common("unauthenticated")}</p>
      </AppShell>
    );
  }

  return (
    <AppShell section="agents">
      <div className="content-stack space-y-6">
        <PageHeader actions={<AgentCreateDrawer />} subtitle={t("subtitle")} title={t("pageTitle")} />
        <AgentsPageClient
          authorNames={data.authorNames}
          authors={data.authors}
          cards={data.cards}
          currentUserId={data.currentUserId}
          tags={data.tags}
        />
      </div>
    </AppShell>
  );
}
