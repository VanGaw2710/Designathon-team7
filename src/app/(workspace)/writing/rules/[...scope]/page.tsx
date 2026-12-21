import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { WritingRules } from '@/components/writing/WritingRules/WritingRules';
import { aiStatus } from '@/writing/ai/engine';
import { listResearch } from '@/writing/research/research';
import { writingPack } from '@/writing/view';

type Params = { scope: string[] };
export const dynamic = 'force-dynamic';

const scopeOf = async (params: Promise<Params>) => (await params).scope.map(decodeURIComponent).join('/');

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const p = await writingPack(await scopeOf(params));
  return { title: p ? `${p.parent ? `${p.parent.name} › ${p.name}` : p.tier === 'base' ? 'Luật nền' : p.name} · UX Writing` : 'UX Writing' };
}

/** /writing/rules/<scope> — 1 bộ luật: `base` (nền) · `<domain>` · `<domain>/<sub-domain>` */
export default async function WritingRulesPage({ params }: { params: Promise<Params> }) {
  const scope = await scopeOf(params);
  const pack = await writingPack(scope);
  if (!pack) notFound();
  const research = pack.tier === 'domain' ? { jobs: await listResearch(scope), engines: aiStatus().engines } : undefined;
  return <WritingRules key={scope} pack={pack} canWrite={process.env.NODE_ENV === 'development'} research={research} />;
}
