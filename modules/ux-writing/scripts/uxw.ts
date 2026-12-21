/**
 * Cửa dòng lệnh của platform UX writing (module ux-writing, khung template từ 2026-12-16). Logic nằm hết ở src/writing/.
 *   node modules/ux-writing/scripts/uxw.ts                    → liệt kê tool + cách gọi
 *   node modules/ux-writing/scripts/uxw.ts uxw_context '{"domain":"ecommerce","subs":["payments"]}'
 *   node modules/ux-writing/scripts/uxw.ts job create <id> [phần] · job research <id>   → tiến trình nền, màn hình tự gọi
 * Kết quả chữ in thẳng · object in JSON · lỗi → stderr + exit 1 · uxw_check có lỗi khuôn → exit 2.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// đặt gốc repo TRƯỚC khi nạp src/ → chạy từ thư mục nào cũng đúng
process.env.WORKSPACE_ROOT ||= path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

const [name, ...rest] = process.argv.slice(2);
if (name === 'job') {
  const [what, id, part] = rest;
  if (what === 'create') {
    const { runCreate, runPart } = await import('../../../src/writing/create/run.ts');
    await (part ? runPart(id, part) : runCreate(id));
  } else if (what === 'research') await (await import('../../../src/writing/research/research.ts')).runResearch(id);
  else throw new Error(`Không có việc nền "${what}"`);
  process.exit(0);
}

const { tools } = await import('../../../src/writing/tools.ts');
if (!name) {
  for (const t of tools) console.log(`${t.name}\n  ${t.description}\n  ${t.usage}\n`);
  process.exit(0);
}
const tool = tools.find((t) => t.name === name);
if (!tool) {
  console.error(`Không có tool "${name}" — có: ${tools.map((t) => t.name).join(', ')}`);
  process.exit(1);
}
try {
  const out = await tool.run(JSON.parse(rest[0] ?? '{}'));
  console.log(typeof out === 'string' ? out : JSON.stringify(out, null, 2));
  if (name === 'uxw_check' && (out as { ok?: boolean }).ok === false) process.exit(2);
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
