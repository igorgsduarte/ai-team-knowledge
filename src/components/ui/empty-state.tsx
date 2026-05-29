import type { VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils";

import { Button, buttonVariants } from "./button";

type EmptyStateAction = {
  children: React.ReactNode;
  href?: string;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: "button" | "reset" | "submit";
  variant?: VariantProps<typeof buttonVariants>["variant"];
};

type EmptyStateProps = React.ComponentProps<"div"> & {
  action?: EmptyStateAction;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  title: React.ReactNode;
};

function EmptyState({ action, className, description, icon, title, ...props }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-44 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-card/60 p-8 text-center",
        className
      )}
      data-slot="empty-state"
      {...props}
    >
      {icon ? (
        <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground" data-slot="empty-state-icon">
          {icon}
        </div>
      ) : null}
      <div className="grid gap-1">
        <h3 className="text-base font-semibold text-foreground" data-slot="empty-state-title">
          {title}
        </h3>
        {description ? (
          <p className="max-w-sm text-sm text-muted-foreground" data-slot="empty-state-description">
            {description}
          </p>
        ) : null}
      </div>
      {action ? (
        action.href ? (
          <Button asChild className="mt-1" variant={action.variant}>
            <a href={action.href}>{action.children}</a>
          </Button>
        ) : (
          <Button className="mt-1" onClick={action.onClick} type={action.type ?? "button"} variant={action.variant}>
            {action.children}
          </Button>
        )
      ) : null}
    </div>
  );
}

export { EmptyState };
export type { EmptyStateAction, EmptyStateProps };
