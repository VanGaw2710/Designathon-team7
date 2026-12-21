/**
 * [BTCK] Khối "Cổng bàn giao" ở tab Tổng quan — đọc gates.md (skill handoff-check ghi). Server component, chỉ hiển thị.
 * Mỗi cổng: trạng thái (Chặn / Qua, có nhắc / Qua) + phát hiện đang mở nhóm theo vai phải làm. Phát hiện đã xong gom cuối, mờ.
 */
import Link from 'next/link';
import { Badge } from '@zen/foundation/badge/Badge';
import type { Tone } from '@zen/lib/tones';
import type { Gate, GateBoard, GateFinding } from '@/lib/store/handoff';

const STATE: Record<Gate['state'], { label: string; tone: Tone }> = {
  chan: { label: 'Chặn', tone: 'red' },
  nhac: { label: 'Qua, có nhắc', tone: 'orange' },
  qua: { label: 'Qua', tone: 'green' },
};

function Finding({ f, dataId }: { f: GateFinding; dataId: string }) {
  const done = f.status === 'xong';
  return (
    <li data-id={dataId} className={`flex flex-col gap-1 border-b py-2 last:border-b-0 ${done ? 'opacity-60' : ''}`}>
      <div className="flex flex-wrap items-center gap-2">
        <Badge dataId={`${dataId}-level`} size="sm" tone={done ? 'neutral' : f.level === 'chan' ? 'red' : 'orange'}>
          {done ? `Xong ở mốc ${f.closedMoc}` : f.level === 'chan' ? 'Chặn' : 'Nhắc'}
        </Badge>
        <Badge dataId={`${dataId}-rule`} size="sm">
          {f.rule}
        </Badge>
        <span data-id={`${dataId}-title`} className="text-zen-body_md font-zen-medium zen-object-primary">
          {f.title}
        </span>
      </div>
      {f.action && (
        <p data-id={`${dataId}-action`} className="text-zen-body_sm zen-object-primary">
          {f.action}
        </p>
      )}
      <p data-id={`${dataId}-evidence`} className="text-zen-body_sm zen-object-tertiary">
        Bằng chứng: {f.evidence} · từ mốc {f.fromMoc}
      </p>
    </li>
  );
}

function GateCard({ gate, dataId }: { gate: Gate; dataId: string }) {
  const s = STATE[gate.state];
  const open = gate.findings.filter((f) => f.status === 'mo');
  const done = gate.findings.filter((f) => f.status === 'xong');
  const roles = [...new Set(open.map((f) => f.role))];
  return (
    <section data-id={dataId} aria-labelledby={`${dataId}-title`} className="flex min-w-0 flex-col gap-3 ws-float p-(--zen-space-inset_xl)">
      <div className="flex items-center justify-between gap-3">
        <h3 id={`${dataId}-title`} data-id={`${dataId}-title`} className="text-zen-body_md font-zen-bold zen-object-primary">
          {gate.name}
        </h3>
        <Badge dataId={`${dataId}-state`} size="md" tone={s.tone} variant="solid">
          {s.label}
        </Badge>
      </div>
      {roles.map((role) => (
        <div key={role} data-id={`${dataId}-role-${role}`} className="flex flex-col gap-1">
          <h4 className="text-zen-body_sm font-zen-bold zen-object-secondary">Việc của {role}</h4>
          <ul className="flex flex-col">
            {open
              .filter((f) => f.role === role)
              .map((f) => (
                <Finding key={f.id} f={f} dataId={`${dataId}-finding-${f.id}`} />
              ))}
          </ul>
        </div>
      ))}
      {!open.length && (
        <p data-id={`${dataId}-empty`} className="text-zen-body_sm zen-object-tertiary">
          Không còn việc mở ở cổng này.
        </p>
      )}
      {done.length > 0 && (
        <ul data-id={`${dataId}-done`} className="flex flex-col">
          {done.map((f) => (
            <Finding key={f.id} f={f} dataId={`${dataId}-finding-${f.id}`} />
          ))}
        </ul>
      )}
    </section>
  );
}

export function OverviewGates({ board, dataId = 'overview-gates' }: { board: GateBoard | null; dataId?: string }) {
  return (
    <section data-id={dataId} aria-labelledby={`${dataId}-title`} className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 id={`${dataId}-title`} data-id={`${dataId}-title`} className="text-zen-subheading font-zen-bold zen-object-primary">
          Cổng bàn giao
        </h2>
        {board && (
          <span data-id={`${dataId}-moc`} className="text-zen-body_sm zen-object-secondary">
            Mốc {board.moc} · {board.mocDate} · {board.mocChange}
          </span>
        )}
        <Link data-id={`${dataId}-map-link`} href="/handoff" className="text-zen-body_sm zen-object-link underline-offset-2 hover:underline">
          Xem sơ đồ luồng
        </Link>
      </div>
      {board ? (
        <div className="grid grid-cols-2 gap-4">
          {board.gates.map((g) => (
            <GateCard key={g.id} gate={g} dataId={`${dataId}-${g.id}`} />
          ))}
        </div>
      ) : (
        <p data-id={`${dataId}-empty`} className="text-zen-body_md zen-object-tertiary">
          Chưa chạy mốc nào — gọi skill <code>handoff-check</code>.
        </p>
      )}
    </section>
  );
}
