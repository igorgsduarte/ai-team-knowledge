"use client";

import { KeyboardEvent } from "react";
import { MessageCircle, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { EntityCardAuthor } from "@/components/ui/entity-card-author";
import { ListingCard } from "@/components/ui/listing-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { TagList } from "@/components/ui/tag-list";
import { stripMarkdown } from "@/lib/markdown";
import type { Skill, UserSkill } from "@/lib/types/domain";
import { AddSkillButton } from "@/components/skills/add-skill-button";

type SkillCardProps = {
  authorName: string;
  commentCount: number;
  memberCount: number;
  onSelect: () => void;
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
      onSelect();
    }
  }

  return (
    <div onKeyDown={handleKeyDown}>
      <ListingCard
        actions={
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
        }
        description={
          <>
            <p className="line-clamp-4">{stripMarkdown(skill.description || skill.body || "") || t("noPrompt")}</p>
            {skill.installationNotes ? (
              <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">
                {t("installationPreview", { notes: skill.installationNotes })}
              </p>
            ) : null}
            <div className="mt-3">
              <TagList tags={skill.tags ?? []} />
            </div>
          </>
        }
        footer={
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <EntityCardAuthor authorName={authorName} createdAt={skill.createdAt} />
            <div className="flex items-center gap-4">
              <span>{t("memberCount", { count: memberCount })}</span>
              <span className="inline-flex items-center gap-2">
                <MessageCircle aria-hidden size={16} />
                <span>{t("comments", { count: commentCount })}</span>
              </span>
            </div>
          </div>
        }
        icon={<Sparkles aria-hidden size={18} strokeWidth={2.1} />}
        onClick={onSelect}
        title={title}
      />
    </div>
  );
}
