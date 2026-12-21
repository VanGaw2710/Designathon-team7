import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { marked } from 'marked';
import { ResearchArticle } from '@zen/snowflake/workspace/research-article/ResearchArticle';
import { shortTitle } from '@/lib/research-view';
import { getResearch, getResearchDoc, getResearchList } from '@/lib/store/research';

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const e = await getResearch((await params).slug);
  return { title: e ? `${shortTitle(e)} · Research` : 'Research', description: e?.subtitle };
}

/** /research/{slug} — 1 mục kho (modules/research/items/<slug>.json): Phân tích · Ảnh tham chiếu · Nguồn */
export default async function ResearchEntryPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const [entry, list] = await Promise.all([getResearch(slug), getResearchList()]);
  if (!entry) notFound();
  const md = await getResearchDoc(entry);
  return <ResearchArticle key={slug} entry={entry} doc={md == null ? undefined : docHtml(md)} titles={Object.fromEntries(list.map((e) => [e.slug, e.title]))} />;
}

/** Loại `report` (2026-12-20): markdown → HTML, gắn id cho H2 / H3 để mục lục "Trong trang này" nhảy tới. H1 trong file bỏ (tiêu đề đã ở header) */
function docHtml(md: string) {
  const toc: { id: string; title: string }[] = [];
  const used = new Set<string>();
  const html = marked
    .parse(md.replace(/^# .*\n+/, ''), { async: false })
    .replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_, level: string, inner: string) => {
      const text = inner.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
      const base = `doc-${text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'muc'}`;
      let id = base;
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
      used.add(id);
      if (level === '2') toc.push({ id, title: text });
      return `<h${level} id="${id}">${inner}</h${level}>`;
    });
  return { html, toc };
}
