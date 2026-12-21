/**
 * Tab Research (D4 ô thứ 4, chốt 2026-11-26): kho research UI của dự án = `RESEARCH_DIR/<slug>.json` (root.ts) (1 file / 1 mục).
 * Schema chuyển nguyên từ kho aid-ideation-workflow — quy ước `modules/research/.claude/skills/_shared/RESEARCH-CONVENTIONS.md`.
 * Store chỉ ĐỌC: ghi bằng skill research (sửa JSON) → `ws_check` soát (checkResearch, gọi từ checkWorkspace).
 */
import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import {
  LOCAL_ONLY_PLATFORMS,
  PLATFORMS,
  REC_GROUPS,
  RESEARCH_CATEGORIES,
  sectionPrefix,
  summarize,
  TITLE_PREFIX,
  VERDICTS,
  type ResearchEntry,
  type ResearchSummary,
} from '../research-view.ts';
import { ASSETS_FILES_DIR } from './assets.ts';
import { abs, RESEARCH_DIR as RESEARCH_REL, researchFile, ROOT, STORE_FILES_DIR, UX_EVAL_RULES_FILE } from './root.ts';

export const RESEARCH_DIR = abs(RESEARCH_REL);
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Bộ rule NN/g của skill ux-eval — có file thì mã rule trong case phải khớp */
const RULES_MD = abs(UX_EVAL_RULES_FILE);

const fileOf = researchFile;

async function slugs(): Promise<string[]> {
  const names = await readdir(RESEARCH_DIR).catch(() => [] as string[]);
  return names.filter((n) => n.endsWith('.json')).map((n) => n.slice(0, -5)).sort();
}

async function readEntry(slug: string): Promise<ResearchEntry> {
  const raw = await readFile(path.join(RESEARCH_DIR, `${slug}.json`), 'utf8');
  try {
    return JSON.parse(raw) as ResearchEntry;
  } catch (e) {
    throw new Error(`${fileOf(slug)}: JSON lỗi — ${(e as Error).message}`);
  }
}

/** Mọi mục (mới nhất trước). File JSON hỏng / thiếu field bị bỏ qua — `ws_check` báo lỗi cụ thể */
export async function getResearchList(): Promise<ResearchSummary[]> {
  const out: ResearchSummary[] = [];
  for (const slug of await slugs()) {
    const e = await readEntry(slug).catch(() => null);
    if (e && Array.isArray(e.sections) && RESEARCH_CATEGORIES.includes(e.category)) out.push(summarize({ ...e, slug, tags: e.tags ?? [] }));
  }
  return out.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, 'vi'));
}

/** 1 mục theo slug — slug sai mẫu / không có file → null (route trả 404) */
export async function getResearch(slug: string): Promise<ResearchEntry | null> {
  if (!SLUG.test(slug)) return null;
  const e = await readEntry(slug).catch(() => null);
  return e && Array.isArray(e.sections) ? { ...e, slug, tags: e.tags ?? [] } : null;
}

/** Thân markdown của mục `report` (`doc` = tên file .md cạnh JSON) — không có / đọc lỗi → null */
export async function getResearchDoc(e: Pick<ResearchEntry, 'doc'>): Promise<string | null> {
  if (!e.doc || e.doc.includes('/') || !e.doc.endsWith('.md')) return null;
  return readFile(path.join(RESEARCH_DIR, e.doc), 'utf8').catch(() => null);
}

/** Mã rule trong `rules.md` (khối `### E12 · Tên rule`) — không có file → null (bỏ qua soát theo file) */
async function ruleCodes(): Promise<Set<string> | null> {
  const md = await readFile(RULES_MD, 'utf8').catch(() => null);
  return md ? new Set([...md.matchAll(/^### ([A-Z]\d+) · /gm)].map((m) => m[1])) : null;
}

type Problem = { level: 'error' | 'warn'; file: string; message: string };

/** Soát mọi mục (port từ `scripts/validate.py` của kho cũ) — trả danh sách vấn đề, không ném lỗi */
export async function checkResearch(): Promise<Problem[]> {
  const problems: Problem[] = [];
  const all = await slugs();
  const known = new Set(all);
  const rules = await ruleCodes();

  for (const slug of all) {
    const file = fileOf(slug);
    const err = (message: string) => problems.push({ level: 'error', file, message });
    const warn = (message: string) => problems.push({ level: 'warn', file, message });
    let d: ResearchEntry;
    try {
      d = await readEntry(slug);
    } catch (e) {
      err((e as Error).message.replace(`${file}: `, ''));
      continue;
    }

    for (const k of ['slug', 'date', 'category', 'tags', 'title', 'sections'] as const) if (d[k] == null) err(`thiếu field \`${k}\``);
    if (!Array.isArray(d.sections)) continue;
    if (d.slug !== slug) err(`\`slug\` = "${d.slug}", khác tên file`);
    if (!SLUG.test(slug)) err('tên file phải là kebab-case a-z0-9');
    if (!RESEARCH_CATEGORIES.includes(d.category)) err(`\`category\` = "${d.category}", phải là 1 trong ${RESEARCH_CATEGORIES.join(' · ')}`);
    else if (!String(d.title ?? '').startsWith(TITLE_PREFIX[d.category])) err(`title phải bắt đầu bằng "${TITLE_PREFIX[d.category]}"`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d.date ?? ''))) err('`date` phải dạng YYYY-MM-DD');
    if (!Array.isArray(d.tags) || !d.tags.length) err('`tags` phải là mảng 1–4 chủ đề');
    else if (d.tags.length > 4) warn(`${d.tags.length} tag — quy ước tối đa 4`);
    if (!d.subtitle) warn('thiếu `subtitle` (nguồn + mô tả ngắn)');
    // Loại `report` (2026-12-20): báo cáo thuần chữ — thân ở file .md (`doc`), không bắt buộc section ảnh
    if (d.category === 'report') {
      if (!d.doc) err('loại report phải có `doc` (tên file .md cạnh JSON)');
      else if ((await getResearchDoc(d)) == null) err(`\`doc\` = "${d.doc}": không đọc được file trong ${RESEARCH_REL}/`);
    } else if (!d.sections.length) err('không có section nào');

    const ids = new Set<string>();
    const steps = new Set<string>();
    for (const [si, s] of d.sections.entries()) {
      const where = `section ${si + 1} «${s.name ?? '?'}»`;
      if (!['grid', 'flow', undefined].includes(s.layout)) err(`${where}: layout "${s.layout}" (grid | flow)`);
      if (!s.items?.length) {
        err(`${where}: rỗng`);
        continue;
      }
      if (new Set(s.items.map((i) => i.platform === 'cg')).size > 1) err(`${where}: trộn component.gallery với nguồn khác`);
      for (const [ii, it] of s.items.entries()) {
        const w = `${where} ảnh ${ii + 1}`;
        if (!PLATFORMS.includes(it.platform)) err(`${w}: platform "${it.platform}"`);
        for (const k of ['app', 'image', 'url'] as const) if (!it[k]) err(`${w}: thiếu \`${k}\``);
        const img = it.image ?? '';
        if (/^https?:\/\//.test(img)) {
          if (LOCAL_ONLY_PLATFORMS.includes(it.platform)) err(`${w}: ảnh ${it.platform} phải vào kho ảnh (assets-add) — đang hotlink ${img.slice(0, 60)}`);
        } else if (img.startsWith('/assets/')) {
          const name = img.slice('/assets/'.length);
          await access(path.join(ASSETS_FILES_DIR, name)).catch(() => err(`${w}: không có ảnh ${img} trong ${STORE_FILES_DIR}`));
        } else if (img) err(`${w}: ảnh phải là link kho /assets/… (node modules/design-system/scripts/assets-add.mjs) — đang là ${img.slice(0, 60)}`);
        if (s.layout === 'flow' && it.step == null) err(`${w}: section flow thiếu \`step\``);
        if (it.step != null) steps.add(`${sectionPrefix(s.name)}|${it.step}`);
        if (it.id) {
          if (ids.has(it.id)) err(`${w}: id «${it.id}» trùng`);
          ids.add(it.id);
        } else if (d.category === 'case') err(`${w}: mục case — mọi ảnh phải có \`id\` (R1, R2…)`);
      }
    }

    if (d.category === 'case') {
      const ev = d.evaluation;
      if (!d.brief?.problem) err('case thiếu `brief.problem`');
      for (const b of d.brief?.baseline ?? []) if (!known.has(b)) err(`brief.baseline «${b}» không có trong ${RESEARCH_REL}/`);
      if (!ev) err('case thiếu khối `evaluation`');
      else {
        const used = new Set<string>();
        for (const [n, r] of (ev.recommendations ?? []).entries()) {
          const w = `đề xuất ${n + 1}`;
          if (!r.refs?.length) err(`${w}: không có \`refs\` ảnh dẫn chứng`);
          if (!r.rules?.length) err(`${w}: không gắn rule nào`);
          for (const i of r.refs ?? []) if (!ids.has(i)) err(`${w}: ref «${i}» không có ảnh nào mang id đó`);
          if (r.group && !(REC_GROUPS as readonly string[]).includes(r.group)) warn(`${w}: nhóm "${r.group}" ngoài 3 nhóm ${REC_GROUPS.join(' · ')}`);
          r.rules?.forEach((c) => used.add(c));
        }
        const seen = new Set<string>();
        for (const r of ev.refs ?? []) {
          const w = `đánh giá ${r.ref}`;
          if (!ids.has(r.ref)) err(`${w}: không có ảnh mang id đó`);
          if (seen.has(r.ref)) err(`${w}: đánh giá trùng`);
          seen.add(r.ref);
          if (!(VERDICTS as readonly string[]).includes(r.verdict ?? '')) err(`${w}: verdict "${r.verdict}", phải là 1 trong ${VERDICTS.join(' · ')}`);
          if (!r.pros?.length && !r.cons?.length) err(`${w}: không có ưu / nhược nào`);
          for (const x of [...(r.pros ?? []), ...(r.cons ?? [])]) {
            used.add(x.rule);
            if (x.severity != null && !(Number.isInteger(x.severity) && x.severity >= 0 && x.severity <= 4)) err(`${w}: severity ${x.severity} ngoài 0–4`);
          }
        }
        for (const row of ev.matrix?.rows ?? []) if (!ids.has(row.ref)) err(`matrix: ref «${row.ref}» không có ảnh`);
        for (const c of used) {
          if (rules && !rules.has(c)) err(`mã rule "${c}" không có trong ${UX_EVAL_RULES_FILE}`);
          if (!ev.rulesUsed?.[c]) err(`evaluation.rulesUsed thiếu "${c}" (tên + link lấy từ rules.md) — trang sẽ hiện mã trơn`);
        }
      }
    }

    const rv = d.review;
    if (rv) {
      const refsOk = (refs: { section: string; step?: number; steps?: number[] }[] | undefined, w: string) => {
        for (const r of refs ?? []) {
          const first = r.steps?.[0] ?? r.step;
          if (first == null) err(`review ${w}: ref thiếu step`);
          else if (!steps.has(`${String(r.section ?? '').trim()}|${first}`)) err(`review ${w}: ref «${r.section} · b${first}» không trỏ tới ảnh nào`);
        }
      };
      for (const g of ['good', 'avoid'] as const)
        for (const [n, it] of (rv[g]?.items ?? []).entries()) {
          if (!it.refs?.length) warn(`review ${g} ý ${n + 1}: không có \`refs\` → chuyển sang \`ideas\` (ngoài data)`);
          refsOk(it.refs, `${g} ý ${n + 1}`);
        }
      for (const [n, row] of (rv.states?.rows ?? []).entries()) refsOk(row.refs, `states dòng ${n + 1}`);
    }
  }
  return problems;
}
