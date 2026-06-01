"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { KnowledgeCard } from "@/components/knowledge/knowledge-card";
import { KnowledgeDetailDrawer } from "@/components/knowledge/knowledge-detail-drawer";
import { KnowledgeToolbar } from "@/components/knowledge/knowledge-toolbar";
import { matchesEntityFilters, type AuthorOption } from "@/lib/entity-list-filters";
import type { Comment, KnowledgeItem, KnowledgeType } from "@/lib/types/domain";

type KnowledgeCardView = {
  authorName: string;
  comments: Comment[];
  commentCount: number;
  content: string;
  item: KnowledgeItem;
  searchText: string;
};

type KnowledgePageClientProps = {
  authorNames: Record<string, string>;
  authors: AuthorOption[];
  cards: KnowledgeCardView[];
  currentUserId: string;
  tags: string[];
};

function matchesType(item: KnowledgeItem, type: "all" | KnowledgeType): boolean {
  return type === "all" || (item.type ?? "article") === type;
}

export function KnowledgePageClient({
  authorNames,
  authors,
  cards,
  currentUserId,
  tags,
}: KnowledgePageClientProps) {
  const t = useTranslations("Knowledge");
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [type, setType] = useState<"all" | KnowledgeType>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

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
  const selected = selectedId ? cards.find((card) => card.item.id === selectedId) ?? null : null;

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
      <section className="entity-list-grid">
        {visible.map((card) => (
          <KnowledgeCard
            authorName={card.authorName}
            commentCount={card.commentCount}
            currentUserId={currentUserId}
            item={card.item}
            key={card.item.id}
            onSelect={() => setSelectedId(card.item.id)}
          />
        ))}
        {visible.length === 0 ? <p className="empty-state">{t("empty")}</p> : null}
      </section>
      <KnowledgeDetailDrawer
        authorName={selected?.authorName ?? ""}
        authorNames={authorNames}
        content={selected?.content ?? ""}
        currentUserId={currentUserId}
        initialComments={selected?.comments ?? []}
        item={selected?.item ?? null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedId(null);
          }
        }}
        open={selected !== null}
      />
    </>
  );
}
