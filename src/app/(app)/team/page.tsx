import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/app-shell";
import { TeamPageClient } from "@/components/team/team-page-client";
import { UnauthenticatedError } from "@/lib/dal/session";
import { loadTeamPageData } from "@/lib/dal/workspace-data";

export default async function TeamPage() {
  const common = await getTranslations("Common");
  let data: Awaited<ReturnType<typeof loadTeamPageData>>;

  try {
    data = await loadTeamPageData();
  } catch (error) {
    if (!(error instanceof UnauthenticatedError)) {
      throw error;
    }

    return (
      <AppShell section="team">
        <p>{common("unauthenticated")}</p>
      </AppShell>
    );
  }

  return (
    <AppShell section="team">
      <div className="content-stack space-y-6">
        <TeamPageClient
          actorRole={data.actorRole}
          actorUserId={data.actorUserId}
          canManage={data.canManage}
          invites={data.invites}
          members={data.members}
        />
      </div>
    </AppShell>
  );
}
