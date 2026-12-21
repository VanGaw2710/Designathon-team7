#!/usr/bin/env node
/**
 * Hook luật ảnh (plan-modules P5) — CHỈ BÁO, không tự chuyển (tự chuyển giữa lúc Claude đang sửa → lỗi "file đã đổi từ lần đọc trước").
 * Gắn ở .claude/settings.json: PostToolUse (Write|Edit|MultiEdit|Bash|mcp__.*) · UserPromptSubmit · SessionStart.
 * Có ảnh sai luật → trả additionalContext nhắc gọi agent `img-webp` (Haiku). Sạch → im lặng. Lỗi bất kỳ → im lặng (không chặn phiên).
 * Lõi luật: src/lib/store/img-rules.ts (dùng chung với modules/design-system/scripts/img-webp.mjs, ws_check).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

try {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
  let event = 'PostToolUse';
  try {
    event = JSON.parse(fs.readFileSync(0, 'utf8')).hook_event_name || event;
  } catch {}
  process.env.WORKSPACE_ROOT ||= root;
  const { checkImages } = await import('../../src/lib/store/img-rules.ts');
  const bad = checkImages({ root, exists: (f) => fs.existsSync(path.join(root, f)) });
  if (bad.length) {
    const errors = bad.filter((v) => v.level === 'error').length;
    const list = bad.slice(0, 5).map((v) => `- ${v.file} (${v.rule}: ${v.message})`).join('\n');
    const more = bad.length > 5 ? `\n- … +${bad.length - 5} file` : '';
    const ctx =
      `Luật ảnh: ${bad.length} file sai luật (${errors} lỗi)\n${list}${more}\n` +
      (errors ? 'Xong thao tác ảnh hiện tại thì gọi agent `img-webp` (Haiku) — không tự chuyển tay.' : 'Chỉ là nhắc (video ngoài DS) — dời tay khi tiện.');
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: event, additionalContext: ctx } }));
  }
} catch {}
