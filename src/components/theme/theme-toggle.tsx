"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme/theme-provider";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const t = useTranslations("Common");
  const { mounted, theme, toggleTheme } = useTheme();
  const isDark = mounted && theme === "dark";
  const label = isDark ? t("themeSwitchToLight") : t("themeSwitchToDark");
  const Icon = isDark ? Sun : Moon;

  return (
    <Button
      aria-label={label}
      className={cn("shrink-0", className)}
      disabled={!mounted}
      onClick={toggleTheme}
      size="icon"
      title={label}
      type="button"
      variant="outline"
    >
      <Icon aria-hidden />
    </Button>
  );
}

