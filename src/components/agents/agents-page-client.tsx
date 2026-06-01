"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AgentCard } from "@/components/agents/agent-card";
import { EntityListToolbar } from "@/components/ui/entity-list-toolbar";
import { matchesEntityFilters, type AuthorOption } from "@/lib/entity-list-filters";
import type { Agent } from "@/lib/types/domain";

type AgentCardView = {
  agent: Agent;
  authorName: string;
  commentCount: number;
  searchText: string;
};

type AgentsPageClientProps = {
  authors: AuthorOption[];
  cards: AgentCardView[];
  currentUserId: string;
  tags: string[];
};

export function AgentsPageClient({
  authors,
  cards,
  currentUserId,
  tags,
}: AgentsPageClientProps) {
  const t = useTranslations("Agents");
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [authorId, setAuthorId] = useState("");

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
          <AgentCard
            agent={card.agent}
            authorName={card.authorName}
            commentCount={card.commentCount}
            currentUserId={currentUserId}
            key={card.agent.id}
            onSelect={() => router.push(`/agents/${card.agent.id}`)}
          />
        ))}
        {visible.length === 0 ? <p className="empty-state">{t("empty")}</p> : null}
      </section>
    </>
  );
}
