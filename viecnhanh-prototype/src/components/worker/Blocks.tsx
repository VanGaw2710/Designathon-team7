"use client";
import { useEffect, useRef, useState } from "react";
import { type Job } from "@vn/lib/data";
import { useT } from "@vn/lib/i18n";
import { takeHome, vnd, yen } from "@vn/lib/pay";
import { Icon, Toggle, Step, Stepper, stepAt } from "../ui";

/** ZEN AI Kit · AIThinkingSteps — what the AI is doing, step by step. */
export function AIThinking({ steps, onDone, stepMs = 900 }: { steps: { title: string; sub: string }[]; onDone?: () => void; stepMs?: number }) {
  const t = useT();
  const [i, setI] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (i >= steps.length) { done.current?.(); return; }
    const motion = document.documentElement.dataset.motion;
    const id = setTimeout(() => setI((n) => n + 1), motion === "off" ? 120 : motion === "slow" ? stepMs * 2 : stepMs);
    return () => clearTimeout(id);
  }, [i, steps.length, stepMs]);
  return (
    <Stepper label={t("AI đang xử lý", "AIの処理状況", "AI progress")} announce={steps[i]?.title ?? t("Đã xong", "完了しました", "Done")}>
      {steps.map((s, k) => <Step key={s.title} state={stepAt(k, i)} busy icon={k === i ? "stars-01" : undefined} label={s.title} note={s.sub} />)}
    </Stepper>
  );
}

/** Dải tiền: số về tay và giả định đứng cạnh nhau. Nền vàng chỉ nằm ở đây, không phủ cả bảng tính. */
export function PaySummary({ job, dorm, titleAs: H = "h3", id }: { job: Job; dorm: boolean; titleAs?: "h2" | "h3"; id?: string }) {
  const t = useT();
  const pay = takeHome(job, dorm);
  return (
    <div className="rounded-xl bg-highlight p-3">
      <H id={id} className="t-label">{t("Về tay mỗi tháng, ước tính", "毎月の手取り（目安）", "Monthly take-home, estimate")}</H>
      <p className="t-hero text-brand mt-1">{yen(pay.net)}</p>
      <p className="t-sm text-muted mt-1">{vnd(pay.net)}. {job.otHours > 0 && t(`Tính với ${job.otHours} giờ tăng ca. `, `残業${job.otHours}時間で計算。`, `Assumes ${job.otHours} overtime hours. `)}{pay.housingNote}</p>
    </div>
  );
}

/** Khối lương: số về tay to nhất, dưới là từng dòng cộng trừ ra đúng số đó. */
export function PayCard({ job, relocate, dorm: controlledDorm, onDormChange }: { job: Job; relocate: boolean; dorm?: boolean; onDormChange?: (v: boolean) => void }) {
  const t = useT();
  const [localDorm, setLocalDorm] = useState(job.dorm !== null && relocate);
  const dorm = controlledDorm ?? localDorm;
  const setDorm = onDormChange ?? setLocalDorm;
  const pay = takeHome(job, dorm);
  const row = "flex justify-between gap-3";
  return (
    <section className="card p-2" aria-labelledby="pay-h" data-id="pay-panel">
      <PaySummary job={job} dorm={dorm} titleAs="h2" id="pay-h" />
      <div className="p-3">
      <div className="pay-bar" aria-hidden><span style={{ flexGrow: pay.net }} /><span style={{ flexGrow: pay.gross - pay.net }} /></div>
      <div className="mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1 t-sm text-muted">
        <span className="inline-flex items-center gap-2"><i className="size-2.5 rounded-full bg-solid" />{t("Về tay", "手取り", "Take-home")}</span>
        <span className="inline-flex items-center gap-2"><i className="size-2.5 rounded-full bg-[var(--color-bg-data-secondary)]" />{t("Thuế, bảo hiểm, nhà ở", "税金・保険・寮費", "Tax, insurance, housing")}</span>
      </div>
      {job.dorm !== null && (
        <div className="flex items-center justify-between gap-3 mt-3">
          <span>{t(`Ở ký túc xá, ${yen(job.dorm)}/tháng`, `入寮する、${yen(job.dorm)}/月`, `Live in the dorm, ${yen(job.dorm)}/mo`)}</span>
          <Toggle checked={dorm} onChange={setDorm} label={t("Tính tiền ký túc xá", "寮費を含める", "Include dorm deduction")} />
        </div>
      )}
      <dl className="mt-3 grid gap-3">
        {pay.earnings.map((l) => (
          <div key={l.key} className={row}><dt>{l.label}<span className="t-sm text-muted block">{l.hint}</span></dt><dd className="tnum font-semibold shrink-0">{yen(l.amount)}</dd></div>
        ))}
        {pay.deductions.map((l) => (
          <div key={l.key} className={row}><dt>{l.label}{l.hint && <span className="t-sm text-muted block">{l.hint}</span>}</dt><dd className="tnum font-semibold shrink-0">−{yen(l.amount)}</dd></div>
        ))}
        <div className={`${row} pt-3 border-t border-line font-bold`}><dt>{t("Về tay", "手取り", "Take-home")}</dt><dd className="tnum">{yen(pay.net)}</dd></div>
      </dl>
      <p className="mt-3 t-sm text-muted">{t(
        `Số ước tính, có thể lệch 5%. Đi làm đủ ngày thì thêm ${yen(pay.bonus)} tiền chuyên cần. Trả lương ngày 25.`,
        `目安のため5%ほど前後します。皆勤の場合は${yen(pay.bonus)}を加算。給与は毎月25日払い。`,
        `Estimate, may vary by 5%. Full attendance adds ${yen(pay.bonus)}. Paid on the 25th.`)}</p>
      </div>
    </section>
  );
}
