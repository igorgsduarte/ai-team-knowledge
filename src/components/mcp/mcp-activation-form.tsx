"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setMcpEnabled } from "@/app/actions/mcp-connections";
import { Button } from "@/components/ui/button";

type McpActivationFormProps = {
  enabled?: boolean;
};

export function McpActivationForm({ enabled = false }: McpActivationFormProps) {
  const t = useTranslations("Team");
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function submit(nextEnabled: boolean) {
    startTransition(async () => {
      await setMcpEnabled(nextEnabled);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button disabled={pending || enabled} onClick={() => submit(true)} type="button">
        {t("activateMcp")}
      </Button>
      <Button disabled={pending || !enabled} onClick={() => submit(false)} type="button" variant="outline">
        {t("deactivateMcp")}
      </Button>
    </div>
  );
}
