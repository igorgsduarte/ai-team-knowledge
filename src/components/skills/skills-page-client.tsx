"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { SkillCard } from "@/components/skills/skill-card";
import { EntityListToolbar } from "@/components/ui/entity-list-toolbar";
import { matchesEntityFilters, type AuthorOption } from "@/lib/entity-list-filters";
import type { Skill, UserSkill } from "@/lib/types/domain";

type SkillCardView = {
  authorName: string;
  commentCount: number;
  memberCount: number;
  searchText: string;
  skill: Skill;
  userSkill: UserSkill | null;
};

type SkillsPageClientProps = {
  authors: AuthorOption[];
  cards: SkillCardView[];
  tags: string[];
};

export function SkillsPageClient({
  authors,
  cards,
  tags,
}: SkillsPageClientProps) {
  const t = useTranslations("Skills");
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [authorId, setAuthorId] = useState("");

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
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((card) => (
          <SkillCard
            authorName={card.authorName}
            commentCount={card.commentCount}
            key={card.skill.id}
            memberCount={card.memberCount}
            onSelect={() => router.push(`/skills/${card.skill.id}`)}
            skill={card.skill}
            userSkill={card.userSkill}
          />
        ))}
        {visible.length === 0 ? <p className="empty-state">{t("empty")}</p> : null}
      </section>
    </>
  );
}
