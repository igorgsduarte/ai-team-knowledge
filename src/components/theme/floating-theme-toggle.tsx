"use client";

import { ThemeToggle } from "@/components/theme/theme-toggle";

export function FloatingThemeToggle() {
  return (
    <div className="fixed right-4 top-4 z-[60] sm:right-6 sm:top-6">
      <ThemeToggle className="size-11 rounded-full bg-card/95 shadow-md backdrop-blur" />
    </div>
  );
}
