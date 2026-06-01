import { getTranslations } from "next-intl/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Skill, UserSkill, UserSkillLevel } from "@/lib/types/domain";

type ProfileSkillsCardProps = {
  skills: Skill[];
  userSkills: UserSkill[];
};

export async function ProfileSkillsCard({ skills, userSkills }: ProfileSkillsCardProps) {
  const t = await getTranslations("Skills");
  const profileT = await getTranslations("Profile");
  const skillMap = new Map(skills.map((skill) => [skill.id, skill]));

  const levelLabels: Record<UserSkillLevel, string> = {
    beginner: t("level.beginner"),
    intermediate: t("level.intermediate"),
    advanced: t("level.advanced"),
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{profileT("mySkillsTitle", { count: userSkills.length })}</CardTitle>
      </CardHeader>
      <CardContent>
      <div className="grid gap-3">
        {userSkills.map((userSkill) => {
          const skill = skillMap.get(userSkill.skillId);
          if (!skill) {
            return null;
          }
          return (
            <div className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2" key={userSkill.id}>
              <span>{skill.title ?? skill.name}</span>
              <StatusBadge
                kind="skill"
                label={levelLabels[userSkill.level]}
                value={userSkill.level}
              />
            </div>
          );
        })}
        {userSkills.length === 0 ? <EmptyState title={profileT("mySkillsEmpty")} /> : null}
      </div>
      </CardContent>
    </Card>
  );
}
