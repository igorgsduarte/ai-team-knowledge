"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  requestWorkspaceDeletion,
  restoreWorkspace,
  type WorkspaceStats,
} from "@/app/actions/workspace-settings";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function WorkspaceDangerZone({ stats }: { stats: WorkspaceStats }) {
  const t = useTranslations("WorkspaceSettings");
  const router = useRouter();
  const [confirmName, setConfirmName] = useState("");
  const [isPending, startTransition] = useTransition();

  if (stats.status === "pending_deletion") {
    return (
      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle>{t("dangerTitle")}</CardTitle>
          <CardDescription>{t("pendingDeletion", { date: stats.purgeScheduledAt ?? "" })}</CardDescription>
        </CardHeader>
        <CardContent>
        <Button
          disabled={isPending}
          onClick={() => {
            startTransition(async () => {
              await restoreWorkspace();
              router.refresh();
            });
          }}
          type="button"
        >
          {t("restoreWorkspace")}
        </Button>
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
      <Input
        onChange={(event) => setConfirmName(event.target.value)}
        placeholder={stats.name}
        value={confirmName}
      />
      <Button
        disabled={isPending || confirmName !== stats.name}
        onClick={() => {
          startTransition(async () => {
            await requestWorkspaceDeletion();
            router.refresh();
          });
        }}
        type="button"
        variant="destructive"
      >
        {t("deleteWorkspace")}
      </Button>
      </CardContent>
    </Card>
  );
}
