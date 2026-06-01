"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { KnowledgeCard } from "@/components/knowledge/knowledge-card";
import { KnowledgeToolbar } from "@/components/knowledge/knowledge-toolbar";
import { matchesEntityFilters, type AuthorOption } from "@/lib/entity-list-filters";
import type { KnowledgeItem, KnowledgeType } from "@/lib/types/domain";

type KnowledgeCardView = {
  authorName: string;
  commentCount: number;
  item: KnowledgeItem;
  searchText: string;
};

type KnowledgePageClientProps = {
  authors: AuthorOption[];
  cards: KnowledgeCardView[];
  currentUserId: string;
  tags: string[];
};

function matchesType(item: KnowledgeItem, type: "all" | KnowledgeType): boolean {
  return type === "all" || (item.type ?? "article") === type;
}

export function KnowledgePageClient({
  authors,
  cards,
  currentUserId,
  tags,
}: KnowledgePageClientProps) {
  const t = useTranslations("Knowledge");
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [type, setType] = useState<"all" | KnowledgeType>("all");

  const visible = useMemo(
    () =>
      cards.filter((card) => {
        if (!matchesType(card.item, type)) {
          return false;
        }
        return matchesEntityFilters(
          card.item,
          { authorId, query, tag },
          () => card.searchText
        );
      }),
    [authorId, cards, query, tag, type]
  );

  return (
    <>
      <KnowledgeToolbar
        authorId={authorId}
        authors={authors}
        onAuthorChange={setAuthorId}
        onQueryChange={setQuery}
        onTagChange={setTag}
        onTypeChange={setType}
        query={query}
        tag={tag}
        tags={tags}
        type={type}
      />
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((card) => (
          <KnowledgeCard
            authorName={card.authorName}
            commentCount={card.commentCount}
            currentUserId={currentUserId}
            item={card.item}
            key={card.item.id}
            onSelect={() => router.push(`/knowledge/${card.item.id}`)}
          />
        ))}
        {visible.length === 0 ? <p className="empty-state">{t("empty")}</p> : null}
      </section>
    </>
  );
}
