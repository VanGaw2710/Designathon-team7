'use client';

/**
 * DỰNG — khối Research trong trang 1 domain: bấm chạy nền, AI tự chọn đối thủ + hướng dẫn viết + văn bản pháp lý → luật ĐỀ XUẤT có nguồn (src/writing/research/).
 * Hỏi lại trạng thái mỗi 4 giây khi đang chạy; xong thì làm mới trang để hiện luật vừa nhập.
 */
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Badge } from '@zen/foundation/badge/Badge';
import { Button } from '@zen/foundation/button/Button';
import { IconGlobe01Line } from '@zen/foundation/icon/icons';
import { InlineMessage } from '@zen/foundation/inline-message/InlineMessage';
import type { Job } from '@/writing/research/research';
import { fmtTime, post } from '../api';

export type WritingResearchProps = { domain: string; name: string; jobs: Job[]; engines: string[]; dataId?: string };

const STATUS = {
  running: { label: 'Đang chạy', tone: 'blue' },
  importing: { label: 'Đang nhập', tone: 'blue' },
  done: { label: 'Xong', tone: 'green' },
  failed: { label: 'Không nhập được', tone: 'red' },
} as const;
const isActive = (j: Job) => j.status === 'running' || j.status === 'importing';

export function WritingResearch({ domain, name, jobs: initial, engines, dataId = 'writing-research' }: WritingResearchProps) {
  const router = useRouter();
  const [jobs, setJobs] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const running = jobs.some(isActive);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(async () => {
      const d = (await fetch(`/api/writing?jobs=${domain}`).then((r) => r.json()).catch(() => null)) as { jobs?: Job[] } | null;
      if (!d?.jobs) return;
      setJobs(d.jobs);
      if (!d.jobs.some(isActive)) router.refresh();
    }, 4000);
    return () => clearInterval(t);
  }, [running, domain, router]);

  async function start() {
    setBusy(true);
    setError('');
    try {
      const j = await post<Job>({ action: 'research_start', domain });
      setJobs((l) => [j, ...l]);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section data-id={dataId} className="flex flex-col gap-3 rounded-zen-xl zen-bg-layer-2 p-4 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
      <div className="flex items-start gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 className="text-zen-heading_4 font-zen-bold zen-object-primary">Research đối thủ và pháp lý</h3>
          <p className="text-zen-body_md zen-object-secondary">
            AI lên mạng đọc sản phẩm tương tự, hướng dẫn viết đã công bố và văn bản pháp lý, rồi đề xuất luật kèm nguồn cho {name}. Chạy nền 10–20 phút, chỉ thêm,
            không sửa luật đang có.
          </p>
        </div>
        <Button
          data-id={`${dataId}-start`}
          level="secondary"
          size="sm"
          leadingIcon={IconGlobe01Line}
          loading={busy}
          disabled={running || !engines.length}
          onClick={start}
        >
          Research
        </Button>
      </div>
      {!engines.length && (
        <p data-id={`${dataId}-off`} className="text-zen-body_sm zen-object-tertiary">
          Máy chưa cài Codex / Claude Code nên chưa chạy được.
        </p>
      )}
      {error && (
        <InlineMessage dataId={`${dataId}-error`} tone="negative">
          {error}
        </InlineMessage>
      )}
      {jobs.length > 0 && (
        <ul data-id={`${dataId}-jobs`} className="flex flex-col gap-2">
          {jobs.slice(0, 3).map((j) => (
            <li key={j.id} data-id={`${dataId}-job-${j.id}`} className="flex flex-col gap-1 rounded-zen-lg zen-bg-neutral_subtle p-3">
              <div className="flex items-center gap-2">
                <Badge dataId={`${dataId}-job-${j.id}-status`} size="xs" tone={STATUS[j.status].tone}>
                  {STATUS[j.status].label}
                </Badge>
                <span className="min-w-0 flex-1 text-zen-body_md zen-object-primary">{j.message}</span>
                <span className="shrink-0 font-mono text-zen-body_sm zen-object-tertiary">{fmtTime(j.created)}</span>
              </div>
              {j.added && (
                <p className="font-mono text-zen-body_sm zen-object-tertiary">
                  {Object.entries(j.added)
                    .map(([f, ids]) => `${f}: ${ids.join(', ')}`)
                    .join(' · ')}
                </p>
              )}
              {j.result && <p className="text-zen-body_sm whitespace-pre-wrap zen-object-secondary">{j.result}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
