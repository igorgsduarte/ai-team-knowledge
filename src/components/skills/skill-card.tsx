"use client";

import { KeyboardEvent } from "react";
import { MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { EntityCardAuthor } from "@/components/ui/entity-card-author";
import { StatusBadge } from "@/components/ui/status-badge";
import { TagList } from "@/components/ui/tag-list";
import { stripMarkdown } from "@/lib/markdown";
import type { Skill, UserSkill } from "@/lib/types/domain";
import { AddSkillButton } from "@/components/skills/add-skill-button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

type SkillCardProps = {
  authorName: string;
  commentCount: number;
  memberCount: number;
  onSelect: (skill: Skill) => void;
  skill: Skill;
  userSkill: UserSkill | null;
};

export function SkillCard({
  authorName,
  commentCount,
  memberCount,
  onSelect,
  skill,
  userSkill,
}: SkillCardProps) {
  const t = useTranslations("Skills");
  const title = skill.title ?? skill.name;

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(skill);
    }
  }

  return (
    <Card
      className="flex min-h-64 cursor-pointer flex-col transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
      onClick={() => onSelect(skill)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
    >
      <CardHeader className="flex-row items-start justify-between gap-4">
        <EntityCardAuthor authorName={authorName} createdAt={skill.createdAt} />
        <div className="flex items-center gap-2" onClick={(event) => event.stopPropagation()}>
          {userSkill ? (
            <StatusBadge
              kind="skill"
              label={t(`level.${userSkill.level}`)}
              value={userSkill.level}
            />
          ) : (
            <AddSkillButton skillId={skill.id} />
          )}
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        <CardTitle>{title}</CardTitle>
        <p className="line-clamp-4 text-sm leading-6 text-muted-foreground">
          {stripMarkdown(skill.description || skill.prompt || "") || t("noPrompt")}
        </p>
        {skill.installationNotes ? (
          <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
            {t("installationPreview", { notes: skill.installationNotes })}
          </p>
        ) : null}
        <TagList tags={skill.tags ?? []} />
      </CardContent>
      <CardFooter className="justify-between gap-3 text-sm text-muted-foreground">
        <span>{t("memberCount", { count: memberCount })}</span>
        <span className="inline-flex items-center gap-2">
          <MessageCircle aria-hidden size={16} />
          <span>{t("comments", { count: commentCount })}</span>
        </span>
      </CardFooter>
    </Card>
  );
}
