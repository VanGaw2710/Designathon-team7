import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { WritingDraft } from '@/components/writing/WritingDraft/WritingDraft';
import { listDomains } from '@/writing/core/layout';
import { loadPack } from '@/writing/core/packs';
import { draftTitle, getDraft } from '@/writing/create/draft';
import { copyTypes } from '@/writing/view';

export const metadata: Metadata = { title: 'Gợi ý · UX Writing' };
export const dynamic = 'force-dynamic';

/** /writing/create/<id> — xem gợi ý của AI, tick chọn, góp ý, lưu thành luật */
export default async function WritingDraftPage({ params }: { params: Promise<{ id: string }> }) {
  const draft = await getDraft(decodeURIComponent((await params).id));
  if (!draft) notFound();
  const slug = draft.input.domain;
  const domain = slug && (await listDomains()).includes(slug) ? slug : null;
  return <WritingDraft key={draft.id} initial={draft} title={draftTitle(draft, domain ? (await loadPack(domain)).name : slug)} types={await copyTypes(domain)} />;
}
