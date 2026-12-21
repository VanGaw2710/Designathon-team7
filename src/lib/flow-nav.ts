/**
 * Cây điều hướng của Flow viewer — dữ liệu thuần, server tính 1 lần ở flow/layout.tsx rồi truyền xuống client.
 * v3 (2026-11-29, D13 — mẫu /flow của thầy): cây 3 tầng Nhóm → Flow → Màn. Nhóm = field `group` trong flow.md
 *   (flow không có `group` nằm thẳng tầng 1). Số màn ĐÁNH LẠI TỪ 1 trong từng flow, giao diện không còn mã "2.1".
 *   Thứ tự = thứ tự thư mục; flow cùng nhóm gom về chỗ flow đầu tiên của nhóm.
 * Nhóm con trong flow = tiêu đề màn trước " · " (titleGroup) — ≥ 2 màn liền nhau mới hiện tiêu đề, màn chỉ ghi phần sau; số vẫn chạy liền.
 * G4 plan-flow-graph (2026-12-15): màn rẽ ≥ 2 hướng (đồ thị flow-graph.ts, kể cả cạnh sang luồng khác) mang `forks` + câu hỏi `branch`; `desc` để ô tìm tìm cả mô tả.
 *   Thứ tự cây KHÔNG đổi theo đồ thị — vẫn thứ tự `states[]` (← → theo cây, Q2).
 */
import { shotBreakpoint } from './device.ts';
import { flowEdges } from './flow-graph.ts';
import { foldText, titleGroup } from './format.ts';
import type { Flow } from './store/flows.ts';

export type NavState = { id: string; title: string; /** số trong flow, từ 1 */ no: number; /** nhóm con — rỗng = không nhóm */ group: string; label: string; breakpoints: number[]; /** mô tả bước — ô tìm */ desc: string; /** số hướng rẽ ra (≥ 2), 0 = không rẽ */ forks: number; /** câu hỏi tại điểm rẽ (`branch`) */ branch: string };
export type NavFlow = { id: string; title: string; /** nhóm ở side panel — rỗng = tầng 1 */ group: string; /** có trang Tổng quan (đã chụp ảnh) */ overview: boolean; states: NavState[] };
/** Tầng 1 của cây: 1 nhóm (nhiều flow) hoặc 1 flow không nhóm (`name` rỗng, đúng 1 flow) */
export type NavGroup = { name: string; flows: NavFlow[] };

export function flowNav(flows: Flow[], overviews: string[]): NavFlow[] {
  const outCount = new Map<string, number>();
  for (const e of flowEdges(flows)) outCount.set(`${e.fromFlow}/${e.from}`, (outCount.get(`${e.fromFlow}/${e.from}`) ?? 0) + 1);
  // Luồng `hidden` bị bỏ khỏi danh sách (2026-11-24 user)
  const list = flows.filter((f) => !f.hidden).map((f) => {
    const groups = f.states.map((s) => titleGroup(s.title));
    return {
      id: f.id,
      title: f.title,
      group: f.group,
      overview: overviews.includes(f.id),
      states: f.states.map((s, si) => {
        const g = groups[si];
        const grouped = groups[si - 1] === g || groups[si + 1] === g;
        const out = outCount.get(`${f.id}/${s.id}`) ?? 0;
        return { id: s.id, title: s.title, no: si + 1, group: grouped ? g : '', label: grouped && s.title.length > g.length ? s.title.slice(g.length + 3) : s.title, breakpoints: s.breakpoints, desc: s.desc, forks: out >= 2 ? out : 0, branch: out >= 2 ? s.branch : '' };
      }),
    };
  });
  // Xếp lại theo cây: flow cùng nhóm đứng liền nhau (thứ tự phím ← → khớp thứ tự side panel)
  return navGroups(list).flatMap((g) => g.flows);
}

/** Gom flow (đã xếp) thành tầng 1 của cây */
export function navGroups(flows: NavFlow[]): NavGroup[] {
  const out: NavGroup[] = [];
  const byName = new Map<string, NavGroup>();
  for (const f of flows) {
    if (!f.group) {
      out.push({ name: '', flows: [f] });
      continue;
    }
    const g = byName.get(f.group);
    if (g) g.flows.push(f);
    else {
      const ng = { name: f.group, flows: [f] };
      byName.set(f.group, ng);
      out.push(ng);
    }
  }
  return out;
}

/** Thứ tự đi bằng phím ← / → = thứ tự mục trong side panel: [Tổng quan] → màn 1 … n → flow kế */
export function navSequence(flows: NavFlow[]): string[] {
  return flows.flatMap((f) => [...(f.overview ? [`/flow/${f.id}`] : []), ...f.states.map((s) => `/flow/${f.id}/${s.id}`)]);
}

/** Sự kiện trên window: FlowViewer chuyển phím ← / → bấm TRONG iframe prototype ra cho side panel (detail: -1 | 1) */
export const FLOW_NAV_EVENT = 'ws:flow-nav';

/** Tên nhóm → đoạn data-id ("Mua hàng" → "mua-hang") */
export const groupSlug = (name: string) => foldText(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'nhom';

/** "2. Xác nhận đơn hàng" — tiêu đề màn trong breadcrumb / tab trình duyệt (số trong flow) */
export const stateLabel = (no: number, title: string) => `${no}. ${title}`;

/** Breakpoint chọn được ở trang Tổng quan = hợp breakpoint mọi màn (số đầu của màn đầu = mặc định) */
export const overviewBreakpoints = (f: Pick<NavFlow, 'states'>) => [...new Set(f.states.flatMap((s) => s.breakpoints))].filter(shotBreakpoint);

/** /flow/{flow}[/{state}] → id đã giải mã */
export function flowPath(pathname: string) {
  const [, , flow = '', state = ''] = pathname.split('/');
  return { flow: decodeURIComponent(flow), state: decodeURIComponent(state) };
}
