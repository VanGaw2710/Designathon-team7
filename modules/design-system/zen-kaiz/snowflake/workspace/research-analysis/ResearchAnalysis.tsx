/**
 * DỰNG — nhóm "Phân tích" của trang Research: dựng danh sách khối từ data (port caseHtml / reportHtml / reviewHtml của kho aid-ideation-workflow).
 * `analysisBlocks()` trả mảng khối {key, num, title, summary, body} — ResearchArticle bọc từng khối bằng ResearchBlock + đưa vào mục lục.
 * Thứ tự như kho cũ: case (brief + evaluation · skill ux-eval) → report (component-research) → review (flow-review).
 * `tldr` + ý review cho phép <b>/<code> (skill tự viết, nội dung nằm trong repo) → dangerouslySetInnerHTML.
 */
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Badge } from '@zen/foundation/badge/Badge';
import { cn } from '@zen/lib/cn';
import type { Tone } from '@zen/lib/tones';
import { ResearchRef } from '@zen/snowflake/workspace/research-ref/ResearchRef';
import { assetThumb, indexItems, SEVERITY, type ResearchEntry, type ResearchEvaluation, type ReviewItem, type StepRef } from '@/lib/research-view';

type Lookup = ReturnType<typeof indexItems>;
type Rules = ResearchEvaluation['rulesUsed'];
export type AnalysisBlock = { key: string; num?: string; title: string; meta?: string; summary?: boolean; body: ReactNode };

/* ---------- mảnh dùng chung ---------- */

const RICH = '[&_b]:font-zen-bold [&_b]:zen-object-primary [&_code]:font-mono [&_code]:text-zen-body_sm';

function Tldr({ html }: { html: string }) {
  return <p data-id="research-doc-tldr" className={cn('text-zen-body_lg zen-object-primary', RICH)} dangerouslySetInnerHTML={{ __html: html }} />;
}

function Muted({ children }: { children: ReactNode }) {
  return <p className="text-zen-body_sm zen-object-tertiary">{children}</p>;
}

/** Nguồn của 1 ý (vd tên design system) — chữ mono nhỏ sau câu */
function Src({ src }: { src?: string }) {
  return src ? <span className="ml-1.5 rounded-zen-xs zen-bg-neutral_pale px-1.5 py-0.5 font-mono text-zen-body_sm zen-object-tertiary">{src}</span> : null;
}

function Bullets({ items, intro }: { items: { text: string; src?: string }[]; intro?: string }) {
  return (
    <>
      {intro && <p>{intro}</p>}
      <ul className="flex list-disc flex-col gap-2 pl-5 marker:zen-object-tertiary">
        {items.map((i, n) => (
          <li key={n}>
            {i.text}
            <Src src={i.src} />
          </li>
        ))}
      </ul>
    </>
  );
}

/** Bảng DỰNG (ZEN FREE không có Table) — hàng kẻ mảnh, cuộn ngang khi hẹp.
 *  Dựng bằng div `role=table` + `display: table` thay cho <table>: trang dài (vd flow 36 ảnh) hydrate bị React replay giữa chừng
 *  ngay ở <thead> → "Hydration failed", cây bị dựng lại ở client và mất biến --ws-panel-w trên <html> (panel trái phình) — đo 2026-11-26 */
function Table({ head, rows, dataId }: { head: string[]; rows: ReactNode[][]; dataId: string }) {
  const showHead = head.some(Boolean);
  return (
    <div className="overflow-x-auto">
      <div role="table" data-id={dataId} className="table w-full border-collapse text-left">
        {showHead && (
          <div role="row" className="table-row">
            {head.map((h, i) => (
              <div key={i} role="columnheader" className="table-cell border-b zen-border-neutral_subtle py-2 pr-4 text-zen-body_sm font-zen-medium whitespace-nowrap zen-object-tertiary">
                {h}
              </div>
            ))}
          </div>
        )}
        {rows.map((r, i) => (
          <div key={i} role="row" className="table-row">
            {r.map((c, j) => (
              <div key={j} role="cell" className={cn('table-cell border-b zen-border-neutral_pale py-2 pr-4 align-top', j === 0 && 'zen-object-primary')}>
                {c}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function idRef(id: string, lk: Lookup, withApp: boolean, dataId: string) {
  const idx = lk.byId[id];
  const item = idx != null ? lk.items[idx] : undefined;
  return <ResearchRef key={id} dataId={dataId} item={item} index={idx} label={withApp && item ? `${id} · ${item.app}` : id} />;
}

/** Chip trỏ ảnh theo section + bước (review của flow) */
function StepRefs({ refs, lk, dataId }: { refs?: StepRef[]; lk: Lookup; dataId: string }) {
  if (!refs?.length) return null;
  return (
    <span className="mt-2 flex flex-wrap gap-1.5">
      {refs.map((r, n) => {
        const prefix = String(r.section ?? '').trim();
        const steps = r.steps ?? (r.step != null ? [r.step] : []);
        if (!prefix || !steps.length) return null;
        const label = `${prefix} · ${steps.length > 1 ? `b${steps[0]}–${steps[steps.length - 1]}` : `b${steps[0]}`}`;
        const idx = lk.byStep[`${prefix}|${steps[0]}`];
        return <ResearchRef key={n} dataId={`${dataId}-ref-${n + 1}`} item={idx != null ? lk.items[idx] : undefined} index={idx} label={label} />;
      })}
    </span>
  );
}

const TAG = 'inline-flex h-5 items-center rounded-zen-xs px-1.5 align-middle font-mono text-zen-body_sm';

/** Mã rule NN/g → link bài gốc (tên rule ở title) */
function RuleTag({ code, rules }: { code: string; rules: Rules }) {
  const r = rules?.[code];
  if (!r)
    return (
      <span title="Chưa có trong evaluation.rulesUsed — chạy ws_check" className={cn(TAG, 'zen-bg-error_subtle zen-object-error_strong')}>
        {code}
      </span>
    );
  const cls = cn(TAG, 'zen-bg-neutral_subtle zen-object-primary');
  return r.url ? (
    <a href={r.url} target="_blank" rel="noopener noreferrer" title={r.name} className={cn(cls, 'transition-colors duration-(--transition-duration-zen-fast) ease-zen-standard hover:zen-bg-neutral_subtle_hover')}>
      {code}
    </a>
  ) : (
    <span title={r.name} className={cls}>
      {code}
    </span>
  );
}

const SEV_TONE: Tone[] = ['neutral', 'neutral', 'yellow', 'orange', 'red'];
function SevTag({ sev }: { sev?: number }) {
  if (sev == null) return null;
  return (
    <span title={`Mức nghiêm trọng NN/g ${sev} · ${SEVERITY[sev] ?? ''}`} className="ml-1 inline-flex align-middle">
      <Badge tone={SEV_TONE[sev] ?? 'neutral'} size="xs">{`S${sev}`}</Badge>
    </span>
  );
}

const VERDICT_TONE: Record<string, Tone> = { 'Nên học': 'green', 'Học có chọn lọc': 'orange', Tránh: 'red', 'Hiện trạng': 'yellow' };

/** 3 nhóm đề xuất (skill ux-eval): màu + 1 dòng nói rõ ai quyết. Map tĩnh nguyên tên class (Tailwind không sinh class ghép động) */
const REC_STYLE: Record<string, { box: string; count: string; ink: string; desc: string }> = {
  'Làm ngay': {
    box: 'zen-bg-support-green_subtle',
    count: 'zen-bg-support-green zen-object-oncolor',
    ink: 'zen-object-support-green_strong',
    desc: 'Team thiết kế tự làm được, không phụ thuộc bộ phận khác',
  },
  'Cân nhắc': {
    box: 'zen-bg-support-yellow_subtle',
    count: 'zen-bg-support-yellow zen-object-onbright',
    ink: 'zen-object-support-yellow_strong',
    desc: 'Có đánh đổi — cần bàn hoặc test trước khi làm',
  },
  'Cần ngành hàng / CTBH duyệt': {
    box: 'zen-bg-support-purple_subtle',
    count: 'zen-bg-support-purple zen-object-oncolor',
    ink: 'zen-object-support-purple_strong',
    desc: 'Đụng KM, giá, thứ tự nhãn bán hàng — cần ngành hàng / CTBH đồng ý',
  },
};
const REC_OTHER = { box: 'zen-bg-neutral_pale', count: 'zen-bg-neutral zen-object-inverse_strong', ink: 'zen-object-primary', desc: '' };

/* ---------- case (brief + evaluation) ---------- */

function caseBlocks(d: ResearchEntry, lk: Lookup, titles: Record<string, string>): AnalysisBlock[] {
  const b = d.brief;
  const ev = d.evaluation;
  if (!b && !ev) return [];
  const rules = ev?.rulesUsed;
  const out: AnalysisBlock[] = [];

  const briefRows: ReactNode[][] = [];
  if (b) {
    briefRows.push(['Bài toán', b.problem]);
    if (b.platforms?.length) briefRows.push(['Áp cho', b.platforms.join(' · ')]);
    if (b.users) briefRows.push(['Người dùng', b.users]);
    if (b.constraints?.length)
      briefRows.push([
        'Ràng buộc',
        <ul key="c" className="flex list-disc flex-col gap-1 pl-5">
          {b.constraints.map((c, i) => (
            <li key={i}>{c}</li>
          ))}
        </ul>,
      ]);
    if (b.baseline?.length)
      briefRows.push([
        'Hiện trạng',
        <span key="b" className="flex flex-wrap gap-x-3 gap-y-1">
          {b.baseline.map((s) => (
            <Link key={s} href={`/research/${s}`} className="zen-object-link hover:underline">
              {titles[s] ?? s}
            </Link>
          ))}
        </span>,
      ]);
  }
  out.push({
    key: 'case-summary',
    title: 'Tóm tắt',
    summary: true,
    body: (
      <>
        {ev?.tldr && <Tldr html={ev.tldr} />}
        {briefRows.length > 0 && <Table dataId="research-doc-brief" head={[]} rows={briefRows} />}
        {ev?.note && <Muted>{ev.note}</Muted>}
      </>
    ),
  });
  if (!ev) return out;

  if (ev.recommendations?.length) {
    const recs = ev.recommendations;
    const groups = [...new Set(recs.map((r) => r.group || 'Đề xuất'))];
    out.push({
      key: 'case-recommendations',
      num: '1',
      title: 'Đề xuất cho thiết kế',
      meta: `${recs.length} đề xuất`,
      body: groups.map((g, gi) => {
        const items = recs.filter((r) => (r.group || 'Đề xuất') === g);
        const st = REC_STYLE[g] ?? REC_OTHER;
        return (
          <section key={g} data-id={`research-doc-rec-group-${gi + 1}`} className={cn('flex flex-col gap-3 rounded-zen-xl p-4', st.box)}>
            <header className="flex flex-col gap-1">
              <h5 className={cn('flex items-center gap-2 text-zen-subheading font-zen-bold', st.ink)}>
                {g}
                <span className={cn('inline-flex h-5 min-w-5 items-center justify-center rounded-zen-pill px-1.5 text-zen-body_sm font-zen-medium', st.count)}>{items.length}</span>
              </h5>
              {st.desc && <p className="text-zen-body_sm zen-object-secondary">{st.desc}</p>}
            </header>
            <ol className="flex flex-col gap-2">
              {items.map((r, i) => (
                <li key={i} data-id={`research-doc-rec-${gi + 1}-${i + 1}`} className="flex flex-col gap-2 rounded-zen-lg zen-bg-layer-2 p-4 shadow-zen-action">
                  <p className="zen-object-primary">{r.text}</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {r.platforms?.length ? <span className="text-zen-body_sm zen-object-tertiary">{r.platforms.join(' · ')}</span> : null}
                    {(r.rules ?? []).map((c) => (
                      <RuleTag key={c} code={c} rules={rules} />
                    ))}
                  </div>
                  {r.tradeoff && (
                    <p className="text-zen-body_sm">
                      <b className="font-zen-bold zen-object-primary">Đánh đổi: </b>
                      {r.tradeoff}
                    </p>
                  )}
                  {r.refs?.length ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-zen-body_sm font-zen-medium zen-object-tertiary">Dẫn chứng</span>
                      {r.refs.map((id) => idRef(id, lk, false, `research-doc-rec-${gi + 1}-${i + 1}-${id}`))}
                    </div>
                  ) : null}
                </li>
              ))}
            </ol>
          </section>
        );
      }),
    });
  }

  if (ev.refs?.length) {
    out.push({
      key: 'case-eval',
      num: '2',
      title: 'Đánh giá từng reference',
      meta: `${ev.refs.length} ảnh`,
      body: (
        <div className="grid grid-cols-1 gap-3 2xl:grid-cols-2">
          {ev.refs.map((r) => {
            const idx = lk.byId[r.ref];
            const item = idx != null ? lk.items[idx] : undefined;
            const line = (x: { text: string; rule: string; severity?: number }, i: number) => (
              <li key={i}>
                {x.text} <RuleTag code={x.rule} rules={rules} />
                <SevTag sev={x.severity} />
              </li>
            );
            return (
              <article
                key={r.ref}
                id={`danh-gia-${r.ref}`}
                data-id={`research-doc-eval-${r.ref}`}
                className="flex gap-4 rounded-zen-xl zen-bg-layer-2_alt p-4 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset"
              >
                {item ? (
                  <button
                    type="button"
                    data-lb={idx}
                    title={item.app}
                    className="pressable w-20 shrink-0 self-start overflow-hidden rounded-zen-lg ring-1 ring-(color:--zen-border-color-neutral_pale)"
                  >
                    <img src={assetThumb(item.image)} alt="" loading="lazy" className="block h-auto w-full" />
                  </button>
                ) : (
                  <ResearchRef label={r.ref} />
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <header className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h5 className="text-zen-body_md font-zen-bold zen-object-primary">
                        <span className="font-mono">{r.ref}</span>
                        {item ? ` · ${item.app}` : ''}
                      </h5>
                      {r.verdict && (
                        <Badge tone={VERDICT_TONE[r.verdict] ?? 'neutral'} size="xs">
                          {r.verdict}
                        </Badge>
                      )}
                    </div>
                    {r.summary && <p className="text-zen-body_sm">{r.summary}</p>}
                  </header>
                  {r.pros?.length ? (
                    <div>
                      <h6 className="pb-1 text-zen-body_sm font-zen-bold zen-object-success">Ưu</h6>
                      <ul className="flex list-disc flex-col gap-1 pl-5 marker:zen-object-tertiary">{r.pros.map(line)}</ul>
                    </div>
                  ) : null}
                  {r.cons?.length ? (
                    <div>
                      <h6 className="pb-1 text-zen-body_sm font-zen-bold zen-object-error">Nhược</h6>
                      <ul className="flex list-disc flex-col gap-1 pl-5 marker:zen-object-tertiary">{r.cons.map(line)}</ul>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      ),
    });
  }

  if (ev.matrix?.rows?.length) {
    const cols = ev.matrix.columns;
    out.push({
      key: 'case-matrix',
      num: '3',
      title: 'So sánh thành phần',
      body: (
        <>
          <div className="overflow-x-auto">
            <div role="table" data-id="research-doc-matrix" className="table min-w-full border-collapse text-left text-zen-body_sm">
              <div role="row" className="table-row">
                <div role="columnheader" className="sticky left-0 z-1 table-cell border-b zen-border-neutral_subtle zen-bg-layer-2 py-2 pr-3" />
                {cols.map((c) => (
                  <div key={c} role="columnheader" className="table-cell border-b zen-border-neutral_subtle py-2 pr-3 font-zen-medium whitespace-nowrap zen-object-tertiary">
                    {c}
                  </div>
                ))}
              </div>
              {ev.matrix.rows.map((r) => (
                <div key={r.ref} role="row" className="table-row">
                  <div role="cell" className="sticky left-0 z-1 table-cell border-b zen-border-neutral_pale zen-bg-layer-2 py-2 pr-3">
                    {idRef(r.ref, lk, true, `research-doc-matrix-${r.ref}`)}
                  </div>
                  {cols.map((c) => (
                    <div key={c} role="cell" className="table-cell min-w-40 border-b zen-border-neutral_pale py-2 pr-3 align-top">
                      {r.cells?.[c] ?? '—'}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
          {ev.matrix.note && <Muted>{ev.matrix.note}</Muted>}
        </>
      ),
    });
  }

  const codes = Object.keys(rules ?? {});
  if (codes.length) {
    out.push({
      key: 'case-rules',
      num: '4',
      title: 'Rule NN/g đã dùng',
      body: (
        <>
          <Table dataId="research-doc-rules" head={['Mã', 'Rule']} rows={codes.map((c) => [<RuleTag key={c} code={c} rules={rules} />, rules?.[c]?.name ?? ''])} />
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-zen-body_sm zen-object-tertiary">
            Mức nghiêm trọng:
            {SEVERITY.map((s, i) => (
              <span key={i} className="inline-flex items-center gap-1">
                <SevTag sev={i} /> {s}
              </span>
            ))}
          </p>
        </>
      ),
    });
  }
  return out;
}

/* ---------- report (component-research) ---------- */

function reportBlocks(d: ResearchEntry): AnalysisBlock[] {
  const r = d.report;
  if (!r) return [];
  const out: AnalysisBlock[] = [];
  if (r.tldr || r.note)
    out.push({ key: 'report-summary', title: 'Tóm tắt', summary: true, body: <>{r.tldr && <Tldr html={r.tldr} />}{r.note && <Muted>{r.note}</Muted>}</> });
  if (r.purpose) out.push({ key: 'report-purpose', num: '1', title: 'Dùng để làm gì?', body: <Bullets items={r.purpose.items} intro={r.purpose.intro} /> });
  if (r.differences)
    out.push({
      key: 'report-differences',
      num: '2',
      title: 'Khác gì so với component liên quan?',
      body: (
        <>
          <Table dataId="research-doc-differences" head={['Component', 'Dùng khi…']} rows={r.differences.rows.map((x) => [<b key="n" className="font-zen-bold">{x.name}</b>, <>{x.use}<Src src={x.src} /></>])} />
          {r.differences.note && <Muted>{r.differences.note}</Muted>}
        </>
      ),
    });
  if (r.states)
    out.push({
      key: 'report-states',
      num: '3',
      title: 'Có các state gì?',
      body: (
        <>
          <Table dataId="research-doc-states" head={['State', 'Mô tả']} rows={r.states.rows.map((x) => [<b key="n" className="font-zen-bold">{x.name}</b>, <>{x.desc}<Src src={x.src} /></>])} />
          {r.states.note && <Muted>{r.states.note}</Muted>}
        </>
      ),
    });
  if (r.naming) {
    const max = Math.max(...r.naming.bars.map((b) => b.count), 1);
    out.push({
      key: 'report-naming',
      num: '4',
      title: 'Đặt tên như nào?',
      body: (
        <>
          {r.naming.headline && <p>{r.naming.headline}</p>}
          <div data-id="research-doc-naming-bars" className="flex flex-col gap-2">
            {r.naming.bars.map((b) => (
              <div key={b.name} className="flex items-center gap-3">
                <span className="w-36 shrink-0 truncate zen-object-primary">{b.name}</span>
                <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-zen-pill zen-bg-neutral_pale">
                  <div className="h-full rounded-zen-pill zen-bg-brand-primary" style={{ width: `${Math.round((b.count / max) * 100)}%` }} />
                </div>
                <span className="w-8 shrink-0 text-right font-mono text-zen-body_sm zen-object-tertiary">{b.count}</span>
              </div>
            ))}
          </div>
          {r.naming.camps?.length ? (
            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
              {r.naming.camps.map((c) => (
                <div key={c.name} className="flex flex-col gap-1 rounded-zen-xl zen-bg-layer-2_alt p-4 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
                  <h5 className="font-zen-bold zen-object-primary">{c.name}</h5>
                  <p className="text-zen-body_sm">{c.ds}</p>
                </div>
              ))}
            </div>
          ) : null}
          {r.naming.advice && (
            <p>
              <b className="font-zen-bold zen-object-primary">Gợi ý: </b>
              {r.naming.advice}
            </p>
          )}
        </>
      ),
    });
  }
  if (r.bestPractices?.length)
    out.push({
      key: 'report-best-practices',
      num: '+',
      title: 'Best practice khi dùng',
      body: r.bestPractices.map((g) => (
        <div key={g.group} className="flex flex-col gap-2">
          <h5 className="font-zen-bold zen-object-primary">{g.group}</h5>
          <Bullets items={g.items} />
        </div>
      )),
    });
  return out;
}

/* ---------- review (flow-review) ---------- */

function ReviewList({ items, lk, ordered, dataId }: { items: ReviewItem[]; lk: Lookup; ordered?: boolean; dataId: string }) {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag className={cn('flex flex-col gap-3 pl-5 marker:zen-object-tertiary', ordered ? 'list-decimal' : 'list-disc')}>
      {items.map((i, n) => (
        <li key={n} data-id={`${dataId}-${n + 1}`}>
          <span className={RICH} dangerouslySetInnerHTML={{ __html: i.text }} />
          {i.linkLabel && i.linkUrl && (
            <>
              {' '}
              <a href={i.linkUrl} target="_blank" rel="noopener noreferrer" className="zen-object-link hover:underline">
                {i.linkLabel}
              </a>
            </>
          )}
          <StepRefs refs={i.refs} lk={lk} dataId={`${dataId}-${n + 1}`} />
        </li>
      ))}
    </Tag>
  );
}

function reviewBlocks(d: ResearchEntry, lk: Lookup): AnalysisBlock[] {
  const r = d.review;
  if (!r) return [];
  const out: AnalysisBlock[] = [];
  if (r.tldr || r.note)
    out.push({ key: 'review-summary', title: 'Tóm tắt', summary: true, body: <>{r.tldr && <Tldr html={r.tldr} />}{r.note && <Muted>{r.note}</Muted>}</> });
  if (r.goal)
    out.push({
      key: 'review-goal',
      num: '1',
      title: 'Goal & hành trình',
      body: (
        <>
          {r.goal.intro && <p>{r.goal.intro}</p>}
          <Table dataId="research-doc-goal" head={['Flow', 'Entry', 'Exit', 'Đặc điểm']} rows={r.goal.rows.map((x) => [<b key="f" className="font-zen-bold">{x.flow}</b>, x.entry, x.exit, x.note])} />
        </>
      ),
    });
  if (r.camps?.items.length)
    out.push({
      key: 'review-camps',
      num: '2',
      title: 'Trường phái',
      body: (
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {r.camps.items.map((c) => (
            <div key={c.name} className="flex flex-col gap-2 rounded-zen-xl zen-bg-layer-2_alt p-4 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
              <h5 className="font-zen-bold zen-object-primary">{c.name}</h5>
              <p className="text-zen-body_sm zen-object-tertiary">{c.apps}</p>
              <p>{c.desc}</p>
              <p className="text-zen-body_sm">
                <b className="font-zen-bold zen-object-primary">Tradeoff: </b>
                {c.tradeoff}
              </p>
            </div>
          ))}
        </div>
      ),
    });
  if (r.states?.rows.length)
    out.push({
      key: 'review-states',
      num: '3',
      title: 'Trạng thái đáng chú ý (thấy trong ảnh)',
      body: (
        <Table
          dataId="research-doc-review-states"
          head={['State', 'Mô tả', 'Thấy ở']}
          rows={r.states.rows.map((x, n) => [<b key="s" className="font-zen-bold">{x.state}</b>, x.desc, <StepRefs key="r" refs={x.refs} lk={lk} dataId={`research-doc-review-state-${n + 1}`} />])}
        />
      ),
    });
  if (r.good?.items.length) out.push({ key: 'review-good', num: '4', title: 'Đáng học', body: <ReviewList items={r.good.items} lk={lk} ordered dataId="research-doc-good" /> });
  if (r.avoid?.items.length) out.push({ key: 'review-avoid', num: '5', title: 'Nên tránh / hạn chế', body: <ReviewList items={r.avoid.items} lk={lk} ordered dataId="research-doc-avoid" /> });
  if (r.ideas?.items.length)
    out.push({
      key: 'review-ideas',
      num: '6',
      title: 'Đề xuất ngoài data — suy đoán, không có dẫn chứng trong ảnh',
      body: <Bullets items={r.ideas.items.map((i) => ({ text: typeof i === 'string' ? i : i.text }))} />,
    });
  return out;
}

/** Mọi khối của nhóm Phân tích, đúng thứ tự trang. `titles` = slug → tiêu đề (link "Hiện trạng" của case) */
export function analysisBlocks(d: ResearchEntry, lk: Lookup, titles: Record<string, string>): AnalysisBlock[] {
  return [...caseBlocks(d, lk, titles), ...reportBlocks(d), ...reviewBlocks(d, lk)];
}
