import type { Metadata } from 'next';
import { WritingOverview } from '@/components/writing/WritingOverview/WritingOverview';
import { checkWriting } from '@/writing/lint/check';
import { writingTree } from '@/writing/view';

export const metadata: Metadata = { title: 'UX Writing' };
export const dynamic = 'force-dynamic';

/** /writing — trang đích tab UX Writing: cây bộ luật · máy kiểm · việc hay làm */
export default async function WritingPage() {
  const [tree, check] = await Promise.all([writingTree(), checkWriting()]);
  return <WritingOverview tree={tree} check={check} />;
}
