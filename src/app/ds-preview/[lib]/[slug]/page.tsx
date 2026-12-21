import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { componentDocs } from '@zen/docs/data/component-docs.generated';
import { registry } from '@zen/docs/data/registry.generated';
import { DocExample } from '@zen/snowflake/workspace/doc-example/DocExample';
import { DsPreviewRoot } from '@zen/snowflake/workspace/ds-preview-root/DsPreviewRoot';
import { previewInitScript } from '@/lib/ds-preview';
import { getLibraries } from '@/lib/store/libraries';

type Params = { lib: string; slug: string };

export const metadata: Metadata = { title: 'Preview', robots: { index: false } };

/**
 * Preview 1 component DS cho iframe của trang component (PLAN §5.11 D — D14, 2026-11-29). NGOÀI nhóm `(workspace)` → không rail / panel,
 * chỉ export `Demo` của example (nạp ở client như DocExample — tách chunk theo trang). Mode token chép từ trang cha (`previewInitScript`
 * trước hydrate + DsPreviewRoot theo dõi). Gốc gắn `data-ds="<Tên>"` cho Inspect đếm comp DS.
 */
export default async function DsPreviewPage({ params }: { params: Promise<Params> }) {
  const { lib, slug } = await params;
  const library = (await getLibraries()).find((l) => l.id === lib);
  const entry = registry.find((e) => e.slug === slug);
  if (!library || library.placeholder || library.route || !entry || entry.kind !== 'component' || !entry.hasExamples) notFound();
  const names = [...new Set(Object.values(componentDocs).flatMap((d) => d.props.map((t) => t.component)))];

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: previewInitScript }} />
      <DsPreviewRoot name={entry.name} components={names}>
        <DocExample slug={slug} id="Demo" />
      </DsPreviewRoot>
    </>
  );
}
