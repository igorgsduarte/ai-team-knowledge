"use client";

import { KeyboardEvent } from "react";
import { Bot, MessageCircle, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { deleteAgent } from "@/app/actions/agents";
import { Button } from "@/components/ui/button";
import { EntityCardAuthor } from "@/components/ui/entity-card-author";
import { ListingCard } from "@/components/ui/listing-card";
import { TagList } from "@/components/ui/tag-list";
import { stripMarkdown } from "@/lib/markdown";
import type { Agent } from "@/lib/types/domain";

type AgentCardProps = {
  agent: Agent;
  authorName: string;
  commentCount: number;
  currentUserId: string;
  onSelect: () => void;
};

export function AgentCard({ agent, authorName, commentCount, currentUserId, onSelect }: AgentCardProps) {
  const t = useTranslations("Agents");
  const title = agent.title ?? agent.name;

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
          <div className="flex items-center gap-2">
            {agent.createdBy === currentUserId ? (
              <form
                action={deleteAgent.bind(null, agent.id)}
                onClick={(event) => event.stopPropagation()}
              >
                <Button aria-label={t("delete")} size="icon" type="submit" variant="ghost">
                  <Trash2 size={16} />
                </Button>
              </form>
            ) : null}
          </div>
        }
        description={
          <>
            <p className="line-clamp-4">{stripMarkdown(agent.description || agent.body || "") || t("noContent")}</p>
            {agent.installationNotes ? (
              <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">
                {t("installationPreview", { notes: agent.installationNotes })}
              </p>
            ) : null}
            <div className="mt-3">
              <TagList tags={agent.tags ?? []} />
            </div>
          </>
        }
        footer={
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <EntityCardAuthor authorName={authorName} createdAt={agent.createdAt} />
            <span className="inline-flex items-center gap-2">
              <MessageCircle aria-hidden size={16} />
              <span>{t("comments", { count: commentCount })}</span>
            </span>
          </div>
        }
        icon={<Bot aria-hidden size={18} strokeWidth={2.1} />}
        onClick={onSelect}
        title={title}
      />
    </div>
  );
}
