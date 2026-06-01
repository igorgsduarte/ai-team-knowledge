import Link from "next/link";
import { ReactNode } from "react";
import { BookOpen, Bot, Settings, Sparkles, User, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Separator } from "@/components/ui/separator";
import { getAuthContext } from "@/lib/firebase/auth";
import { cn } from "@/lib/utils";

type AppSection =
  | "agents"
  | "knowledge"
  | "skills"
  | "team"
  | "profile"
  | "workspaceSettings";

const items = [
  { href: "/knowledge", key: "knowledge", icon: BookOpen },
  { href: "/skills", key: "skills", icon: Sparkles },
  { href: "/agents", key: "agents", icon: Bot },
  { href: "/team", key: "team", icon: Users },
] as const;

export async function AppShell({
  children,
  section,
  workspaceName,
}: {
  children: ReactNode;
  section: AppSection;
  workspaceName?: string;
}) {
  const shell = await getTranslations("Shell");
  const auth = await getAuthContext();
  const displayName = workspaceName ?? "Workspace";

  return (
    <div className="grid min-h-screen bg-background text-foreground lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="flex flex-col border-b border-sidebar-border bg-sidebar px-4 py-3 text-sidebar-foreground lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <Link
          className="flex h-12 items-center gap-3 border-b border-sidebar-border text-sm font-extrabold outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/30"
          href="/knowledge"
        >
          <span className="inline-flex size-8 items-center justify-center rounded-md bg-sidebar-accent text-xs font-extrabold text-sidebar-accent-foreground">
            TK
          </span>
          <span className="truncate">{shell("brand")}</span>
        </Link>

        <div className="my-4 flex items-center gap-3 rounded-lg border border-sidebar-border bg-card p-3 shadow-sm">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-primary-soft text-xs font-extrabold text-primary">
            A
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold">{displayName}</p>
            <span className="text-xs text-muted-foreground">{shell("workspaceActive")}</span>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1" aria-label={shell("brand")}>
          {items.map((item) => {
            const Icon = item.icon;
            const active = section === item.key;
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-semibold text-muted-strong outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/30",
                  active && "bg-sidebar-accent text-sidebar-accent-foreground"
                )}
                href={item.href}
                key={item.href}
              >
                <Icon aria-hidden size={16} strokeWidth={2.4} />
                <span>{shell(`nav.${item.key}`)}</span>
              </Link>
            );
          })}
        </nav>

        <Separator className="my-3" />

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-end px-3 py-1">
            <ThemeToggle />
          </div>
          {auth?.role === "owner" ? (
            <Link
              aria-current={section === "workspaceSettings" ? "page" : undefined}
              className={cn(
                "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-semibold text-muted-strong outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/30",
                section === "workspaceSettings" && "bg-sidebar-accent text-sidebar-accent-foreground"
              )}
              href="/workspace/settings"
            >
              <Settings aria-hidden size={16} strokeWidth={2.4} />
              <span>{shell("nav.workspaceSettings")}</span>
            </Link>
          ) : null}
          <Link
            aria-current={section === "profile" ? "page" : undefined}
            className={cn(
              "flex h-10 items-center gap-3 rounded-md px-3 text-sm font-semibold text-muted-strong outline-none transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/30",
              section === "profile" && "bg-sidebar-accent text-sidebar-accent-foreground"
            )}
            href="/profile"
          >
            <User aria-hidden size={16} strokeWidth={2.4} />
            <span>{shell("nav.profile")}</span>
          </Link>
          <SignOutButton />
        </div>
      </aside>

      <main className="min-w-0 bg-background p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
