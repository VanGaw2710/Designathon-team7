/**
 * Thao tác GHI lên nội dung dự án (đường dẫn: root.ts) — dùng chung cho /api/* (UI, chỉ dev) · MCP server · CLI (scripts/ws-*.ts).
 * Mỗi hàm kiểm đầu vào → editFrontmatter (đọc lại bằng hàm đọc của store, lỗi thì trả file cũ).
 * Schema: plan/PLAN-workspace.md §4.
 */
import { existsSync } from 'node:fs';
import { access, readFile, rm } from 'node:fs/promises';
import path from 'node:path';
import { foldText } from '../format.ts';
import { edgeLine, getFlows, DEMOS_PREFIX, flowInfoSections, FLOW_INFO_SECTIONS, FLOW_NEXT_SECTION, FLOW_TEMPLATE_FILE, isNextSection, parseEdgeTail, type FlowEdge } from './flows.ts';
import { graphProblems } from '../flow-graph.ts';
import { FRONTMATTER_BLOCK, parseFrontmatter, type FieldValue, type Frontmatter } from './frontmatter.ts';
import { checkDsTiers } from './ds-tiers.ts';
import { checkImages } from './img-rules.ts';
import { getLibraries } from './libraries.ts';
import { getLibrary, getLibraryDoc, getProject, getTimeline, TIMELINE_STATUS, type TimelineItem, type TimelineStatus } from './project.ts';
import { FLOWS_DIR, flowFile, LIBRARIES_FILE, LIBRARY_FILE, moduleOn, PROJECT_FILE, ROOT, shotsDir, TIMELINE_FILE } from './root.ts';
import { getNotes, notesFile, parseNotes, type Note } from './notes.ts';
import { checkResearch } from './research.ts';
import { checkSources } from './sources.ts';
import { SCAFFOLDS, screenDocSource, screenIndexSource } from './screen-scaffold.ts';
import { checkScreens, getScreens, SCREENS_DIR, screenRouteFile, screenUrl, syncScreenRoutes, type ScreenState } from './screens.ts';
import { shotStatus } from './shots.ts';
import { createFile, editFrontmatter, editJson, editText } from './write.ts';

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const objects = (data: Frontmatter, key: string) => {
  const v = data[key];
  const list = Array.isArray(v) ? v.filter((x): x is Record<string, FieldValue> => typeof x === 'object') : [];
  data[key] = list;
  return list;
};
const clean = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

/* ---------- timeline.md ---------- */
export type TimelineInput = { month: string; screen: string; status?: string; link?: string; docs?: string[] };

/** Repo tắt module product → không có timeline.md để ghi */
const needProduct = () => {
  if (!moduleOn('product')) throw new Error('Repo tắt module product (package.json › workspace.modulesOff) — không có timeline');
};

async function timelineRecord(input: Partial<TimelineInput>, base?: TimelineItem): Promise<Record<string, FieldValue>> {
  const month = clean(input.month ?? base?.month);
  const screen = clean(input.screen ?? base?.screen);
  const status = clean(input.status ?? base?.status) || 'todo';
  const link = clean(input.link ?? base?.link);
  const docs = (input.docs ?? base?.docs ?? []).map(clean).filter(Boolean);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error(`month "${month}" phải dạng YYYY-MM`);
  if (!screen) throw new Error('Thiếu tên màn (screen)');
  if (!TIMELINE_STATUS.includes(status as TimelineStatus)) throw new Error(`status "${status}" — chỉ nhận ${TIMELINE_STATUS.join(' · ')}`);
  if (link.startsWith('/flow/')) {
    const screens = new Set((await getFlows()).flatMap((f) => f.states.map((st) => `/flow/${f.id}/${st.id}`)));
    if (!screens.has(link)) throw new Error(`link ${link} không khớp state nào — dạng /flow/{flow}/{state}`);
  }
  if (docs.length) {
    const ids = new Set((await getLibrary()).map((d) => d.id));
    const unknown = docs.filter((d) => !ids.has(d));
    if (unknown.length) throw new Error(`docs không có trong library.md: ${unknown.join(', ')}`);
  }
  return { month, screen, status, link, docs };
}

/** Mục index (thứ tự trong file) phải đúng tên màn — chặn sửa nhầm khi file vừa đổi ngoài UI */
function pick(items: Record<string, FieldValue>[], index: number, screen: string) {
  const it = items[index];
  if (!it || clean(it.screen) !== screen.trim())
    throw new Error(`Không thấy mục #${index} "${screen}" — timeline.md vừa đổi? Tải lại rồi thử lại`);
}

export async function addTimelineItem(input: TimelineInput) {
  needProduct();
  const rec = await timelineRecord(input);
  await editFrontmatter(TIMELINE_FILE, (d) => { objects(d, 'items').push(rec); }, getTimeline);
  return getTimeline();
}

export async function updateTimelineItem(index: number, screen: string, patch: Partial<TimelineInput>) {
  needProduct();
  const current = (await getTimeline())[index];
  if (!current) throw new Error(`Không có mục #${index}`);
  const rec = await timelineRecord(patch, current);
  await editFrontmatter(TIMELINE_FILE, (d) => {
    const items = objects(d, 'items');
    pick(items, index, screen);
    items[index] = rec;
  }, getTimeline);
  return getTimeline();
}

export async function removeTimelineItem(index: number, screen: string) {
  needProduct();
  await editFrontmatter(TIMELINE_FILE, (d) => {
    const items = objects(d, 'items');
    pick(items, index, screen);
    items.splice(index, 1);
  }, getTimeline);
  return getTimeline();
}

/* ---------- library.md ---------- */
export type LibraryInput = { id: string; title: string; href?: string; type?: string; date?: string };
/** PRD · SAS · Note hiện thành 3 cột icon ở Timeline (2026-11-22). Không có Figma — UI dựng bằng vibecode */
export const LIBRARY_TYPES = ['PRD', 'SAS', 'Note', 'BRD', 'Research', 'Repo', 'Khác'];

export async function addLibraryItem(input: LibraryInput) {
  const id = clean(input.id);
  const title = clean(input.title);
  const type = clean(input.type) || 'Khác';
  const date = clean(input.date) || new Date().toISOString().slice(0, 10);
  if (!ID.test(id)) throw new Error(`id "${id}" phải dạng a-z0-9 nối bằng -`);
  if (!title) throw new Error('Thiếu title');
  if (!LIBRARY_TYPES.includes(type)) throw new Error(`type "${type}" — chỉ nhận ${LIBRARY_TYPES.join(' · ')}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`date "${date}" phải dạng YYYY-MM-DD`);
  if ((await getLibrary()).some((d) => d.id === id)) throw new Error(`id "${id}" đã có trong library.md`);
  await editFrontmatter(LIBRARY_FILE, (d) => {
    objects(d, 'items').push({ id, title, href: clean(input.href), type, date });
  }, getLibrary);
  return getLibrary();
}

/* ---------- tài liệu .md của library (drawer Tổng quan · Flow — QC 2026-12-03) ---------- */
/**
 * Ghi phần thân 1 tài liệu .md của library, giữ nguyên khối frontmatter. Chỉ file trong vùng ghi được (root.ts EDITABLE_PREFIXES — write.ts chặn chỗ khác).
 * `base` = phần thân lúc bắt đầu sửa (nút "Lưu thẳng vào file" của drawer) → khác file hiện tại thì từ chối, không đè thay đổi vừa có.
 * Không truyền base = ghi có chủ đích (scripts/qc.ts apply đã trộn 3 bản với file hiện tại).
 */
export async function saveLibraryDoc(id: string, body: string, base?: string) {
  const doc = await getLibraryDoc(id);
  if (!doc) throw new Error(`Không có tài liệu "${id}" trong ${LIBRARY_FILE}`);
  if (doc.body === null) throw new Error(`${doc.href} chưa có file`);
  const next = body.replace(/\r\n/g, '\n').trim();
  if (!next) throw new Error('Phần thân rỗng — không ghi');
  if (base != null && base.replace(/\r\n/g, '\n').trim() !== doc.body) throw new Error(`${doc.href} vừa đổi từ lúc mở để sửa — đóng drawer, mở lại rồi sửa`);
  await editText(doc.href, (src) => {
    const head = src.match(FRONTMATTER_BLOCK)?.[0];
    return head ? `${head}\n${next}\n` : `${next}\n`;
  }, () => getLibraryDoc(id));
  return getLibraryDoc(id);
}

/* ---------- flows/{flow}/flow.md ---------- */
export type StateInput = { id: string; title: string; path?: string; breakpoints?: number[]; desc?: string; branch?: string; figma?: string; next?: string[] };
/** Mô tả bước (plan-flow-graph G1) — field tuỳ chọn của 1 màn trong flow.md */
export type StepInput = { desc?: string; branch?: string; figma?: string; next?: string[] };

const oneLine = (v: unknown, name: string) => {
  const t = clean(v);
  if (/[\r\n]/.test(t)) throw new Error(`${name} chỉ 1 dòng`);
  return t;
};

/**
 * Thay các cạnh đi ra của 1 màn trong mục `## Đi tiếp` (`next` = dòng `màn đích · nhãn · @data-id`, mảng rỗng = xoá hết cạnh đi ra).
 * Flow chưa có mục → tạo mục, chép trước chuỗi thẳng hiện tại (màn 1 → 2 → …) để các màn khác không mất đường đi.
 */
function withNextEdges(body: string, flow: { states: { id: string }[]; edges: FlowEdge[] | null }, from: string, next: string[]) {
  const mine = next.map((t, i) => ({ from, ...parseEdgeTail(t, `next[${i}]`) }));
  const base = flow.edges ?? flow.states.slice(1).map((s, i) => ({ from: flow.states[i].id, to: s.id, label: '', hotspot: '' }));
  const firstMine = base.findIndex((e) => e.from === from);
  const others = base.filter((e) => e.from !== from);
  const at = firstMine === -1 ? others.length : base.slice(0, firstMine).filter((e) => e.from !== from).length;
  const edges = [...others.slice(0, at), ...mine, ...others.slice(at)];
  const section = `## ${FLOW_NEXT_SECTION}\n\n${edges.map(edgeLine).join('\n')}\n`;
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex((l) => { const h = l.match(/^##\s+(.+?)\s*#*\s*$/); return !!h && isNextSection(h[1]); });
  if (start === -1) return `${body.replace(/\s*$/, '')}\n\n${section}`;
  let end = lines.findIndex((l, i) => i > start && /^##\s/.test(l));
  if (end === -1) end = lines.length;
  return [...lines.slice(0, start), section, ...lines.slice(end)].join('\n');
}

const demoStub = (title: string) => `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<!-- DỰNG (${new Date().toISOString().slice(0, 10)}) — khung trống, sinh bởi ws_flow_state_add -->
<link rel="stylesheet" href="../_shared/proto.css">
</head>
<body>
<div class="app">
  <header class="bar">${title}</header>
  <main class="main">
    <section class="card"><div class="muted">Prototype đang dựng</div></section>
  </main>
</div>
</body>
</html>
`;

/**
 * Thêm state vào flow (tạo flow nếu chưa có). Không khai path → DEMOS_DIR/{flow}/{state}.html
 * và tạo file khung nếu chưa có. Trả về flow sau khi ghi + file demo vừa tạo (nếu có).
 */
export async function addFlowState(flowId: string, input: StateInput, opts: { flowTitle?: string; group?: string } = {}) {
  const flow = clean(flowId);
  const id = clean(input.id);
  const title = clean(input.title);
  if (!ID.test(flow)) throw new Error(`flow "${flow}" phải dạng a-z0-9 nối bằng -`);
  if (!ID.test(id)) throw new Error(`state id "${id}" phải dạng a-z0-9 nối bằng -`);
  if (!title) throw new Error('Thiếu title của state');
  const p = clean(input.path) || `${DEMOS_PREFIX}${flow}/${id}.html`;
  const bps = (input.breakpoints?.length ? input.breakpoints : [375, 390]).map(String);

  let created: string | null = null;
  if (p.startsWith(DEMOS_PREFIX) && !p.includes('#')) {
    if (await createFile(p, demoStub(title))) created = p;
  }
  const flowTitle = clean(opts.flowTitle) || flow;
  const group = clean(opts.group);
  if (/[\r\n]/.test(group)) throw new Error('group (tên nhóm) chỉ 1 dòng');
  // Flow mới: thân = khung thông tin luồng (TEMPLATE.md) — điền 3 mục + docs là panel "Thông tin luồng" tự hiện
  const init = `---\n# Flow "${flowTitle}" — tạo bởi ws_flow_state_add. Thứ tự states = thứ tự ở side panel. Thân file = khung ${FLOW_TEMPLATE_FILE}\ntitle: ${flowTitle}\n${group ? `group: ${group}\n` : ''}source: ${DEMOS_PREFIX}${flow}\ndocs: []\nstates:\n---\n\n${await flowTemplateBody()}\n`;
  try {
    await editFrontmatter(flowFile(flow), (d) => {
      const states = objects(d, 'states');
      if (states.some((s) => clean(s.id) === id)) throw new Error(`state "${id}" đã có trong flow "${flow}"`);
      states.push({ id, title, path: p, breakpoints: bps, desc: oneLine(input.desc, 'desc'), branch: oneLine(input.branch, 'branch'), figma: oneLine(input.figma, 'figma') });
      // Flow đã có: khai group thì đặt / đổi nhóm (v3 — cây Nhóm → Flow → Màn ở side panel)
      if (group) d.group = group;
    }, getFlows, init);
  } catch (e) {
    if (created) await rm(path.join(ROOT, created), { force: true });
    throw e;
  }
  // Cạnh đi ra của màn mới (plan-flow-graph G1) — ghi sau khi màn đã có trong frontmatter
  if (input.next?.length) await editFlowStep(flow, id, { next: input.next });
  const out = (await getFlows()).find((f) => f.id === flow)!;
  return { flow: out, createdDemo: created };
}

/**
 * Sửa mô tả bước của 1 màn đã có (plan-flow-graph G1): desc · branch · figma (chuỗi rỗng = xoá field, bỏ trống = giữ) ·
 * next = thay cạnh đi ra ở mục `## Đi tiếp` (mảng rỗng = xoá hết, bỏ trống = giữ). Ghi frontmatter rồi thân — bước nào lỗi thì file giữ như cũ.
 */
export async function editFlowStep(flowId: string, stateId: string, input: StepInput) {
  const flow = (await getFlows()).find((f) => f.id === clean(flowId));
  const state = flow?.states.find((s) => s.id === clean(stateId));
  if (!flow || !state) throw new Error(`Không có màn ${flowId}/${stateId}`);
  const file = flowFile(flow.id);
  const fields = (['desc', 'branch', 'figma'] as const).filter((k) => input[k] !== undefined);
  if (fields.length)
    await editFrontmatter(file, (d) => {
      const o = objects(d, 'states').find((x) => clean(x.id) === state.id)!;
      for (const k of fields) o[k] = oneLine(input[k], k);
    }, getFlows);
  if (input.next) {
    const fresh = (await getFlows()).find((f) => f.id === flow.id)!;
    await editText(file, (src) => {
      const m = src.match(FRONTMATTER_BLOCK);
      const head = m ? m[0] : '';
      return head + withNextEdges(src.slice(head.length), fresh, state.id, input.next!);
    }, getFlows);
  }
  return (await getFlows()).find((f) => f.id === flow.id)!;
}

/** Thân khung thông tin luồng cho flow mới — đọc FLOW_TEMPLATE_FILE, không có file thì 3 mục trống */
async function flowTemplateBody() {
  try {
    return parseFrontmatter(await readFile(path.join(ROOT, FLOW_TEMPLATE_FILE), 'utf8'), FLOW_TEMPLATE_FILE).body.trim();
  } catch {
    return FLOW_INFO_SECTIONS.map((s) => `## ${s.title}\n`).join('\n');
  }
}

/* ---------- screens/<tên>/ — màn TSX (plan-modules P13) ---------- */
export type ScreenInput = {
  name: string;
  title: string;
  /** Thư mục trong ds-dmx/templates có khuôn ở screen-scaffold.ts */
  template: string;
  /** Trạng thái màn — trống = 1 trạng thái `mac-dinh` */
  states?: ScreenState[];
  /** Gắn vào luồng: mỗi trạng thái thành 1 màn của flow (`/s/<tên>?state=…`), flow chưa có thì tạo */
  flow?: string;
  flowTitle?: string;
  group?: string;
  breakpoints?: number[];
};

/**
 * Tạo màn TSX đúng khuôn: `index.tsx` (Template + data chuẩn + ACTIVE + next) + `screen.md` (6 mục trống kèm gợi ý) + route `/s/<tên>`.
 * Màn đã có → từ chối (không đè). Sau khi tạo soát `checkScreens` — lỗi thì gỡ sạch. Có `flow` → thêm từng trạng thái vào flow.md.
 */
export async function addScreen(input: ScreenInput) {
  const name = clean(input.name);
  const title = clean(input.title);
  const template = clean(input.template);
  if (!ID.test(name)) throw new Error(`name "${name}" phải dạng a-z0-9 nối bằng - (là đoạn URL /s/<tên>)`);
  if (!title || /[\r\n]/.test(title)) throw new Error('Thiếu title (1 dòng)');
  if (!SCAFFOLDS[template]) throw new Error(`template "${template}" chưa có khuôn — chọn: ${Object.keys(SCAFFOLDS).join(' · ')}`);
  const states = (input.states?.length ? input.states : [{ id: 'mac-dinh', title: 'Mặc định' }]).map((x) => ({ id: clean(x.id), title: clean(x.title) || clean(x.id) }));
  for (const x of states) if (!ID.test(x.id)) throw new Error(`trạng thái "${x.id}" phải dạng a-z0-9 nối bằng -`);
  if (new Set(states.map((x) => x.id)).size !== states.length) throw new Error('id trạng thái bị trùng');
  const dir = `${SCREENS_DIR}/${name}`;
  if (existsSync(path.join(ROOT, dir))) throw new Error(`màn "${name}" đã có (${dir}) — sửa file, không tạo lại`);

  const undo = async () => {
    await rm(path.join(ROOT, dir), { recursive: true, force: true });
    await syncScreenRoutes();
  };
  try {
    await createFile(`${dir}/index.tsx`, screenIndexSource(name, title, template));
    await createFile(`${dir}/screen.md`, screenDocSource(title, template, states));
    await syncScreenRoutes();
    const errors = (await checkScreens()).filter((p) => p.level === 'error' && (p.file.startsWith(`${dir}/`) || p.file === dir || p.file === screenRouteFile(name)));
    if (errors.length) throw new Error(errors.map((p) => `${p.file}: ${p.message}`).join('\n'));
  } catch (e) {
    await undo();
    throw e;
  }

  let flow: Awaited<ReturnType<typeof addFlowState>>['flow'] | null = null;
  if (clean(input.flow)) {
    const bps = input.breakpoints?.length ? input.breakpoints : [375, 1440];
    for (const [i, x] of states.entries()) {
      const r = await addFlowState(clean(input.flow), {
        id: i === 0 ? name : `${name}-${x.id}`,
        title: states.length > 1 ? `${title} · ${x.title}` : title,
        path: screenUrl(name, i === 0 ? undefined : x.id),
        breakpoints: bps,
      }, { flowTitle: input.flowTitle, group: input.group });
      flow = r.flow;
    }
  }
  const screen = (await getScreens()).find((x) => x.name === name)!;
  return { screen, files: [`${dir}/index.tsx`, `${dir}/screen.md`, screenRouteFile(name)], url: screenUrl(name), flow };
}

/* ---------- kiểm toàn bộ ---------- */
/** error = UI sẽ lỗi / hiện sai · warn = nên sửa nhưng UI vẫn chạy */
export type Problem = { level: 'error' | 'warn'; file: string; message: string };

/** Đọc mọi file + soát chéo (docs id · link /flow · file prototype có thật). Không ném lỗi — trả danh sách vấn đề */
export async function checkWorkspace(): Promise<Problem[]> {
  const problems: Problem[] = [];
  const run = async <T>(file: string, fn: () => Promise<T>) => {
    try {
      return await fn();
    } catch (e) {
      problems.push({ level: 'error', file, message: (e as Error).message });
      return null;
    }
  };
  await run(PROJECT_FILE, getProject);
  await run(LIBRARIES_FILE, getLibraries);
  const library = await run(LIBRARY_FILE, getLibrary);
  const timeline = await run(TIMELINE_FILE, getTimeline);
  const flows = await run(`${FLOWS_DIR}/*/flow.md`, getFlows);

  const ids = new Set(library?.map((d) => d.id));
  for (const d of library ?? []) {
    if (d.href && !/^https?:\/\//.test(d.href) && !d.href.startsWith('/'))
      await access(path.join(ROOT, d.href)).catch(() => problems.push({ level: 'warn', file: LIBRARY_FILE, message: `"${d.id}" trỏ file không có: ${d.href}` }));
  }
  const screens = new Set(flows?.flatMap((f) => f.states.map((s) => `/flow/${f.id}/${s.id}`)));
  timeline?.forEach((t, i) => {
    for (const id of t.docs) if (library && !ids.has(id)) problems.push({ level: 'error', file: TIMELINE_FILE, message: `#${i} "${t.screen}": docs "${id}" không có trong library.md` });
    if (t.link.startsWith('/flow/') && flows && !screens.has(t.link)) problems.push({ level: 'error', file: TIMELINE_FILE, message: `#${i} "${t.screen}": link ${t.link} không khớp state nào` });
    if (t.status === 'done' && !t.link) problems.push({ level: 'warn', file: TIMELINE_FILE, message: `#${i} "${t.screen}": đã xong nhưng chưa có link` });
  });
  // Thông tin luồng (khung TEMPLATE.md): docs phải có trong library · mục khung chưa viết → nhắc
  for (const f of flows ?? []) {
    const file = flowFile(f.id);
    for (const id of f.docs) if (library && !ids.has(id)) problems.push({ level: 'error', file, message: `docs "${id}" không có trong library.md` });
    for (const s of flowInfoSections(f))
      if (s.key && !s.markdown) problems.push({ level: 'warn', file, message: `thông tin luồng: mục "## ${s.title}" chưa viết (khung ${FLOW_TEMPLATE_FILE})` });
  }
  // Đồ thị luồng (plan-flow-graph G1): cạnh trỏ màn không có · màn không đường tới · điểm rẽ thiếu câu hỏi
  if (flows) for (const p of graphProblems(flows)) problems.push({ level: p.level, file: flowFile(p.flow), message: p.message });
  // @chỗ bấm trên màn prototype HTML phải có data-id đó (màn TSX: data-id sinh động → G3 báo lúc chạy)
  for (const f of flows ?? [])
    for (const e of f.edges ?? []) {
      const s = f.states.find((x) => x.id === e.from)!;
      if (!e.hotspot || !s.inspectable || s.app) continue;
      const file = s.path.replace(/^\.?\//, '').split(/[?#]/)[0];
      const html = await readFile(path.join(ROOT, file), 'utf8').catch(() => '');
      if (html && !e.hotspot.split('+').every((step) => step.split('|').some((id) => html.includes(`data-id="${id}"`)))) problems.push({ level: 'warn', file: flowFile(f.id), message: `## Đi tiếp: ${e.from} → ${e.to} — @${e.hotspot} không có trong ${file}` });
    }
  // Nhóm side panel (v3): tên gõ lệch (hoa / thường, dấu) → thành 2 nhóm riêng — nhắc gộp
  const groupNames = new Map<string, string>();
  for (const f of flows ?? []) {
    if (!f.group) continue;
    const key = foldText(f.group).replace(/\s+/g, ' ');
    const seen = groupNames.get(key);
    if (seen && seen !== f.group) problems.push({ level: 'warn', file: flowFile(f.id), message: `group "${f.group}" gần trùng "${seen}" — side panel tách 2 nhóm, gõ lại cho khớp` });
    else groupNames.set(key, f.group);
  }
  for (const f of flows ?? [])
    for (const s of f.states)
      if (s.inspectable && !s.app) {
        const file = s.path.replace(/^\.?\//, '').split(/[?#]/)[0];
        await access(path.join(ROOT, file)).catch(() => problems.push({ level: 'error', file: flowFile(f.id), message: `state "${s.id}": không có file ${file}` }));
      }
  // Ảnh Tổng quan (Flow viewer v2): chưa chụp / prototype đổi sau lúc chụp → nhắc chạy lại script (chỉ chụp cặp đổi)
  for (const f of flows ?? []) {
    const { stale, missing } = await shotStatus(f);
    const list = (keys: string[]) => keys.slice(0, 6).join(', ') + (keys.length > 6 ? ` … (+${keys.length - 6})` : '');
    const run = `node modules/prototype/scripts/flow-shots.ts ${f.id}`;
    if (missing.length) problems.push({ level: 'warn', file: shotsDir(f.id), message: `${missing.length} ảnh Tổng quan chưa chụp: ${list(missing)} — ${run}` });
    if (stale.length) problems.push({ level: 'warn', file: shotsDir(f.id), message: `${stale.length} ảnh Tổng quan cũ (prototype đổi sau lúc chụp): ${list(stale)} — ${run}` });
  }
  // Ghi chú mode Note: JSON hợp lệ + refs có trong library
  for (const f of flows ?? [])
    for (const s of f.states) {
      const file = notesFile(f.id, s.id);
      const notes = await run(file, () => getNotes(f.id, s.id));
      for (const n of notes ?? [])
        for (const r of n.refs) if (library && !ids.has(r)) problems.push({ level: 'error', file, message: `${n.id} "${n.title}": refs "${r}" không có trong library.md` });
    }
  // Tab Research (2026-11-26): RESEARCH_DIR/<slug>.json — schema, ảnh có trong kho, id R… / rule NN/g của case, ref bước của review
  problems.push(...(await checkResearch()));
  // Khối nguồn tài liệu (plan-modules P6): prd/ · other/ có ban_goc, ban_goc có thật, sources.json khớp đĩa
  problems.push(...(await checkSources()));
  // Luật ảnh (plan-modules P5): ảnh trong thư mục DS + raster luôn webp → sửa bằng agent img-webp / `node modules/design-system/scripts/img-webp.mjs --apply`
  for (const v of checkImages({ exists: (f) => existsSync(path.join(ROOT, f)) }))
    problems.push({ level: v.level, file: v.file, message: `ảnh ${v.rule}: ${v.message}${v.level === 'error' ? ' — node modules/design-system/scripts/img-webp.mjs --apply' : ''}` });
  // Luật tầng DS ĐMX (plan-modules P7): import một chiều · không vòng · doc.md · bảng example → `node modules/design-system/scripts/ds-tiers-check.mjs`
  for (const v of await checkDsTiers())
    problems.push({ level: v.level, file: v.line ? `${v.file}:${v.line}` : v.file, message: `tầng ${v.rule}: ${v.message}` });
  return problems;
}

/* ---------- flows/{flow}/notes/{state}.json (mode Note) ---------- */
export type NoteInput = { title: string; sel: string; tag?: string; text?: string; ctx?: string; why?: string; layout?: string; states?: string[]; refs?: string[] };

const stamp = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

async function noteTarget(flowId: string, stateId: string) {
  const file = notesFile(clean(flowId), clean(stateId));
  const flow = (await getFlows()).find((f) => f.id === flowId);
  const state = flow?.states.find((s) => s.id === stateId);
  if (!state) throw new Error(`Không có state ${flowId}/${stateId}`);
  if (!state.inspectable) throw new Error(`State ${flowId}/${stateId} là URL ngoài — không gắn ghi chú vào element được`);
  return file;
}

/** Thêm (id rỗng) hoặc sửa 1 ghi chú. Sửa: chỉ field có trong input bị đổi. Trả danh sách mới */
export async function saveNote(flowId: string, stateId: string, input: Partial<NoteInput>, id?: string): Promise<Note[]> {
  const file = await noteTarget(flowId, stateId);
  const refs = input.refs?.map(clean).filter(Boolean);
  if (refs?.length) {
    const ids = new Set((await getLibrary()).map((d) => d.id));
    const bad = refs.filter((r) => !ids.has(r));
    if (bad.length) throw new Error(`refs không có trong library.md: ${bad.join(', ')}`);
  }
  const patch: Partial<Note> = {};
  for (const k of ['title', 'sel', 'tag', 'text', 'ctx', 'why', 'layout'] as const) if (input[k] !== undefined) patch[k] = clean(input[k]);
  if (input.states) patch.states = input.states.map(clean).filter(Boolean);
  if (refs) patch.refs = refs;
  if (patch.text) patch.text = patch.text.slice(0, 80);

  await editJson(file, (before) => {
    const notes = before ? parseNotes(before, file) : [];
    const now = stamp();
    if (id) {
      const i = notes.findIndex((n) => n.id === id);
      if (i < 0) throw new Error(`Không có ghi chú "${id}" trong ${file}`);
      notes[i] = { ...notes[i], ...patch, updated: now };
    } else {
      const next = Math.max(0, ...notes.map((n) => Number(n.id.slice(1)))) + 1;
      notes.push({ id: `n${next}`, title: '', sel: '', tag: '', text: '', ctx: '', why: '', layout: '', states: [], refs: [], ...patch, created: now, updated: now });
    }
    return { notes };
  }, () => getNotes(flowId, stateId));
  return getNotes(flowId, stateId);
}

export async function removeNote(flowId: string, stateId: string, id: string): Promise<Note[]> {
  const file = await noteTarget(flowId, stateId);
  await editJson(file, (before) => {
    const notes = before ? parseNotes(before, file) : [];
    if (!notes.some((n) => n.id === id)) throw new Error(`Không có ghi chú "${id}" trong ${file}`);
    return { notes: notes.filter((n) => n.id !== id) };
  }, () => getNotes(flowId, stateId));
  return getNotes(flowId, stateId);
}
