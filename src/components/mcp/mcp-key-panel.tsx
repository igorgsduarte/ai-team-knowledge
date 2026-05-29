"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createMcpKey } from "@/app/actions/mcp-keys";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type McpKeyPanelProps = {
  keyCount?: number;
};

export function McpKeyPanel({ keyCount = 0 }: McpKeyPanelProps) {
  const t = useTranslations("Team");
  const router = useRouter();
  const [plainKey, setPlainKey] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit() {
    startTransition(async () => {
      const result = await createMcpKey();
      setPlainKey(result.plainKey);
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("mcpKeysTitle")}</CardTitle>
        <CardDescription>{t("mcpKeysDescription", { count: keyCount })}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button disabled={pending} onClick={onSubmit} type="button">
          {t("generateMcpKey")}
        </Button>
        {plainKey ? (
          <div className="grid gap-2">
            <p className="text-sm font-medium">{t("newMcpKeyLabel")}</p>
            <Input readOnly value={plainKey} />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
