"use client";

import { useTranslations } from "next-intl";
import { updateSkill } from "@/app/actions/skills";
import { EntityMarkdownDrawer } from "@/components/ui/entity-markdown-drawer";
import type { Comment, Skill } from "@/lib/types/domain";

type SkillDetailDrawerProps = {
  authorName: string;
  authorNames: Record<string, string>;
  content: string;
  currentUserId: string;
  initialComments: Comment[];
  onOpenChange: (open: boolean) => void;
  open: boolean;
  skill: Skill | null;
};

export function SkillDetailDrawer({
  authorName,
  authorNames,
  content,
  currentUserId,
  initialComments,
  onOpenChange,
  open,
  skill,
}: SkillDetailDrawerProps) {
  const t = useTranslations("Skills");
  const editable = skill?.createdBy === currentUserId;

  if (!skill) {
    return null;
  }
  const title = skill.title ?? skill.name;

  return (
    <EntityMarkdownDrawer
      authorName={authorName}
      authorNames={authorNames}
      contentLabel={t("fieldContent")}
      currentUserId={currentUserId}
      entityId={skill.id}
      entityType="skill"
      createdAt={skill.createdAt}
      drawerTitle={editable ? t("drawerEditTitle", { title }) : t("drawerViewTitle", { title })}
      editable={editable}
      extra={!editable ? (
        <div className="grid gap-3 rounded-lg border border-border bg-muted/20 p-4">
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">{t("fieldDescription")}</p>
            <p className="text-sm leading-6">{skill.description || t("noPrompt")}</p>
          </div>
          {skill.installationNotes ? (
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">{t("fieldInstallationNotes")}</p>
              <p className="whitespace-pre-wrap text-sm leading-6">{skill.installationNotes}</p>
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
            <textarea defaultValue={skill.description ?? ""} name="description" rows={3} />
          </label>
          <label>
            {t("fieldInstallationNotes")}
            <textarea defaultValue={skill.installationNotes ?? ""} name="installationNotes" rows={3} />
          </label>
          <label>
            {t("fieldTags")}
            <input defaultValue={(skill.tags ?? []).join(", ")} name="tags" />
          </label>
        </>
      }
      initialComments={initialComments}
      onOpenChange={onOpenChange}
      onSave={(formData) => updateSkill(skill.id, formData)}
      open={open}
      previewContent={content || skill.prompt || ""}
      saveLabel={t("save")}
      savingLabel={t("saving")}
      tags={skill.tags ?? []}
    />
  );
}
