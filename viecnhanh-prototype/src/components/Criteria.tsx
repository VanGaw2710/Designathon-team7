"use client";
// Tiêu chí của việc so với hồ sơ. Thay cho nhãn "Tương thích cao" (QC 2026-12-24): nói rõ đạt cái gì, thiếu cái gì.
import type { Job, Profile } from "@vn/lib/data";
import { useLang } from "@vn/lib/i18n";
import { matchChips, scoreMatch, type Match } from "@vn/lib/scoring";
import { Icon } from "./Icon";

/** Đạt đứng trước, thiếu đứng sau. Riêng sai visa luôn lên đầu vì đó là điều kiện bắt buộc. */
export function criteriaOf(job: Job, p: Profile, m?: Match) {
  const list = matchChips(p, job, m ?? scoreMatch(p, job));
  const rank = (c: (typeof list)[number]) => (c.ok ? 1 : c.key === "visa" ? 0 : 2);
  return { list: [...list].sort((a, b) => rank(a) - rank(b)), met: list.filter((c) => c.ok).length, total: list.length };
}

/** Trên thẻ: từng tiêu chí là 1 nhãn nhỏ. Đạt: dấu tích xanh, đứng trước. Thiếu: dấu than, nói rõ thiếu gì. */
export function CriteriaTags({ job, p, m, missingOnly, metOnly, className = "" }: { job: Job; p: Profile; m?: Match; /** Thẻ việc: chỉ nêu mục phù hợp, mục thiếu xem ở chi tiết (QC 2026-12-24). */ metOnly?: boolean; /** Danh sách HR: đã có số đạt bên cạnh nên chỉ nêu mục thiếu. */ missingOnly?: boolean; className?: string }) {
  const lang = useLang();
  const list = criteriaOf(job, p, m).list.filter((c) => (c.ok ? !missingOnly : !metOnly));
  if (!list.length) return null;
  return (
    <ul className={`flex flex-wrap gap-1 ${className}`} data-id="job-criteria" aria-label={lang === "ja" ? "条件との一致" : lang === "en" ? "Requirements" : "Tiêu chí so với hồ sơ"}>
      {list.map((c) => <li key={c.key} className={`crit ${c.ok ? "crit-ok" : "crit-no"}`}><Icon name={c.ok ? "check" : "alert-triangle"} size={12} />{c[lang]}</li>)}
    </ul>
  );
}

/** Trang chi tiết và khung xem trước: mỗi tiêu chí 1 dòng, 2 cột khi đủ rộng. */
export function CriteriaRows({ job, p, m }: { job: Job; p: Profile; m?: Match }) {
  const lang = useLang();
  const { list } = criteriaOf(job, p, m);
  return (
    <div className="@container"><ul className="grid gap-x-4 gap-y-2 @min-[420px]:grid-cols-2" data-id="job-criteria">
      {list.map((c) => <li key={c.key} className="flex gap-2"><Icon name={c.ok ? "check" : "alert-triangle"} size={16} className={`mt-0.5 ${c.ok ? "text-pos" : "text-neg"}`} /><span className={c.ok ? "" : "font-medium"}>{c[lang]}</span></li>)}
    </ul></div>
  );
}

/** Bản đếm gọn cho chỗ hẹp: "Đạt 5/6 tiêu chí". */
export function MetCount({ job, p, m, className = "" }: { job: Job; p: Profile; m?: Match; className?: string }) {
  const lang = useLang();
  const { met, total } = criteriaOf(job, p, m);
  return <span className={`crit ${met === total ? "crit-ok" : "crit-part"} ${className}`}>{lang === "ja" ? `条件 ${met}/${total}` : lang === "en" ? `${met}/${total} met` : `Đạt ${met}/${total} tiêu chí`}</span>;
}
