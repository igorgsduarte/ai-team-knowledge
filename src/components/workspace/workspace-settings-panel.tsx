"use client";

import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { renameWorkspace } from "@/app/actions/workspace-settings";
import type { WorkspaceStats } from "@/app/actions/workspace-settings";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function WorkspaceSettingsPanel({ stats }: { stats: WorkspaceStats }) {
  const t = useTranslations("WorkspaceSettings");
  const [isPending, startTransition] = useTransition();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("generalTitle")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
      <form
        action={(formData) => {
          startTransition(async () => {
            await renameWorkspace(formData);
          });
        }}
        className="space-y-3"
      >
        <div className="grid gap-2">
          <Label htmlFor="workspace-name">{t("nameLabel")}</Label>
          <Input
            defaultValue={stats.name}
            id="workspace-name"
            name="name"
            required
          />
        </div>
        <Button disabled={isPending} type="submit">
          {isPending ? t("saving") : t("saveName")}
        </Button>
      </form>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-md border border-border p-3 text-sm">{t("fileCount", { count: stats.fileCount })}</div>
        <div className="rounded-md border border-border p-3 text-sm">{t("memberCount", { count: stats.memberCount })}</div>
        <div className="rounded-md border border-border p-3 text-sm">
          <Badge variant="outline">{t("status", { status: stats.status })}</Badge>
        </div>
      </div>
      </CardContent>
    </Card>
  );
}
