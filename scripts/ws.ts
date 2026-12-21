/**
 * CLI thao tác workspace — cùng bộ tool với MCP (scripts/ws-tools.ts). Dùng khi MCP chưa nạp, hoặc chạy tay.
 *   node scripts/ws.ts                      → liệt kê tool
 *   node scripts/ws.ts ws_overview
 *   node scripts/ws.ts ws_timeline '{"action":"add","item":{"month":"2026-11","screen":"Màn A"}}'
 * In JSON ra stdout · lỗi → stderr + exit 1.
 */
import { tools } from './ws-tools.ts';

const [name, raw = '{}'] = process.argv.slice(2);
if (!name) {
  for (const t of tools) console.log(`${t.name}\n  ${t.description}\n`);
  process.exit(0);
}
const tool = tools.find((t) => t.name === name);
if (!tool) {
  console.error(`Không có tool "${name}" — có: ${tools.map((t) => t.name).join(', ')}`);
  process.exit(1);
}
try {
  console.log(JSON.stringify(await tool.run(JSON.parse(raw)), null, 2));
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
