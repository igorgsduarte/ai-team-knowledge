"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { createSkill } from "@/app/actions/skills";
import { Drawer } from "@/components/ui/drawer";
import { MarkdownEditor } from "@/components/ui/markdown-editor";

export function SkillCreateDrawer() {
  const t = useTranslations("Skills");
  const router = useRouter();
  const [body, setBody] = useState("");
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function onSubmit(formData: FormData) {
    formData.set("body", body);
    startTransition(async () => {
      await createSkill(formData);
      setBody("");
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <button className="primary-button" onClick={() => setOpen(true)} type="button">
        {t("newSkill")}
      </button>
      <Drawer onOpenChange={setOpen} open={open} size="wide" title={t("drawerTitle")}>
        <form action={onSubmit} className="drawer-form">
          <label>
            {t("fieldTitle")}
            <input name="title" placeholder={t("namePlaceholder")} required />
          </label>
          <label>
            {t("fieldDescription")}
            <textarea name="description" placeholder={t("descriptionPlaceholder")} rows={3} />
          </label>
          <label>
            {t("fieldInstallationNotes")}
            <textarea name="installationNotes" placeholder={t("installationPlaceholder")} rows={3} />
          </label>
          <div className="entity-drawer-field">
            <span className="entity-drawer-field-label">{t("fieldContent")}</span>
            <MarkdownEditor onChange={setBody} value={body} />
          </div>
          <label>
            {t("fieldTags")}
            <input name="tags" placeholder={t("tagsPlaceholder")} />
          </label>
          <button className="primary-button" disabled={pending} type="submit">
            {pending ? t("saving") : t("add")}
          </button>
        </form>
      </Drawer>
    </>
  );
}
