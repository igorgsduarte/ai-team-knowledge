import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

type ListingCardProps = {
  actions?: ReactNode;
  description: ReactNode;
  footer?: ReactNode;
  icon: ReactNode;
  onClick?: () => void;
  title: ReactNode;
};

export function ListingCard({ actions, description, footer, icon, onClick, title }: ListingCardProps) {
  return (
    <article
      className={cn(
        "group flex min-h-64 cursor-pointer flex-col rounded-xl border border-border bg-card p-6 shadow-sm transition-all",
        "hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md focus-within:ring-[3px] focus-within:ring-ring/30"
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <header className="flex items-start justify-between gap-4">
        <span className="inline-flex size-11 items-center justify-center rounded-lg border border-border bg-muted text-primary">
          {icon}
        </span>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </header>

      <div className="mt-5 flex flex-1 flex-col gap-3">
        <h3 className="text-xl font-bold leading-tight text-foreground">{title}</h3>
        <div className="text-sm leading-6 text-muted-foreground">{description}</div>
      </div>

      {footer ? <footer className="mt-5 border-t border-border pt-4">{footer}</footer> : null}
    </article>
  );
}
