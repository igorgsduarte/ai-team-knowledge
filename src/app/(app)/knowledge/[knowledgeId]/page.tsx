import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { KnowledgeDetailPageClient } from "@/components/knowledge/knowledge-detail-page-client";
import { loadKnowledgeDetailData } from "@/lib/dal/entity-data";

export default async function KnowledgeDetailPage({ params }: { params: Promise<{ knowledgeId: string }> }) {
  const { knowledgeId } = await params;
  const data = await loadKnowledgeDetailData(knowledgeId);

  if (!data) {
    notFound();
  }

  return (
    <AppShell section="knowledge">
      <KnowledgeDetailPageClient data={data} />
    </AppShell>
  );
}
