"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

type TabsContextValue = {
  setValue: (value: string) => void;
  value: string;
};

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs() {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error("Tabs components must be used within <Tabs />");
  }
  return context;
}

export function Tabs({ children, className, defaultValue }: { children: ReactNode; className?: string; defaultValue: string }) {
  const [value, setValue] = useState(defaultValue);
  const context = useMemo(() => ({ setValue, value }), [value]);

  return (
    <TabsContext.Provider value={context}>
      <div className={cn("w-full", className)}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex items-center gap-1 border-b border-border p-2", className)}>{children}</div>;
}

export function TabsTrigger({ children, className, value }: { children: ReactNode; className?: string; value: string }) {
  const { setValue, value: currentValue } = useTabs();
  const active = currentValue === value;

  return (
    <button
      className={cn(
        "inline-flex h-10 items-center rounded-md px-4 text-sm font-semibold transition-colors",
        active ? "bg-card text-primary shadow-sm" : "text-muted-foreground hover:text-foreground",
        className
      )}
      onClick={() => setValue(value)}
      role="tab"
      type="button"
    >
      {children}
    </button>
  );
}

export function TabsContent({ children, className, value }: { children: ReactNode; className?: string; value: string }) {
  const { value: currentValue } = useTabs();
  if (currentValue !== value) {
    return null;
  }
  return (
    <div className={cn("p-6", className)} role="tabpanel">
      {children}
    </div>
  );
}
