import { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

type PageHeaderProps = {
  actions?: ReactNode;
  breadcrumbs?: string[];
  subtitle?: string;
  title: string;
};

export function PageHeader({ actions, breadcrumbs, subtitle, title }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-2">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            {breadcrumbs.map((item, index) => (
              <div className="inline-flex items-center gap-1.5" key={`${item}-${index}`}>
                {index > 0 ? <ChevronRight aria-hidden size={12} /> : null}
                <span>{item}</span>
              </div>
            ))}
          </nav>
        ) : null}
        <h1 className="text-2xl font-bold tracking-normal text-foreground sm:text-3xl">{title}</h1>
        {subtitle ? <p className="max-w-3xl text-sm leading-6 text-muted-foreground">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
