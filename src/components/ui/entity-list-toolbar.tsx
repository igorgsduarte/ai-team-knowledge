"use client";

import { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import type { AuthorOption } from "@/lib/entity-list-filters";

type EntityListToolbarProps = {
  authorId: string;
  authors: AuthorOption[];
  extraFilters?: ReactNode;
  onAuthorChange: (authorId: string) => void;
  onQueryChange: (query: string) => void;
  onTagChange: (tag: string) => void;
  query: string;
  searchPlaceholder: string;
  tag: string;
  tags: string[];
};

export function EntityListToolbar({
  authorId,
  authors,
  extraFilters,
  onAuthorChange,
  onQueryChange,
  onTagChange,
  query,
  searchPlaceholder,
  tag,
  tags,
}: EntityListToolbarProps) {
  const t = useTranslations("Common");

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(16rem,1fr)_auto_auto_auto]">
      <Input
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder={searchPlaceholder}
        value={query}
      />
      <select
        aria-label={t("filterByTag")}
        className="h-10 rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30"
        onChange={(event) => onTagChange(event.target.value)}
        value={tag}
      >
        <option value="">{t("filterAllTags")}</option>
        {tags.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
      <select
        aria-label={t("filterByAuthor")}
        className="h-10 rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground shadow-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30"
        onChange={(event) => onAuthorChange(event.target.value)}
        value={authorId}
      >
        <option value="">{t("filterAllAuthors")}</option>
        {authors.map((author) => (
          <option key={author.id} value={author.id}>
            {author.name}
          </option>
        ))}
      </select>
      {extraFilters}
    </div>
  );
}
