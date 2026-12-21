#!/usr/bin/env node
/**
 * gen-ds-registry — sinh bảng docs của cả 2 DS 7 tầng. Chạy sau khi thêm / xoá examples.tsx hoặc sửa doc.md. ds-tiers-check báo khi lệch đĩa.
 *   - ĐMX: modules/design-system/ds-dmx/docs/examples.generated.ts — slug → import() example (plan-modules P7)
 *   - ĐMX: modules/design-system/ds-dmx/docs/component-meta.generated.ts — demo + props từ code, gọi modules/design-system/scripts/gen-dmx-docs.mjs (plan-dmx-docs D1)
 *   - ZEN Kaiz: modules/design-system/zen-kaiz/docs/data/*.generated.ts — gọi modules/design-system/scripts/gen-docs-registry.mjs (plan-zen Z2)
 * Chạy lại không đổi gì.
 */
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.WORKSPACE_ROOT ||= path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const { moduleOn } = await import('../../../src/lib/store/root.ts');
if (!moduleOn('ds-dmx')) {
  console.log('gen-ds-registry: repo tắt module ds-dmx (package.json › workspace.modulesOff) — bỏ qua');
  process.exit(0);
}
const { getDmxComponents, renderExamplesRegistry } = await import('../../../src/lib/store/ds-dmx.ts');
const { abs, DS_DMX_EXAMPLES_FILE } = await import('../../../src/lib/store/root.ts');

const list = await getDmxComponents();
const next = renderExamplesRegistry(list);
const prev = await readFile(abs(DS_DMX_EXAMPLES_FILE), 'utf8').catch(() => '');
if (prev === next) console.log(`${DS_DMX_EXAMPLES_FILE}: đã khớp (${list.filter((c) => c.hasExamples).length} example)`);
else {
  await writeFile(abs(DS_DMX_EXAMPLES_FILE), next);
  console.log(`${DS_DMX_EXAMPLES_FILE}: đã ghi ${list.filter((c) => c.hasExamples).length} example`);
}
execFileSync(process.execPath, [path.join(process.env.WORKSPACE_ROOT, 'modules/design-system/scripts/gen-dmx-docs.mjs')], { stdio: 'inherit' });
// ZEN Kaiz — registry docs (trang /design-system/zen-kaiz/…)
execFileSync(process.execPath, [path.join(process.env.WORKSPACE_ROOT, 'modules/design-system/scripts/gen-docs-registry.mjs')], { stdio: 'inherit' });
