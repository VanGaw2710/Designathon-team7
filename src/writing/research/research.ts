/**
 * RESEARCH cho 1 domain: AI tự chọn đối thủ, hướng dẫn viết đã công bố, văn bản pháp lý → luật ĐỀ XUẤT có nguồn kiểm được (10–20 phút, chạy nền).
 * Khác "Tạo mới" ở chỗ có lên mạng tra trang gốc, nên luật ra kèm mã nguồn [EC-S01].
 * AI sửa BẢN CHÉP ở ~/codex-runs/<ngày-giờ>-uxw-research-<domain>/ · máy nhập về: chỉ nhận phần THÊM → ép ĐỀ XUẤT → uxw_check lỗi thì trả file cũ.
 * Trạng thái: .uxw-jobs/<id>.json · tiến trình nền: node modules/ux-writing/scripts/uxw.ts job research <id> · lời dặn AI: prompt.md
 */
import { spawn, spawnSync } from 'node:child_process';
import { openSync } from 'node:fs';
import { access, cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { alive, DEAD, JOB_DIR, readJson, startBackground, writeJson } from '../ai/background.ts';
import { aiEnv, CODEX_ARGS, engineLabel, engines, fillPrompt, NO_ENGINE, RUNS, stamp, type Engine } from '../ai/engine.ts';
import { buildBundles } from '../core/bundle.ts';
import { fileFor, listDomains, listSubs, subScope, templateFile, WRITING_DIR } from '../core/layout.ts';
import { loadModule, packText, today } from '../core/packs.ts';
import { fold, ID_RE } from '../core/parse.ts';
import { commitRules } from '../edit/modules.ts';
import { ROOT } from '../../lib/store/root.ts';

export type Job = {
  id: string; kind: 'research'; scope: string; status: 'running' | 'importing' | 'done' | 'failed';
  engine?: string; run: string; created: string; ended?: string;
  /** dòng trạng thái cho người đọc */
  message: string;
  /** sau khi nhập: mã luật / nguồn mới theo file */
  added?: Record<string, string[]>;
  result?: string; pid?: number;
};
const TIMEOUT_MS = 45 * 60_000;
const jobFile = (id: string) => path.join(JOB_DIR, `${id}.json`);
const read = (file: string) => readFile(file, 'utf8').then((s) => s.normalize('NFC'), () => null);

/** Các lần research của 1 domain, mới nhất trước */
export async function listResearch(domain: string): Promise<Job[]> {
  const names = await readdir(JOB_DIR).catch(() => [] as string[]);
  const jobs = (await Promise.all(names.filter((n) => n.endsWith('.json')).map((n) => readJson<Job>(path.join(JOB_DIR, n))))).filter((j): j is Job => j?.kind === 'research' && j.scope === domain);
  return jobs
    .map((j) => ((j.status === 'running' || j.status === 'importing') && (j.pid ? !alive(j.pid) : Date.now() - Date.parse(j.created) > 15_000) ? { ...j, status: 'failed' as const, message: DEAD } : j))
    .sort((a, b) => b.created.localeCompare(a.created));
}

/** File AI được sửa: nền domain, từng sub-domain, research.md */
const editable = async (domain: string) => [fileFor(domain, 'about'), ...(await listSubs(domain)).map((s) => fileFor(subScope(domain, s), 'about')), fileFor(domain, 'research')];

/* ---------- bắt đầu ---------- */
export async function startResearch(domain: string) {
  if (!(await listDomains()).includes(domain)) throw new Error(`Chưa có domain "${domain}"`);
  if ((await listResearch(domain)).some((j) => j.status === 'running' || j.status === 'importing')) throw new Error('Đang có research chạy cho domain này — chờ xong');
  const avail = engines();
  if (!avail.length) throw new Error(NO_ENGINE);
  const id = `${stamp()}-research-${domain}`;
  const run = path.join(RUNS, `${stamp().slice(0, 13)}-uxw-research-${domain}`);
  const m = await loadModule(domain);
  const d = m.domain!;
  await mkdir(path.join(run, 'context'), { recursive: true });
  await cp(path.join(ROOT, WRITING_DIR), path.join(run, WRITING_DIR), { recursive: true });
  await cp(path.join(ROOT, 'context/library.md'), path.join(run, 'context/library.md'));
  await cp(path.join(ROOT, '.claude/rules/writing.md'), path.join(run, 'khuon.md'));
  const research = path.join(run, fileFor(domain, 'research'));
  await access(research).catch(async () => {
    const t = await readFile(path.join(ROOT, templateFile('research')), 'utf8');
    await writeFile(research, t.replace(/\{\{NAME\}\}/g, d.name).replace(/\{\{PREFIX\}\}/g, d.prefix).replace(/\{\{DATE\}\}/g, today()), 'utf8');
  });
  const url = typeof d.meta.url === 'string' ? d.meta.url : '';
  // prompt.md dùng chung với skill uxw-research — web chỉ chạy phần [DOMAIN]
  const brief = (await fillPrompt('research/prompt.md', {
    NAME: d.name, PREFIX: d.prefix, REPO: ROOT, DOMAIN: domain,
    FILES: (await editable(domain)).map((f) => `\`${f}\``).join(' · '),
    SUBS: m.subs.map((p) => `${p.name}: ${packText(p, 'Phạm vi')}`).join('\n') || '(chưa chia sub-domain)',
    URL: url ? `(${url})` : '(tự tìm site hoặc app chính thức)',
    COMPETITORS: 'TỰ CHỌN 4–6 sản phẩm phù hợp nhất: đối thủ trực tiếp ở Việt Nam + 1–2 sản phẩm nên học cách viết. Bối cảnh domain có nêu tên sản phẩm nào thì phải có trong danh sách. Ghi danh sách + lý do chọn vào mục `## Phát hiện`',
    STYLE_GUIDES: 'TỰ CHỌN 2–4 hướng dẫn viết đã công bố sát nhất (vd Apple Style Guide, Material, Shopify Polaris, GOV.UK), ghi lý do chọn',
    LEGAL: 'TỰ XÁC ĐỊNH văn bản pháp lý Việt Nam liên quan tới câu chữ của domain này (quảng cáo, khuyến mãi, bảo vệ người tiêu dùng, luật ngành)',
    COUNT: '8–15 luật',
  })).replace(/^\[DOMAIN\]\n/m, '').replace(/^\[NỀN\][\s\S]*?^\[HẾT\]\n/m, '');
  await writeFile(path.join(run, 'brief.md'), brief, 'utf8');
  await writeFile(
    path.join(run, 'check.sh'),
    `#!/bin/sh\n# Tự kiểm bộ luật trong thư mục chạy này (bản chép)\ncd "$(dirname "$0")"\nWORKSPACE_ROOT="$PWD" node "${ROOT}/scripts/uxw.ts" uxw_build > /dev/null\nWORKSPACE_ROOT="$PWD" node "${ROOT}/scripts/uxw.ts" uxw_check\n`,
    'utf8',
  );
  const job: Job = { id, kind: 'research', scope: domain, status: 'running', run, created: new Date().toISOString(), message: `Chuẩn bị chạy (${avail.map(engineLabel).join(', không được thì ')})` };
  await writeJson(jobFile(id), job);
  startBackground('research', id);
  return job;
}

/* ---------- chạy nền ---------- */
const PROMPT = 'Đọc brief.md trong thư mục này và làm đúng theo. Có web search — dùng để kiểm trên trang gốc. Không hỏi lại, tự quyết và làm tới khi xong.';

function runEngine(engine: Engine, run: string): Promise<number> {
  const args = engine === 'codex'
    ? [...CODEX_ARGS, '-C', run, '-s', 'workspace-write', '-o', path.join(run, 'result.md'), PROMPT]
    : ['-p', PROMPT, '--permission-mode', 'acceptEdits', '--add-dir', run,
      '--allowedTools', 'Read', 'Write', 'Edit', 'Glob', 'Grep', 'WebSearch', 'WebFetch', 'Bash(sh check.sh)', 'Bash(sh ./check.sh)'];
  const fd = openSync(path.join(run, `run-${engine}.log`), 'a');
  return new Promise((done) => {
    const child = spawn(engine, args, { cwd: run, stdio: ['ignore', fd, fd], env: aiEnv() });
    const timer = setTimeout(() => child.kill('SIGTERM'), TIMEOUT_MS);
    child.on('close', (code) => {
      clearTimeout(timer);
      done(code ?? 1);
    });
    child.on('error', () => {
      clearTimeout(timer);
      done(127);
    });
  });
}

export async function runResearch(id: string) {
  const job = await readJson<Job>(jobFile(id));
  if (!job) throw new Error(`Không có research ${id}`);
  const update = async (patch: Partial<Job>) => writeJson(jobFile(id), Object.assign(job, patch));
  const changed = async () => {
    for (const f of await editable(job.scope)) {
      const [a, b] = [await read(path.join(ROOT, f)), await read(path.join(job.run, f))];
      if (b !== null && a !== b && !(a === null && !/^\|\s*[A-Z0-9]+-S\d+/m.test(b))) return true;
    }
    return false;
  };
  // Codex trước · không có / hỏng mà chưa sửa được gì → Claude. Thoát lỗi nhưng đã sửa thì vẫn thử nhập (máy kiểm chặn nếu hỏng)
  for (const engine of engines()) {
    await update({ pid: process.pid, engine: engineLabel(engine), message: `${engineLabel(engine)} đang tra và viết — 10–20 phút` });
    await runEngine(engine, job.run);
    if (await changed()) break;
  }
  const end = { ended: new Date().toISOString() };
  if (!(await changed())) return update({ ...end, status: 'failed', message: `AI không thêm được gì — xem log ở ${job.run}` });
  await update({ status: 'importing', message: 'Máy đang kiểm và nhập về' });
  try {
    const added = await importRun(job);
    const result = ((await read(path.join(job.run, 'result.md'))) ?? '').trim().slice(0, 4000);
    await update({ ...end, status: 'done', added, result, message: `Đã nhập ${Object.values(added).flat().length} mục mới (luật ở trạng thái đề xuất, duyệt ở trang bộ luật)` });
  } catch (e) {
    await update({ ...end, status: 'failed', message: `Không nhập: ${(e as Error).message}` });
  }
}

/* ---------- nhập bản chép về repo ---------- */
/** Khối luật: mã → [dòng đầu, dòng cuối) */
function ruleBlocks(lines: string[]) {
  const out = new Map<string, { start: number; end: number; text: string }>();
  for (let i = 0; i < lines.length; i++) {
    const id = lines[i].match(/^###\s+(\S+)\s+·/)?.[1];
    if (!id || !ID_RE.test(id)) continue;
    let j = i + 1;
    while (j < lines.length && !/^#{2,3}\s/.test(lines[j])) j++;
    out.set(id, { start: i, end: j, text: lines.slice(i, j).join('\n') });
  }
  return out;
}

/** Dòng của bản cũ bị mất ở bản mới (so LCS theo dòng) */
function removedLines(a: string[], b: string[]) {
  const dp = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const gone: string[] = [];
  for (let i = 0, j = 0; i < a.length;) {
    if (j < b.length && a[i] === b[j]) {
      i++;
      j++;
    } else if (j < b.length && dp[i][j + 1] >= dp[i + 1][j]) j++;
    else gone.push(a[i++]);
  }
  return gone;
}

const sourceIds = (text: string) => text.split('\n').map((l) => l.match(/^\|\s*(\S+-S\d{2,3})\s*\|/)?.[1]).filter((x): x is string => !!x);

async function importRun(job: Job) {
  const prefix = (await loadModule(job.scope)).domain!.prefix;
  const added: Record<string, string[]> = {};
  const writes: { file: string; before: string | null; after: string }[] = [];
  for (const file of await editable(job.scope)) {
    const before = await read(path.join(ROOT, file));
    const copy = await read(path.join(job.run, file));
    if (copy === null || copy === before) continue;
    const lines = copy.split('\n');
    const had = ruleBlocks((before ?? '').split('\n'));
    const gone = before === null ? [] : removedLines(before.split('\n'), lines).filter((l) => l.trim() && !/DỰNG/.test(l));
    if (gone.length) throw new Error(`${file}: AI sửa / xoá ${gone.length} dòng đã có (vd "${gone[0].slice(0, 80)}") — chỉ được THÊM`);
    // luật mới → ép ĐỀ XUẤT (duyệt là việc của chủ SP)
    const ids: string[] = [];
    for (const [id, blk] of [...ruleBlocks(lines)].reverse()) {
      if (had.has(id)) continue;
      if (!id.startsWith(`${prefix}-`)) throw new Error(`${file}: mã ${id} không thuộc domain ${job.scope}`);
      ids.unshift(id);
      const body = lines.slice(blk.start, blk.end).filter((l) => !/^- Trạng thái:/.test(l));
      let last = body.length;
      while (last > 1 && !body[last - 1].trim()) last--;
      body.splice(last, 0, '- Trạng thái: ĐỀ XUẤT');
      lines.splice(blk.start, blk.end - blk.start, ...body);
    }
    const after = lines.join('\n');
    const known = new Set(sourceIds(before ?? ''));
    ids.push(...sourceIds(after).filter((id) => !known.has(id)));
    if (ids.length) added[path.basename(file, '.md')] = ids;
    else if (fold(after) === fold(before ?? '')) continue;
    writes.push({ file, before, after });
    await writeFile(path.join(job.run, file), after, 'utf8');
  }
  if (!Object.keys(added).length) throw new Error('AI không thêm luật hay nguồn nào');

  // bản chép phải sạch trước khi nhập
  const env = { ...process.env, WORKSPACE_ROOT: job.run };
  const r = spawnSync(process.execPath, [path.join(ROOT, 'modules/ux-writing/scripts/uxw.ts'), 'uxw_check'], { env, encoding: 'utf8', maxBuffer: 20e6 });
  let check: { problems: { level: string; file: string; message: string }[] };
  try {
    check = JSON.parse(r.stdout);
  } catch {
    throw new Error(`uxw_check bản chép không chạy được: ${(r.stderr || r.stdout).slice(0, 300)}`);
  }
  const errs = check.problems.filter((p) => p.level === 'error');
  if (errs.length) throw new Error(`bản chép còn ${errs.length} lỗi khuôn (vd ${errs[0].file}: ${errs[0].message})`);

  // ghi trọn gói: kho luật phát sinh lỗi thì trả mọi file cũ
  await commitRules(async (tx) => {
    for (const w of writes) await (w.before === null ? tx.create(w.file, w.after) : tx.edit(w.file, () => w.after));
  });
  await buildBundles(job.scope);
  return added;
}
