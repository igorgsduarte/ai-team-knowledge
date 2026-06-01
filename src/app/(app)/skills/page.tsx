import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { SkillCreateDrawer } from "@/components/skills/skill-create-drawer";
import { SkillsPageClient } from "@/components/skills/skills-page-client";
import { UnauthenticatedError } from "@/lib/dal/session";
import { loadSkillsPageData } from "@/lib/dal/workspace-data";

export default async function Page() {
  const common = await getTranslations("Common");
  let data: Awaited<ReturnType<typeof loadSkillsPageData>>;

  try {
    data = await loadSkillsPageData();
  } catch (error) {
    if (!(error instanceof UnauthenticatedError)) {
      throw error;
    }

    return (
      <AppShell section="skills">
        <p>{common("unauthenticated")}</p>
      </AppShell>
    );
  }

  const t = await getTranslations("Skills");

  return (
    <AppShell section="skills">
      <div className="content-stack space-y-6">
        <PageHeader actions={<SkillCreateDrawer />} subtitle={t("subtitle")} title={t("pageTitle")} />
        <SkillsPageClient
          authorNames={data.authorNames}
          authors={data.authors}
          cards={data.cards}
          currentUserId={data.currentUserId}
          tags={data.tags}
          userSkills={data.userSkills}
        />
      </div>
    </AppShell>
  );
}
