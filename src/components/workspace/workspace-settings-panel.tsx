"use client";

import { useTranslations } from "next-intl";
import { renameWorkspaceFromForm } from "@/app/actions/workspace-settings";
import type { WorkspaceStats } from "@/app/actions/workspace-settings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SaveWorkspaceNameButton() {
  const t = useTranslations("WorkspaceSettings");

  return (
    <Button type="submit">
      {t("saveName")}
    </Button>
  );
}

export function WorkspaceSettingsPanel({ stats }: { stats: WorkspaceStats }) {
  const t = useTranslations("WorkspaceSettings");

  return (
    <section className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-foreground">{t("generalTitle")}</h2>
      </div>
      <form action={renameWorkspaceFromForm} className="space-y-3">
        <div className="grid gap-2">
          <Label htmlFor="workspace-name">{t("nameLabel")}</Label>
          <Input
            defaultValue={stats.name}
            id="workspace-name"
            name="name"
            required
          />
        </div>
        <SaveWorkspaceNameButton />
      </form>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-md border border-border p-3 text-sm">{t("fileCount", { count: stats.fileCount })}</div>
        <div className="rounded-md border border-border p-3 text-sm">{t("memberCount", { count: stats.memberCount })}</div>
        <div className="rounded-md border border-border p-3 text-sm">
          <Badge variant="outline">{t("status", { status: stats.status })}</Badge>
        </div>
      </div>
    </section>
  );
}
