"use client";
// Bảng ứng viên dùng cho H05 · Hồ sơ theo tin (cùng cột với /hr — H04.7). Không có chọn nhóm; mời nhóm làm ở /hr.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Avatar, Icon, Meter } from "@vn/components/ui";
import { SHOWCASE } from "@vn/lib/showcase";
import { JLPT_SHORT, SKILLS, VISAS, type Profile, type SkillId } from "@vn/lib/data";
import { fmtLeftShort, hrT } from "@vn/lib/hr-i18n";
import { FIT_EN, FIT_JA, fitOf, type Match } from "@vn/lib/scoring";
import type { Application, DisplayStatus } from "@vn/lib/store";

export type CandRow = { a: Application; p: Profile; m: Match; st: DisplayStatus; left: number };

export function CandidateTable({ rows, lang, threshold, reminderH }: { rows: CandRow[]; lang: "en" | "ja"; threshold: number; reminderH: number }) {
  const router = useRouter();
  const t = hrT(lang);
  const fitWord = (m: Match) => (lang === "ja" ? FIT_JA : FIT_EN)[fitOf(m, threshold)];
  const flagLabel = lang === "ja" ? "条件未達で応募" : "Applied below fit";
  return (
    <>
      <div className="hidden md:block card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full t-base">
            <thead>
              <tr className="text-left t-sm text-muted hair-b">
                <th className="font-medium py-3 pl-5 px-3 whitespace-nowrap">{t.th.cand}</th>
                <th className="font-medium py-3 px-3 whitespace-nowrap">{t.th.match}</th>
                <th className="font-medium py-3 px-3 whitespace-nowrap">{t.th.visa}</th>
                <th className="font-medium py-3 px-3 whitespace-nowrap hidden xl:table-cell">{t.th.skills}</th>
                <th className="font-medium py-3 px-3 whitespace-nowrap">{t.th.jlpt}</th>
                <th className="font-medium py-3 px-3 whitespace-nowrap hidden lg:table-cell">{t.th.start}</th>
                <th className="font-medium py-3 px-3 whitespace-nowrap">{t.th.left}</th>
                <th className="font-medium py-3 pl-3 pr-5 whitespace-nowrap">{t.th.status}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ a, p, m, st, left }) => {
                const open = st === "sent" || st === "viewed";
                const isDue = open && left < reminderH * 36e5;
                return (
                  <tr key={a.id} onClick={() => router.push(`/hr/candidates/${a.id}`)} className={`cursor-pointer hair-b last:border-0 hover:bg-pale transition-colors ${st === "expired" || st === "rejected" ? "text-muted" : ""} ${a.candidateId === "me" ? "bg-pale" : ""}`}>
                    <td className="py-3 pl-5 px-3">
                      <Link href={`/hr/candidates/${a.id}`} className="flex items-center gap-3 min-w-[200px]" onClick={(e) => e.stopPropagation()}>
                        <Avatar name={p.name} size={36} src={SHOWCASE.avatars[a.candidateId]} />
                        <span><b className="block text-fg whitespace-nowrap">{p.name}{a.candidateId === "me" && <span className="badge ml-2 align-middle">Demo</span>}{a.flagged && <span className="badge badge-dash ml-2 align-middle">{flagLabel}</span>}</b><span className="t-sm text-muted">{t.nationality[p.nationality]}</span></span>
                      </Link>
                    </td>
                    <td className="py-3 px-3 w-[190px]"><div className="pr-2"><FitPill fit={fitOf(m, threshold)} label={fitWord(m)} /><div className="flex items-center gap-2 mt-1.5"><Meter value={m.total} label={`${p.name} · ${t.th.match}`} className="flex-1" /><span className="t-sm tnum text-muted w-9 text-right">{m.total}%</span></div></div></td>
                    <td className="py-3 px-3 whitespace-nowrap"><span className="badge badge-outline" lang="ja"><Icon name="check" size={12} />{VISAS[p.visa].short}</span></td>
                    <td className="py-3 px-3 hidden xl:table-cell t-sm">{(Object.keys(p.skills) as SkillId[]).slice(0, 2).map((k) => `${SKILLS[k][lang]} ${t.years(p.skills[k] ?? 0)}`).join(" · ")}</td>
                    <td className="py-3 px-3 tnum whitespace-nowrap">{JLPT_SHORT[p.jlpt]}</td>
                    <td className="py-3 px-3 hidden lg:table-cell whitespace-nowrap">{t.days(p.availableInDays)}</td>
                    <td className="py-3 px-3 tnum whitespace-nowrap">{open ? <span className={isDue ? "font-semibold text-fg underline decoration-2 underline-offset-4" : ""}>{fmtLeftShort(left, lang)}</span> : "—"}</td>
                    <td className="py-3 pl-3 pr-5 whitespace-nowrap"><StatusBadge st={st} label={a.accepted ? (lang === "ja" ? "採用決定" : "Hired") : t.status[st]} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <ul className="md:hidden grid gap-3">
        {rows.map(({ a, p, m, st, left }) => (
          <li key={a.id}>
            <Link href={`/hr/candidates/${a.id}`} className={`card p-4 flex items-center gap-3 pressable ${a.candidateId === "me" ? "bg-pale" : ""}`}>
              <Avatar name={p.name} size={40} src={SHOWCASE.avatars[a.candidateId]} />
              <span className="flex-1 min-w-0">
                <b className="block truncate">{p.name}</b>
                <span className="t-sm text-muted">{VISAS[p.visa].short} · {JLPT_SHORT[p.jlpt]} · {st === "sent" || st === "viewed" ? fmtLeftShort(left, lang) : t.status[st]}</span>
                {a.flagged && <span className="badge badge-dash mt-1">{flagLabel}</span>}
              </span>
              <FitPill fit={fitOf(m, threshold)} label={fitWord(m)} />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export function StatusBadge({ st, label }: { st: DisplayStatus; label: string }) {
  const cls = st === "sent" ? "badge-solid" : st === "viewed" ? "" : st === "approved" ? "badge-outline" : "badge-dash";
  return <span className={`badge ${cls}`}>{st === "approved" && <Icon name="check" size={12} />}{label}</span>;
}

export function FitPill({ fit, label }: { fit: "great" | "possible" | "not"; label: string }) {
  return <span className={`badge badge-md ${fit === "great" ? "bg-solid text-[var(--color-content-on-accent)]" : fit === "possible" ? "bg-brand-soft text-brand" : "badge-dash text-muted"}`}>{fit === "great" && <Icon name="check-verified" size={14} solid />}{label}</span>;
}
