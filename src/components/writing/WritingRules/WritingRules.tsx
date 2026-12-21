'use client';

/**
 * DỰNG — 1 bộ luật trong tab UX Writing (/writing/rules/<scope>): nền · nền của domain · sub-domain.
 * 2 chế độ xem: luật của chính bộ này · luật áp thật khi viết (nền + domain + sub-domain, đã trừ luật bị `Thay cho`).
 * Lọc theo loại chữ + "chỉ chưa duyệt". Tick luật ĐỀ XUẤT → Duyệt (POST /api/writing → uxw_approve, chỉ ở next dev) → tải lại.
 * Lối sang Tạo mới: AI gợi ý thêm luật cho bộ này · thêm sub-domain. Trang domain có thêm khối Research.
 */
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge } from '@zen/foundation/badge/Badge';
import { Button } from '@zen/foundation/button/Button';
import { Checkbox } from '@zen/foundation/checkbox/Checkbox';
import { Chip } from '@zen/foundation/chip/Chip';
import { IconMagicWand01Line, IconPlusLine } from '@zen/foundation/icon/icons';
import { InlineMessage } from '@zen/foundation/inline-message/InlineMessage';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { cn } from '@zen/lib/cn';
import type { Job } from '@/writing/research/research';
import type { PackView, RuleGroup } from '@/writing/view';
import { post } from '../api';
import { WritingResearch } from '../WritingResearch/WritingResearch';
import { WritingRuleCard } from '../WritingRuleCard/WritingRuleCard';

export type WritingRulesProps = {
  pack: PackView; canWrite: boolean;
  /** trang domain: các lần research + máy AI đang có */
  research?: { jobs: Job[]; engines: string[] };
  dataId?: string;
};

const GROUPS: { id: RuleGroup; label: string }[] = [
  { id: 'V', label: 'Giọng' },
  { id: 'F', label: 'Định dạng' },
  { id: 'R', label: 'Luật viết' },
];
const LINK = 'font-zen-medium zen-object-brand-primary underline-offset-2 hover:underline';

export function WritingRules({ pack, canWrite, research, dataId = 'writing-rules' }: WritingRulesProps) {
  const router = useRouter();
  const hasApplied = pack.applied.length !== pack.own.length;
  const [view, setView] = useState<'own' | 'applied'>('own');
  const [type, setType] = useState<string | null>(null);
  const [onlyProposed, setOnlyProposed] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'positive' | 'negative'; text: string } | null>(null);

  const list = view === 'applied' ? pack.applied : pack.own;
  const shown = useMemo(
    () => list.filter((r) => (!type || r.applies === 'all' || r.applies.includes(type)) && (!onlyProposed || r.proposed)),
    [list, type, onlyProposed],
  );
  const proposed = list.filter((r) => r.proposed);
  const typeName = Object.fromEntries(pack.types.map((t) => [t.key, t.name]));
  const inView = (x: { own: boolean }) => view === 'applied' || x.own;
  const tones = pack.tones.filter(inView);
  const glossary = pack.glossary.filter(inView);
  const domain = pack.parent?.scope ?? pack.scope;
  const suggestHref = `/writing/create?kind=rules&domain=${domain}&part=${pack.tier === 'sub' ? pack.scope.split('/')[1] : '_domain'}`;

  const toggle = (id: string) =>
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  async function approve() {
    setBusy(true);
    setMsg(null);
    try {
      const d = await post<{ approved: string[]; date: string }>({ action: 'approve', ids: [...picked] });
      setMsg({ tone: 'positive', text: `Đã duyệt ${d.approved.length} luật (${d.approved.join(', ')}) — trạng thái ghi ÁP DỤNG ${d.date}, bản gộp đã sinh lại.` });
      setPicked(new Set());
      router.refresh();
    } catch (e) {
      setMsg({ tone: 'negative', text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main data-id={`${dataId}-scroll`} className="ws-float min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-8 pt-6 pb-24">
        <header data-id={`${dataId}-header`} className="flex flex-col gap-2">
          <p className="text-zen-body_sm font-zen-medium zen-object-tertiary">
            {pack.tier === 'base' && 'Nền · mọi domain nhận'}
            {pack.tier === 'domain' && 'Domain · luật nền của domain, áp cho mọi sub-domain bên trong'}
            {pack.parent && (
              <>
                Sub-domain của{' '}
                <Link data-id={`${dataId}-parent`} href={`/writing/rules/${pack.parent.scope}`} className={LINK}>
                  {pack.parent.name}
                </Link>
              </>
            )}
          </p>
          <h2 data-id={`${dataId}-title`} className="text-zen-heading_1 font-zen-bold zen-object-primary">
            {pack.tier === 'base' ? 'Luật nền' : pack.name}
            <span className="pl-3 font-mono text-zen-body_md font-zen-regular zen-object-tertiary">{pack.scope}</span>
          </h2>
          {pack.about && (
            <p data-id={`${dataId}-about`} className="text-zen-body_lg zen-object-secondary">
              {pack.about}
            </p>
          )}
          <p data-id={`${dataId}-stats`} className="font-mono text-zen-body_sm zen-object-tertiary">
            {pack.own.length} luật · {pack.own.filter((r) => r.proposed).length} chưa duyệt · mã {pack.prefix}-…
            {pack.sources ? ` · ${pack.sources} nguồn` : ''}
            {pack.placeholders ? ` · ${pack.placeholders} chỗ còn DỰNG` : ''} · {pack.file}
          </p>
          {pack.keywords.length > 0 && (
            <p data-id={`${dataId}-keywords`} className="text-zen-body_md zen-object-secondary">
              Máy tự nhận câu chữ thuộc phần này khi gặp: {pack.keywords.join(', ')}
            </p>
          )}
          {pack.tier === 'domain' && (
            <p data-id={`${dataId}-contexts`} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-zen-body_md zen-object-secondary">
              Sub-domain:
              {pack.subs.map((s) => (
                <Link key={s.scope} data-id={`${dataId}-context-${s.scope.split('/')[1]}`} href={s.href} className={LINK}>
                  {s.name} ({s.rules})
                </Link>
              ))}
              {!pack.subs.length && <span>chưa có</span>}
            </p>
          )}
          {pack.replaced.length > 0 && (
            <p className="text-zen-body_md zen-object-secondary">Thay luật: {pack.replaced.map((x) => `${x.id} → ${x.by}`).join(' · ')}</p>
          )}
          {pack.tier !== 'base' && canWrite && (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button data-id={`${dataId}-onboard-link`} level="primary" size="sm" leadingIcon={IconMagicWand01Line} onClick={() => router.push(suggestHref)}>
                AI gợi ý thêm luật
              </Button>
              {pack.tier === 'domain' && (
                <Button
                  data-id={`${dataId}-context-add`}
                  level="tertiary"
                  size="sm"
                  leadingIcon={IconPlusLine}
                  onClick={() => router.push(`/writing/create?kind=sub&domain=${domain}`)}
                >
                  Thêm sub-domain
                </Button>
              )}
            </div>
          )}
        </header>

        {pack.contextHtml && pack.tier === 'domain' && (
          <section data-id={`${dataId}-context`} className="flex flex-col gap-1">
            <h3 className="text-zen-heading_4 font-zen-bold zen-object-primary">Bối cảnh</h3>
            <div className="zen-prose text-zen-body_md" dangerouslySetInnerHTML={{ __html: pack.contextHtml }} />
          </section>
        )}

        {research && canWrite && <WritingResearch domain={pack.scope} name={pack.name} {...research} />}

        <div data-id={`${dataId}-toolbar`} className="flex flex-col gap-3">
          {hasApplied && (
            <Segmented
              dataId={`${dataId}-view`}
              size="sm"
              value={view}
              onChange={(v) => {
                setView(v as 'own' | 'applied');
                setPicked(new Set());
              }}
              options={[
                { value: 'own', label: `Luật của bộ này · ${pack.own.length}` },
                { value: 'applied', label: `Luật áp khi viết · ${pack.applied.length}` },
              ]}
              className="self-start"
            />
          )}
          <div className="flex flex-wrap items-center gap-1.5">
            <Chip dataId={`${dataId}-type-all`} size="xs" level="secondary" selected={!type} aria-pressed={!type} onClick={() => setType(null)}>
              Mọi loại chữ
            </Chip>
            {pack.types.map((t) => (
              <Chip
                key={t.key}
                dataId={`${dataId}-type-${t.key}`}
                size="xs"
                level="secondary"
                selected={type === t.key}
                aria-pressed={type === t.key}
                title={t.example}
                onClick={() => setType(type === t.key ? null : t.key)}
              >
                {t.name}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Checkbox
              dataId={`${dataId}-only-proposed`}
              label={`Chỉ luật chưa duyệt (${proposed.length})`}
              checked={onlyProposed}
              onChange={(e) => setOnlyProposed(e.target.checked)}
            />
            {canWrite && proposed.length > 0 && (
              <Button data-id={`${dataId}-pick-all`} level="tertiary" size="xs" onClick={() => setPicked(new Set(proposed.map((r) => r.id)))}>
                Chọn mọi luật chưa duyệt
              </Button>
            )}
            <span className="font-mono text-zen-body_sm zen-object-tertiary">Đang hiện {shown.length} luật</span>
          </div>
        </div>

        {msg && (
          <InlineMessage dataId={`${dataId}-msg`} tone={msg.tone} dismissible onDismiss={() => setMsg(null)}>
            {msg.text}
          </InlineMessage>
        )}

        {GROUPS.map((g) => {
          const rules = shown.filter((r) => r.group === g.id);
          if (!rules.length) return null;
          return (
            <section key={g.id} data-id={`${dataId}-group-${g.id}`} className="flex flex-col gap-3">
              <header className="flex items-baseline justify-between gap-3">
                <h3 className="text-zen-heading_3 font-zen-bold zen-object-primary">{g.label}</h3>
                <span className="font-mono text-zen-body_sm zen-object-tertiary">{rules.length} luật</span>
              </header>
              <ul className="flex flex-col gap-3">
                {rules.map((r) => (
                  <WritingRuleCard
                    key={r.id}
                    rule={r}
                    dataId={`${dataId}-rule-${r.id}`}
                    typeName={typeName}
                    pick={canWrite && r.proposed ? { checked: picked.has(r.id), onChange: () => toggle(r.id), label: `Chọn ${r.id} để duyệt` } : undefined}
                    badges={
                      <>
                        <Badge dataId={`${dataId}-rule-${r.id}-status`} tone={r.proposed ? 'orange' : 'green'} size="xs">
                          {r.proposed ? 'Đề xuất · chưa duyệt' : `Áp dụng${r.approved ? ` ${r.approved}` : ''}`}
                        </Badge>
                        {view === 'applied' && (
                          <Badge dataId={`${dataId}-rule-${r.id}-scope`} tone="neutral" size="xs">
                            {r.scopeName}
                          </Badge>
                        )}
                      </>
                    }
                    footer={
                      <p className="font-mono text-zen-body_sm zen-object-tertiary">
                        {r.source ? `Nguồn ${r.source} · ` : ''}
                        {r.replaces.length ? `Thay cho ${r.replaces.join(', ')} · ` : ''}
                        {r.file}:{r.line}
                      </p>
                    }
                  />
                ))}
              </ul>
            </section>
          );
        })}
        {!shown.length && (
          <p data-id={`${dataId}-empty`} className="text-zen-body_md zen-object-tertiary">
            {list.length ? 'Không có luật khớp bộ lọc.' : 'Bộ này chưa có luật nào. Bấm AI gợi ý thêm luật ở trên để dựng.'}
          </p>
        )}

        {pack.voiceHtml && (
          <section data-id={`${dataId}-voice`} className="flex flex-col gap-1">
            <h3 className="text-zen-heading_3 font-zen-bold zen-object-primary">Giọng nền</h3>
            <div className="zen-prose text-zen-body_md" dangerouslySetInnerHTML={{ __html: pack.voiceHtml }} />
          </section>
        )}
        {tones.length > 0 && (
          <section data-id={`${dataId}-tones`} className="flex flex-col gap-3">
            <h3 className="text-zen-heading_3 font-zen-bold zen-object-primary">Giọng theo tình huống</h3>
            <SimpleTable
              dataId={`${dataId}-tones-table`}
              cols={['Tình huống', 'Giọng', 'Ví dụ']}
              rows={tones.map((t) => [`${t.situation}${t.own ? '' : ` (${t.scopeName})`}`, t.voice, t.example])}
            />
          </section>
        )}
        {glossary.length > 0 && (
          <section data-id={`${dataId}-glossary`} className="flex flex-col gap-3">
            <h3 className="text-zen-heading_3 font-zen-bold zen-object-primary">Thuật ngữ · {glossary.length}</h3>
            <SimpleTable dataId={`${dataId}-glossary-table`} cols={['Dùng', 'Tránh', 'Ghi chú']} rows={glossary.map((x) => [x.use, x.avoid.join(', '), x.note])} />
          </section>
        )}
      </div>

      {picked.size > 0 && (
        <div data-id={`${dataId}-approve-bar`} className="sticky bottom-4 mx-auto flex w-fit items-center gap-4 rounded-zen-xl zen-bg-layer-2 px-4 py-2 shadow-zen-bottom_02 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
          <span className="text-zen-body_md zen-object-primary">Đã chọn {picked.size} luật: {[...picked].join(', ')}</span>
          <Button data-id={`${dataId}-approve-cancel`} level="tertiary" size="sm" onClick={() => setPicked(new Set())}>
            Bỏ chọn
          </Button>
          <Button data-id={`${dataId}-approve-btn`} level="primary" size="sm" loading={busy} onClick={approve}>
            Duyệt {picked.size} luật
          </Button>
        </div>
      )}
    </main>
  );
}

function SimpleTable({ cols, rows, dataId }: { cols: string[]; rows: string[][]; dataId: string }) {
  return (
    <div data-id={dataId} className="overflow-hidden rounded-zen-xl zen-bg-layer-2 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b zen-border-neutral_pale zen-bg-neutral_pale">
            {cols.map((c) => (
              <th key={c} className="px-4 py-2 text-zen-body_sm font-zen-medium zen-object-tertiary">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b zen-border-neutral_pale last:border-b-0">
              {r.map((c, j) => (
                <td key={j} className={cn('px-4 py-2 align-top text-zen-body_md', j === 0 ? 'font-zen-medium zen-object-primary' : 'zen-object-secondary')}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
