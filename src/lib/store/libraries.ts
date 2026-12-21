/**
 * Danh sách thư viện cho dropdown tab Design System (D9) — đọc LIBRARIES_FILE (root.ts · PLAN §4).
 * Chỉ thư viện có nội dung mới chọn được, còn lại là placeholder:
 *   - docs ZEN trong repo: zen-kaiz → registry sinh từ zen-kaiz/docs + doc.md 7 tầng (modules/design-system/scripts/gen-docs-registry.mjs), dùng route chung /design-system/[lib]/[slug]
 *   - `"route": true` trong libraries.json: thư viện có ROUTE RIÊNG `src/app/(workspace)/design-system/<id>/` (thư mục tĩnh thắng `[lib]`)
 *     — tự dựng panel + nội dung (vd iframe trang docs của DS khác). Mẫu: ds-dmx (plan-modules P7 — mục lục 7 tầng + demo iframe /ds/dmx-preview/…)
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { LIBRARIES_FILE, moduleOn, ROOT } from './root.ts';

export type Library = { id: string; label: string; isDefault: boolean; placeholder: boolean; route: boolean };

/** Thư viện có docs thật trong repo — id → có nội dung */
export const LIBRARIES_WITH_DOCS = new Set(['zen-kaiz']);

const FILE = LIBRARIES_FILE;

export async function getLibraries(): Promise<Library[]> {
  let raw: unknown;
  try {
    raw = JSON.parse(await readFile(path.join(ROOT, FILE), 'utf8'));
  } catch (e) {
    throw new Error(`${FILE}: không đọc được (${(e as Error).message})`);
  }
  if (!Array.isArray(raw)) throw new Error(`${FILE}: phải là mảng [{ id, label, default?, placeholder?, route? }]`);
  const seen = new Set<string>();
  const libs = raw.map((x, i) => {
    const o = (x ?? {}) as Record<string, unknown>;
    const id = typeof o.id === 'string' ? o.id : '';
    if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`${FILE}: mục ${i + 1} thiếu "id" hoặc id không phải dạng a-z0-9-`);
    if (seen.has(id)) throw new Error(`${FILE}: id "${id}" bị trùng`);
    // Thư mục tĩnh /design-system/asset (chế độ Asset, PLAN §5.11 B) thắng [lib] → thư viện id này không bao giờ mở được
    if (id === 'asset') throw new Error(`${FILE}: id "asset" bị giữ chỗ cho chế độ Asset — đổi id khác`);
    seen.add(id);
    const route = o.route === true;
    return {
      id,
      label: typeof o.label === 'string' && o.label ? o.label : id,
      isDefault: o.default === true,
      // Thư viện chưa có docs trong repo (và không khai route riêng) luôn là placeholder, dù file ghi gì
      placeholder: o.placeholder === true || !(route || LIBRARIES_WITH_DOCS.has(id)),
      route,
    };
  });
  // Repo tắt module ds-dmx → bỏ mục ĐMX dù libraries.json còn ghi (route /design-system/ds-dmx đã gỡ)
  if (!moduleOn('ds-dmx')) libs.splice(0, libs.length, ...libs.filter((l) => l.id !== 'ds-dmx'));
  if (!libs.length) throw new Error(`${FILE}: rỗng — cần ít nhất 1 thư viện`);
  return libs;
}

export function defaultLibrary(libs: Library[]) {
  return libs.find((l) => l.isDefault && !l.placeholder) ?? libs.find((l) => !l.placeholder) ?? libs[0];
}
