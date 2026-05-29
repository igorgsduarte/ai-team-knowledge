"use client";

import { ReactNode, useEffect, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Drawer } from "@/components/ui/drawer";
import { MarkdownEditor } from "@/components/ui/markdown-editor";
import { MarkdownViewer } from "@/components/ui/markdown-viewer";
import { RelativeTime } from "@/components/ui/relative-time";
import { TagList } from "@/components/ui/tag-list";
import { EntityCommentsSection } from "@/components/ui/entity-comments-section";
import { UserAvatar } from "@/components/ui/user-avatar";
import { Label } from "@/components/ui/label";
import type { Comment } from "@/lib/types/domain";

type EntityMarkdownDrawerProps = {
  authorNames?: Record<string, string>;
  currentUserId?: string;
  entityId?: string;
  entityType?: Comment["entityType"];
  authorName: string;
  contentLabel: string;
  createdAt: string;
  drawerTitle: string;
  editable: boolean;
  extra?: ReactNode;
  fields?: ReactNode;
  loadContent: () => Promise<string | null>;
  loadingLabel: string;
  onOpenChange: (open: boolean) => void;
  onSave: (formData: FormData) => Promise<void>;
  open: boolean;
  previewContent?: string;
  saveLabel: string;
  savingLabel: string;
  tags: string[];
};

export function EntityMarkdownDrawer({
  authorName,
  authorNames,
  contentLabel,
  createdAt,
  currentUserId,
  drawerTitle,
  editable,
  entityId,
  entityType,
  extra,
  fields,
  loadContent,
  loadingLabel,
  onOpenChange,
  onSave,
  open,
  previewContent = "",
  saveLabel,
  savingLabel,
  tags,
}: EntityMarkdownDrawerProps) {
  const [content, setContent] = useState(previewContent);
  const [loading, setLoading] = useState(false);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (!open) {
      return;
    }

    setContent(previewContent);
    setLoading(true);
    void loadContent()
      .then((next) => {
        if (next !== null) {
          setContent(next);
        }
      })
      .catch(() => {
        setContent(previewContent);
      })
      .finally(() => setLoading(false));
  }, [loadContent, open, previewContent]);

  function handleSubmit(formData: FormData) {
    formData.set("body", content);
    startTransition(async () => {
      await onSave(formData);
      onOpenChange(false);
    });
  }

  return (
    <Drawer onOpenChange={onOpenChange} open={open} size="wide" title={drawerTitle}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 rounded-lg border border-border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <UserAvatar name={authorName} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{authorName}</p>
              <RelativeTime date={createdAt} />
            </div>
          </div>
          <TagList tags={tags} />
        </div>

        {extra}

        {editable ? (
          <form action={handleSubmit} className="flex flex-col gap-5">
            {fields}
            <div className="grid gap-2">
              <Label>{contentLabel}</Label>
              <MarkdownEditor onChange={setContent} value={content} />
            </div>
            <Button className="self-start" disabled={pending || loading} type="submit">
              {pending ? savingLabel : saveLabel}
            </Button>
          </form>
        ) : (
          <div>
            {loading ? <p className="text-sm text-muted-foreground">{loadingLabel}</p> : <MarkdownViewer value={content} />}
          </div>
        )}

        {entityType && entityId && currentUserId && authorNames ? (
          <EntityCommentsSection
            authorNames={authorNames}
            currentUserId={currentUserId}
            entityId={entityId}
            entityType={entityType}
          />
        ) : null}
      </div>
    </Drawer>
  );
}
