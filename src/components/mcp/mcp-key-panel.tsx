"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { createMcpKeyFromState, type McpKeyActionState } from "@/app/actions/mcp-keys";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type McpKeyPanelProps = {
  keyCount?: number;
};

export function McpKeyPanel({ keyCount = 0 }: McpKeyPanelProps) {
  const t = useTranslations("Team");
  const [state, formAction, pending] = useActionState<McpKeyActionState, FormData>(
    createMcpKeyFromState,
    { ok: false, error: "" }
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("mcpKeysTitle")}</CardTitle>
        <CardDescription>{t("mcpKeysDescription", { count: keyCount })}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form action={formAction}>
          <Button disabled={pending} type="submit">
            {t("generateMcpKey")}
          </Button>
        </form>
        {state.ok ? (
          <div className="grid gap-2">
            <p className="text-sm font-medium">{t("newMcpKeyLabel")}</p>
            <Input readOnly value={state.plainKey} />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
