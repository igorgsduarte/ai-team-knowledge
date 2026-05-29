"use client";

import { useEffect, useState } from "react";

type RelativeTimeProps = {
  date: string;
};

function formatRelativeTime(date: string): string {
  const then = new Date(date).getTime();
  const diffMs = Date.now() - then;
  const minutes = Math.max(1, Math.floor(diffMs / 60000));
  if (minutes < 60) {
    return `${minutes} min ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function RelativeTime({ date }: RelativeTimeProps) {
  const [label, setLabel] = useState(() => formatRelativeTime(date));

  useEffect(() => {
    setLabel(formatRelativeTime(date));
    const interval = window.setInterval(() => setLabel(formatRelativeTime(date)), 60000);
    return () => window.clearInterval(interval);
  }, [date]);

  return (
    <span className="text-xs text-muted-foreground" suppressHydrationWarning>
      {label}
    </span>
  );
}
