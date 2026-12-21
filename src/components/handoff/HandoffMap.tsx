'use client';

/**
 * [BTCK] Sơ đồ luồng cổng bàn giao — trang /handoff. Giải thích: ai làm bước nào, AI tham gia ở node nào (cơ học hay suy luận),
 * mỗi đường nối mang chức năng gì. Bấm node → panel phải nói node là gì + nối với node nào. Dữ liệu tĩnh trong file này.
 * Toạ độ SVG là đơn vị viewBox (hình vẽ), không phải kích thước giao diện — màu nét / nền lấy token ZEN qua var().
 */
import { useState } from 'react';
import { Badge } from '@zen/foundation/badge/Badge';
import { Button } from '@zen/foundation/button/Button';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import type { Tone } from '@zen/lib/tones';

type Kind = 'nguoi' | 'ai-co' | 'ai-suy' | 'file' | 'man';
type EdgeType = 'keo' | 'doc' | 'ghi' | 'lenh' | 'hien' | 'giao' | 'phan';

type MapNode = {
  id: string;
  kind: Kind;
  x: number;
  y: number;
  title: string;
  sub: string;
  what: string;
  who: string;
  ai: string;
  example: string;
  file?: string;
};

/** shift: dời nhãn khỏi nét / node khi 2 node sát nhau */
type MapEdge = { id: string; from: string; to: string; type: EdgeType; label: string; via?: [number, number]; shift?: [number, number] };

const KIND: Record<Kind, { label: string; tone: Tone; fill: string; stroke: string }> = {
  nguoi: { label: 'Người làm', tone: 'golden', fill: 'var(--zen-bg-color-support-golden_subtle)', stroke: 'var(--zen-bg-color-support-golden_strong)' },
  'ai-co': { label: 'AI · cơ học', tone: 'blue', fill: 'var(--zen-bg-color-support-blue_subtle)', stroke: 'var(--zen-bg-color-support-blue_strong)' },
  'ai-suy': { label: 'AI · suy luận', tone: 'violet', fill: 'var(--zen-bg-color-support-violet_subtle)', stroke: 'var(--zen-bg-color-support-violet_strong)' },
  file: { label: 'File', tone: 'neutral', fill: 'var(--zen-bg-color-layer-2)', stroke: 'var(--zen-bg-color-support-neutral_strong)' },
  man: { label: 'Màn hình', tone: 'cyan', fill: 'var(--zen-bg-color-support-cyan_subtle)', stroke: 'var(--zen-bg-color-support-cyan_strong)' },
};

const EDGE: Record<EdgeType, { label: string; color: string; dash?: string }> = {
  keo: { label: 'Kéo dữ liệu vào', color: 'var(--zen-bg-color-support-neutral_strong)' },
  doc: { label: 'AI đọc', color: 'var(--zen-bg-color-support-blue_strong)', dash: '6 4' },
  ghi: { label: 'AI ghi ra', color: 'var(--zen-bg-color-support-violet_strong)' },
  lenh: { label: 'Người ra lệnh', color: 'var(--zen-bg-color-support-golden_strong)' },
  hien: { label: 'Hiện lên màn', color: 'var(--zen-bg-color-support-cyan_strong)' },
  giao: { label: 'Giao việc', color: 'var(--zen-bg-color-support-crimson_strong)' },
  phan: { label: 'Vòng phản hồi', color: 'var(--zen-bg-color-support-green_strong)', dash: '2 5' },
};

const NODES: MapNode[] = [
  {
    id: 'drive', kind: 'nguoi', x: 190, y: 110, title: 'Google Docs / Sheets', sub: 'BA · PM · PO viết',
    what: 'Nơi BA, PM, PO viết tài liệu như hôm nay: BRD, bản mô tả cho BA, bảng nợ, câu trả lời cho câu hỏi. Không ai phải học Git hay workspace.',
    who: 'BA Web, BA CRM, PM, PO — mỗi người sửa phần của mình.',
    ai: 'Không có AI. Đây là chỗ con người viết và trả lời.',
    example: 'Khi demo, chỗ này được thay bằng 9 ảnh chụp tài liệu LDP trong replay/ — không kéo Drive thật.',
  },
  {
    id: 'you', kind: 'nguoi', x: 430, y: 110, title: 'Mày gõ lệnh', sub: '"chạy mốc 04"',
    what: 'Bước mày làm: nhờ Claude chạy cổng cho 1 mốc. Trong dự án thật là "check cổng" mỗi khi tài liệu đổi.',
    who: 'PO (mày).',
    ai: 'Không có AI ở bước này — chỉ là ra lệnh. AI bắt đầu từ node "So mốc N với N−1".',
    example: 'Gõ trong Claude Code: chạy mốc 04. Muốn đi tiếp: mốc tiếp.',
  },
  {
    id: 'newrule', kind: 'nguoi', x: 660, y: 110, title: 'PO duyệt luật mới', sub: 'vòng phản hồi',
    what: 'Khi một loại lỗi lặp lại qua nhiều mốc (hoặc lọt lên production ở khâu 6), AI đề xuất thêm 1 luật. PO đọc và quyết có ghi vào rules.md không.',
    who: 'PO duyệt. AI chỉ đề xuất, không tự ghi luật.',
    ai: 'AI đề xuất (suy luận ở node "Áp luật"), người quyết.',
    example: 'Ví dụ: "OTP đổi kênh 2 lần trong 2 ngày" → đề xuất luật "đổi kênh xác thực phải có xác nhận của vai vận hành tổng đài".',
    file: 'modules/handoff/rules.md',
  },
  {
    id: 'roles', kind: 'nguoi', x: 900, y: 110, title: 'Vai nhận việc', sub: 'PO · BA · LT',
    what: 'Mỗi phát hiện có 1 vai phải làm. Vai đó trả lời câu hỏi hoặc sửa tài liệu — trên Drive, như bình thường.',
    who: 'Đúng vai được ghi trên thẻ phát hiện.',
    ai: 'Không có AI. Người làm việc AI giao.',
    example: 'Mốc 01: PO viết bản cho BA · BA CRM xác nhận tên field payload · quản lý (LT) chốt cách cấp quyền nhóm xử lý phiếu.',
  },
  {
    id: 'sync', kind: 'ai-co', x: 190, y: 300, title: 'Kéo về', sub: 'skill context-sync',
    what: 'Kéo bản mới từ Google Docs / Sheets về repo: bản gốc lưu chỉ đọc, bản làm việc .md để AI đọc.',
    who: 'Claude chạy tool.',
    ai: 'AI cơ học — chép, chuyển định dạng. Không phán đoán gì.',
    example: 'Bỏ qua khi demo (dùng replay/). Dự án thật: đưa link Docs, Claude kéo về context/.',
    file: 'context/.claude/skills/context-sync/',
  },
  {
    id: 'diff', kind: 'ai-co', x: 430, y: 300, title: 'So mốc N với N−1', sub: 'chỉ lấy phần đổi',
    what: 'Lấy đúng phần tài liệu đã đổi so với mốc trước, để không phải đọc lại cả BRD 250 KB.',
    who: 'Claude chạy diff.',
    ai: 'AI cơ học — so chữ. Chưa hiểu nghĩa thay đổi.',
    example: 'Mốc 04 so với 03: BRD thêm ~280 dòng về OTP qua SMS, bản cho BA thêm ~30 dòng.',
  },
  {
    id: 'reason', kind: 'ai-suy', x: 660, y: 300, title: 'Áp luật, suy luận', sub: 'skill handoff-check',
    what: 'Trái tim của workflow. Với từng thay đổi, AI đi lần lượt 8 câu hỏi: có nguồn không · chỗ khác có nói ngược không · đã đổi chiều mấy lần · dựa vào hệ thống ngoài chưa thử · có bản cho BA chưa · bản BA có khớp BRD · chạm CRM / OTP / GTM / CMS / Pháp chế mà chưa ai xác nhận · hay chỉ là câu chữ. Rồi quyết: chặn hay cho qua, giao cho vai nào.',
    who: 'Claude.',
    ai: 'AI SUY LUẬN — đây là chỗ duy nhất AI phán đoán. Nó phải hiểu nghĩa thay đổi, tìm chỗ mâu thuẫn, chọn luật, chọn vai, và đóng phát hiện cũ khi thấy bằng chứng. Không có bằng chứng thì không ghi.',
    example: 'Mốc 01 ra 6 phát hiện. Ví dụ suy luận: bảng nợ chỉ có cột "# · Nợ · Nằm ở" → không có người nhận → luật K4-2 → Chặn, giao PO.',
    file: 'modules/handoff/.claude/skills/handoff-check/SKILL.md',
  },
  {
    id: 'replay', kind: 'file', x: 100, y: 500, title: 'replay/ 9 mốc', sub: 'thay Drive khi demo',
    what: '9 ảnh chụp tài liệu LDP lấy từ git, 16/09 → 30/09/2026. Mỗi mốc: BRD · bản cho BA (từ mốc 03) · bảng nợ. Đã che tên người và ID.',
    who: 'Chỉ đọc.',
    ai: 'Không — chỉ là dữ liệu đầu vào.',
    example: 'Mốc 04 (23/09): thêm bước OTP qua SMS · mốc 06 (24/09): OTP trượt kênh QTV → SMS.',
    file: 'modules/handoff/replay/',
  },
  {
    id: 'context', kind: 'file', x: 310, y: 500, title: 'context/', sub: 'BRD · bản BA · nợ',
    what: 'Nguồn sự thật của dự án — bản làm việc của mọi tài liệu. Tab Tổng quan › Library đọc từ đây.',
    who: 'Tool ghi, người đọc.',
    ai: 'Không — dữ liệu.',
    example: 'Hiện có 6 tài liệu LDP bản mới nhất (đã che).',
    file: 'context/other/',
  },
  {
    id: 'rules', kind: 'file', x: 520, y: 500, title: 'rules.md', sub: '10 luật · 2 cổng',
    what: 'Bộ luật rẽ nhánh. Cổng k1 (khâu 1 → 2): K1-1 không nguồn · K1-2 mâu thuẫn · K1-3 đổi chiều ≥ 2 lần · K1-4 giả định chưa kiểm. Cổng k4 (bàn giao BA): K4-0 chưa có bản BA · K4-1 bản BA lệch BRD · K4-2 nợ không owner · K4-3 chạm hệ thống ngoài chưa xác nhận · K4-4 câu chặn phát hành còn mở · K4-5 chỉ câu chữ → cho qua.',
    who: 'PO sở hữu. Sửa luật = sửa file này.',
    ai: 'Không — đây là "đề bài" AI phải theo. Tách khỏi skill để luật đổi mà không phải sửa AI.',
    example: 'Mức chan = chặn chuyển tay · mức nhac = cho qua kèm nhắc.',
    file: 'modules/handoff/rules.md',
  },
  {
    id: 'gates', kind: 'file', x: 730, y: 500, title: 'gates.md', sub: 'phát hiện + vai',
    what: 'Kết quả mới nhất: mốc đang xem + danh sách phát hiện. Mỗi phát hiện: luật nào · chặn hay nhắc · vai nào · việc gì · bằng chứng ở đâu · mở hay xong.',
    who: 'AI ghi, UI đọc.',
    ai: 'AI ghi ra (từ node Áp luật). Mốc sau AI đọc lại để đóng phát hiện cũ.',
    example: 'Mốc 01: 6 phát hiện, 5 chặn + 1 nhắc.',
    file: 'modules/handoff/gates.md',
  },
  {
    id: 'board', kind: 'man', x: 940, y: 500, title: 'Cổng bàn giao', sub: 'tab Tổng quan',
    what: '2 thẻ cổng. Thẻ đỏ "Chặn" khi còn ≥ 1 phát hiện chặn đang mở. Trong thẻ, việc chia theo vai: "Việc của PO", "Việc của BA CRM"…',
    who: 'Mọi người xem — mày mở khi demo.',
    ai: 'Không có AI — UI tự tính trạng thái từ gates.md (không lưu trạng thái riêng, nên không lệch).',
    example: 'Mốc 01: cả 2 cổng Chặn.',
  },
];

const EDGES: MapEdge[] = [
  { id: 'e1', from: 'drive', to: 'sync', type: 'keo', label: 'bản mới' },
  { id: 'e2', from: 'sync', to: 'context', type: 'ghi', label: 'ghi .md', shift: [22, 0] },
  { id: 'e3', from: 'replay', to: 'diff', type: 'doc', label: 'mốc N, N−1', shift: [-45, -8] },
  { id: 'e4', from: 'context', to: 'diff', type: 'doc', label: 'tài liệu' },
  { id: 'e5', from: 'you', to: 'diff', type: 'lenh', label: 'chạy mốc' },
  { id: 'e6', from: 'diff', to: 'reason', type: 'doc', label: 'phần đổi', shift: [0, -24] },
  { id: 'e7', from: 'rules', to: 'reason', type: 'doc', label: 'luật' },
  { id: 'e8', from: 'reason', to: 'gates', type: 'ghi', label: 'phát hiện', via: [655, 430] },
  { id: 'e9', from: 'gates', to: 'reason', type: 'doc', label: 'việc cũ', via: [780, 370] },
  { id: 'e10', from: 'gates', to: 'board', type: 'hien', label: 'tính Chặn / Qua', shift: [0, -56] },
  { id: 'e11', from: 'board', to: 'roles', type: 'giao', label: 'việc theo vai' },
  { id: 'e12', from: 'roles', to: 'drive', type: 'phan', label: 'sửa / trả lời', via: [545, -20] },
  { id: 'e13', from: 'reason', to: 'newrule', type: 'phan', label: 'đề xuất luật' },
  { id: 'e14', from: 'newrule', to: 'rules', type: 'phan', label: 'ghi luật', via: [500, 300], shift: [0, 40] },
];

const STEPS: { label: string; node: string }[] = [
  { label: 'BA / PM viết trên Drive', node: 'drive' },
  { label: 'Mày gõ "chạy mốc 04"', node: 'you' },
  { label: 'AI so với mốc trước', node: 'diff' },
  { label: 'AI áp luật, suy luận', node: 'reason' },
  { label: 'AI ghi gates.md', node: 'gates' },
  { label: 'Mày mở Tổng quan', node: 'board' },
  { label: 'Vai nhận việc, sửa', node: 'roles' },
  { label: 'Lỗi lặp → luật mới', node: 'newrule' },
];

const FILTERS = [
  { value: 'all', label: 'Tất cả' },
  { value: 'nguoi', label: 'Người làm' },
  { value: 'ai', label: 'AI tham gia' },
  { value: 'ai-suy', label: 'AI suy luận' },
];

const W = 184;
const H = 70;
const byId = new Map(NODES.map((n) => [n.id, n]));

/** Điểm trên viền node khi đi từ tâm về phía (tx, ty) */
function edgePoint(n: MapNode, tx: number, ty: number): [number, number] {
  const dx = tx - n.x;
  const dy = ty - n.y;
  const s = Math.min(dx ? W / 2 / Math.abs(dx) : Infinity, dy ? H / 2 / Math.abs(dy) : Infinity);
  return [n.x + dx * s, n.y + dy * s];
}

function geometry(e: MapEdge) {
  const a = byId.get(e.from)!;
  const b = byId.get(e.to)!;
  const [cx, cy] = e.via ?? [(a.x + b.x) / 2, (a.y + b.y) / 2];
  const [sx, sy] = edgePoint(a, e.via ? cx : b.x, e.via ? cy : b.y);
  const [ex, ey] = edgePoint(b, e.via ? cx : a.x, e.via ? cy : a.y);
  // nhãn ở giữa đường cong bậc 2 (t = 0.5)
  const lx = e.via ? 0.25 * sx + 0.5 * cx + 0.25 * ex : (sx + ex) / 2;
  const ly = e.via ? 0.25 * sy + 0.5 * cy + 0.25 * ey : (sy + ey) / 2;
  const d = e.via ? `M${sx},${sy} Q${cx},${cy} ${ex},${ey}` : `M${sx},${sy} L${ex},${ey}`;
  return { d, lx: lx + (e.shift?.[0] ?? 0), ly: ly + (e.shift?.[1] ?? 0) };
}

function matches(n: MapNode, filter: string) {
  if (filter === 'all') return true;
  if (filter === 'ai') return n.kind === 'ai-co' || n.kind === 'ai-suy';
  return n.kind === filter;
}

export function HandoffMap({ dataId = 'handoff-map' }: { dataId?: string }) {
  const [selected, setSelected] = useState('reason');
  const [filter, setFilter] = useState('all');
  const node = byId.get(selected)!;
  const linked = EDGES.filter((e) => e.from === selected || e.to === selected);

  return (
    <div data-id={dataId} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented dataId={`${dataId}-filter`} aria-label="Lọc node" options={FILTERS} value={filter} onChange={setFilter} size="sm" />
        <div data-id={`${dataId}-legend`} className="flex flex-wrap gap-2">
          {(Object.keys(KIND) as Kind[]).map((k) => (
            <Badge key={k} dataId={`${dataId}-legend-${k}`} size="sm" tone={KIND[k].tone}>
              {KIND[k].label}
            </Badge>
          ))}
        </div>
      </div>

      <ol data-id={`${dataId}-steps`} className="flex flex-wrap gap-2">
        {STEPS.map((s, i) => (
          <li key={s.node}>
            <Button
              dataId={`${dataId}-step-${i + 1}`}
              size="sm"
              level={selected === s.node ? 'primary' : 'secondary'}
              onClick={() => setSelected(s.node)}
            >
              {`Bước ${i + 1} · ${s.label}`}
            </Button>
          </li>
        ))}
      </ol>

      <div className="grid grid-cols-1 gap-4 min-[1400px]:grid-cols-[minmax(0,5fr)_minmax(0,2fr)]">
        <figure data-id={`${dataId}-figure`} className="ws-float m-0 p-(--zen-space-inset_md)">
          <svg
            viewBox="-10 -45 1060 620"
            role="img"
            aria-label="Sơ đồ luồng cổng bàn giao: người viết tài liệu, AI so phần đổi và áp luật, kết quả hiện ở tab Tổng quan, vai nhận việc sửa lại tài liệu"
            className="block h-auto w-full"
          >
            <defs>
              {(Object.keys(EDGE) as EdgeType[]).map((t) => (
                <marker key={t} id={`arrow-${t}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" fill={EDGE[t].color} />
                </marker>
              ))}
            </defs>
            {[
              ['Người', 110],
              ['AI', 300],
              ['File · màn hình', 500],
            ].map(([lane, y]) => (
              <text key={lane} x={0} y={Number(y) - 48} className="text-zen-body_lg font-zen-bold" fill="var(--zen-object-color-tertiary)">
                {lane}
              </text>
            ))}
            {EDGES.map((e) => {
              const g = geometry(e);
              const on = e.from === selected || e.to === selected;
              // nối với node đang chọn thì đậm, còn lại mờ — thấy ngay node đó ảnh hưởng tới đâu
              return (
                <g key={e.id} data-id={`${dataId}-edge-${e.id}`} opacity={on ? 1 : 0.3}>
                  <path
                    d={g.d}
                    fill="none"
                    stroke={EDGE[e.type].color}
                    strokeWidth={on ? 3 : 1.8}
                    strokeDasharray={EDGE[e.type].dash}
                    markerEnd={`url(#arrow-${e.type})`}
                  />
                  <text
                    x={g.lx}
                    y={g.ly}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="text-zen-body_lg"
                    fill="var(--zen-object-color-secondary)"
                    stroke="var(--zen-bg-color-layer-1)"
                    strokeWidth={5}
                    paintOrder="stroke"
                  >
                    {e.label}
                  </text>
                </g>
              );
            })}
            {NODES.map((n) => {
              const k = KIND[n.kind];
              const isSel = n.id === selected;
              const faded = !matches(n, filter);
              return (
                <g
                  key={n.id}
                  data-id={`${dataId}-node-${n.id}`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isSel}
                  aria-label={`${n.title} — ${k.label}`}
                  onClick={() => setSelected(n.id)}
                  onKeyDown={(ev) => (ev.key === 'Enter' || ev.key === ' ') && (ev.preventDefault(), setSelected(n.id))}
                  opacity={faded ? 0.3 : 1}
                  className="cursor-pointer outline-none"
                >
                  <rect
                    x={n.x - W / 2}
                    y={n.y - H / 2}
                    width={W}
                    height={H}
                    rx={12}
                    fill={k.fill}
                    stroke={k.stroke}
                    strokeWidth={isSel ? 3.5 : n.kind === 'ai-suy' ? 2.5 : 1.5}
                  />
                  <text x={n.x} y={n.y - 8} textAnchor="middle" className="text-zen-subheading font-zen-bold" fill="var(--zen-object-color-primary)">
                    {n.title}
                  </text>
                  <text x={n.x} y={n.y + 18} textAnchor="middle" className="text-zen-body_lg" fill="var(--zen-object-color-secondary)">
                    {n.sub}
                  </text>
                </g>
              );
            })}
          </svg>
          <figcaption className="flex flex-wrap gap-x-4 gap-y-1 pt-2 text-zen-body_sm zen-object-secondary">
            {(Object.keys(EDGE) as EdgeType[]).map((t) => (
              <span key={t} data-id={`${dataId}-edge-legend-${t}`} className="inline-flex items-center gap-1">
                <svg viewBox="0 0 28 8" className="h-2 w-7" aria-hidden>
                  <line x1="0" y1="4" x2="28" y2="4" stroke={EDGE[t].color} strokeWidth="2.5" strokeDasharray={EDGE[t].dash} />
                </svg>
                {EDGE[t].label}
              </span>
            ))}
          </figcaption>
        </figure>

        <aside data-id={`${dataId}-detail`} aria-live="polite" className="ws-float flex min-w-0 flex-col gap-3 p-(--zen-space-inset_xl)">
          <div className="flex flex-wrap items-center gap-2">
            <h2 data-id={`${dataId}-detail-title`} className="text-zen-subheading font-zen-bold zen-object-primary">
              {node.title}
            </h2>
            <Badge dataId={`${dataId}-detail-kind`} size="sm" tone={KIND[node.kind].tone} variant={node.kind === 'ai-suy' ? 'solid' : 'subtle'}>
              {KIND[node.kind].label}
            </Badge>
          </div>
          {[
            ['Là gì', node.what],
            ['Ai làm', node.who],
            ['AI ở đây', node.ai],
            ['Ví dụ', node.example],
          ].map(([h, t]) => (
            <section key={h} data-id={`${dataId}-detail-${h}`} className="flex flex-col gap-1">
              <h3 className="text-zen-body_sm font-zen-bold zen-object-secondary">{h}</h3>
              <p className="text-zen-body_md zen-object-primary">{t}</p>
            </section>
          ))}
          {node.file && (
            <p data-id={`${dataId}-detail-file`} className="text-zen-body_sm zen-object-tertiary">
              File: <code>{node.file}</code>
            </p>
          )}
          <section data-id={`${dataId}-detail-links`} className="flex flex-col gap-1">
            <h3 className="text-zen-body_sm font-zen-bold zen-object-secondary">Nối với</h3>
            <ul className="flex flex-col">
              {linked.map((e) => {
                const out = e.from === selected;
                const other = byId.get(out ? e.to : e.from)!;
                return (
                  <li key={e.id} className="flex items-center gap-2 border-b py-1.5 last:border-b-0">
                    <svg viewBox="0 0 20 8" className="h-2 w-5 shrink-0" aria-hidden>
                      <line x1="0" y1="4" x2="20" y2="4" stroke={EDGE[e.type].color} strokeWidth="2.5" strokeDasharray={EDGE[e.type].dash} />
                    </svg>
                    <span className="text-zen-body_sm zen-object-secondary">{out ? 'ra' : 'vào'}</span>
                    <button
                      type="button"
                      data-id={`${dataId}-detail-link-${e.id}`}
                      onClick={() => setSelected(other.id)}
                      className="rounded-zen-xs text-left text-zen-body_sm zen-object-link underline-offset-2 hover:underline"
                    >
                      {other.title}
                    </button>
                    <span className="min-w-0 text-zen-body_sm zen-object-tertiary">
                      · {EDGE[e.type].label}: {e.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
