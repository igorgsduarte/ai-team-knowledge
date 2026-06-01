"use client";

import { BookOpenText, ExternalLink, MessageCircle, Trash2 } from "lucide-react";
import { KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { deleteKnowledge } from "@/app/actions/knowledge";
import { Button } from "@/components/ui/button";
import { EntityCardAuthor } from "@/components/ui/entity-card-author";
import { ListingCard } from "@/components/ui/listing-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { TagList } from "@/components/ui/tag-list";
import { stripMarkdown } from "@/lib/markdown";
import type { KnowledgeItem, KnowledgeType } from "@/lib/types/domain";

type KnowledgeCardProps = {
  authorName: string;
  commentCount: number;
  currentUserId: string;
  item: KnowledgeItem;
  onSelect: () => void;
};

export function KnowledgeCard({ authorName, commentCount, currentUserId, item, onSelect }: KnowledgeCardProps) {
  const t = useTranslations("Knowledge");
  const type: KnowledgeType = item.type ?? "article";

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
        }
        description={
          <>
            <p className="line-clamp-4">{stripMarkdown(item.summary || item.body || "") || t("noContent")}</p>
            {type === "link" && item.url ? (
              <a
                className="mt-2 inline-flex items-center gap-2 break-all text-sm font-medium text-primary hover:underline"
                href={item.url}
                onClick={(event) => event.stopPropagation()}
                rel="noreferrer"
                target="_blank"
              >
                <ExternalLink size={14} />
                {item.url}
              </a>
            ) : null}
            <div className="mt-3">
              <TagList tags={item.tags} />
            </div>
          </>
        }
        footer={
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <EntityCardAuthor authorName={authorName} createdAt={item.createdAt} />
            <span className="inline-flex items-center gap-2">
              <MessageCircle aria-hidden size={16} />
              <span>{t("comments", { count: commentCount })}</span>
            </span>
          </div>
        }
        icon={<BookOpenText aria-hidden size={18} strokeWidth={2.1} />}
        onClick={onSelect}
        title={item.title}
      />
    </div>
  );
}
