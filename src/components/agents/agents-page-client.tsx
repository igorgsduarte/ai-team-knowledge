"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { AgentCard } from "@/components/agents/agent-card";
import { AgentDetailDrawer } from "@/components/agents/agent-detail-drawer";
import { EntityListToolbar } from "@/components/ui/entity-list-toolbar";
import { matchesEntityFilters, type AuthorOption } from "@/lib/entity-list-filters";
import type { Agent, Comment } from "@/lib/types/domain";

type AgentCardView = {
  agent: Agent;
  authorName: string;
  comments: Comment[];
  commentCount: number;
  content: string;
  searchText: string;
};

type AgentsPageClientProps = {
  authorNames: Record<string, string>;
  authors: AuthorOption[];
  cards: AgentCardView[];
  currentUserId: string;
  tags: string[];
};

export function AgentsPageClient({
  authorNames,
  authors,
  cards,
  currentUserId,
  tags,
}: AgentsPageClientProps) {
  const t = useTranslations("Agents");
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const visible = useMemo(
    () =>
      cards.filter((card) =>
        matchesEntityFilters(
          card.agent,
          { authorId, query, tag },
          () => card.searchText
        )
      ),
    [authorId, cards, query, tag]
  );
  const selected = selectedId ? cards.find((card) => card.agent.id === selectedId) ?? null : null;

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
      <section className="entity-list-grid">
        {visible.map((card) => (
          <AgentCard
            agent={card.agent}
            authorName={card.authorName}
            commentCount={card.commentCount}
            currentUserId={currentUserId}
            key={card.agent.id}
            onSelect={() => setSelectedId(card.agent.id)}
          />
        ))}
        {visible.length === 0 ? <p className="empty-state">{t("empty")}</p> : null}
      </section>
      <AgentDetailDrawer
        agent={selected?.agent ?? null}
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
      />
    </>
  );
}
