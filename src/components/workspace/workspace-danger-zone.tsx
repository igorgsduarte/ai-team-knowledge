"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import {
  requestWorkspaceDeletionFromForm,
  restoreWorkspaceFromForm,
  type WorkspaceStats,
} from "@/app/actions/workspace-settings";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function RestoreWorkspaceButton() {
  const t = useTranslations("WorkspaceSettings");

  return (
    <Button type="submit">
      {t("restoreWorkspace")}
    </Button>
  );
}

function DeleteWorkspaceButton({ disabled }: { disabled: boolean }) {
  const t = useTranslations("WorkspaceSettings");

  return (
    <Button disabled={disabled} type="submit" variant="destructive">
      {t("deleteWorkspace")}
    </Button>
  );
}

export function WorkspaceDangerZone({ stats }: { stats: WorkspaceStats }) {
  const t = useTranslations("WorkspaceSettings");
  const [confirmName, setConfirmName] = useState("");

  if (stats.status === "pending_deletion") {
    return (
      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle>{t("dangerTitle")}</CardTitle>
          <CardDescription>{t("pendingDeletion", { date: stats.purgeScheduledAt ?? "" })}</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={restoreWorkspaceFromForm}>
            <RestoreWorkspaceButton />
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-destructive/40">
      <CardHeader>
        <CardTitle>{t("dangerTitle")}</CardTitle>
        <CardDescription>{t("deleteDescription")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form action={requestWorkspaceDeletionFromForm} className="space-y-4">
          <Input
            onChange={(event) => setConfirmName(event.target.value)}
            placeholder={stats.name}
            value={confirmName}
          />
          <DeleteWorkspaceButton disabled={confirmName !== stats.name} />
        </form>
      </CardContent>
    </Card>
  );
}
