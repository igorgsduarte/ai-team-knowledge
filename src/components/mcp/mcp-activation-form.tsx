"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { setMcpEnabledFromForm } from "@/app/actions/mcp-connections";
import { Button } from "@/components/ui/button";

type McpActivationFormProps = {
  enabled?: boolean;
};

function McpToggleButton({ children, disabled, variant = "default" }: {
  children: ReactNode;
  disabled: boolean;
  variant?: "default" | "outline";
}) {
  return (
    <Button disabled={disabled} type="submit" variant={variant}>
      {children}
    </Button>
  );
}

export function McpActivationForm({ enabled = false }: McpActivationFormProps) {
  const t = useTranslations("Team");

  return (
    <div className="flex flex-wrap gap-2">
      <form action={setMcpEnabledFromForm}>
        <input name="enabled" type="hidden" value="true" />
        <McpToggleButton disabled={enabled}>{t("activateMcp")}</McpToggleButton>
      </form>
      <form action={setMcpEnabledFromForm}>
        <input name="enabled" type="hidden" value="false" />
        <McpToggleButton disabled={!enabled} variant="outline">{t("deactivateMcp")}</McpToggleButton>
      </form>
    </div>
  );
}
