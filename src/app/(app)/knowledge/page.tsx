import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/app-shell";
import { KnowledgeCreateDrawer } from "@/components/knowledge/knowledge-create-drawer";
import { KnowledgePageClient } from "@/components/knowledge/knowledge-page-client";
import { PageHeader } from "@/components/page-header";
import { UnauthenticatedError } from "@/lib/dal/session";
import { loadKnowledgePageData } from "@/lib/dal/workspace-data";

export default async function Page() {
  const common = await getTranslations("Common");
  const t = await getTranslations("Knowledge");
  let data: Awaited<ReturnType<typeof loadKnowledgePageData>>;

  try {
    data = await loadKnowledgePageData();
  } catch (error) {
    if (!(error instanceof UnauthenticatedError)) {
      throw error;
    }

    return (
      <AppShell section="knowledge">
        <p>{common("unauthenticated")}</p>
      </AppShell>
    );
  }

  return (
    <AppShell section="knowledge">
      <div className="content-stack space-y-6">
        <PageHeader actions={<KnowledgeCreateDrawer />} subtitle={t("subtitle")} title={t("pageTitle")} />
        <KnowledgePageClient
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
