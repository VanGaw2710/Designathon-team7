import type { Metadata } from 'next';
import { ResearchOverview } from '@zen/snowflake/workspace/research-overview/ResearchOverview';
import { getResearchList } from '@/lib/store/research';

export const metadata: Metadata = { title: 'Research' };

/** /research — trang đích của tab (rail link thẳng, không redirect): lưới mọi mục kho theo loại */
export default async function ResearchPage() {
  return <ResearchOverview entries={await getResearchList()} />;
}
