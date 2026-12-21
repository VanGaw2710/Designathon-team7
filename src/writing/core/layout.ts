/**
 * Cây thư mục của modules/ux-writing/ — file DUY NHẤT biết bộ luật nằm ở đâu. Đổi cách xếp thư mục thì sửa ở đây, chỗ khác không đổi.
 *
 * `scope` = địa chỉ 1 bộ luật, 3 tầng:
 *   base                    luật nền, mọi domain nhận       base/{context,voice,format,rules,glossary,research}.md
 *   ecommerce               nền của 1 domain                domains/ecommerce/domain.md (+ research.md khi có nguồn riêng)
 *   ecommerce/promotions    1 sub-domain (1 lĩnh vực)       domains/ecommerce/sub-domains/promotions.md
 */
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { ROOT } from '../../lib/store/root.ts';

export const WRITING_DIR = 'modules/ux-writing';
export const BASE = 'base';
export const BASE_PREFIX = 'C';
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Tên → slug (tên file / thư mục): "Mini games" → mini-games · "Thẻ tín dụng" → the-tin-dung */
export const slugify = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
/** prefix mã luật của domain: 2–6 chữ in hoa / số (C để dành cho nền) */
export const PREFIX_RE = /^[A-Z][A-Z0-9]{1,5}$/;

export type Tier = 'base' | 'domain' | 'sub';
export const tierOf = (scope: string): Tier => (scope === BASE ? 'base' : scope.includes('/') ? 'sub' : 'domain');
export const domainOf = (scope: string) => (scope === BASE ? null : scope.split('/')[0]);
export const subOf = (scope: string) => scope.split('/')[1] ?? null;
export const subScope = (domain: string, sub: string) => `${domain}/${sub}`;

/** 1 phần nội dung của bộ luật. Nền tách mỗi phần 1 file; domain và sub-domain gói mọi phần trong 1 file (trừ research) */
export type Slot = 'about' | 'voice' | 'format' | 'rules' | 'glossary' | 'research';
const moduleDir = (domain: string) => `${WRITING_DIR}/domains/${domain}`;

export function fileFor(scope: string, slot: Slot) {
  const domain = domainOf(scope);
  if (!domain) return `${WRITING_DIR}/${BASE}/${slot === 'about' ? 'context' : slot}.md`;
  if (slot === 'research') return `${moduleDir(domain)}/research.md`;
  return subOf(scope) ? `${moduleDir(domain)}/sub-domains/${subOf(scope)}.md` : `${moduleDir(domain)}/domain.md`;
}

/** Mọi file của 1 bộ. `optional`: research.md của domain chỉ có khi đã có nguồn riêng */
export function filesOf(scope: string): { file: string; slots: Slot[]; optional?: boolean }[] {
  const tier = tierOf(scope);
  if (tier === 'base') return (['about', 'voice', 'format', 'rules', 'glossary', 'research'] as Slot[]).map((s) => ({ file: fileFor(scope, s), slots: [s] }));
  const main = { file: fileFor(scope, 'about'), slots: ['about', 'voice', 'format', 'rules', 'glossary'] as Slot[] };
  return tier === 'domain' ? [main, { file: fileFor(scope, 'research'), slots: ['research'], optional: true }] : [main];
}

/** Bản gộp máy sinh: nền → bundles/base.md · domain (kèm mọi sub-domain) → bundles/<domain>.md */
export const bundleFile = (scope: string) => `${WRITING_DIR}/bundles/${domainOf(scope) ?? BASE}.md`;
export const templateFile = (name: 'domain' | 'sub-domain' | 'research') => `${WRITING_DIR}/templates/${name}.md`;

const entries = (dir: string) => readdir(path.join(ROOT, dir), { withFileTypes: true }).catch(() => []);

export async function listDomains() {
  return (await entries(`${WRITING_DIR}/domains`)).filter((e) => e.isDirectory() && !/^[_.]/.test(e.name)).map((e) => e.name).sort();
}

export async function listSubs(domain: string) {
  return (await entries(`${moduleDir(domain)}/sub-domains`)).filter((e) => e.isFile() && /^[^_.].*\.md$/.test(e.name)).map((e) => e.name.slice(0, -3)).sort();
}

/** Mọi bộ luật theo thứ tự đọc: nền → từng domain + các sub-domain của nó */
export async function listScopes() {
  const out = [BASE];
  for (const d of await listDomains()) out.push(d, ...(await listSubs(d)).map((s) => subScope(d, s)));
  return out;
}
