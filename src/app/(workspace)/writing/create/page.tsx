import type { Metadata } from 'next';
import { WritingCreate } from '@/components/writing/WritingCreate/WritingCreate';
import { aiStatus } from '@/writing/ai/engine';
import { draftTitle, listDrafts, type CreateKind } from '@/writing/create/draft';
import { writingTree } from '@/writing/view';

export const metadata: Metadata = { title: 'Tạo mới · UX Writing' };
export const dynamic = 'force-dynamic';

/** /writing/create — ghi vài dòng, AI dựng sẵn luật thành nháp · ?kind=sub|rules &domain=<slug> &part=<_domain | sub> mở sẵn đúng việc */
export default async function WritingCreatePage({ searchParams }: { searchParams: Promise<{ kind?: string; domain?: string; part?: string }> }) {
  const q = await searchParams;
  const [tree, drafts] = await Promise.all([writingTree(), listDrafts()]);
  const domains = tree.domains.map((d) => ({ slug: d.scope, name: d.name, subs: d.subs.map((s) => ({ slug: s.scope.split('/')[1], name: s.name })) }));
  const nameOf = (slug: string) => domains.find((d) => d.slug === slug)?.name ?? slug;
  const known = domains.some((d) => d.slug === q.domain);
  return (
    <WritingCreate
      key={`${q.kind}-${q.domain}-${q.part}`}
      domains={domains}
      ai={aiStatus()}
      drafts={drafts.map((d) => ({
        id: d.id, created: d.created, status: d.status, title: draftTitle(d, nameOf(d.input.domain)),
        parts: d.parts.length, rules: d.parts.reduce((n, p) => n + (p.suggestion?.rules.length ?? 0), 0),
      }))}
      initial={{ kind: known && (q.kind === 'sub' || q.kind === 'rules') ? (q.kind as CreateKind) : 'domain', domain: known ? q.domain! : '', part: known ? (q.part ?? '') : '' }}
    />
  );
}
