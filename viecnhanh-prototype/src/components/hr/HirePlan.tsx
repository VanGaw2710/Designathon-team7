"use client";
import { Surface, Badge, Progress } from "@vn/components/ui";
import { HIRE_PLAN } from "@vn/lib/data";
import { hireProgress } from "@vn/lib/hire";

const L = {
  en: { week: "Week 1", trial: "3-month trial contract", day: (n: number) => `Day ${n}`, today: "today", filled: "placed", target: "target" },
  ja: { week: "1週目", trial: "3か月の試用契約", day: (n: number) => `${n}日目`, today: "今日", filled: "配置済み", target: "目標" },
};

/** M3 market event on one strip: 300 workers in week 1 on a 3-month trial. */
export function HirePlan({ approvedNow, lang }: { approvedNow: number; lang: "en" | "ja" }) {
  const t = L[lang];
  const g = hireProgress(HIRE_PLAN, approvedNow);
  const max = Math.max(...g.perDay, 1);
  return (
    <Surface as="section" pad="md" className="mb-5" aria-label={`${t.week} ${g.filled}/${g.target}`} data-reveal>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="t-sm text-muted">{t.week} · <Badge tone="brand" size="md" className="align-middle">{t.trial}</Badge></p>
          <p className="mt-2 flex items-baseline gap-2">
            <span className="led text-[44px] leading-none text-brand" aria-hidden>{g.filled}</span>
            <span className="t-h4 text-muted">/ {g.target}{lang === "ja" ? "名" : ""}</span>
            <span className="t-sm text-muted">{t.filled} · {g.pct}%</span>
          </p>
        </div>
        <ol className="flex items-end gap-1.5 h-16" aria-hidden>
          {g.perDay.map((n, i) => (
            <li key={i} className="flex flex-col items-center gap-1 w-8">
              <span className={`w-full rounded-md ${i === HIRE_PLAN.today ? "bg-[var(--color-bg-data-current)]" : i < HIRE_PLAN.today ? "bg-[var(--color-bg-data-past)]" : "bg-subtle"}`} style={{ height: `${Math.max(6, (n / max) * 44)}px` }} />
              <span className={`t-sm tnum ${i === HIRE_PLAN.today ? "font-semibold" : "text-muted"}`}>{i === HIRE_PLAN.today ? t.today : i + 1}</span>
            </li>
          ))}
        </ol>
      </div>
      <Progress className="mt-4" value={g.filled} max={g.target} label={t.filled} valueText={`${g.filled} / ${g.target}`} />
    </Surface>
  );
}
