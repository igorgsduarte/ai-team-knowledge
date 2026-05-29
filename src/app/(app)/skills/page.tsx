import { getTranslations } from "next-intl/server";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { SkillCreateDrawer } from "@/components/skills/skill-create-drawer";
import { SkillsPageClient } from "@/components/skills/skills-page-client";
import { collectAuthors, collectTags } from "@/lib/entity-list-filters";
import { getAuthContext } from "@/lib/firebase/auth";
import { commentsRepository } from "@/lib/repositories/comments-repository";
import { skillsRepository } from "@/lib/repositories/skills-repository";
import { userSkillsRepository } from "@/lib/repositories/user-skills-repository";
import { usersRepository } from "@/lib/repositories/users-repository";

export default async function Page() {
  const common = await getTranslations("Common");
  const auth = await getAuthContext();
  if (!auth?.workspaceId) {
    return (
      <AppShell section="skills">
        <p>{common("unauthenticated")}</p>
      </AppShell>
    );
  }

  const t = await getTranslations("Skills");
  const skills = await skillsRepository.list(auth.workspaceId);
  const members = await usersRepository.getUsersByWorkspace(auth.workspaceId);
  const authorNames: Record<string, string> = Object.fromEntries(
    members.map((member) => [member.id, member.name ?? t("unknownAuthor")])
  );
  const userSkills = await userSkillsRepository.listByUser(auth.workspaceId, auth.userId);
  const userSkillBySkillId = Object.fromEntries(
    userSkills.map((userSkill) => [userSkill.skillId, userSkill])
  );

  const cards = await Promise.all(
    skills.map(async (skill) => {
      const content = await skillsRepository.getContent(auth.workspaceId, skill.id);
      const commentCount = (
        await commentsRepository.listByEntity(auth.workspaceId, "skill", skill.id)
      ).length;
      return {
        authorName: authorNames[skill.createdBy] ?? t("unknownAuthor"),
        commentCount,
        content: content ?? skill.prompt ?? skill.description ?? "",
        memberCount: await userSkillsRepository.countBySkill(auth.workspaceId, skill.id),
        searchText: `${skill.name} ${skill.description ?? ""} ${content ?? skill.prompt ?? ""} ${(skill.tags ?? []).join(" ")}`,
        skill,
        userSkill: userSkillBySkillId[skill.id] ?? null,
      };
    })
  );
  const tagOptions = collectTags(skills);
  const authorOptions = collectAuthors(skills, authorNames, t("unknownAuthor"));

  return (
    <AppShell section="skills">
      <div className="content-stack space-y-6">
        <PageHeader actions={<SkillCreateDrawer />} subtitle={t("subtitle")} title={t("pageTitle")} />
        <SkillsPageClient
          authorNames={authorNames}
          authors={authorOptions}
          cards={cards}
          currentUserId={auth.userId}
          tags={tagOptions}
          userSkills={userSkills}
        />
      </div>
    </AppShell>
  );
}
