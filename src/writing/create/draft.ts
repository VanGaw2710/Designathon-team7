/**
 * Bản nháp của "Tạo mới" — nơi để gợi ý của AI trong lúc chờ người xem. CHƯA phải bộ luật: bấm Lưu (save.ts) mới ghi vào modules/ux-writing/.
 * .uxw-jobs/drafts/<id>/  input.json (người nhập gì) · run.json (tiến trình) · outline.json (khung: domain + các phần) · part-<phần>.json (gợi ý từng phần)
 *                         · page.txt (chữ trang web đã đọc) · saved.json (đã ghi gì)
 * Mỗi file chỉ 1 nơi ghi → nhiều phần chạy song song không đè nhau.
 */
import { readdir, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { alive, DEAD, JOB_DIR, readJson, startBackground, writeJson } from '../ai/background.ts';
import { block, engines, NO_ENGINE, stamp } from '../ai/engine.ts';
import { listDomains, listSubs, slugify } from '../core/layout.ts';
import { oneLine } from '../edit/rules.ts';
import type { Content } from './clean.ts';

/** domain = domain mới trọn bộ · sub = thêm sub-domain vào domain có sẵn · rules = thêm luật cho phần đang có */
export type CreateKind = 'domain' | 'sub' | 'rules';
export type CreateInput = {
  kind: CreateKind;
  /** slug domain có sẵn (sub · rules) */
  domain: string;
  name: string; about: string; url: string; copy: string;
  /** tên sub-domain muốn có (trống = AI tự đề xuất) */
  subs: string[];
  /** rules: phần cần viết thêm — DOMAIN_PART hoặc slug sub-domain */
  parts: string[];
};

/** Khoá của phần "nền domain" (slug sub-domain không bao giờ bắt đầu bằng _) */
export const DOMAIN_PART = '_domain';
export type Part = { key: string; name: string; isNew: boolean; scope: string; keywords: string[]; topics: string[] };
export type Outline = {
  domain: { slug: string; name: string; prefix: string; isNew: boolean; scope: string; context: string };
  parts: Part[];
  note: string;
  page: { title: string; url: string } | null;
  /** đọc trang web hỏng thì ghi lý do — vẫn chạy tiếp không có trang */
  pageError: string;
};
export type Suggestion = Content & { scope: string; keywords: string[]; open: string[]; dropped: string[]; engine: string; ms: number };

type Run = { pid?: number; started: string; error?: string };
export type PartState = Run & { status: 'running' | 'done' | 'failed'; round: number; feedback?: string; suggestion?: Suggestion };
export type Saved = { date: string; slug: string; name: string; added: Record<string, string[]>; terms: number; warnings: string[] };

export type PartView = Part & { status: 'waiting' | 'running' | 'done' | 'failed'; round: number; error: string; suggestion: Suggestion | null };
export type DraftView = {
  id: string; created: string; input: CreateInput;
  /** outline = AI đang dựng khung · parts = đang viết luật · ready = xong hết · failed = hỏng ở bước khung · saved = đã ghi */
  status: 'outline' | 'parts' | 'ready' | 'failed' | 'saved';
  error: string;
  outline: Outline | null; parts: PartView[]; saved: Saved | null;
};

const DRAFTS = path.join(JOB_DIR, 'drafts');
const ID = /^[\w-]+$/;
export const draftDir = (id: string) => {
  if (!ID.test(id)) throw new Error('Mã nháp không hợp lệ');
  return path.join(DRAFTS, id);
};
export const draftFile = (id: string, name: 'input' | 'run' | 'outline' | 'saved') => path.join(draftDir(id), `${name}.json`);
export const partFile = (id: string, key: string) => {
  if (!ID.test(key)) throw new Error('Mã phần không hợp lệ');
  return path.join(draftDir(id), `part-${key}.json`);
};
export const pageFile = (id: string) => path.join(draftDir(id), 'page.txt');

/** Tiến trình vừa bấm chạy chưa kịp ghi pid → cho 15 giây */
const isLive = (r?: Run | null) => !!r && (r.pid ? alive(r.pid) : Date.now() - Date.parse(r.started) < 15_000);

/* ---------- đọc ---------- */
export async function getDraft(id: string): Promise<DraftView | null> {
  if (!ID.test(id)) return null;
  const head = await readJson<{ created: string; input: CreateInput }>(draftFile(id, 'input'));
  if (!head) return null;
  const [run, outline, saved] = await Promise.all([readJson<Run>(draftFile(id, 'run')), readJson<Outline>(draftFile(id, 'outline')), readJson<Saved>(draftFile(id, 'saved'))]);
  const live = isLive(run);
  const parts = await Promise.all((outline?.parts ?? []).map(async (p): Promise<PartView> => {
    const s = await readJson<PartState>(partFile(id, p.key));
    const status = !s ? (live ? 'waiting' : 'failed') : s.status === 'running' && !isLive(s) ? 'failed' : s.status;
    return { ...p, status, round: s?.round ?? 0, error: status === 'failed' ? s?.error || run?.error || DEAD : '', suggestion: s?.suggestion ?? null };
  }));
  const status = saved ? 'saved' : !outline ? (live && !run?.error ? 'outline' : 'failed') : parts.some((p) => p.status === 'waiting' || p.status === 'running') ? 'parts' : 'ready';
  return { id, ...head, status, error: status === 'failed' ? run?.error || DEAD : '', outline, parts, saved };
}

export async function listDrafts(): Promise<DraftView[]> {
  const names = await readdir(DRAFTS).catch(() => [] as string[]);
  const all = await Promise.all(names.map(getDraft));
  return all.filter((d): d is DraftView => !!d).sort((a, b) => b.id.localeCompare(a.id));
}

/** Tên nháp cho người đọc */
export const draftTitle = (d: Pick<DraftView, 'input'>, domainName: string) =>
  d.input.kind === 'domain' ? `Domain mới: ${d.input.name}` : d.input.kind === 'sub' ? `Sub-domain mới cho ${domainName}${d.input.subs.length ? `: ${d.input.subs.join(', ')}` : ''}` : `Thêm luật cho ${domainName}`;

export const readPageText = (id: string) => readFile(pageFile(id), 'utf8').catch(() => '');

/* ---------- bắt đầu · viết lại · thêm phần · bỏ ---------- */
const names = (v: unknown) => [...new Set((Array.isArray(v) ? v : String(v ?? '').split(/[,\n]/)).map(oneLine).filter(Boolean))];

/** Nhận input từ form, kiểm, rồi chạy nền. Trả id nháp */
export async function startDraft(raw: Partial<Record<keyof CreateInput, unknown>>) {
  const input: CreateInput = {
    kind: raw.kind === 'sub' || raw.kind === 'rules' ? raw.kind : 'domain',
    domain: oneLine(raw.domain), name: oneLine(raw.name), about: block(raw.about).slice(0, 4000), url: oneLine(raw.url), copy: block(raw.copy).slice(0, 8000),
    subs: names(raw.subs), parts: names(raw.parts),
  };
  const have = await listDomains();
  if (input.kind === 'domain') {
    input.domain = '';
    if (!slugify(input.name)) throw new Error('Cần tên domain (vd Giao đồ ăn, Tài chính cá nhân)');
    if (have.includes(slugify(input.name))) throw new Error(`Đã có domain "${input.name}" — chọn "Sub-domain mới" để thêm lĩnh vực cho nó`);
  } else {
    if (!have.includes(input.domain)) throw new Error('Chọn domain trước');
    const subs = await listSubs(input.domain);
    if (input.kind === 'sub') {
      const dup = input.subs.find((s) => subs.includes(slugify(s)));
      if (dup) throw new Error(`Đã có sub-domain "${dup}" — chọn "Thêm luật" để viết thêm cho nó`);
    } else {
      input.parts = input.parts.filter((p) => p === DOMAIN_PART || subs.includes(p));
      if (!input.parts.length) throw new Error('Chọn ít nhất 1 phần cần viết thêm luật');
    }
  }
  if (!engines().length) throw new Error(NO_ENGINE);
  const id = `${stamp()}-${input.kind}-${input.domain || slugify(input.name)}`;
  await writeJson(draftFile(id, 'input'), { created: new Date().toISOString(), input });
  return restartDraft(id);
}

/** Chạy (lại) từ bước khung */
export async function restartDraft(id: string) {
  await writeJson(draftFile(id, 'run'), { started: new Date().toISOString() } satisfies Run);
  startBackground('create', id);
  return { id };
}

/** Viết lại 1 phần theo góp ý (không góp ý = viết lại từ đầu). Gợi ý cũ giữ tới khi có bản mới */
export async function redoPart(id: string, key: string, feedback = '') {
  const d = await getDraft(id);
  const part = d?.parts.find((p) => p.key === key);
  if (!d || !part) throw new Error('Không thấy phần này trong nháp');
  if (d.saved) throw new Error('Nháp này đã lưu thành luật');
  if (part.status === 'running' || part.status === 'waiting') throw new Error('Phần này đang chạy');
  await writeJson(partFile(id, key), {
    status: 'running', started: new Date().toISOString(), round: part.round, feedback: block(feedback), suggestion: part.suggestion ?? undefined,
  } satisfies PartState);
  startBackground('create', id, key);
  return getDraft(id);
}

/** Thêm 1 sub-domain vào khung đang xem, AI viết luôn bộ luật cho nó */
export async function addPart(id: string, name: string) {
  const d = await getDraft(id);
  const label = oneLine(name);
  const key = slugify(label);
  if (!d?.outline || d.saved) throw new Error('Nháp này chưa có khung, hoặc đã lưu');
  if (!key) throw new Error('Cần tên sub-domain');
  if (d.parts.some((p) => p.key === key) || (await listSubs(d.outline.domain.slug)).includes(key)) throw new Error(`Đã có sub-domain "${label}"`);
  await writeJson(draftFile(id, 'outline'), { ...d.outline, parts: [...d.outline.parts, { key, name: label, isNew: true, scope: '', keywords: [], topics: [] }] } satisfies Outline);
  await writeJson(partFile(id, key), { status: 'running', started: new Date().toISOString(), round: 0 } satisfies PartState);
  startBackground('create', id, key);
  return getDraft(id);
}

/** Bỏ nháp: dừng tiến trình nền của chính nháp này rồi xoá thư mục nháp */
export async function dropDraft(id: string) {
  const d = await getDraft(id);
  if (!d) return { dropped: false };
  const states = await Promise.all([readJson<Run>(draftFile(id, 'run')), ...d.parts.filter((p) => p.status === 'running').map((p) => readJson<Run>(partFile(id, p.key)))]);
  if (d.status === 'outline' || d.status === 'parts')
    for (const pid of new Set(states.map((s) => s?.pid))) {
      if (!pid || !alive(pid)) continue;
      try {
        process.kill(-pid, 'SIGTERM'); // cả nhóm: tiến trình nền + codex nó đang gọi
      } catch {
        /* vừa tự dừng */
      }
    }
  await rm(draftDir(id), { recursive: true, force: true });
  return { dropped: true };
}
