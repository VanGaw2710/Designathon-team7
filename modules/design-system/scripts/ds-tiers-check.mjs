#!/usr/bin/env node
/**
 * ds-tiers-check — soát luật tầng DS ĐMX (plan-modules P7). Lõi: src/lib/store/ds-tiers.ts (chung với ws_check).
 *   node modules/design-system/scripts/ds-tiers-check.mjs           in vi phạm `file:dòng`, thoát mã 1 nếu có lỗi
 *   node modules/design-system/scripts/ds-tiers-check.mjs --json    JSON cho máy đọc
 * Luật: modules/design-system/README.md §C (import một chiều) · §D (chuẩn 1 component).
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.WORKSPACE_ROOT ||= path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const { checkDsTiers, fmtViolation } = await import('../../../src/lib/store/ds-tiers.ts');

const list = await checkDsTiers();
const errors = list.filter((v) => v.level === 'error');
if (process.argv.includes('--json')) console.log(JSON.stringify({ ok: !errors.length, violations: list }, null, 2));
else {
  for (const v of list) console.log(fmtViolation(v));
  console.log(list.length ? `\n${errors.length} lỗi · ${list.length - errors.length} nhắc` : 'ds-tiers: 0 vi phạm');
}
process.exit(errors.length ? 1 : 0);
