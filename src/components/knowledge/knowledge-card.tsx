"use client";

import { ExternalLink, MessageCircle, Trash2 } from "lucide-react";
import { KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { deleteKnowledge } from "@/app/actions/knowledge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { EntityCardAuthor } from "@/components/ui/entity-card-author";
import { StatusBadge } from "@/components/ui/status-badge";
import { TagList } from "@/components/ui/tag-list";
import { stripMarkdown } from "@/lib/markdown";
import type { KnowledgeItem, KnowledgeType } from "@/lib/types/domain";

type KnowledgeCardProps = {
  authorName: string;
  commentCount: number;
  currentUserId: string;
  item: KnowledgeItem;
  onSelect: (item: KnowledgeItem) => void;
};

export function KnowledgeCard({ authorName, commentCount, currentUserId, item, onSelect }: KnowledgeCardProps) {
  const t = useTranslations("Knowledge");
  const type: KnowledgeType = item.type ?? "article";

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(item);
    }
  }

  return (
    <Card
      className="flex min-h-64 cursor-pointer flex-col transition-colors hover:border-primary/40 hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30"
      onClick={() => onSelect(item)}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
    >
      <CardHeader className="flex-row items-start justify-between gap-4">
        <EntityCardAuthor authorName={authorName} createdAt={item.createdAt} />
        <div className="flex items-center gap-2">
          <StatusBadge
            kind="knowledge"
            label={type === "link" ? t("typeLink") : t("typeArticle")}
            value={type}
          />
          {item.createdBy === currentUserId ? (
            <form
              action={deleteKnowledge.bind(null, item.id)}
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
        <CardTitle>{item.title}</CardTitle>
        <TagList tags={item.tags} />
        <p className="line-clamp-4 text-sm leading-6 text-muted-foreground">
          {stripMarkdown(item.summary || item.body || "") || t("noContent")}
        </p>
        {type === "link" && item.url ? (
          <a
            className="inline-flex items-center gap-2 break-all text-sm font-medium text-primary hover:underline"
            href={item.url}
            onClick={(event) => event.stopPropagation()}
            rel="noreferrer"
            target="_blank"
          >
            <ExternalLink size={14} />
            {item.url}
          </a>
        ) : null}
      </CardContent>
      <CardFooter className="gap-2 text-sm text-muted-foreground">
        <MessageCircle aria-hidden size={16} />
        <span>{t("comments", { count: commentCount })}</span>
      </CardFooter>
    </Card>
  );
}
