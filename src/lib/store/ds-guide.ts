/**
 * Hướng dẫn AID cho trang component Design System (PLAN §5.11 E — D14, 2026-11-29), mẫu skill AID `ds-audit-description`
 * (câu mở đầu · USE WHEN · DON'T → comp thay · KEYWORDS · NOT PROPS).
 * Nguồn (plan-zen Z2, 2026-12-14): khoá `aid_*` trong frontmatter `doc.md` của component ZEN (trước là `zen-kaiz/guide/<slug>.json`) —
 *   aid_type · aid_summary · aid_usage · aid_use_when · aid_dont (- text / use) · aid_keywords · aid_not_props · aid_anatomy (- part / desc).
 * Đọc LÚC REQUEST (không sinh sẵn) → sửa file, reload thấy ngay. Thiếu khoá → null, trang lấy description / keywords của registry.
 * Sai schema KHÔNG làm sập trang: bỏ field sai, trả kèm `issues` để trang báo.
 */
import type { DsGuide } from '../ds-doc.ts';
import type { Frontmatter } from './frontmatter.ts';
import { getZenComponents } from './ds-zen.ts';
import { ZEN_ID } from './root.ts';

export type DsGuideResult = { guide: DsGuide | null; file: string; issues: string[] };

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const strList = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);

/** Chuyển khoá aid_* của doc.md về dạng guide (tên field cũ) — null khi doc.md không có hướng dẫn */
export function aidOf(d: Frontmatter): Record<string, unknown> | null {
  if (!Object.keys(d).some((k) => k.startsWith('aid_'))) return null;
  const o: Record<string, unknown> = {};
  const map: Record<string, string> = { aid_type: 'type', aid_summary: 'summary', aid_usage: 'usage', aid_use_when: 'useWhen', aid_dont: 'dont', aid_keywords: 'keywords', aid_not_props: 'notProps', aid_anatomy: 'anatomy' };
  for (const [k, v] of Object.entries(d)) if (k.startsWith('aid_')) o[map[k] ?? k] = v;
  return o;
}

export async function getDsGuide(lib: string, slug: string): Promise<DsGuideResult> {
  if (lib !== ZEN_ID || !/^[a-z0-9-]+$/.test(slug)) return { guide: null, file: '', issues: [] };
  const comp = (await getZenComponents()).find((c) => c.docsSlug === slug);
  const file = comp ? `${comp.dir}/doc.md` : '';
  if (!comp) return { guide: null, file, issues: [] };
  if (comp.error) return { guide: null, file, issues: [`không đọc được: ${comp.error}`] };
  const raw = aidOf(comp.data);
  if (!raw) return { guide: null, file, issues: [] };
  return { file, ...normalizeGuide(raw, slug) };
}

/** Khoá aid_* (đã qua aidOf) → DsGuide + danh sách lỗi schema. Dùng chung ZEN + ĐMX (plan-dmx-docs D7) */
export function normalizeGuide(o: Record<string, unknown>, slug: string): { guide: DsGuide; issues: string[] } {
  const issues: string[] = [];
  const type = o.type === 'element' ? 'element' : 'main';
  if (o.type !== undefined && o.type !== 'main' && o.type !== 'element') issues.push('aid_type phải là main hoặc element');
  for (const k of ['summary', 'usage'] as const) if (!str(o[k])) issues.push(`thiếu aid_${k}`);
  for (const k of ['useWhen', 'keywords'] as const) if (!Array.isArray(o[k])) issues.push(`aid_${k === 'useWhen' ? 'use_when' : k} phải là danh sách chữ`);
  const dont = Array.isArray(o.dont)
    ? o.dont.flatMap((d, i) => {
        const x = (d ?? {}) as Record<string, unknown>;
        if (!str(x.text)) {
          issues.push(`aid_dont[${i}] thiếu text`);
          return [];
        }
        return [{ text: str(x.text), use: str(x.use) }];
      })
    : (issues.push('aid_dont phải là danh sách - text / use'), []);
  const anatomy = Array.isArray(o.anatomy)
    ? o.anatomy.flatMap((a) => {
        const x = (a ?? {}) as Record<string, unknown>;
        return str(x.part) ? [{ part: str(x.part), desc: str(x.desc) }] : [];
      })
    : undefined;
  return {
    issues,
    guide: {
      slug,
      type,
      summary: str(o.summary),
      usage: str(o.usage),
      useWhen: strList(o.useWhen),
      dont,
      keywords: strList(o.keywords),
      notProps: Array.isArray(o.notProps) ? strList(o.notProps) : undefined,
      anatomy: anatomy?.length ? anatomy : undefined,
    },
  };
}
