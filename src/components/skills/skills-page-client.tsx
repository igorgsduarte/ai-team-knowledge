"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { MySkillsPanel } from "@/components/skills/my-skills-panel";
import { SkillCard } from "@/components/skills/skill-card";
import { SkillDetailDrawer } from "@/components/skills/skill-detail-drawer";
import { EntityListToolbar } from "@/components/ui/entity-list-toolbar";
import { matchesEntityFilters, type AuthorOption } from "@/lib/entity-list-filters";
import type { Comment, Skill, UserSkill } from "@/lib/types/domain";

type SkillCardView = {
  authorName: string;
  comments: Comment[];
  commentCount: number;
  content: string;
  memberCount: number;
  searchText: string;
  skill: Skill;
  userSkill: UserSkill | null;
};

type SkillsPageClientProps = {
  authorNames: Record<string, string>;
  authors: AuthorOption[];
  cards: SkillCardView[];
  currentUserId: string;
  tags: string[];
  userSkills: UserSkill[];
};

export function SkillsPageClient({
  authorNames,
  authors,
  cards,
  currentUserId,
  tags,
  userSkills,
}: SkillsPageClientProps) {
  const t = useTranslations("Skills");
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const skills = useMemo(() => cards.map((card) => card.skill), [cards]);
  const selected = selectedId ? cards.find((card) => card.skill.id === selectedId) ?? null : null;

  const visible = useMemo(
    () =>
      cards.filter((card) =>
        matchesEntityFilters(
          card.skill,
          { authorId, query, tag },
          () => card.searchText
        )
      ),
    [authorId, cards, query, tag]
  );

  return (
    <>
      <MySkillsPanel skills={skills} userSkills={userSkills} />
      <EntityListToolbar
        authorId={authorId}
        authors={authors}
        onAuthorChange={setAuthorId}
        onQueryChange={setQuery}
        onTagChange={setTag}
        query={query}
        searchPlaceholder={t("searchPlaceholder")}
        tag={tag}
        tags={tags}
      />
      <section className="entity-list-grid">
        {visible.map((card) => (
          <SkillCard
            authorName={card.authorName}
            commentCount={card.commentCount}
            key={card.skill.id}
            memberCount={card.memberCount}
            onSelect={() => setSelectedId(card.skill.id)}
            skill={card.skill}
            userSkill={card.userSkill}
          />
        ))}
        {visible.length === 0 ? <p className="empty-state">{t("empty")}</p> : null}
      </section>
      <SkillDetailDrawer
        authorName={selected?.authorName ?? ""}
        authorNames={authorNames}
        content={selected?.content ?? ""}
        currentUserId={currentUserId}
        initialComments={selected?.comments ?? []}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedId(null);
          }
        }}
        open={selected !== null}
        skill={selected?.skill ?? null}
      />
    </>
  );
}
