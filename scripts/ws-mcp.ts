/**
 * MCP server (stdio) của workspace — PLAN §2 / Phase 5. Tool lấy từ scripts/ws-tools.ts (dùng chung src/lib/store với UI).
 * Tự viết JSON-RPC tối thiểu (initialize · tools/list · tools/call · ping) → không thêm thư viện.
 * Chạy: `node scripts/ws-mcp.ts` (Node ≥ 22.18). Claude Code tự nạp qua `.mcp.json` ở gốc repo.
 * Claude Desktop: command "node", args ["<đường dẫn tuyệt đối>/scripts/ws-mcp.ts"].
 * stdout CHỈ dành cho JSON-RPC — log ghi stderr.
 */
import { createInterface } from 'node:readline';
import { tools } from './ws-tools.ts';

const PROTOCOL = '2025-06-18';
type Msg = { jsonrpc: '2.0'; id?: number | string; method?: string; params?: Record<string, unknown> };

const send = (m: object) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...m }) + '\n');

async function handle(msg: Msg) {
  const { id, method, params = {} } = msg;
  if (id === undefined) return; // notification (initialized, cancelled…) — không trả lời
  try {
    switch (method) {
      case 'initialize':
        return send({ id, result: {
          protocolVersion: typeof params.protocolVersion === 'string' ? params.protocolVersion : PROTOCOL,
          capabilities: { tools: {} },
          serverInfo: { name: 'workspace', version: '0.1.0' },
          instructions: 'Đọc / ghi nội dung dự án (context/ · modules/) của workspace (1 dự án). Gọi ws_overview trước, ghi xong gọi ws_check.',
        } });
      case 'ping':
        return send({ id, result: {} });
      case 'tools/list':
        return send({ id, result: { tools: tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) } });
      case 'tools/call': {
        const tool = tools.find((t) => t.name === params.name);
        if (!tool) return send({ id, error: { code: -32602, message: `Không có tool "${String(params.name)}"` } });
        try {
          const out = await tool.run((params.arguments ?? {}) as Record<string, unknown>);
          return send({ id, result: { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] } });
        } catch (e) {
          // Lỗi nghiệp vụ → isError để model đọc được và sửa đầu vào
          return send({ id, result: { isError: true, content: [{ type: 'text', text: (e as Error).message }] } });
        }
      }
      default:
        return send({ id, error: { code: -32601, message: `Không hỗ trợ "${method}"` } });
    }
  } catch (e) {
    send({ id, error: { code: -32603, message: (e as Error).message } });
  }
}

createInterface({ input: process.stdin }).on('line', (line) => {
  if (!line.trim()) return;
  let msg: Msg;
  try {
    msg = JSON.parse(line);
  } catch {
    return send({ id: null, error: { code: -32700, message: 'JSON sai' } });
  }
  void handle(msg);
});
process.stderr.write('[workspace-mcp] sẵn sàng\n');
