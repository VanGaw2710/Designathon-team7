/**
 * Danh sách tool thao tác workspace — 1 nguồn cho MCP server (scripts/ws-mcp.ts) và CLI (scripts/ws.ts).
 * Gọi thẳng src/lib/store (cùng lớp đọc / ghi với UI) → không có logic thứ 2 phải maintain.
 * Đặt WORKSPACE_ROOT theo vị trí file này TRƯỚC khi nạp store → chạy từ thư mục nào cũng đúng repo.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.env.WORKSPACE_ROOT ||= ROOT;

const store = {
  project: await import('../src/lib/store/project.ts'),
  flows: await import('../src/lib/store/flows.ts'),
  mutations: await import('../src/lib/store/mutations.ts'),
  lint: await import('../src/lib/store/proto-lint.ts'),
  notes: await import('../src/lib/store/notes.ts'),
};

type Json = Record<string, unknown>;
export type Tool = { name: string; description: string; inputSchema: Json; run: (args: Json) => Promise<unknown> };

const str = (v: unknown) => (typeof v === 'string' ? v : '');
const strList = (v: unknown) => (Array.isArray(v) ? v.map(String) : undefined);

/** Port dev đọc từ package.json (`next dev -p NNNN`) → link mở được ngay */
async function baseUrl() {
  const pkg = JSON.parse(await readFile(path.join(ROOT, 'package.json'), 'utf8')) as { scripts?: Record<string, string> };
  // 2026-12-09: repo gộp nhiều server có `dev` chạy script riêng (không có -p) → đọc thêm `dev:next`
  const port = `${pkg.scripts?.dev ?? ''} ${pkg.scripts?.['dev:next'] ?? ''}`.match(/-p\s+(\d+)/)?.[1] ?? '4190';
  return `http://localhost:${port}`;
}

const s = (props: Json, required: string[] = []) => ({ type: 'object', properties: props, required, additionalProperties: false });
const T = { type: 'string' } as const;

export const tools: Tool[] = [
  {
    name: 'ws_overview',
    description: 'Đọc toàn cảnh workspace: dự án (project.md), tài liệu (library.md), timeline (kèm index để sửa), flow + state (kèm link xem). Gọi đầu tiên trước khi ghi.',
    inputSchema: s({}),
    async run() {
      const base = await baseUrl();
      const [project, library, timeline, flows] = await Promise.all([
        store.project.getProject(), store.project.getLibrary(), store.project.getTimeline(), store.flows.getFlows(),
      ]);
      return {
        url: base,
        project: { ...project, context: project.context.slice(0, 800) },
        library,
        timeline: timeline.map((t, index) => ({ index, ...t })),
        flows: flows.map((f) => ({
          id: f.id, title: f.title, group: f.group,
          states: f.states.map((st) => ({ id: st.id, title: st.title, desc: st.desc || undefined, path: st.path, breakpoints: st.breakpoints, inspectable: st.inspectable, view: `${base}/flow/${f.id}/${st.id}` })),
        })),
      };
    },
  },
  {
    name: 'ws_check',
    description: 'Kiểm mọi file nội dung (context/ · modules/): lỗi frontmatter, docs id không có trong library, link /flow sai, file prototype thiếu, mục research (modules/research/items/*.json: schema, ảnh kho, id R… / rule NN/g, ref bước), khối nguồn tài liệu context/prd · context/other (ban_goc có thật, khớp context/source-of-truth/sources.json), luật tầng DS ĐMX (import một chiều, doc.md, bảng example — modules/design-system/README.md §C–§D). Gọi sau khi sửa file bằng tay.',
    inputSchema: s({}),
    async run() {
      const problems = await store.mutations.checkWorkspace();
      return { ok: !problems.some((p) => p.level === 'error'), problems };
    },
  },
  {
    name: 'ws_timeline',
    description: 'Thêm / sửa / xoá 1 mục timeline.md. add: cần item. update: cần index + screen (tên hiện tại, để chặn sửa nhầm) + item (chỉ field muốn đổi). remove: cần index + screen. status: todo · doing · review · done. month: YYYY-MM. docs: id trong library.md.',
    inputSchema: s({
      action: { type: 'string', enum: ['add', 'update', 'remove'] },
      index: { type: 'integer', minimum: 0 },
      screen: T,
      item: s({ month: T, screen: T, status: { type: 'string', enum: ['todo', 'doing', 'review', 'done'] }, link: T, docs: { type: 'array', items: T } }),
    }, ['action']),
    async run(a) {
      const item = (a.item ?? {}) as Json;
      const input = { month: str(item.month), screen: str(item.screen), status: str(item.status) || undefined, link: str(item.link) || undefined, docs: strList(item.docs) };
      const m = store.mutations;
      if (a.action === 'add') return m.addTimelineItem(input);
      if (typeof a.index !== 'number' || !str(a.screen)) throw new Error('update / remove cần index + screen');
      if (a.action === 'remove') return m.removeTimelineItem(a.index, str(a.screen));
      const patch = Object.fromEntries(Object.entries({ ...input, link: item.link === undefined ? undefined : str(item.link) }).filter(([k, v]) => v !== undefined && (v !== '' || k === 'link')));
      return m.updateTimelineItem(a.index, str(a.screen), patch);
    },
  },
  {
    name: 'ws_library_add',
    description: 'Thêm 1 tài liệu vào library.md. id: a-z0-9-, duy nhất. href: URL https hoặc đường dẫn trong repo. type: PRD · SAS · Note · BRD · Research · Repo · Khác. date: YYYY-MM-DD (mặc định hôm nay).',
    inputSchema: s({ id: T, title: T, href: T, type: T, date: T }, ['id', 'title']),
    run: (a) => store.mutations.addLibraryItem({ id: str(a.id), title: str(a.title), href: str(a.href), type: str(a.type), date: str(a.date) }),
  },
  {
    name: 'ws_doc_save',
    description: 'Ghi phần thân 1 tài liệu .md của library (giữ nguyên frontmatter) — chỉ file trong context/ · modules/ (trừ context/source-of-truth/). base (tuỳ chọn) = phần thân lúc bắt đầu sửa: file đã đổi khác thì từ chối. Đề xuất sửa từ drawer tài liệu (hộp thư /qc) thì áp bằng node scripts/qc.ts apply <id>.',
    inputSchema: s({ id: T, body: T, base: T }, ['id', 'body']),
    run: (a) => store.mutations.saveLibraryDoc(str(a.id), str(a.body), typeof a.base === 'string' ? a.base : undefined),
  },
  {
    name: 'ws_flow_state_add',
    description: 'Thêm 1 state (màn) vào flow; flow chưa có thì tạo (flowTitle). group: tên nhóm ở side panel (cây Nhóm → Flow → Màn) — khai là đặt / đổi nhóm của flow. Bỏ trống path → modules/prototype/demos/{flow}/{id}.html, tạo file khung nếu chưa có. path phải nằm trong modules/prototype/demos/ (cho phép #hash), route của chính app (/, /?query — cùng origin, không tạo file) hoặc URL https (chỉ xem). breakpoints mặc định [375, 390]. Mô tả bước (tuỳ chọn): desc (1–3 câu, bước này làm gì / cố ý không làm gì) · branch (câu hỏi tại điểm rẽ nếu màn đi ra ≥ 2 hướng) · figma (node id) · next: đường đi ra, mỗi mục "màn đích · nhãn · @data-id chỗ bấm" (màn luồng khác = luồng/màn) — sửa sau bằng ws_flow_step.',
    inputSchema: s({ flow: T, flowTitle: T, group: T, id: T, title: T, path: T, breakpoints: { type: 'array', items: { type: 'integer' } }, desc: T, branch: T, figma: T, next: { type: 'array', items: T } }, ['flow', 'id', 'title']),
    async run(a) {
      const r = await store.mutations.addFlowState(str(a.flow), {
        id: str(a.id), title: str(a.title), path: str(a.path),
        breakpoints: Array.isArray(a.breakpoints) ? a.breakpoints.map(Number) : undefined,
        desc: str(a.desc), branch: str(a.branch), figma: str(a.figma),
        next: Array.isArray(a.next) ? a.next.map(String) : undefined,
      }, { flowTitle: str(a.flowTitle), group: str(a.group) });
      return { ...r, view: `${await baseUrl()}/flow/${r.flow.id}/${str(a.id)}` };
    },
  },
  {
    name: 'ws_flow_step',
    description: 'Sửa mô tả bước của 1 màn đã có trong flow (plan-flow-graph): desc · branch · figma — chuỗi rỗng = xoá, bỏ trống = giữ. next = THAY các đường đi ra của màn ở mục "## Đi tiếp" của flow.md, mỗi mục "màn đích · nhãn · @data-id chỗ bấm" (màn luồng khác = luồng/màn; [] = xoá hết; bỏ trống = giữ). Flow chưa có mục "## Đi tiếp" (đang là chuỗi thẳng) → tự tạo, chép chuỗi thẳng cũ để màn khác không mất đường. Trả prev / next / branch của màn sau khi ghi.',
    inputSchema: s({ flow: T, state: T, desc: T, branch: T, figma: T, next: { type: 'array', items: T } }, ['flow', 'state']),
    async run(a) {
      const opt = (k: string) => (typeof a[k] === 'string' ? (a[k] as string) : undefined);
      await store.mutations.editFlowStep(str(a.flow), str(a.state), {
        desc: opt('desc'), branch: opt('branch'), figma: opt('figma'),
        next: Array.isArray(a.next) ? a.next.map(String) : undefined,
      });
      const { flowGraph } = await import('../src/lib/flow-graph.ts');
      return { step: flowGraph(await store.flows.getFlows()).get(str(a.flow), str(a.state)), view: `${await baseUrl()}/flow/${str(a.flow)}/${str(a.state)}` };
    },
  },
  {
    name: 'ws_screen_add',
    description: 'Tạo màn TSX mới đúng khuôn (plan-modules P13): modules/prototype/screens/{name}/index.tsx (Template ds-dmx + data chuẩn + ACTIVE vùng mở + next() nối màn kế) + screen.md (6 mục trống kèm gợi ý) + route /s/{name}. template: home-template · listing-template · pdp-template · cart-template · checkout-template · order-template. states: [{id, title}] (trống = mac-dinh). flow: gắn luôn vào luồng — mỗi trạng thái 1 màn (/s/{name}?state=…), flow chưa có thì tạo (flowTitle, group). Màn đã có → từ chối. Sau đó: điền screen.md, chọn ACTIVE + next() trong index.tsx, npx tsc --noEmit, ws_check.',
    inputSchema: s({
      name: T, title: T, template: T,
      states: { type: 'array', items: s({ id: T, title: T }, ['id']) },
      flow: T, flowTitle: T, group: T, breakpoints: { type: 'array', items: { type: 'integer' } },
    }, ['name', 'title', 'template']),
    async run(a) {
      const r = await store.mutations.addScreen({
        name: str(a.name), title: str(a.title), template: str(a.template),
        states: Array.isArray(a.states) ? (a.states as Json[]).map((x) => ({ id: str(x.id), title: str(x.title) })) : undefined,
        flow: str(a.flow), flowTitle: str(a.flowTitle), group: str(a.group),
        breakpoints: Array.isArray(a.breakpoints) ? a.breakpoints.map(Number) : undefined,
      });
      const base = await baseUrl();
      return { files: r.files, view: `${base}${r.url}`, states: r.screen.states, flow: r.flow ? `${base}/flow/${r.flow.id}` : null, next: 'điền screen.md · chọn ACTIVE + next() · npx tsc --noEmit · ws_check' };
    },
  },
  {
    name: 'ws_lint_state',
    description: 'Soát token tĩnh 1 state prototype: liệt kê token --* của prototype và mọi mã màu trong CSS nó nạp — khớp token (gợi ý var) hay hardcode "chưa đặt tên".',
    inputSchema: s({ flow: T, state: T }, ['flow', 'state']),
    run: (a) => store.lint.lintState(str(a.flow), str(a.state)),
  },
  {
    name: 'ws_note',
    description: 'Ghi chú mode Note (NOTE RULE) của 1 state — file modules/prototype/flows/{flow}/notes/{state}.json. list: đọc. add: cần note.title + note.sel (CSS selector trong prototype). update: cần id + field muốn đổi. remove: cần id. 4 mục rule: ctx (bối cảnh hiển thị) · why (lý do xuất hiện) · layout (lý do chọn layout) · states (case / trạng thái). refs: id trong library.md.',
    inputSchema: s({
      flow: T, state: T,
      action: { type: 'string', enum: ['list', 'add', 'update', 'remove'] },
      id: T,
      note: s({ title: T, sel: T, tag: T, text: T, ctx: T, why: T, layout: T, states: { type: 'array', items: T }, refs: { type: 'array', items: T } }),
    }, ['flow', 'state', 'action']),
    async run(a) {
      const flow = str(a.flow), state = str(a.state), id = str(a.id);
      if (a.action === 'list') return store.notes.getNotes(flow, state);
      const n = (a.note ?? {}) as Json;
      const input = Object.fromEntries(Object.entries(n).map(([k, v]) => [k, Array.isArray(v) ? v.map(String) : str(v)]));
      if (a.action === 'add') return store.mutations.saveNote(flow, state, input);
      if (!id) throw new Error('update / remove cần id');
      return a.action === 'remove' ? store.mutations.removeNote(flow, state, id) : store.mutations.saveNote(flow, state, input, id);
    },
  },
];
