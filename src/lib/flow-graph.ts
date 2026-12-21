/**
 * Đồ thị luồng (plan-flow-graph G1, 2026-12-15) — dữ liệu thuần, server tính rồi truyền xuống client (như flow-nav.ts).
 * Nguồn: mục `## Đi tiếp` của từng flow.md (store/flows.ts → `Flow.edges`). Flow không có mục này → chuỗi thẳng màn 1 → 2 → … (cạnh `implicit`).
 * Mỗi màn có:
 *   prev   = mọi cạnh trỏ VÀO màn (kể cả từ luồng khác) — không ai phải khai 2 chiều
 *   next   = cạnh đi RA, đúng thứ tự khai (cạnh đầu = nút "Tiếp" của thẻ — Q2)
 *   branch = điểm rẽ gần nhất dẫn tới màn: 1 màn trước có ≥ 2 cạnh đi ra (ưu tiên cùng luồng) → câu hỏi `branch` của màn đó + các lựa chọn
 */
import type { Flow } from './store/flows.ts';

export type GraphEdge = { fromFlow: string; from: string; toFlow: string; to: string; label: string; hotspot: string; implicit: boolean };

/** 1 màn nhìn từ màn đang xem — `label` = nhãn cạnh nối 2 màn (rỗng → hiện `title`) */
export type StepRef = { flow: string; state: string; title: string; flowTitle: string; label: string; hotspot: string; href: string };

export type StepGraph = {
  prev: StepRef[];
  next: StepRef[];
  /** Điểm rẽ dẫn tới màn này — null khi không đi qua điểm rẽ nào */
  branch: { from: StepRef; question: string; options: StepRef[] } | null;
};

export type GraphProblem = { level: 'error' | 'warn'; flow: string; message: string };

const key = (flow: string, state: string) => `${flow}/${state}`;

/** Số chấm của từng "Bước sau": chỉ đường có `@chỗ bấm` được đánh số, liền 1, 2 … theo thứ tự khai (0 = không chấm) — thẻ + chấm trên màn dùng chung (G3) */
export function spotNumbers(next: StepRef[]): number[] {
  let n = 0;
  return next.map((r) => (r.hotspot ? ++n : 0));
}

/** Mọi cạnh của dự án: khai ở `## Đi tiếp` + chuỗi thẳng của flow không có mục đó. Cạnh trỏ màn không có bị bỏ (graphProblems báo) */
export function flowEdges(flows: Flow[]): GraphEdge[] {
  const exists = new Set(flows.flatMap((f) => f.states.map((s) => key(f.id, s.id))));
  return flows.flatMap((f): GraphEdge[] => {
    if (!f.edges)
      return f.states.slice(1).map((s, i) => ({ fromFlow: f.id, from: f.states[i].id, toFlow: f.id, to: s.id, label: '', hotspot: '', implicit: true }));
    return f.edges.flatMap((e) => {
      const [toFlow, to] = e.to.includes('/') ? e.to.split('/') : [f.id, e.to];
      return exists.has(key(toFlow, to)) ? [{ fromFlow: f.id, from: e.from, toFlow, to, label: e.label, hotspot: e.hotspot, implicit: false }] : [];
    });
  });
}

/** Tính đồ thị 1 lần cho cả dự án → tra từng màn bằng `get(flow, state)` */
export function flowGraph(flows: Flow[]) {
  const edges = flowEdges(flows);
  const states = new Map(flows.flatMap((f) => f.states.map((s) => [key(f.id, s.id), { flow: f, state: s }] as const)));
  const out = new Map<string, GraphEdge[]>();
  const into = new Map<string, GraphEdge[]>();
  for (const e of edges) {
    const a = key(e.fromFlow, e.from);
    const b = key(e.toFlow, e.to);
    out.set(a, [...(out.get(a) ?? []), e]);
    into.set(b, [...(into.get(b) ?? []), e]);
  }
  const ref = (flow: string, state: string, label = '', hotspot = ''): StepRef => {
    const hit = states.get(key(flow, state))!;
    return { flow, state, title: hit.state.title, flowTitle: hit.flow.title, label, hotspot, href: `/flow/${flow}/${state}` };
  };

  function get(flow: string, state: string): StepGraph | null {
    const me = states.get(key(flow, state));
    if (!me) return null;
    const incoming = into.get(key(flow, state)) ?? [];
    const prev = incoming.map((e) => ref(e.fromFlow, e.from, e.label));
    const next = (out.get(key(flow, state)) ?? []).map((e) => ref(e.toFlow, e.to, e.label, e.hotspot));
    // Điểm rẽ: màn trước có ≥ 2 cạnh đi ra, ưu tiên màn cùng luồng
    const forks = incoming.filter((e) => (out.get(key(e.fromFlow, e.from))?.length ?? 0) >= 2);
    const fork = forks.find((e) => e.fromFlow === flow) ?? forks[0];
    const branch = fork
      ? {
          from: ref(fork.fromFlow, fork.from),
          question: states.get(key(fork.fromFlow, fork.from))!.state.branch,
          options: out.get(key(fork.fromFlow, fork.from))!.map((e) => ref(e.toFlow, e.to, e.label, e.hotspot)),
        }
      : null;
    return { prev, next, branch };
  }

  return { edges, get };
}

/** Soát đồ thị cho ws_check: cạnh trỏ màn không có (lỗi) · màn không đường nào tới trong luồng khai `## Đi tiếp` (nhắc) · điểm rẽ thiếu câu hỏi (nhắc) */
export function graphProblems(flows: Flow[]): GraphProblem[] {
  const problems: GraphProblem[] = [];
  const exists = new Set(flows.flatMap((f) => f.states.map((s) => key(f.id, s.id))));
  for (const f of flows)
    for (const e of f.edges ?? []) {
      const target = e.to.includes('/') ? e.to : key(f.id, e.to);
      if (!exists.has(target)) problems.push({ level: 'error', flow: f.id, message: `## Đi tiếp: ${e.from} → ${e.to} — không có màn đích này` });
    }
  const { edges } = flowGraph(flows);
  const reached = new Set(edges.map((e) => key(e.toFlow, e.to)));
  const outCount = new Map<string, number>();
  for (const e of edges) outCount.set(key(e.fromFlow, e.from), (outCount.get(key(e.fromFlow, e.from)) ?? 0) + 1);
  for (const f of flows) {
    if (f.edges)
      for (const s of f.states.slice(1))
        if (!reached.has(key(f.id, s.id))) problems.push({ level: 'warn', flow: f.id, message: `màn "${s.id}" không có đường nào tới — thêm 1 dòng "… → ${s.id}" ở ## Đi tiếp` });
    for (const s of f.states)
      if ((outCount.get(key(f.id, s.id)) ?? 0) >= 2 && !s.branch)
        problems.push({ level: 'warn', flow: f.id, message: `màn "${s.id}" rẽ ${outCount.get(key(f.id, s.id))} hướng nhưng chưa có "branch" (câu hỏi tại điểm rẽ, vd "Khách chọn gì")` });
  }
  return problems;
}
