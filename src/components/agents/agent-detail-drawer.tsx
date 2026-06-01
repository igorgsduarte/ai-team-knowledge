"use client";

import { useTranslations } from "next-intl";
import { updateAgent } from "@/app/actions/agents";
import { EntityMarkdownDrawer } from "@/components/ui/entity-markdown-drawer";
import type { Agent, Comment } from "@/lib/types/domain";

type AgentDetailDrawerProps = {
  agent: Agent | null;
  authorName: string;
  authorNames: Record<string, string>;
  content: string;
  currentUserId: string;
  initialComments: Comment[];
  onOpenChange: (open: boolean) => void;
  open: boolean;
};

export function AgentDetailDrawer({
  agent,
  authorName,
  authorNames,
  content,
  currentUserId,
  initialComments,
  onOpenChange,
  open,
}: AgentDetailDrawerProps) {
  const t = useTranslations("Agents");
  const editable = agent?.createdBy === currentUserId;

  if (!agent) {
    return null;
  }
  const title = agent.title ?? agent.name;

  return (
    <EntityMarkdownDrawer
      authorName={authorName}
      authorNames={authorNames}
      contentLabel={t("fieldContent")}
      currentUserId={currentUserId}
      entityId={agent.id}
      entityType="agent"
      createdAt={agent.createdAt}
      drawerTitle={editable ? t("drawerEditTitle", { title }) : t("drawerViewTitle", { title })}
      editable={editable}
      extra={!editable ? (
        <div className="grid gap-3 rounded-lg border border-border bg-muted/20 p-4">
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">{t("fieldDescription")}</p>
            <p className="text-sm leading-6">{agent.description || agent.summary || t("noContent")}</p>
          </div>
          {agent.installationNotes ? (
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">{t("fieldInstallationNotes")}</p>
              <p className="whitespace-pre-wrap text-sm leading-6">{agent.installationNotes}</p>
            </div>
          ) : null}
        </div>
      ) : null}
      fields={
        <>
          <label>
            {t("fieldTitle")}
            <input defaultValue={title} name="title" required />
          </label>
          <label>
            {t("fieldDescription")}
            <textarea defaultValue={agent.description ?? agent.summary ?? ""} name="description" rows={3} />
          </label>
          <label>
            {t("fieldInstallationNotes")}
            <textarea defaultValue={agent.installationNotes ?? ""} name="installationNotes" rows={3} />
          </label>
          <label>
            {t("fieldTags")}
            <input defaultValue={(agent.tags ?? []).join(", ")} name="tags" />
          </label>
        </>
      }
      initialComments={initialComments}
      onOpenChange={onOpenChange}
      onSave={(formData) => updateAgent(agent.id, formData)}
      open={open}
      previewContent={content || ""}
      saveLabel={t("save")}
      savingLabel={t("saving")}
      tags={agent.tags ?? []}
    />
  );
}
