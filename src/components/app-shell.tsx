import Link from "next/link";
import { ReactNode } from "react";
import { BookOpen, Bot, ChevronRight, LogOut, Settings, Sparkles, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Separator } from "@/components/ui/separator";
import { signOutAction } from "@/app/actions/auth";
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
  const initials = (auth?.email || "User")
    .split(/[\s@._-]+/)
    .map((part: string) => part[0])
    .filter(Boolean)
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const sectionLabel =
    section === "profile"
      ? shell("breadcrumbs.settings")
      : section === "workspaceSettings"
        ? shell("breadcrumbs.admin")
        : shell(`nav.${section}`);

  return (
    <div className="min-h-screen bg-background text-foreground lg:pl-16">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-16 border-r border-sidebar-border bg-sidebar py-4 text-sidebar-foreground lg:flex lg:flex-col lg:items-center">
        <Link
          className="inline-flex size-11 items-center justify-center rounded-lg text-sidebar-primary outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/30"
          href="/knowledge"
          title={shell("brand")}
        >
          <span aria-hidden className="inline-flex size-7 items-center justify-center rounded-md bg-sidebar-accent text-xs font-black text-sidebar-primary">
            TK
          </span>
          <span className="sr-only">{shell("brand")}</span>
        </Link>

        <nav aria-label={shell("brand")} className="mt-8 flex flex-1 flex-col items-center gap-2">
          {items.map((item) => {
            const Icon = item.icon;
            const active = section === item.key;
            return (
              <Link
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative inline-flex size-11 items-center justify-center rounded-lg text-muted-foreground outline-none transition-all hover:-translate-y-0.5 hover:bg-sidebar-accent hover:text-sidebar-primary focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/30",
                  active && "bg-sidebar-accent text-sidebar-primary"
                )}
                href={item.href}
                key={item.href}
                title={shell(`nav.${item.key}`)}
              >
                <Icon aria-hidden size={18} strokeWidth={2.1} />
                <span className="pointer-events-none absolute left-full ml-3 hidden rounded-md border border-border bg-card px-2 py-1 text-xs font-semibold text-foreground shadow-sm group-hover:block">
                  {shell(`nav.${item.key}`)}
                </span>
              </Link>
            );
          })}
        </nav>

        <Separator className="my-3 w-8" />

        <div className="flex w-full flex-col items-center gap-2 px-2">
          {auth?.role === "owner" ? (
            <Link
              aria-current={section === "workspaceSettings" ? "page" : undefined}
              className={cn(
                "group relative inline-flex size-11 items-center justify-center rounded-lg text-muted-foreground outline-none transition-all hover:-translate-y-0.5 hover:bg-sidebar-accent hover:text-sidebar-primary focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/30",
                section === "workspaceSettings" && "bg-sidebar-accent text-sidebar-primary"
              )}
              href="/workspace/settings"
              title={shell("nav.workspaceSettings")}
            >
              <Settings aria-hidden size={18} strokeWidth={2.1} />
              <span className="pointer-events-none absolute left-full ml-3 hidden rounded-md border border-border bg-card px-2 py-1 text-xs font-semibold text-foreground shadow-sm group-hover:block">
                {shell("nav.workspaceSettings")}
              </span>
            </Link>
          ) : null}
          <form action={signOutAction}>
            <button
              aria-label={shell("nav.logout")}
              className="group relative inline-flex size-11 items-center justify-center rounded-lg border border-transparent bg-transparent p-0 text-muted-foreground shadow-none transition-all hover:-translate-y-0.5 hover:bg-sidebar-accent hover:text-sidebar-primary focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/30"
              title={shell("nav.logout")}
              type="submit"
            >
              <LogOut aria-hidden size={18} strokeWidth={2.1} />
              <span className="pointer-events-none absolute left-full ml-3 hidden rounded-md border border-border bg-card px-2 py-1 text-xs font-semibold text-foreground shadow-sm group-hover:block">
                {shell("nav.logout")}
              </span>
            </button>
          </form>
          <Link
            aria-current={section === "profile" ? "page" : undefined}
            className={cn(
              "group relative mt-2 inline-flex size-9 items-center justify-center rounded-full bg-primary text-xs font-extrabold text-primary-foreground outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-[3px] focus-visible:ring-sidebar-ring/30",
              section === "profile" && "ring-2 ring-sidebar-ring/40"
            )}
            href="/profile"
            title={shell("nav.profile")}
          >
            <span aria-hidden>{initials}</span>
            <span className="sr-only">{shell("nav.profile")}</span>
            <span className="pointer-events-none absolute left-full ml-3 hidden rounded-md border border-border bg-card px-2 py-1 text-xs font-semibold text-foreground shadow-sm group-hover:block">
              {shell("nav.profile")}
            </span>
          </Link>
        </div>
      </aside>

      <main className="min-w-0 bg-background px-4 py-6 sm:px-6 lg:px-12 lg:py-8">
        <div className="mx-auto w-full max-w-[1400px]">
          <header className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
            <span>{displayName}</span>
            <ChevronRight aria-hidden size={14} />
            <span className="font-semibold text-foreground">{sectionLabel}</span>
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
