"use client";
// Danh sách ứng viên của HR, dùng cho Tổng quan (H04, có chọn nhóm để mời) và Hồ sơ theo tin (H05). Luật: PRD L7-R02.
import { useId, useState } from "react";
import { Avatar, ApplicationBadge, Badge, EmptyState, FitIndicator, Icon, Meter, Surface } from "@vn/components/ui";
import { DataTable, RowLink, SelectAll, SelectRow, type Column, type Selection } from "@vn/components/DataTable";
import { SHOWCASE } from "@vn/lib/showcase";
import { JLPT_SHORT, SKILLS, VISAS, type Profile, type SkillId } from "@vn/lib/data";
import { fmtLeftShort, hrT } from "@vn/lib/hr-i18n";
import { fitOf, type Match } from "@vn/lib/scoring";
import { appState, hrStatus } from "@vn/lib/status";
import { deadlineOf, displayStatus, matchOf, profileOf, useApp, useNow, type Application, type DisplayStatus } from "@vn/lib/store";

export type CandRow = { a: Application; p: Profile; m: Match; st: DisplayStatus; left: number };

const isOpen = (st: DisplayStatus) => st === "sent" || st === "viewed";
const STATUS_RANK = (st: DisplayStatus) => (isOpen(st) ? 0 : st === "approved" ? 1 : 2);
const FIT_RANK = { great: 0, possible: 1, not: 2 } as const;

/** Hồ sơ của 1 tin: qua cổng visa thì xếp theo trạng thái, mức phù hợp, điểm; không qua thì tách riêng. */
export function useCandidates(jobId: string) {
  const s = useApp();
  const now = useNow(1000);
  const threshold = s.config.threshold;
  const rows: CandRow[] = s.apps
    .filter((a) => a.jobId === jobId)
    .map((a) => ({ a, p: profileOf(a.candidateId, s.profile)!, m: matchOf(a, s.profile, s.config.weights, now)!, st: displayStatus(a, s, now), left: deadlineOf(a, s) - now }))
    .filter((r) => r.p && r.m);
  const ranked = rows
    .filter((r) => r.m.gate.pass)
    .sort((x, y) => STATUS_RANK(x.st) - STATUS_RANK(y.st) || FIT_RANK[fitOf(x.m, threshold)] - FIT_RANK[fitOf(y.m, threshold)] || y.m.total - x.m.total);
  return { rows, ranked, excluded: rows.filter((r) => !r.m.gate.pass), now };
}

export type CandidateSelection = { selected: string[]; onChange: (ids: string[]) => void; eligible: Set<string> };

export function CandidateTable({ rows, empty, select }: { rows: CandRow[]; empty: string; select?: CandidateSelection }) {
  const { hrLang: lang, threshold, reminderH } = useApp((s) => s.config);
  const t = hrT(lang);
  const tx = (ja: string, en: string) => (lang === "ja" ? ja : en);
  const key = (r: CandRow) => r.a.id;
  const href = (r: CandRow) => `/hr/candidates/${r.a.id}`;
  const flag = <Badge tone="dashed">{tx("条件未達で応募", "Applied below fit")}</Badge>;
  const selection: Selection<CandRow> | undefined = select && {
    selected: select.selected,
    onChange: select.onChange,
    selectable: (r) => select.eligible.has(r.a.id),
    rowLabel: (r) => tx(`${r.p.name}を選択`, `Select ${r.p.name}`),
    allLabel: tx("一括招待の対象者をすべて選択", "Select everyone eligible for a group invite"),
  };

  const columns: Column<CandRow>[] = [
    {
      key: "cand", header: t.th.cand, rowHeader: true,
      cell: ({ a, p }) => (
        <span className="flex items-center gap-3 min-w-[200px]">
          <Avatar name={p.name} size="sm" src={SHOWCASE.avatars[a.candidateId]} />
          <span>
            <span className="flex items-center gap-2"><RowLink href={`/hr/candidates/${a.id}`} className="font-bold text-fg">{p.name}</RowLink>{a.candidateId === "me" && <Badge>Demo</Badge>}{a.flagged && flag}</span>
            <span className="t-sm text-muted">{t.nationality[p.nationality]}</span>
          </span>
        </span>
      ),
    },
    {
      key: "match", header: t.th.match, className: "w-[190px]",
      cell: ({ p, m }) => (
        <div className="pr-2">
          <FitIndicator variant="compact" level={fitOf(m, threshold)} />
          <div className="flex items-center gap-2 mt-1.5"><Meter value={m.total} label={`${p.name} · ${t.th.match}`} className="flex-1" /><span className="t-sm tnum text-muted w-9 text-right">{m.total}%</span></div>
        </div>
      ),
    },
    { key: "visa", header: t.th.visa, cell: ({ p }) => <Badge tone="outline" icon="check" lang="ja">{VISAS[p.visa].short}</Badge> },
    { key: "skills", header: t.th.skills, from: "xl", wrap: true, className: "t-sm", cell: ({ p }) => <div className="min-[1400px]:min-w-[104px]">{(Object.keys(p.skills) as SkillId[]).slice(0, 2).map((k) => `${SKILLS[k][lang]} ${t.years(p.skills[k] ?? 0)}`).join(" · ")}</div> },
    { key: "jlpt", header: t.th.jlpt, className: "tnum", cell: ({ p }) => JLPT_SHORT[p.jlpt] },
    { key: "start", header: t.th.start, from: "lg", cell: ({ p }) => t.days(p.availableInDays) },
    { key: "left", header: t.th.left, className: "tnum", cell: ({ st, left }) => (isOpen(st) ? <span className={left < reminderH * 36e5 ? "font-semibold text-fg underline decoration-2 underline-offset-4" : undefined}>{fmtLeftShort(left, lang)}</span> : "—") },
    { key: "status", header: t.th.status, cell: ({ a, st }) => <ApplicationBadge role="hr" state={appState(a, st)} /> },
  ];

  return (
    <>
      <DataTable
        className="hidden md:block" caption={tx("応募者一覧", "Applicants")} columns={columns} rows={rows} rowKey={key} selection={selection}
        rowTone={({ a, st }) => (a.candidateId === "me" ? "highlight" : st === "expired" || st === "rejected" ? "muted" : undefined)}
        empty={<EmptyState variant="plain" live title={empty} />}
      />
      <div className="md:hidden grid gap-3">
        {selection && <SelectAll showLabel rows={rows} rowKey={key} selection={selection} />}
        {rows.length === 0 && <EmptyState live title={empty} />}
        <ul className="grid gap-3">
          {rows.map((r) => {
            const { a, p, m, st, left } = r;
            return (
              <Surface as="li" key={a.id} pad="sm" className={`relative flex items-center gap-3 pressable ${a.candidateId === "me" ? "bg-pale" : ""}`}>
                {selection && <span className="relative z-10 grid empty:hidden"><SelectRow row={r} id={a.id} selection={selection} /></span>}
                <Avatar name={p.name} size="sm" src={SHOWCASE.avatars[a.candidateId]} />
                <span className="flex-1 min-w-0">
                  <RowLink href={href(r)} className="block truncate font-bold">{p.name}</RowLink>
                  <span className="t-sm text-muted">{VISAS[p.visa].short} · {JLPT_SHORT[p.jlpt]} · {isOpen(st) ? fmtLeftShort(left, lang) : hrStatus(appState(a, st), lang)}</span>
                  {a.flagged && <span className="block mt-1">{flag}</span>}
                </span>
                <FitIndicator variant="compact" level={fitOf(m, threshold)} />
              </Surface>
            );
          })}
        </ul>
      </div>
    </>
  );
}

/** Ứng viên bị loại tự động vì tư cách lưu trú (L7-R02.a). Không có ai thì chỉ hiện câu, không mở được. */
export function ExcludedCandidates({ rows, title, hint }: { rows: CandRow[]; title: string; hint: string }) {
  const lang = useApp((s) => s.config.hrLang);
  const [open, setOpen] = useState(false);
  const id = useId();
  const head = <span className="flex items-center gap-3"><Icon name="shield-tick" /><span><b>{title}</b><span className="block t-sm text-muted">{hint}</span></span></span>;
  return (
    <div className="mt-5 rounded-2xl border border-dashed border-line p-4" data-reveal>
      {rows.length === 0 ? head : (
        <button type="button" className="w-full flex items-center justify-between gap-3 text-left" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
          {head}
          <Icon name="chevron-down" className={`transition-transform duration-[var(--motion-base)] ${open ? "rotate-180" : ""}`} />
        </button>
      )}
      <ul id={id} hidden={!open} className="mt-3 grid md:grid-cols-3 gap-2 t-sm [&[hidden]]:hidden">
        {rows.map(({ a, p }) => <Surface as="li" variant="inset" key={a.id} className="p-3"><b>{p.name}</b><span className="block text-muted">{VISAS[p.visa][lang]}</span></Surface>)}
      </ul>
    </div>
  );
}
