"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { updateSkill } from "@/app/actions/skills";
import { EntityCommentsSection } from "@/components/ui/entity-comments-section";
import { MarkdownEditor } from "@/components/ui/markdown-editor";
import { MarkdownViewer } from "@/components/ui/markdown-viewer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { SkillDetailData } from "@/lib/dal/entity-data";

export function SkillDetailPageClient({ data }: { data: SkillDetailData }) {
  const t = useTranslations("Skills");
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [body, setBody] = useState(data.content || data.entity.body || "");
  const editable = data.entity.createdBy === data.currentUserId;
  const title = data.entity.title ?? data.entity.name;

  function handleSubmit(formData: FormData) {
    formData.set("body", body);
    startTransition(async () => {
      await updateSkill(data.entity.id, formData);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground"><Link href="/skills">Skills</Link> / {title}</p>
          <h1 className="text-3xl font-bold text-foreground">{title}</h1>
          <p className="text-sm text-muted-foreground">{data.author?.name ?? t("unknownAuthor")}</p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="installation">Installation</TabsTrigger>
              <TabsTrigger value="content">Content</TabsTrigger>
            </TabsList>
            <TabsContent value="overview">
              {editable ? (
                <form action={handleSubmit} className="space-y-4">
                  <label className="grid gap-2 text-sm">
                    {t("fieldTitle")}
                    <input className="h-10 rounded-md border border-border px-3" defaultValue={title} name="title" required />
                  </label>
                  <label className="grid gap-2 text-sm">
                    {t("fieldDescription")}
                    <textarea className="min-h-24 rounded-md border border-border px-3 py-2" defaultValue={data.entity.description ?? ""} name="description" rows={3} />
                  </label>
                  <label className="grid gap-2 text-sm">
                    {t("fieldInstallationNotes")}
                    <textarea className="min-h-24 rounded-md border border-border px-3 py-2" defaultValue={data.entity.installationNotes ?? ""} name="installationNotes" rows={3} />
                  </label>
                  <label className="grid gap-2 text-sm">
                    {t("fieldTags")}
                    <input className="h-10 rounded-md border border-border px-3" defaultValue={(data.entity.tags ?? []).join(", ")} name="tags" />
                  </label>
                  <label className="grid gap-2 text-sm">
                    {t("fieldContent")}
                    <MarkdownEditor onChange={setBody} value={body} />
                  </label>
                  <Button disabled={pending} type="submit">{pending ? t("saving") : t("save")}</Button>
                </form>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">{data.entity.description || t("noPrompt")}</p>
                  <MarkdownViewer value={body} />
                </div>
              )}
            </TabsContent>
            <TabsContent value="installation">
              <p className="whitespace-pre-wrap text-sm">{data.entity.installationNotes || "-"}</p>
            </TabsContent>
            <TabsContent value="content">
              <MarkdownViewer value={body} />
            </TabsContent>
          </Tabs>
        </Card>

        <aside className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Quick Stats</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>Comments: {data.comments.length}</p>
              <p>Tags: {(data.entity.tags ?? []).length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <EntityCommentsSection
                authorNames={data.authorNames}
                currentUserId={data.currentUserId}
                entityId={data.entity.id}
                entityType="skill"
                initialComments={data.comments}
              />
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
