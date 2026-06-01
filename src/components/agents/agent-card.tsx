"use client";

import { KeyboardEvent } from "react";
import { MessageCircle, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { deleteAgent } from "@/app/actions/agents";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { EntityCardAuthor } from "@/components/ui/entity-card-author";
import { TagList } from "@/components/ui/tag-list";
import { stripMarkdown } from "@/lib/markdown";
import type { Agent } from "@/lib/types/domain";

type AgentCardProps = {
  agent: Agent;
  authorName: string;
  commentCount: number;
  currentUserId: string;
  onSelect: (agent: Agent) => void;
};

export function AgentCard({ agent, authorName, commentCount, currentUserId, onSelect }: AgentCardProps) {
  const t = useTranslations("Agents");
  const title = agent.title ?? agent.name;

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(agent);
    }
  }

  return (
    <Card
      className="flex min-h-64 cursor-pointer flex-col transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
      onClick={() => onSelect(agent)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
    >
      <CardHeader className="flex-row items-start justify-between gap-4">
        <EntityCardAuthor authorName={authorName} createdAt={agent.createdAt} />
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
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        <CardTitle>{title}</CardTitle>
        <TagList tags={agent.tags ?? []} />
        <p className="line-clamp-4 text-sm leading-6 text-muted-foreground">
          {stripMarkdown(agent.description || agent.summary || "") || t("noContent")}
        </p>
        {agent.installationNotes ? (
          <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
            {t("installationPreview", { notes: agent.installationNotes })}
          </p>
        ) : null}
      </CardContent>
      <CardFooter className="gap-2 text-sm text-muted-foreground">
        <MessageCircle aria-hidden size={16} />
        <span>{t("comments", { count: commentCount })}</span>
      </CardFooter>
    </Card>
  );
}
