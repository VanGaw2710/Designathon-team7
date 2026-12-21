'use client';

/**
 * DỰNG — trang Sửa chữ tab UX Writing (/writing/lint).
 * Vòng lặp góp ý: dán chữ → "Sửa theo luật" (AI viết lại theo bộ luật + chỉ từng lỗi bản gốc kèm mã luật, máy soát lại bản sửa)
 * → góp ý → "Sửa lại theo góp ý" · góp ý đáng giữ → "Ghi thành luật" (AI viết nháp + chọn nơi ghi, máy cấp mã + kiểm) → Lưu (ĐỀ XUẤT, áp ngay lần sau).
 * "Soát nhanh" = chỉ máy soát (uxw_lint), chạy cả production. AI + ghi luật chỉ ở next dev (POST /api/writing fix · rule_draft · rule_check · rule_add).
 * Bộ luật: chọn domain (hoặc chỉ luật nền); sub-domain để máy tự nhận từng câu, hoặc chọn tay.
 */
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Badge } from '@zen/foundation/badge/Badge';
import { Button } from '@zen/foundation/button/Button';
import { Chip } from '@zen/foundation/chip/Chip';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import {
  IconBookmarkLine, IconCheckLine, IconCopyLine, IconMagicWand01Line, IconPlusLine, IconRefreshCw01Line, IconTrashLine,
} from '@zen/foundation/icon/icons';
import { InlineMessage } from '@zen/foundation/inline-message/InlineMessage';
import { SelectField, TextArea, TextField } from '@zen/foundation/input/Input';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { cn } from '@zen/lib/cn';
import type { RuleDraft } from '@/writing/edit/rules';
import type { LintRow } from '@/writing/lint/lint';
import type { FixIssue, FixItem, FixResult } from '@/writing/rewrite/rewrite';
import type { FixSetup } from '@/writing/view';
import { post } from '../api';

export type WritingLintProps = {
  setup: FixSetup;
  /** AI chạy được không (next dev + máy có Codex / Claude Code) · tên máy AI · lý do khi không chạy được */
  ai: { enabled: boolean; engines: string[]; reason: string };
  dataId?: string;
};

type Row = { id: number; type: string; text: string };
type LintResult = { domain: string; ok: boolean; errors: number; warnings: number; items: LintRow[] };
type Preview = {
  scope: string; scopeName: string; id: string; rule: RuleDraft; dropped: string[]; warnings: string[]; block: string;
  covered?: { id: string; title: string } | null; note?: string;
};
type Busy = '' | 'fix' | 'refix' | 'lint' | 'draft' | 'check' | 'save';

/** giá trị ô Domain khi chỉ dùng luật nền */
const BASE = 'base';
const SAMPLE: Omit<Row, 'id'>[] = [
  { type: '', text: 'Giá tốt nhất thị trường!!! Giảm ngay 2.600.000Đ cho quý khách khi mua iPhone 17' },
  { type: 'button', text: 'Thêm vào giỏ' },
];

const LEVEL_TONE = { lỗi: 'red', 'cảnh báo': 'orange', 'góp ý': 'blue' } as const;
const LEVEL_LABEL = { lỗi: 'Lỗi', 'cảnh báo': 'Cảnh báo', 'góp ý': 'Góp ý' } as const;
const LEVEL_RANK = { lỗi: 0, 'cảnh báo': 1, 'góp ý': 2 } as const;
const BY = { machine: 'Máy bắt', ai: 'AI đọc', both: 'Máy + AI' } as const;
const MARK = {
  lỗi: 'zen-bg-error_subtle zen-object-error_strong',
  'cảnh báo': 'zen-bg-warning_subtle zen-object-primary',
  'góp ý': 'zen-bg-information_subtle zen-object-primary',
} as const;

const norm = (s: string) => s.normalize('NFC').replace(/\r\n/g, '\n').trim();

/** Bản gốc chia đoạn: đoạn nào là chỗ lỗi (theo quote AI / máy chỉ) thì tô theo mức nặng nhất */
function marked(text: string, issues: FixIssue[]) {
  const ranges: { s: number; e: number; level: FixIssue['level']; tip: string }[] = [];
  for (const it of issues) {
    if (!it.quote) continue;
    let s = text.indexOf(it.quote);
    if (s < 0) s = text.toLowerCase().indexOf(it.quote.toLowerCase());
    if (s >= 0) ranges.push({ s, e: s + it.quote.length, level: it.level, tip: `${it.rule || 'Chưa có luật'} — ${it.why}` });
  }
  ranges.sort((a, b) => a.s - b.s);
  const merged: typeof ranges = [];
  for (const r of ranges) {
    const last = merged.at(-1);
    if (last && r.s < last.e) {
      last.e = Math.max(last.e, r.e);
      if (LEVEL_RANK[r.level] < LEVEL_RANK[last.level]) last.level = r.level;
      last.tip += `\n${r.tip}`;
    } else merged.push({ ...r });
  }
  const out: { t: string; level?: FixIssue['level']; tip?: string }[] = [];
  let at = 0;
  for (const r of merged) {
    if (r.s > at) out.push({ t: text.slice(at, r.s) });
    out.push({ t: text.slice(r.s, r.e), level: r.level, tip: r.tip });
    at = r.e;
  }
  if (at < text.length) out.push({ t: text.slice(at) });
  return out;
}

/** Bản sửa chia đoạn theo từ: từ mới (không có ở bản gốc) đánh dấu add */
function diffWords(a: string, b: string) {
  const A = a.split(/(\s+)/).filter(Boolean);
  const B = b.split(/(\s+)/).filter(Boolean);
  const dp = Array.from({ length: A.length + 1 }, () => new Array<number>(B.length + 1).fill(0));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out: { t: string; add: boolean }[] = [];
  let i = 0;
  let j = 0;
  while (j < B.length) {
    if (i < A.length && A[i] === B[j]) {
      out.push({ t: B[j], add: false });
      i++;
      j++;
    } else if (i < A.length && dp[i + 1][j] >= dp[i][j + 1]) i++;
    else {
      out.push({ t: B[j], add: !/^\s+$/.test(B[j]) });
      j++;
    }
  }
  return out;
}

export function WritingLint({ setup, ai, dataId = 'writing-lint' }: WritingLintProps) {
  const router = useRouter();
  const [domain, setDomain] = useState(setup.domains[0]?.slug ?? BASE);
  /** sub-domain chọn tay — trống = máy tự nhận từng câu */
  const [subs, setSubs] = useState<string[]>([]);
  const [rows, setRows] = useState<Row[]>(SAMPLE.map((r, i) => ({ ...r, id: i })));
  const [nextId, setNextId] = useState(SAMPLE.length);
  const [brief, setBrief] = useState('');
  const [busy, setBusy] = useState<Busy>('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<LintResult | null>(null);
  const [lintByRow, setLintByRow] = useState<Record<number, LintRow>>({});
  const [fix, setFix] = useState<{ res: FixResult; byRow: Record<number, FixItem>; round: number } | null>(null);
  const [feedback, setFeedback] = useState('');
  const [draft, setDraft] = useState<Preview | null>(null);
  const [baseRule, setBaseRule] = useState<RuleDraft | null>(null);
  const [level, setLevel] = useState('NÊN');
  const [target, setTarget] = useState('');
  const [saved, setSaved] = useState<{ id: string; scope: string; scopeName: string; dropped: string[] } | null>(null);
  const [copied, setCopied] = useState<number | null>(null);

  const dom = setup.domains.find((d) => d.slug === domain);
  const types = setup.types[domain] ?? [];
  const subNames = (slugs: string[]) => slugs.map((x) => dom?.subs.find((d) => d.slug === x)?.name ?? x).join(', ');
  /** "Thuộc: E-commerce › Payments" — câu được áp luật của những phần nào */
  const belongs = (slugs: string[]) => (dom ? `${dom.name}${slugs.length ? ` › ${subNames(slugs)}` : ' (nền của domain)'}` : 'Luật nền');

  /** Nơi nhận luật mới — AI chọn sẵn 1 nơi, đổi được */
  const targets = [
    ...(dom ? [...dom.subs.map((x) => ({ value: `${dom.slug}/${x.slug}`, label: `${dom.name} › ${x.name}`, description: x.about })), { value: dom.slug, label: `Nền ${dom.name}`, description: 'Mọi chữ của domain này' }] : []),
    { value: BASE, label: 'Luật nền', description: 'Mọi domain' },
  ];

  const scopeBody = () => ({ domain: dom ? domain : null, subs: dom && subs.length ? subs : null });
  const update = (id: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const add = () => {
    setRows((rs) => [...rs, { id: nextId, type: rs.at(-1)?.type ?? '', text: '' }]);
    setNextId(nextId + 1);
  };
  const filled = () => rows.filter((r) => r.text.trim());

  async function runLint(list = filled(), quiet = false) {
    if (!list.length) return setError('Nhập ít nhất 1 câu chữ.');
    if (!quiet) {
      setBusy('lint');
      setError('');
    }
    try {
      const d = await post<LintResult>({ action: 'lint', ...scopeBody(), items: list.map((r) => ({ type: r.type || undefined, text: r.text })) });
      setResult(d);
      setLintByRow(Object.fromEntries(list.map((r, i) => [r.id, d.items[i]])));
    } catch (e) {
      if (!quiet) setError((e as Error).message);
    } finally {
      if (!quiet) setBusy('');
    }
  }

  async function runFix(withFeedback: boolean) {
    const list = filled();
    if (!list.length) return setError('Nhập ít nhất 1 câu chữ.');
    setBusy(withFeedback ? 'refix' : 'fix');
    setError('');
    setDraft(null);
    setSaved(null);
    // máy soát trước (vài trăm ms) — thấy lỗi máy ngay trong lúc chờ AI
    if (!withFeedback) void runLint(list, true);
    try {
      const res = await post<FixResult>({
        action: 'fix', ...scopeBody(), brief, items: list.map((r) => ({ type: r.type || undefined, text: r.text })),
        feedback: withFeedback ? { text: feedback, previous: list.map((r) => fix?.byRow[r.id]?.rewrite ?? '') } : undefined,
      });
      setFix({ res, byRow: Object.fromEntries(list.map((r, i) => [r.id, res.items[i]])), round: withFeedback ? (fix?.round ?? 1) + 1 : 1 });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy('');
    }
  }

  async function makeDraft(fb: string, row?: Row) {
    const r0 = row ?? rows.find((r) => fix?.byRow[r.id]);
    const fi = r0 ? fix?.byRow[r0.id] : undefined;
    setBusy('draft');
    setError('');
    setSaved(null);
    try {
      const d = await post<Preview>({
        action: 'rule_draft', domain: dom ? domain : null, feedback: fb,
        sample: fi ? { text: fi.text, rewrite: fi.rewrite, type: fi.type, subs: fi.subs } : r0 ? { text: r0.text, type: r0.type } : undefined,
      });
      setDraft(d);
      setBaseRule(d.rule);
      setLevel(d.rule.level);
      setTarget(d.scope);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy('');
    }
  }

  async function recheck(scope: string, lv: string) {
    if (!baseRule) return;
    setBusy('check');
    setError('');
    try {
      const d = await post<Preview>({ action: 'rule_check', scope, draft: { ...baseRule, level: lv } });
      setDraft((old) => ({ ...d, covered: old?.covered, note: old?.note }));
      setTarget(scope);
      setLevel(lv);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy('');
    }
  }

  async function saveRule() {
    if (!baseRule || !draft) return;
    setBusy('save');
    setError('');
    try {
      const r = await post<{ id: string; scope: string; dropped: string[] }>({ action: 'rule_add', scope: target, draft: { ...baseRule, level } });
      setSaved({ id: r.id, scope: r.scope, scopeName: draft.scopeName, dropped: r.dropped });
      setDraft(null);
      setFeedback('');
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy('');
    }
  }

  async function copy(id: number, text: string) {
    await navigator.clipboard.writeText(text).catch(() => undefined);
    setCopied(id);
    setTimeout(() => setCopied((c) => (c === id ? null : c)), 1500);
  }

  const ruleLink = (id: string) => {
    const home = setup.ruleHome[id];
    return home ? (
      <Link href={`/writing/rules/${home}#${id}`} className="font-mono font-zen-medium zen-object-brand-primary underline-offset-2 hover:underline">
        {id}
      </Link>
    ) : (
      <span className="font-mono font-zen-medium">{id}</span>
    );
  };

  const box = 'rounded-zen-lg zen-bg-neutral_subtle px-3 py-2 text-zen-body_md whitespace-pre-wrap zen-object-primary';

  return (
    <main data-id={`${dataId}-scroll`} className="ws-float min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-8 pt-6 pb-16">
        <header data-id={`${dataId}-header`} className="flex flex-col gap-2">
          <h2 data-id={`${dataId}-title`} className="text-zen-heading_1 font-zen-bold zen-object-primary">
            Sửa chữ
          </h2>
          <p className="text-zen-body_lg zen-object-secondary">
            Dán chữ cần sửa. AI viết lại theo bộ luật đang chọn, máy soát lại bản sửa, rồi liệt kê từng lỗi của bản gốc kèm mã luật. Chưa đúng ý thì góp ý để AI
            sửa lại; góp ý đúng cho cả về sau thì ghi thành luật — lần sửa sau AI và máy soát đều theo.
          </p>
        </header>

        <section data-id={`${dataId}-scope`} className="flex flex-col gap-3">
          <h3 className="text-zen-heading_3 font-zen-bold zen-object-primary">Bộ luật</h3>
          <div className="w-96">
            <SelectField
              dataId={`${dataId}-product`}
              size="sm"
              label="Domain"
              value={domain}
              onChange={(v) => {
                setDomain(v);
                setSubs([]);
              }}
              options={[
                ...setup.domains.map((d) => ({ value: d.slug, label: d.name, description: d.subs.length ? d.subs.map((x) => x.name).join(', ') : 'chưa có sub-domain' })),
                { value: BASE, label: 'Chỉ luật nền', description: 'Chữ không thuộc domain nào' },
              ]}
            />
          </div>
          {dom && dom.subs.length > 0 && (
            <div data-id={`${dataId}-context`} className="flex flex-col gap-2">
              <p className="text-zen-body_sm font-zen-medium zen-object-primary">Sub-domain</p>
              <div className="flex flex-wrap items-center gap-1.5">
                <Chip dataId={`${dataId}-sub-auto`} size="xs" level="secondary" selected={!subs.length} aria-pressed={!subs.length} onClick={() => setSubs([])}>
                  Tự nhận
                </Chip>
                {dom.subs.map((x) => {
                  const on = subs.includes(x.slug);
                  return (
                    <Chip
                      key={x.slug}
                      dataId={`${dataId}-sub-${x.slug}`}
                      size="xs"
                      level="secondary"
                      selected={on}
                      aria-pressed={on}
                      title={x.about}
                      onClick={() => setSubs(on ? subs.filter((y) => y !== x.slug) : [...subs, x.slug])}
                    >
                      {x.name}
                    </Chip>
                  );
                })}
              </div>
              <p className="text-zen-body_sm zen-object-tertiary">
                {subs.length ? `Mọi câu áp luật của ${subNames(subs)}, cộng với nền ${dom.name} và luật nền.` : 'Máy nhìn từ ngữ trong từng câu để biết câu đó thuộc sub-domain nào. Nhận sai thì chọn tay.'}
              </p>
            </div>
          )}
        </section>

        <section data-id={`${dataId}-items`} className="flex flex-col gap-3">
          <h3 className="text-zen-heading_3 font-zen-bold zen-object-primary">Câu chữ</h3>
          <TextField
            dataId={`${dataId}-brief`}
            size="sm"
            label="Bối cảnh (không bắt buộc)"
            value={brief}
            placeholder="Chữ nằm ở đâu, cho ai, giới hạn gì — vd: banner trang chủ mobile 375px, khách đang xem iPhone 17"
            onChange={(e) => setBrief(e.target.value)}
          />
          <ul className="flex flex-col gap-2">
            {rows.map((r, i) => {
              const fi = fix?.byRow[r.id];
              const fixOn = !!fi && (norm(r.text) === fi.text || norm(r.text) === fi.rewrite);
              const res = lintByRow[r.id];
              const lintOn = !fixOn && res && res.text === norm(r.text);
              return (
                <li
                  key={r.id}
                  data-id={`${dataId}-row-${i}`}
                  className="flex flex-col gap-3 rounded-zen-xl zen-bg-layer-2 p-3 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset"
                >
                  <div className="flex items-start gap-2">
                    <div className="w-44 shrink-0">
                      <SelectField
                        dataId={`${dataId}-row-${i}-type`}
                        size="sm"
                        value={r.type}
                        onChange={(v) => update(r.id, { type: v })}
                        options={[
                          { value: '', label: 'Tự nhận', description: 'AI tự chọn loại chữ' },
                          ...types.map((t) => ({ value: t.key, label: t.name, description: t.example })),
                        ]}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <TextArea
                        dataId={`${dataId}-row-${i}-text`}
                        size="sm"
                        rows={2}
                        value={r.text}
                        placeholder="Chữ cần sửa, vd: Đặt hàng thành công!!!"
                        onChange={(e) => update(r.id, { text: e.target.value })}
                        onKeyDown={(e) => e.key === 'Enter' && (e.metaKey || e.ctrlKey) && (ai.enabled ? runFix(false) : runLint())}
                      />
                    </div>
                    <IconButton
                      dataId={`${dataId}-row-${i}-remove`}
                      icon={IconTrashLine}
                      label="Xoá dòng"
                      level="flat"
                      size="sm"
                      disabled={rows.length === 1}
                      onClick={() => setRows(rows.filter((x) => x.id !== r.id))}
                    />
                  </div>

                  {fixOn && fi && (
                    <div data-id={`${dataId}-row-${i}-fix`} className="flex flex-col gap-3 border-t zen-border-neutral_pale pt-3">
                      <p data-id={`${dataId}-row-${i}-subs`} className="text-zen-body_sm zen-object-tertiary">
                        Áp luật: {belongs(fi.subs)}
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <p className="text-zen-body_sm font-zen-medium zen-object-tertiary">
                            Bản gốc · {fi.issues.filter((x) => x.level === 'lỗi').length} lỗi · {fi.issues.filter((x) => x.level === 'cảnh báo').length} cảnh báo
                            {fi.issues.some((x) => x.level === 'góp ý') ? ` · ${fi.issues.filter((x) => x.level === 'góp ý').length} góp ý` : ''}
                          </p>
                          <p data-id={`${dataId}-row-${i}-original`} className={box}>
                            {marked(fi.text, fi.issues).map((s, k) =>
                              s.level ? (
                                <mark key={k} title={s.tip} className={cn('rounded-zen-sm', MARK[s.level])}>
                                  {s.t}
                                </mark>
                              ) : (
                                <span key={k}>{s.t}</span>
                              ),
                            )}
                          </p>
                        </div>
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <p className="min-w-0 flex-1 text-zen-body_sm font-zen-medium zen-object-tertiary">
                              Bản sửa · {fi.type ? `${types.find((t) => t.key === fi.type)?.name ?? fi.type} · ` : ''}
                              {[...fi.rewrite].length} ký tự
                            </p>
                            <Badge dataId={`${dataId}-row-${i}-after-verdict`} size="xs" tone={!fi.after.ok ? 'red' : fi.after.violations.length ? 'orange' : 'green'}>
                              {!fi.after.ok ? 'Máy còn bắt lỗi' : fi.after.violations.length ? 'Còn cảnh báo' : 'Máy soát đạt'}
                            </Badge>
                          </div>
                          <p data-id={`${dataId}-row-${i}-rewrite`} className={box}>
                            {fi.changed
                              ? diffWords(fi.text, fi.rewrite).map((s, k) =>
                                  s.add ? (
                                    <mark key={k} className="rounded-zen-sm zen-bg-success_subtle zen-object-primary">
                                      {s.t}
                                    </mark>
                                  ) : (
                                    <span key={k}>{s.t}</span>
                                  ),
                                )
                              : fi.rewrite}
                          </p>
                          <div className="flex items-center gap-2">
                            <Button
                              data-id={`${dataId}-row-${i}-copy`}
                              level="tertiary"
                              size="xs"
                              leadingIcon={copied === r.id ? IconCheckLine : IconCopyLine}
                              onClick={() => copy(r.id, fi.rewrite)}
                            >
                              {copied === r.id ? 'Đã chép' : 'Chép bản sửa'}
                            </Button>
                            {norm(r.text) === fi.rewrite ? (
                              <span className="text-zen-body_sm zen-object-tertiary">Ô nhập đang là bản sửa</span>
                            ) : (
                              fi.changed && (
                                <Button
                                  data-id={`${dataId}-row-${i}-use`}
                                  level="tertiary"
                                  size="xs"
                                  onClick={() => update(r.id, { text: fi.rewrite, type: fi.type || r.type })}
                                >
                                  Dùng bản sửa
                                </Button>
                              )
                            )}
                          </div>
                        </div>
                      </div>

                      {fi.note && (
                        <InlineMessage dataId={`${dataId}-row-${i}-note`} tone="info" title="AI ghi chú">
                          {fi.note}
                        </InlineMessage>
                      )}

                      {fi.issues.length > 0 ? (
                        <ul data-id={`${dataId}-row-${i}-issues`} className="flex flex-col divide-y divide-(color:--zen-border-color-neutral_pale)">
                          {fi.issues.map((it, k) => (
                            <li key={k} data-id={`${dataId}-row-${i}-issue-${k}`} className="flex flex-col gap-1 py-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <Badge dataId={`${dataId}-row-${i}-issue-${k}-level`} size="xs" tone={LEVEL_TONE[it.level]}>
                                  {LEVEL_LABEL[it.level]}
                                </Badge>
                                <Badge dataId={`${dataId}-row-${i}-issue-${k}-by`} size="xs" tone="neutral">
                                  {BY[it.by]}
                                </Badge>
                                <span className="text-zen-body_sm">
                                  {it.rule ? ruleLink(it.rule) : <span className="font-zen-medium zen-object-secondary">Chưa có luật</span>}
                                </span>
                                {it.title && <span className="min-w-0 truncate text-zen-body_sm zen-object-secondary">{it.title}</span>}
                              </div>
                              <p className="text-zen-body_md zen-object-primary">
                                {it.quote && <span className="font-zen-medium">“{it.quote}” · </span>}
                                {it.why}
                                {it.fix && <span className="zen-object-secondary"> → {it.fix}</span>}
                              </p>
                              {it.unruled && ai.enabled && (
                                <Button
                                  data-id={`${dataId}-row-${i}-issue-${k}-rule`}
                                  level="flat"
                                  size="xs"
                                  leadingIcon={IconBookmarkLine}
                                  disabled={!!busy}
                                  className="self-start"
                                  onClick={() => makeDraft(`${it.quote ? `"${it.quote}": ` : ''}${it.why}${it.fix ? ` Sửa thành: ${it.fix}` : ''}`, r)}
                                >
                                  Ghi thành luật
                                </Button>
                              )}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-zen-body_md zen-object-success">Bản gốc đã đúng luật — giữ nguyên.</p>
                      )}

                      {fi.after.violations.length > 0 && (
                        <div data-id={`${dataId}-row-${i}-after`} className="flex flex-col gap-1">
                          <p className="text-zen-body_sm font-zen-medium zen-object-tertiary">Máy soát bản sửa vẫn bắt:</p>
                          {fi.after.violations.map((v, k) => (
                            <p key={k} className="text-zen-body_md zen-object-primary">
                              <span className={v.level === 'lỗi' ? 'zen-object-error' : 'zen-object-warning'}>{v.level === 'lỗi' ? 'Lỗi' : 'Cảnh báo'}</span>
                              {' · '}
                              {ruleLink(v.rule)} — {v.message}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {lintOn && res && (
                    <div data-id={`${dataId}-row-${i}-result`} className="flex flex-col gap-1 pl-1">
                      <div className="flex items-center gap-2">
                        <Badge dataId={`${dataId}-row-${i}-verdict`} size="xs" tone={!res.ok ? 'red' : res.violations.length ? 'orange' : 'green'}>
                          {!res.ok ? 'Lỗi' : res.violations.length ? 'Cảnh báo' : 'Đạt'}
                        </Badge>
                        <span className="font-mono text-zen-body_sm zen-object-tertiary">
                          {res.chars} ký tự · {belongs(res.subs)}
                          {res.type ? '' : ' · chưa chọn loại chữ nên máy chỉ soát luật áp cho mọi loại'}
                          {busy === 'fix' ? ' · AI đang sửa…' : ''}
                        </span>
                      </div>
                      {res.violations.map((v, k) => (
                        <p key={k} className="text-zen-body_md zen-object-primary">
                          <span className={v.level === 'lỗi' ? 'zen-object-error' : 'zen-object-warning'}>{v.level === 'lỗi' ? 'Lỗi' : 'Cảnh báo'}</span>
                          {' · '}
                          {ruleLink(v.rule)} — {v.message}
                        </p>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <Button data-id={`${dataId}-add`} level="tertiary" size="sm" leadingIcon={IconPlusLine} onClick={add}>
              Thêm dòng
            </Button>
            <Button
              data-id={`${dataId}-fix`}
              level="primary"
              size="sm"
              leadingIcon={IconMagicWand01Line}
              loading={busy === 'fix'}
              disabled={!ai.enabled || (!!busy && busy !== 'fix')}
              onClick={() => runFix(false)}
            >
              Sửa theo luật
            </Button>
            <Button data-id={`${dataId}-run`} level="secondary" size="sm" loading={busy === 'lint'} disabled={!!busy && busy !== 'lint'} onClick={() => runLint()}>
              Soát nhanh (chỉ máy)
            </Button>
            {fix && !busy && (
              <span data-id={`${dataId}-fix-summary`} className="font-mono text-zen-body_sm zen-object-secondary">
                {fix.res.name} · {fix.res.engine === 'codex' ? 'Codex' : 'Claude Code'} · {Math.round(fix.res.ms / 1000)} giây
                {fix.res.rounds > 1 ? ' · 2 vòng (vòng 2 sửa lỗi máy còn bắt)' : ''}
                {fix.round > 1 ? ` · lần sửa thứ ${fix.round}` : ''}
              </span>
            )}
            {!fix && result && (
              <span data-id={`${dataId}-summary`} className="font-mono text-zen-body_sm zen-object-secondary">
                {result.errors} lỗi · {result.warnings} cảnh báo · bộ luật: {setup.domains.find((d) => d.slug === result.domain)?.name ?? 'nền'}
              </span>
            )}
          </div>
          {!ai.enabled && (
            <p data-id={`${dataId}-ai-off`} className="text-zen-body_sm zen-object-tertiary">
              Sửa theo luật tắt: {ai.reason}. Soát nhanh vẫn chạy.
            </p>
          )}
          {(busy === 'fix' || busy === 'refix') && (
            <InlineMessage dataId={`${dataId}-waiting`} tone="info">
              {ai.engines.join(', không được thì ')} đang sửa theo bộ luật — thường 20–60 giây, bản sửa còn lỗi máy bắt thì AI sửa thêm 1 vòng.
            </InlineMessage>
          )}
          {error && (
            <InlineMessage dataId={`${dataId}-error`} tone="negative">
              {error}
            </InlineMessage>
          )}
        </section>

        {fix && ai.enabled && (
          <section data-id={`${dataId}-feedback`} className="flex flex-col gap-3 rounded-zen-xl zen-bg-layer-2 p-4 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
            <div className="flex flex-col gap-0.5">
              <h3 className="text-zen-heading_4 font-zen-bold zen-object-primary">Góp ý</h3>
              <p className="text-zen-body_sm zen-object-tertiary">
                Bản sửa chưa đúng ý → ghi góp ý cho mọi câu, bấm Sửa lại. Góp ý là điều đúng cho cả về sau → Ghi thành luật: AI viết nháp và chọn nơi ghi, máy
                cấp mã và kiểm, xem lại rồi mới lưu.
              </p>
            </div>
            <TextArea
              dataId={`${dataId}-feedback-text`}
              size="sm"
              rows={3}
              value={feedback}
              placeholder={'Vd: Không dùng "lên đời", gọi là "đổi máy". Nhãn trên thẻ sản phẩm tối đa 24 ký tự.'}
              onChange={(e) => setFeedback(e.target.value)}
            />
            <div className="flex flex-wrap items-center gap-3">
              <Button
                data-id={`${dataId}-refix`}
                level="primary"
                size="sm"
                leadingIcon={IconRefreshCw01Line}
                loading={busy === 'refix'}
                disabled={!feedback.trim() || (!!busy && busy !== 'refix')}
                onClick={() => runFix(true)}
              >
                Sửa lại theo góp ý
              </Button>
              <Button
                data-id={`${dataId}-draft`}
                level="secondary"
                size="sm"
                leadingIcon={IconBookmarkLine}
                loading={busy === 'draft'}
                disabled={!feedback.trim() || (!!busy && busy !== 'draft')}
                onClick={() => makeDraft(feedback)}
              >
                Ghi thành luật
              </Button>
            </div>
          </section>
        )}

        {busy === 'draft' && (
          <InlineMessage dataId={`${dataId}-drafting`} tone="info">
            AI đang viết góp ý thành luật — thường 10–20 giây.
          </InlineMessage>
        )}

        {draft && (
          <section data-id={`${dataId}-rule`} className="flex flex-col gap-4 rounded-zen-xl zen-bg-layer-2 p-4 ring-1 ring-(color:--zen-border-color-neutral_pale) ring-inset">
            <div className="flex flex-col gap-0.5">
              <h3 className="text-zen-heading_4 font-zen-bold zen-object-primary">Luật nháp · {draft.id}</h3>
              <p className="text-zen-body_sm zen-object-tertiary">
                Lưu xong luật ở trạng thái chưa duyệt nhưng áp ngay: lần sửa sau AI và máy soát đều theo. Duyệt ở trang bộ luật.
              </p>
            </div>
            {draft.covered ? (
              <InlineMessage dataId={`${dataId}-rule-covered`} tone="warning" title={`Đã có luật ${draft.covered.id} · ${draft.covered.title}`}>
                {draft.note || 'Luật đang áp đã nói điều này — cân nhắc trước khi lưu thêm.'}
              </InlineMessage>
            ) : (
              draft.note && (
                <InlineMessage dataId={`${dataId}-rule-note`} tone="info" title="AI ghi chú">
                  {draft.note}
                </InlineMessage>
              )
            )}
            <div className="flex flex-wrap items-end gap-4">
              <div className="w-96">
                <SelectField
                  dataId={`${dataId}-rule-scope`}
                  size="sm"
                  label="Ghi vào bộ luật"
                  value={target}
                  disabled={!!busy}
                  options={targets}
                  onChange={(v) => recheck(v, level)}
                />
              </div>
              <Segmented
                dataId={`${dataId}-rule-level`}
                size="sm"
                value={level}
                onChange={(v) => recheck(target, v)}
                options={[
                  { value: 'PHẢI', label: 'PHẢI — vi phạm là lỗi' },
                  { value: 'NÊN', label: 'NÊN — cảnh báo' },
                ]}
              />
            </div>
            <pre data-id={`${dataId}-rule-block`} className="overflow-x-auto rounded-zen-lg zen-bg-neutral_subtle p-3 font-mono text-zen-body_sm whitespace-pre-wrap zen-object-primary">
              {draft.block}
            </pre>
            {draft.dropped.length > 0 && (
              <InlineMessage dataId={`${dataId}-rule-dropped`} tone="warning" title="Máy đã bỏ phần sai">
                <ul className="flex list-disc flex-col gap-0.5 pl-4">
                  {draft.dropped.map((x, k) => (
                    <li key={k}>{x}</li>
                  ))}
                </ul>
              </InlineMessage>
            )}
            {draft.warnings.length > 0 && (
              <InlineMessage dataId={`${dataId}-rule-warnings`} tone="warning" title="Cần xem lại">
                <ul className="flex list-disc flex-col gap-0.5 pl-4">
                  {draft.warnings.map((x, k) => (
                    <li key={k}>{x}</li>
                  ))}
                </ul>
              </InlineMessage>
            )}
            <div className="flex items-center gap-3">
              <Button data-id={`${dataId}-rule-save`} level="primary" size="sm" leadingIcon={IconCheckLine} loading={busy === 'save'} disabled={!!busy && busy !== 'save'} onClick={saveRule}>
                Lưu luật {draft.id}
              </Button>
              <Button data-id={`${dataId}-rule-cancel`} level="tertiary" size="sm" disabled={!!busy} onClick={() => setDraft(null)}>
                Bỏ nháp
              </Button>
            </div>
          </section>
        )}

        {saved && (
          <InlineMessage dataId={`${dataId}-rule-saved`} tone="positive" title={`Đã lưu ${saved.id} vào ${saved.scopeName}`}>
            Chưa duyệt nhưng áp ngay — bấm Sửa theo luật để chạy lại với luật mới.{' '}
            <Link href={`/writing/rules/${saved.scope}#${saved.id}`} className="font-zen-medium zen-object-brand-primary underline-offset-2 hover:underline">
              Xem luật
            </Link>
            {saved.dropped.length ? ` · Máy bỏ: ${saved.dropped.join('; ')}` : ''}
          </InlineMessage>
        )}
      </div>
    </main>
  );
}
