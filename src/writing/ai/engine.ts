/**
 * Cổng gọi AI — mọi ngăn (rewrite · create · research) đi qua đây, không ngăn nào tự gọi codex / claude.
 * Đổi model, effort, thời gian chờ hay thêm máy AI khác → sửa ở đây, chỗ khác không đổi.
 *  - askJson: hỏi 1 lần, AI chỉ TRẢ JSON theo schema, không chạm file — mọi thứ ghi vào kho luật do máy làm (edit/)
 *  - Codex (gpt-6.2-sol, effort medium, sandbox chỉ đọc) → không có / hỏng thì Claude Code
 *  - mỗi lần gọi để lại prompt + đầu ra ở ~/codex-runs/uxw-quick/<ngày-giờ>-<việc>/ — mở ra soi khi AI trả sai
 */
import { spawn, spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { ROOT } from '../../lib/store/root.ts';

export type Engine = 'codex' | 'claude';
export const CODEX_MODEL = 'gpt-6.2-sol';
export const CODEX_ARGS = ['exec', '-m', CODEX_MODEL, '-c', 'model_reasoning_effort="medium"', '--skip-git-repo-check']; // token-naming: bỏ qua — cờ dòng lệnh, không phải token
/**
 * Câu hỏi 1 lần: mọi thứ AI cần đã nằm trong lời dặn → tắt shell, plugin, sổ nhớ, config riêng của Codex.
 * Để mặc định thì Codex tự đọc skill "ux-writing" của plugin khác + sổ nhớ: tốn gấp 2–3 lần lượt dùng và luật bị lẫn ý từ ngoài repo (đo 2026-12-13).
 */
const CODEX_CLOSED = ['--ignore-user-config', '--ignore-rules', ...['shell_tool', 'unified_exec', 'memories', 'plugins', 'skill_search', 'apps'].flatMap((f) => ['--disable', f])];
export const engineLabel = (e: Engine) => (e === 'codex' ? `Codex (${CODEX_MODEL})` : 'Claude Code');

const HOME = os.homedir();
/** dev server / tiến trình nền có thể chạy với PATH tối giản → thêm chỗ cài CLI thường gặp */
const PATH = [...new Set([...(process.env.PATH ?? '').split(':'), path.join(HOME, '.npm-global/bin'), path.join(HOME, '.local/bin'), '/opt/homebrew/bin', '/usr/local/bin'])]
  .filter(Boolean).join(':');
export const aiEnv = () => ({ ...process.env, PATH });
const hasCommand = (cmd: string) => spawnSync('which', [cmd], { encoding: 'utf8', env: aiEnv() }).status === 0;
export const engines = (): Engine[] => (['codex', 'claude'] as Engine[]).filter(hasCommand);
export const NO_ENGINE = 'Máy không có Codex lẫn Claude Code (lệnh codex / claude) — cài 1 trong 2';

/** Cho màn hình: AI chạy được không · máy nào · lý do khi tắt (production không có Codex / Claude Code nên AI chỉ chạy ở next dev) */
export function aiStatus() {
  const dev = process.env.NODE_ENV === 'development';
  const avail = dev ? engines() : [];
  return {
    enabled: avail.length > 0, engines: avail.map(engineLabel),
    reason: dev ? 'máy chưa cài Codex / Claude Code (lệnh codex / claude)' : 'bản này chỉ soát máy, AI chạy ở next dev trên máy có repo',
  };
}

/** Nơi để nhật ký các lần gọi AI (ngoài repo) */
export const RUNS = path.join(HOME, 'codex-runs');
export const stamp = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
};

/* ---------- chạy lệnh ---------- */
/** Vì sao CLI hỏng, thành câu người dùng hiểu và biết làm gì tiếp — lỗi lạ giữ nguyên chữ gốc */
function reason(engine: Engine, code: number, raw: string) {
  const lines = raw.trim().split('\n').filter(Boolean);
  // chỉ tin dòng ERROR: phần còn lại của log có cả lời dặn và chữ người dùng dán vào
  const msg = lines.filter((l) => /^ERROR:/.test(l)).at(-1)?.replace(/^ERROR:\s*/, '') ?? lines.slice(-2).join(' ');
  if (/usage limit|rate limit/i.test(msg)) {
    const at = msg.match(/try again (?:at|in) ([^.]+)/i)?.[1]
      ?.replace(/(\d{1,2}):(\d{2})\s*([AP])M/i, (_, h: string, m: string, ap: string) => `${String((Number(h) % 12) + (/p/i.test(ap) ? 12 : 0)).padStart(2, '0')}:${m}`);
    return `hết lượt dùng${at ? `, dùng lại được từ ${at}` : ''}`;
  }
  if (/authenticat|not logged in|log ?in again|\/login|unauthorized/i.test(msg)) return `chưa đăng nhập, mở terminal chạy ${engine} để đăng nhập lại`;
  if (code === 143 || code === 137) return 'quá giờ, máy đã dừng';
  return `dừng mã ${code}${msg ? ` (${msg.slice(-240)})` : ''}`;
}

function run(cmd: string, args: string[], opts: { cwd: string; input: string; timeoutMs: number }) {
  return new Promise<{ code: number; stdout: string; stderr: string }>((done) => {
    const child = spawn(cmd, args, { cwd: opts.cwd, env: aiEnv(), stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    const timer = setTimeout(() => child.kill('SIGTERM'), opts.timeoutMs);
    child.on('error', (e) => {
      clearTimeout(timer);
      done({ code: 127, stdout, stderr: `${stderr}\n${e.message}` });
    });
    child.on('close', (code, signal) => {
      clearTimeout(timer);
      done({ code: code ?? (signal === 'SIGTERM' ? 143 : 1), stdout, stderr });
    });
    child.stdin.on('error', () => undefined);
    child.stdin.end(opts.input);
  });
}

function parseJson(s: string): unknown {
  const t = s.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  try {
    return JSON.parse(t);
  } catch {
    const a = t.indexOf('{');
    const b = t.lastIndexOf('}');
    if (a >= 0 && b > a) return JSON.parse(t.slice(a, b + 1));
    throw new Error('AI không trả JSON');
  }
}

async function viaCodex(dir: string, prompt: string, timeoutMs: number) {
  const out = path.join(dir, 'codex-out.json');
  const r = await run('codex', [...CODEX_ARGS, ...CODEX_CLOSED, '--ephemeral', '-s', 'read-only', '-C', dir, '--output-schema', path.join(dir, 'schema.json'), '-o', out, '-'], {
    cwd: dir, input: prompt, timeoutMs,
  });
  await writeFile(path.join(dir, 'codex.log'), `${r.stdout}\n${r.stderr}`, 'utf8');
  const txt = await readFile(out, 'utf8').catch(() => '');
  if (!txt.trim()) throw new Error(reason('codex', r.code, r.stderr));
  return parseJson(txt);
}

async function viaClaude(dir: string, prompt: string, schema: object, timeoutMs: number) {
  const r = await run('claude', ['-p', '--output-format', 'json', '--json-schema', JSON.stringify(schema), '--tools', '', '--no-session-persistence'], { // token-naming: bỏ qua — cờ dòng lệnh
    cwd: dir, input: prompt, timeoutMs,
  });
  await writeFile(path.join(dir, 'claude.json'), r.stdout || r.stderr, 'utf8');
  let env: { is_error?: boolean; result?: string; structured_output?: unknown; terminal_reason?: string };
  try {
    env = JSON.parse(r.stdout);
  } catch {
    throw new Error(reason('claude', r.code, r.stderr || r.stdout));
  }
  if (env.structured_output) return env.structured_output;
  if (env.is_error || !env.result) throw new Error(reason('claude', r.code, env.result || env.terminal_reason || ''));
  return parseJson(env.result);
}

/* ---------- hỏi AI ---------- */
export type AskMeta = { engine: Engine; ms: number; run: string };
let seq = 0;

/** Hỏi AI 1 lần, đầu ra ép theo JSON schema (strict: dùng `obj` / `list` bên dưới). Codex → (hỏng) Claude */
export async function askJson<T>(label: string, prompt: string, schema: object, timeoutMs = 4 * 60_000): Promise<{ data: T } & AskMeta> {
  const avail = engines();
  if (!avail.length) throw new Error(NO_ENGINE);
  // seq + pid: nhiều câu hỏi chạy cùng giây (Tạo mới hỏi song song từng phần) không đè thư mục của nhau
  const dir = path.join(RUNS, 'uxw-quick', `${stamp()}-${process.pid}${seq++}-${label.replace(/[^\w-]+/g, '-')}`);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'prompt.md'), prompt, 'utf8');
  await writeFile(path.join(dir, 'schema.json'), JSON.stringify(schema), 'utf8');
  const tried: string[] = [];
  const t0 = Date.now();
  for (const engine of avail) {
    try {
      const data = engine === 'codex' ? await viaCodex(dir, prompt, timeoutMs) : await viaClaude(dir, prompt, schema, timeoutMs);
      await writeFile(path.join(dir, 'result.json'), JSON.stringify(data, null, 2), 'utf8');
      return { data: data as T, engine, ms: Date.now() - t0, run: dir };
    } catch (e) {
      tried.push(`${engine === 'codex' ? 'Codex' : 'Claude Code'} ${(e as Error).message}.`);
    }
  }
  await writeFile(path.join(dir, 'error.txt'), tried.join('\n'), 'utf8');
  throw new Error(`AI chưa trả lời được. ${tried.join(' ')} Nhật ký: ${dir.replace(HOME, '~')}`);
}

/** Đọc 1 file lời dặn AI (src/writing/<ngăn>/prompt*.md): bỏ <!-- --> rồi điền {{BIẾN}} 1 lượt — chữ điền vào không bị điền lại */
export async function fillPrompt(file: string, vars: Record<string, string>) {
  const src = await readFile(path.join(ROOT, 'src/writing', file), 'utf8');
  return src.replace(/<!--[\s\S]*?-->\n?/g, '').replace(/\{\{(\w+)\}\}/g, (m, k: string) => vars[k] ?? m);
}

/* ---------- schema đầu ra ---------- */
export const S = { type: 'string' } as const;
export const list = (items: object) => ({ type: 'array', items });
export const oneOf = (values: readonly string[]) => ({ type: 'string', enum: [...values] });
export const obj = (properties: Record<string, object>) => ({ type: 'object', additionalProperties: false, required: Object.keys(properties), properties });
/** 1 luật AI viết — khớp RuleDraft ở edit/rules.ts (prepareRule kiểm lại từng phần) */
export const RULE_FIELDS = {
  file: oneOf(['voice', 'format', 'rules']), title: S, level: oneOf(['PHẢI', 'NÊN']), applies: list(S), why: S,
  good: list(S), bad: list(S), checks: list(S), replaces: list(S),
};

/* ---------- chữ ---------- */
export const block = (s: unknown) => String(s ?? '').normalize('NFC').replace(/\r\n/g, '\n').trim();
export const fence = (t: string) => `\`\`\`text\n${t}\n\`\`\``;
/** Mã luật nằm trong 1 câu AI trả */
export const ID_IN = /[A-Z][A-Z0-9]{0,5}-[VFR]\d{2,3}/;
