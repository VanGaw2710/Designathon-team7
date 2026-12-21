#!/usr/bin/env node
/**
 * gen-screens — sinh route mỏng cho mỗi màn TSX (plan-modules P13): modules/prototype/screens/<tên>/ → src/app/(ds-dmx)/s/<tên>/page.tsx.
 * Mỗi màn 1 file route (KHÔNG route chung: import() ở server component không tách chunk → route chung nạp mọi màn).
 * Xoá route của màn đã xoá / đổi tên. Chạy sau khi thêm / xoá / đổi `ten` của màn bằng tay (ws_screen_add tự chạy). ds-tiers-check báo khi lệch.
 * Logic ở src/lib/store/screens.ts › syncScreenRoutes. Chạy lại không đổi gì.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.WORKSPACE_ROOT ||= path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const { getScreens, syncScreenRoutes } = await import('../../../src/lib/store/screens.ts');

const { wrote, removed } = await syncScreenRoutes();
for (const f of wrote) console.log(`ghi  ${f}`);
for (const f of removed) console.log(`xoá  ${f}`);
console.log(`${(await getScreens()).length} màn · ${wrote.length || removed.length ? `ghi ${wrote.length} · xoá ${removed.length} route` : 'route đã khớp'}`);
