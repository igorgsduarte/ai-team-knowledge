"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { createComment, deleteComment, updateComment } from "@/app/actions/comments";
import { EntityCardAuthor } from "@/components/ui/entity-card-author";
import type { Comment } from "@/lib/types/domain";

type EntityCommentsSectionProps = {
  authorNames: Record<string, string>;
  currentUserId: string;
  entityId: string;
  entityType: Comment["entityType"];
  initialComments: Comment[];
};

export function EntityCommentsSection({
  authorNames,
  currentUserId,
  entityId,
  entityType,
  initialComments,
}: EntityCommentsSectionProps) {
  const t = useTranslations("Common");
  const router = useRouter();
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingBody, setEditingBody] = useState("");
  const [pending, startTransition] = useTransition();

  function handleCreate(formData: FormData) {
    const body = draft.trim();
    if (!body) {
      return;
    }
    formData.set("entityType", entityType);
    formData.set("entityId", entityId);
    formData.set("body", body);
    startTransition(async () => {
      await createComment(formData);
      setDraft("");
      router.refresh();
    });
  }

  function handleUpdate(commentId: string, formData: FormData) {
    const body = editingBody.trim();
    if (!body) {
      return;
    }
    formData.set("body", body);
    startTransition(async () => {
      await updateComment(commentId, formData);
      setEditingId(null);
      setEditingBody("");
      router.refresh();
    });
  }

  function handleDelete(commentId: string) {
    startTransition(async () => {
      await deleteComment(commentId);
      router.refresh();
    });
  }

  return (
    <section className="entity-comments-section">
      <h3 className="entity-comments-title">{t("commentsTitle")}</h3>

      <form action={handleCreate} className="entity-comments-form">
        <textarea
          onChange={(event) => setDraft(event.target.value)}
          placeholder={t("commentPlaceholder")}
          rows={3}
          value={draft}
        />
        <button className="primary-button" disabled={pending || !draft.trim()} type="submit">
          {pending ? t("saving") : t("commentSubmit")}
        </button>
      </form>

      {initialComments.length === 0 ? <p className="muted text-sm">{t("commentEmpty")}</p> : null}

      <ul className="entity-comments-list">
        {initialComments.map((comment) => {
          const authorName = authorNames[comment.createdBy] ?? t("unknownAuthor");
          const isAuthor = comment.createdBy === currentUserId;
          const isEditing = editingId === comment.id;

          return (
            <li className="entity-comment-item" key={comment.id}>
              <EntityCardAuthor authorName={authorName} createdAt={comment.createdAt} />
              {isEditing ? (
                <form action={(formData) => handleUpdate(comment.id, formData)} className="entity-comment-edit">
                  <textarea
                    name="body"
                    onChange={(event) => setEditingBody(event.target.value)}
                    rows={3}
                    value={editingBody}
                  />
                  <div className="entity-comment-actions">
                    <button
                      className="primary-button"
                      disabled={pending || !editingBody.trim()}
                      type="submit"
                    >
                      {pending ? t("saving") : t("commentSave")}
                    </button>
                    <button
                      className="pill-link"
                      onClick={() => {
                        setEditingId(null);
                        setEditingBody("");
                      }}
                      type="button"
                    >
                      {t("cancel")}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <p className="entity-comment-body">{comment.body}</p>
                  {isAuthor ? (
                    <div className="entity-comment-actions">
                      <button
                        className="pill-link"
                        onClick={() => {
                          setEditingId(comment.id);
                          setEditingBody(comment.body);
                        }}
                        type="button"
                      >
                        {t("commentEdit")}
                      </button>
                      <form action={() => handleDelete(comment.id)}>
                        <button className="pill-link" disabled={pending} type="submit">
                          {pending ? t("saving") : t("commentDelete")}
                        </button>
                      </form>
                    </div>
                  ) : null}
                </>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
