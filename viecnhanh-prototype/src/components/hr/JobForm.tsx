"use client";
// H03 · Đăng tin bằng AI — docs/prd/L6-hr-dang-tin.md (§5.2–5.3, §6 H03) · luật chung LC-01, LC-04, LC-09, LC-12.
// /hr/jobs/new (tạo) · /hr/jobs/[id]/edit (sửa). Mở thẳng trạng thái: ?step=source|reading|form|preview|review · ?sample=clean|flawed
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button, Icon, InlineNote, Picker, Segmented, Toggle, toast } from "@vn/components/ui";
import { CERTS, CITIES, JLPT_SHORT, KEY_JOB_ID, SEED_CANDIDATES, SKILLS, VISAS, jobById, type CertId, type CityId, type Job, type SkillId, type VisaId } from "@vn/lib/data";
import { findJob, type PostStatus } from "@vn/lib/hr-state";
import { AICHI_MIN_WAGE, EMPTY_DRAFT, JD_CLEAN, JD_FLAWED, LURE_RE, QUESTION_TEMPLATES, parseJd, sampleParsed, type Draft, type DraftKey, type Parsed } from "@vn/lib/jd-samples";
import { takeHome } from "@vn/lib/pay";
import { fitOf, scoreMatch } from "@vn/lib/scoring";
import { shiftLabel } from "@vn/lib/labels";
import { urlParam, useApp } from "@vn/lib/store";

type Step = "source" | "reading" | "form" | "review";
type Lang = "en" | "ja";
type WL = "vi" | "en" | "ja";

/** Dự báo tính trên ~11 hồ sơ mẫu → nhân hệ số mẫu để ra số giống thật, luôn ghi "ước tính" (L6-R08). */
const FORECAST_FACTOR = 9;
/** Thời gian duyệt giả lập (L6-R09.b) — giây thật. */
const REVIEW_SECONDS = 10;

const REQUIRED: DraftKey[] = ["titleJa", "title", "titleEn", "city", "field", "hourly", "shift", "otHours", "dormMode", "jlptMin", "startWithinDays", "headcount"];
const isEmpty = (d: Draft, k: DraftKey) => {
  const v = d[k];
  return v === null || v === "" || (k === "dorm" && d.dormMode === "yes" && !v);
};
const missingOf = (d: Draft) => [...REQUIRED, ...(d.dormMode === "yes" ? (["dorm"] as DraftKey[]) : [])].filter((k) => isEmpty(d, k));

export function jobToDraft(j: Job): Draft {
  return {
    titleJa: j.titleJa, title: j.title, titleEn: j.titleEn, city: j.city, field: j.field, hourly: j.hourly, shift: j.shift, otHours: j.otHours,
    dormMode: j.dorm === null ? "no" : "yes", dorm: j.dorm, attendanceBonus: j.attendanceBonus, required: [...j.required], nice: [...j.nice],
    certs: [...j.certs], jlptMin: j.jlptMin, startWithinDays: j.startWithinDays, headcount: j.headcount, contractMonths: j.contractMonths ?? null,
    renewable: !!j.renewable, perks: [...j.perks], isNewPlant: !!j.isNewPlant, questions: j.questions ? structuredClone(j.questions) : [], notes: "",
  };
}

function toJob(d: Draft, id: string, company: { name: string; nameJa: string }, verified: boolean): Job {
  return {
    id, company: company.name, companyJa: company.nameJa, title: d.title || d.titleJa, titleEn: d.titleEn || d.titleJa, titleJa: d.titleJa,
    field: d.field ?? "mfg", city: d.city ?? "nagoya", hourly: d.hourly ?? 0, shift: d.shift ?? "day", otHours: d.otHours ?? 0,
    dorm: d.dormMode === "yes" ? (d.dorm ?? 0) : null, attendanceBonus: d.attendanceBonus ?? 0, required: d.required, nice: d.nice, certs: d.certs,
    jlptMin: d.jlptMin ?? 0, startWithinDays: d.startWithinDays ?? 30, headcount: d.headcount ?? 0, contractMonths: d.contractMonths ?? undefined,
    renewable: d.renewable, verified, isNewPlant: d.isNewPlant, perks: d.perks.filter(Boolean), questions: d.questions.length ? d.questions : undefined,
  };
}

/** Câu lôi kéo bằng quà trong tin (H03.8). */
function luresOf(d: Draft) {
  const out: { where: "notes" | "perks" | "title"; text: string }[] = [];
  d.notes.split("\n").map((x) => x.trim()).filter((x) => x && LURE_RE.test(x)).forEach((text) => out.push({ where: "notes", text }));
  d.perks.filter((x) => LURE_RE.test(x)).forEach((text) => out.push({ where: "perks", text }));
  [d.titleJa, d.title, d.titleEn].filter((x) => x && LURE_RE.test(x)).forEach((text) => out.push({ where: "title", text }));
  return out;
}

// ---------------------------------------------------------------------------

export function JobForm({ editId }: { editId?: string }) {
  const router = useRouter();
  const s = useApp();
  const lang: Lang = s.config.hrLang;
  const tx = (ja: string, en: string) => (lang === "ja" ? ja : en);
  const co = s.company;
  const verified = co?.status === "verified";
  const editJob = editId ? findJob(editId, s.customJobs) : undefined;

  const [step, setStep] = useState<Step>(editId ? "form" : "source");
  const [parsed, setParsed] = useState<Parsed>(() => (editJob ? { draft: jobToDraft(editJob), quotes: {}, flags: {} } : { draft: EMPTY_DRAFT, quotes: {}, flags: {} }));
  const [frozen, setFrozen] = useState(false); // ?step=reading: giữ nguyên màn đọc cho ảnh chụp
  const [panel, setPanel] = useState<"preview" | "forecast">("preview");
  const [savedId, setSavedId] = useState<string | null>(null);
  const idRef = useRef(editId ?? `job-${Date.now().toString(36)}`);
  const previewRef = useRef<HTMLDivElement>(null);

  // Trạng thái từ URL (Flow viewer)
  useEffect(() => {
    const sample = urlParam("sample") === "flawed" ? "flawed" : "clean";
    const st = urlParam("step");
    if (editId) {
      if (st === "preview") { setPanel("preview"); setTimeout(() => previewRef.current?.scrollIntoView({ block: "start" }), 300); }
      return;
    }
    if (st === "reading") { setFrozen(true); setStep("reading"); }
    else if (st === "form" || st === "preview") {
      setParsed(sampleParsed(sample));
      setStep("form");
      if (st === "preview") { setPanel("preview"); setTimeout(() => previewRef.current?.scrollIntoView({ block: "start" }), 300); }
    } else if (st === "review") {
      const p = sampleParsed("clean");
      const id = "job-demo-review";
      s.saveJob(toJob(p.draft, id, companyNames(), verified), "review");
      idRef.current = id;
      setParsed(p);
      setSavedId(id);
      setStep("review");
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const companyNames = () => {
    const key = jobById(KEY_JOB_ID)!;
    return co ? { name: co.name, nameJa: co.nameJa } : { name: key.company, nameJa: key.companyJa };
  };

  const startReading = (p: Parsed) => { setParsed(p); setFrozen(false); setStep("reading"); };

  if (editId && !editJob)
    return (
      <div className="card p-8 max-w-[640px]">
        <h1 className="t-h3">{tx("求人が見つかりません", "Job post not found")}</h1>
        <Link href="/hr/jobs" className="btn btn-md btn-secondary pressable mt-4">{tx("求人管理へ戻る", "Back to job posts")}</Link>
      </div>
    );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <Link href="/hr/jobs" className="t-sm text-muted inline-flex items-center gap-1 mb-2 hover:text-fg"><Icon name="arrow-left" size={16} />{tx("求人管理", "Job posts")}</Link>
          <h1 className="t-h2">{editId ? tx("求人を編集", "Edit job post") : tx("AIで求人を作成", "Post a job with AI")}</h1>
          <p className="text-muted mt-1">{editId ? `${editJob!.titleJa} · ${editJob!.titleEn}` : tx("求人票やJDを貼り付けるだけ。AIが項目を埋め、ベトナム語・英語に翻訳します。", "Paste a JD or 求人票. AI fills the form and translates it to Vietnamese and English.")}</p>
        </div>
        {!editId && <Stepper step={step} lang={lang} />}
      </div>

      {!verified && step !== "review" && (
        <div className="mb-5">
          <InlineNote icon="hourglass" tone="warn">
            <b>{tx("会社情報を確認中です。", "Your company is still being verified.")}</b>{" "}
            {tx("下書きの作成・保存はできますが、審査への提出は確認完了後になります。", "You can write and save drafts. Submitting for review unlocks once verification is done.")}{" "}
            <Link href="/hr/signup?view=status" className="font-semibold underline underline-offset-2">{tx("確認状況を見る", "See status")}</Link>
          </InlineNote>
        </div>
      )}

      {step === "source" && <SourceStep lang={lang} onRead={startReading} onManual={() => { setParsed({ draft: EMPTY_DRAFT, quotes: {}, flags: {} }); setStep("form"); }} onClone={(j) => { setParsed({ draft: { ...jobToDraft(j), headcount: null }, quotes: {}, flags: { headcount: { ja: "複製元の人数です。今回の募集人数を入力してください。", en: "Copied from the old post. Enter this post's headcount." } } }); setStep("form"); }} />}
      {step === "reading" && <ReadingStep lang={lang} frozen={frozen} onDone={() => setStep("form")} />}
      {step === "form" && (
        <FormStep
          lang={lang}
          parsed={parsed}
          setParsed={setParsed}
          panel={panel}
          setPanel={setPanel}
          previewRef={previewRef}
          verified={verified}
          company={companyNames()}
          editStatus={editId ? s.posts[editId]?.status : undefined}
          onSave={(status) => {
            const job = toJob(parsed.draft, idRef.current, companyNames(), verified);
            const keep = editId ? s.posts[editId]?.status : undefined;
            const st: PostStatus = status === "keep" ? keep ?? "draft" : status;
            s.saveJob(job, st);
            if (st === "review") { setSavedId(job.id); setStep("review"); window.scrollTo({ top: 0 }); }
            else { toast(st === "draft" ? tx("下書きを保存しました", "Draft saved") : tx("変更を保存しました", "Changes saved"), "check-circle"); router.push("/hr/jobs"); }
          }}
        />
      )}
      {step === "review" && savedId && <ReviewStep lang={lang} id={savedId} />}
    </div>
  );
}

// ---------------------------------------------------------------------------

function Stepper({ step, lang }: { step: Step; lang: Lang }) {
  const items: { k: Step; ja: string; en: string }[] = [
    { k: "source", ja: "取り込み", en: "Source" },
    { k: "reading", ja: "AI読み取り", en: "AI reads" },
    { k: "form", ja: "確認・修正", en: "Check & edit" },
    { k: "review", ja: "審査", en: "Review" },
  ];
  const at = items.findIndex((i) => i.k === step);
  return (
    <ol className="flex items-center gap-2 t-sm" aria-label={lang === "ja" ? "進捗" : "Progress"}>
      {items.map((i, n) => (
        <li key={i.k} className="flex items-center gap-2" aria-current={n === at ? "step" : undefined}>
          <span className={`grid size-6 place-items-center rounded-full tnum ${n < at ? "ink" : n === at ? "badge-solid" : "bg-subtle text-muted"}`}>{n < at ? <Icon name="check" size={14} /> : n + 1}</span>
          <span className={n === at ? "font-semibold" : "text-muted"}>{lang === "ja" ? i.ja : i.en}</span>
          {n < items.length - 1 && <span className="w-6 h-px bg-[var(--color-border-neutral-pale)]" aria-hidden />}
        </li>
      ))}
    </ol>
  );
}

// ---- Bước 1: nguồn (H03.1, H03.16) -----------------------------------------

function SourceStep({ lang, onRead, onManual, onClone }: { lang: Lang; onRead: (p: Parsed) => void; onManual: () => void; onClone: (j: Job) => void }) {
  const s = useApp();
  const tx = (ja: string, en: string) => (lang === "ja" ? ja : en);
  const [text, setText] = useState("");
  const [file, setFile] = useState<string | null>(null);
  const companyJobs = Object.values(s.posts).map((p) => findJob(p.jobId, s.customJobs)).filter((j): j is Job => !!j);

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <section className="card p-6 lg:row-span-2" aria-labelledby="src-paste">
        <div className="flex items-center gap-3 mb-1"><Icon name="magic-wand-01" /><h2 id="src-paste" className="t-h3">{tx("JDを貼り付ける", "Paste a job description")}</h2></div>
        <p className="t-sm text-muted mb-4">{tx("日本語の求人文をそのまま貼り付けてください。AIが項目を抽出します。", "Paste the Japanese job text as is. AI pulls out each field.")}</p>
        <label htmlFor="jd-text" className="sr-only">{tx("求人文", "Job text")}</label>
        <textarea id="jd-text" value={text} onChange={(e) => setText(e.target.value)} rows={12} placeholder={"【募集職種】…\n【勤務地】…\n【時給】…"}
          className="input !h-auto py-3 font-[family-name:var(--font-mono)] t-sm leading-relaxed" />
        <div className="flex flex-wrap gap-2 mt-3">
          <span className="t-sm text-muted self-center">{tx("サンプル:", "Samples:")}</span>
          <button type="button" className="btn btn-xs btn-secondary pressable" onClick={() => setText(JD_CLEAN)}>{tx("整ったJD", "Clean JD")}</button>
          <button type="button" className="btn btn-xs btn-secondary pressable" onClick={() => setText(JD_FLAWED)}>{tx("問題のあるJD", "JD with problems")}</button>
        </div>
        <Button className="mt-5" block size="lg" icon="stars-01" disabled={!text.trim()} onClick={() => onRead(parseJd(text))}>{tx("AIで読み取る", "Read with AI")}</Button>
      </section>

      <section className="card p-6" aria-labelledby="src-pdf">
        <div className="flex items-center gap-3 mb-1"><Icon name="file-check" /><h2 id="src-pdf" className="t-h3">{tx("求人票（PDF）をアップロード", "Upload a 求人票 (PDF)")}</h2></div>
        <p className="t-sm text-muted mb-4">{tx("ハローワーク様式の求人票に対応（デモではファイル内容は読み取らず、サンプル結果を表示します）。", "Hello Work job-form format (demo: the file isn't read, a sample result is shown).")}</p>
        <div className="flex flex-wrap items-center gap-3">
          <label className="btn btn-md btn-tertiary pressable cursor-pointer">
            <Icon name="image-plus" size={18} />{tx("ファイルを選択", "Choose file")}
            <input type="file" accept="application/pdf,image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFile(f.name); onRead(sampleParsed("clean")); } }} />
          </label>
          <button type="button" className="btn btn-md btn-flat pressable" onClick={() => { setFile("kyujinhyo_sample.pdf"); onRead(sampleParsed("clean")); }}>{tx("サンプルPDFで試す", "Try a sample PDF")}</button>
          {file && <span className="t-sm text-muted">{file}</span>}
        </div>
      </section>

      <section className="card p-6" aria-labelledby="src-clone">
        <div className="flex items-center gap-3 mb-1"><Icon name="refresh-ccw-01" /><h2 id="src-clone" className="t-h3">{tx("過去の求人を複製", "Duplicate a past post")}</h2></div>
        <p className="t-sm text-muted mb-3">{tx("条件をコピーして、人数だけ入れ直します。", "Copies the terms; you re-enter the headcount.")}</p>
        {companyJobs.length === 0 ? <p className="t-sm text-muted">{tx("複製できる求人はまだありません。", "No posts to duplicate yet.")}</p> : (
          <ul className="grid gap-1 -mx-2">
            {companyJobs.slice(0, 5).map((j) => (
              <li key={j.id}>
                <button type="button" onClick={() => onClone(j)} className="pressable w-full flex items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-pale">
                  <span className="flex-1 min-w-0"><span className="block font-medium truncate">{j.titleJa}</span><span className="t-sm text-muted">{CITIES[j.city].ja} · ¥{j.hourly.toLocaleString("ja-JP")}/{tx("時", "hr")}</span></span>
                  <Icon name="chevron-right-01" size={16} className="text-faint" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="hair-b my-4" />
        <button type="button" onClick={onManual} className="btn btn-md btn-flat pressable -ml-2"><Icon name="edit-02" size={18} />{tx("手入力で作成", "Enter manually")}</button>
      </section>
    </div>
  );
}

// ---- Bước 2: AI đọc (H03.2) ------------------------------------------------

function ReadingStep({ lang, frozen, onDone }: { lang: Lang; frozen: boolean; onDone: () => void }) {
  const tx = (ja: string, en: string) => (lang === "ja" ? ja : en);
  const steps = [
    { ja: "文書を読み取り中", en: "Reading the document", icon: "file-check" as const },
    { ja: "項目に分解（職種・時給・寮・スキル…）", en: "Splitting into fields (title, wage, dorm, skills…)", icon: "layout-grid-01" as const },
    { ja: "チェック（最低賃金・在留資格・勧誘表現）", en: "Checking (minimum wage, visas, inducements)", icon: "shield-tick" as const },
    { ja: "ベトナム語・英語に翻訳", en: "Translating to Vietnamese & English", icon: "translate" as const },
  ];
  const [at, setAt] = useState(frozen ? 2 : 0);
  useEffect(() => {
    if (frozen) return;
    if (at >= steps.length) { const t = setTimeout(onDone, 350); return () => clearTimeout(t); }
    const t = setTimeout(() => setAt((n) => n + 1), 700);
    return () => clearTimeout(t);
  }, [at, frozen]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="card p-6 md:p-8 max-w-[720px]" aria-live="polite">
      <p className="t-eyebrow mb-3">{tx("AI 読み取り · シミュレーション", "AI reading · simulated")}</p>
      <h2 className="t-h3 mb-6">{tx("求人内容を整理しています", "Organising your job post")}</h2>
      <ol className="grid gap-4">
        {steps.map((st, i) => {
          const done = i < at, now = i === at;
          return (
            <li key={st.en} className="flex items-center gap-4">
              <span className={`grid size-10 place-items-center rounded-full ${done ? "ink" : now ? "bg-brand-soft text-brand" : "bg-subtle text-faint"}`}>
                <Icon name={done ? "check" : st.icon} size={18} className={now ? "animate-pulse" : ""} />
              </span>
              <span className={done ? "" : now ? "font-semibold" : "text-muted"}>{tx(st.ja, st.en)}</span>
            </li>
          );
        })}
      </ol>
      <p className="t-sm text-muted mt-6">{tx("デモのため実際のAI・OCR・翻訳は使っていません。結果はサンプルです。", "Demo: no real AI, OCR or translation runs. Results are sample data.")}</p>
    </section>
  );
}

// ---- Bước 3: form + xem trước + dự báo + gửi --------------------------------

type SaveKind = "draft" | "review" | "keep";

function FormStep({ lang, parsed, setParsed, panel, setPanel, previewRef, verified, company, editStatus, onSave }: {
  lang: Lang; parsed: Parsed; setParsed: (fn: (p: Parsed) => Parsed) => void; panel: "preview" | "forecast"; setPanel: (p: "preview" | "forecast") => void;
  previewRef: React.RefObject<HTMLDivElement | null>; verified: boolean; company: { name: string; nameJa: string }; editStatus?: PostStatus; onSave: (k: SaveKind) => void;
}) {
  const s = useApp();
  const tx = (ja: string, en: string) => (lang === "ja" ? ja : en);
  const d = parsed.draft;
  const set = <K extends DraftKey>(k: K, v: Draft[K]) =>
    setParsed((p) => { const flags = { ...p.flags }; delete flags[k]; return { ...p, draft: { ...p.draft, [k]: v }, flags }; });
  const confirmFlag = (k: DraftKey) => setParsed((p) => { const flags = { ...p.flags }; delete flags[k]; return { ...p, flags }; });

  const missing = missingOf(d);
  const flagKeys = Object.keys(parsed.flags) as DraftKey[];
  const lures = luresOf(d);
  const lowWage = d.hourly !== null && d.hourly < AICHI_MIN_WAGE.yen;
  const job = useMemo(() => toJob(d, "preview", company, verified), [d, company, verified]);

  const blockers: string[] = [];
  if (missing.length) blockers.push(tx(`必須項目が ${missing.length} 件未入力です`, `${missing.length} required field${missing.length > 1 ? "s" : ""} empty`));
  if (flagKeys.length) blockers.push(tx(`要確認が ${flagKeys.length} 件残っています`, `${flagKeys.length} 要確認 flag${flagKeys.length > 1 ? "s" : ""} to resolve`));
  if (lures.length) blockers.push(tx("金品による勧誘表現が含まれています", "Contains a cash / gift inducement"));
  if (lowWage) blockers.push(tx(`時給が愛知県の最低賃金（¥${AICHI_MIN_WAGE.yen.toLocaleString("ja-JP")}）を下回っています`, `Hourly wage below Aichi minimum (¥${AICHI_MIN_WAGE.yen.toLocaleString("ja-JP")})`));
  if (!verified) blockers.push(tx("会社情報の確認が完了していません", "Company verification not finished"));

  const removeLure = (l: { where: string; text: string }) => {
    if (l.where === "notes") set("notes", d.notes.split("\n").filter((x) => x.trim() !== l.text).join("\n"));
    else if (l.where === "perks") set("perks", d.perks.filter((x) => x !== l.text));
  };

  const F = ({ k, label, children, req, hint }: { k: DraftKey; label: string; children: ReactNode; req?: boolean; hint?: ReactNode }) => {
    const empty = req && isEmpty(d, k);
    const flag = parsed.flags[k];
    const quote = parsed.quotes[k];
    return (
      <div className="field" data-id={`f-${k}`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="label">{label}{req && <span className="text-muted"> *</span>}</span>
          {empty && <span className="badge badge-dash">{tx("未入力", "Empty")}</span>}
          {flag && <span className="badge badge-solid">要確認</span>}
        </div>
        {children}
        {hint}
        {flag && (
          <div className="flex flex-wrap items-start gap-3 rounded-xl border border-dashed border-line-strong p-3 t-sm">
            <Icon name="alert-triangle" size={16} className="mt-0.5" />
            <span className="flex-1 min-w-[180px]">{tx(flag.ja, flag.en)}</span>
            <button type="button" className="btn btn-xs btn-secondary pressable" onClick={() => confirmFlag(k)}>{tx("この内容で確認済み", "Confirm as is")}</button>
          </div>
        )}
        {quote && <p className="t-sm text-muted flex gap-1.5"><Icon name="file-check" size={14} className="mt-0.5 shrink-0" /><span>{tx("原文", "Source")}: 「{quote}」</span></p>}
      </div>
    );
  };
  const num = (k: DraftKey, v: number | null, unit?: string) => (
    <div className="relative">
      <input id={`in-${k}`} type="number" inputMode="numeric" min={0} className={`input tnum ${unit ? "!pr-16" : ""}`} value={v ?? ""} onChange={(e) => set(k, (e.target.value === "" ? null : Number(e.target.value)) as never)} />
      {unit && <span className="absolute right-4 top-1/2 -translate-y-1/2 t-sm text-muted">{unit}</span>}
    </div>
  );
  const chips = <T extends string>(all: Record<T, { ja: string; en: string }>, val: T[], key: DraftKey) => (
    <div className="flex flex-wrap gap-2">
      {(Object.keys(all) as T[]).map((id) => {
        const on = val.includes(id);
        return <button key={id} type="button" className="chip pressable !h-9 t-sm" aria-pressed={on} onClick={() => set(key, (on ? val.filter((x) => x !== id) : [...val, id]) as never)}>{tx(all[id].ja, all[id].en)}</button>;
      })}
    </div>
  );

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_400px] gap-6 items-start">
      <div className="grid gap-5 min-w-0">
        {(missing.length > 0 || flagKeys.length > 0) && (
          <InlineNote icon="info-circle">
            {tx(`AIが読み取れなかった項目が ${missing.length} 件、確認が必要な項目が ${flagKeys.length} 件あります。印の付いた欄を確認してください。`, `AI couldn't find ${missing.length} field${missing.length === 1 ? "" : "s"} and flagged ${flagKeys.length} for checking. Look for the marked fields.`)}
          </InlineNote>
        )}

        {lures.length > 0 && (
          <section className="card p-5 border-2 border-[var(--color-border-neutral-solid)]" role="alert" data-id="lure-flag">
            <div className="flex items-center gap-2 mb-2"><Icon name="alert-circle" /><h2 className="font-semibold">{tx("金品による勧誘表現が見つかりました", "Cash / gift inducement found")}</h2></div>
            <p className="t-sm text-muted mb-3">{tx("2025年4月1日施行の改正職業安定法施行規則により、求職者への金銭・物品の提供による勧誘は禁止されています。削除するまで審査に提出できません。", "Since 1 April 2025, Japanese rules ban attracting job seekers with money or gifts. You can't submit for review until it's removed.")}</p>
            <ul className="grid gap-2">
              {lures.map((l) => (
                <li key={l.text} className="flex flex-wrap items-center gap-3 well px-3 py-2">
                  <span className="flex-1 min-w-[200px] t-sm">「{l.text}」</span>
                  {l.where !== "title" && <button type="button" className="btn btn-xs btn-danger pressable" onClick={() => removeLure(l)}>{tx("この文を削除", "Remove sentence")}</button>}
                </li>
              ))}
            </ul>
            <p className="t-sm mt-3">{tx("採用者へKINTRA Plusを贈りたい場合は、掲載後に「上位表示」設定の「Plusを贈る」をオンにしてください。求職者には採用決定後にのみ表示されます。", "To gift KINTRA Plus to hires, turn on \"Gift Plus\" in the boost settings after posting. Workers only see it after they're hired.")}</p>
          </section>
        )}

        <section className="card p-5 md:p-6 grid gap-5" aria-labelledby="sec-basic">
          <h2 id="sec-basic" className="t-h3">{tx("基本情報", "Basics")}</h2>
          <F k="titleJa" label={tx("職種名（日本語）", "Job title (Japanese)")} req><input className="input" value={d.titleJa} onChange={(e) => set("titleJa", e.target.value)} /></F>
          <div className="grid md:grid-cols-2 gap-4">
            <F k="title" label={tx("職種名（ベトナム語・AI翻訳）", "Title (Vietnamese · AI translation)")} req><input className="input" lang="vi" value={d.title} onChange={(e) => set("title", e.target.value)} /></F>
            <F k="titleEn" label={tx("職種名（英語・AI翻訳）", "Title (English · AI translation)")} req><input className="input" lang="en" value={d.titleEn} onChange={(e) => set("titleEn", e.target.value)} /></F>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <F k="city" label={tx("勤務地（市）", "Work location (city)")} req>
              <Picker id="in-city" label={tx("勤務地", "City")} value={d.city ?? ""} onChange={(v: CityId) => set("city", v)} searchable
                options={(Object.keys(CITIES) as CityId[]).map((c) => ({ value: c, label: lang === "ja" ? CITIES[c].ja : CITIES[c].vi, sub: lang === "ja" ? CITIES[c].vi : CITIES[c].ja }))} />
            </F>
            <F k="field" label={tx("業種", "Industry")} req hint={<p className="t-sm text-muted">{tx("業種によって受け入れ可能な在留資格が決まります。", "The industry decides which residence statuses can apply.")}</p>}>
              <Segmented label={tx("業種", "Industry")} value={d.field ?? ("" as never)} onChange={(v) => set("field", v)} options={[{ value: "mfg", label: tx("工業製品製造", "Industrial mfg.") }, { value: "food", label: tx("飲食料品製造", "Food mfg.") }]} />
            </F>
          </div>
          <label className="flex items-center justify-between gap-4"><span><span className="font-medium">{tx("新設工場", "New plant")}</span><span className="block t-sm text-muted">{tx("求職者に「新しい工場」と表示", "Shown to workers as a new plant")}</span></span><Toggle checked={d.isNewPlant} onChange={(v) => set("isNewPlant", v)} label={tx("新設工場", "New plant")} /></label>
        </section>

        <section className="card p-5 md:p-6 grid gap-5" aria-labelledby="sec-pay">
          <h2 id="sec-pay" className="t-h3">{tx("給与・勤務", "Pay & hours")}</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <F k="hourly" label={tx("時給", "Hourly wage")} req hint={lowWage ? (
              <p className="t-sm font-medium flex gap-1.5" role="alert"><Icon name="alert-triangle" size={16} />{tx(`愛知県の最低賃金 ¥${AICHI_MIN_WAGE.yen.toLocaleString("ja-JP")}（${AICHI_MIN_WAGE.from} 改定・サンプル値）を下回っています。`, `Below Aichi minimum wage ¥${AICHI_MIN_WAGE.yen.toLocaleString("ja-JP")} (revised ${AICHI_MIN_WAGE.from}, sample value).`)}</p>
            ) : undefined}>{num("hourly", d.hourly, tx("円/時", "¥/hr"))}</F>
            <F k="shift" label={tx("勤務形態", "Shift")} req>
              <Segmented label={tx("勤務形態", "Shift")} value={d.shift ?? ("" as never)} onChange={(v) => set("shift", v)} options={(["day", "rotating", "night"] as const).map((x) => ({ value: x, label: shiftLabel(x, lang) }))} />
            </F>
            <F k="otHours" label={tx("月平均残業", "Avg. monthly overtime")} req>{num("otHours", d.otHours, tx("時間", "hrs"))}</F>
            <F k="attendanceBonus" label={tx("皆勤手当", "Attendance bonus")}>{num("attendanceBonus", d.attendanceBonus, tx("円/月", "¥/mo"))}</F>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <F k="dormMode" label={tx("寮", "Dormitory")} req>
              <Segmented label={tx("寮", "Dormitory")} value={d.dormMode ?? ("" as never)} onChange={(v) => set("dormMode", v)} options={[{ value: "yes", label: tx("あり", "Yes") }, { value: "no", label: tx("なし", "No") }]} />
            </F>
            {d.dormMode === "yes" && <F k="dorm" label={tx("寮費", "Dorm fee")} req>{num("dorm", d.dorm, tx("円/月", "¥/mo"))}</F>}
          </div>
        </section>

        <section className="card p-5 md:p-6 grid gap-5" aria-labelledby="sec-req">
          <h2 id="sec-req" className="t-h3">{tx("応募条件", "Requirements")}</h2>
          <F k="required" label={tx("必須スキル", "Required skills")}>{chips<SkillId>(SKILLS, d.required, "required")}</F>
          <F k="nice" label={tx("歓迎スキル", "Nice-to-have skills")}>{chips<SkillId>(SKILLS, d.nice, "nice")}</F>
          <F k="certs" label={tx("必要資格", "Required certificates")}>{chips<CertId>(CERTS, d.certs, "certs")}</F>
          <F k="jlptMin" label={tx("日本語（最低）", "Japanese (minimum)")} req>
            <Segmented label="JLPT" value={d.jlptMin ?? (-1 as number)} onChange={(v) => set("jlptMin", v)} options={JLPT_SHORT.map((l, i) => ({ value: i, label: i === 0 ? tx("不問", "None") : l }))} />
          </F>
          <div className="grid md:grid-cols-3 gap-4">
            <F k="startWithinDays" label={tx("入社時期", "Start within")} req>{num("startWithinDays", d.startWithinDays, tx("日以内", "days"))}</F>
            <F k="headcount" label={tx("募集人数", "Headcount")} req>{num("headcount", d.headcount, tx("名", "people"))}</F>
            <F k="contractMonths" label={tx("契約期間（有期）", "Fixed-term contract")}>{num("contractMonths", d.contractMonths, tx("ヶ月", "months"))}</F>
          </div>
          <label className="flex items-center justify-between gap-4"><span className="font-medium">{tx("契約更新あり", "Renewable contract")}</span><Toggle checked={d.renewable} onChange={(v) => set("renewable", v)} label={tx("契約更新あり", "Renewable contract")} /></label>
        </section>

        <VisaSection lang={lang} field={d.field} />

        <section className="card p-5 md:p-6 grid gap-5" aria-labelledby="sec-perks">
          <h2 id="sec-perks" className="t-h3">{tx("福利厚生・その他", "Perks & other notes")}</h2>
          <F k="perks" label={tx("福利厚生（1行に1つ・ベトナム語で表示）", "Perks (one per line, shown in Vietnamese)")}>
            <textarea className="input !h-auto py-3" rows={3} value={d.perks.join("\n")} onChange={(e) => set("perks", e.target.value.split("\n"))} />
          </F>
          <F k="notes" label={tx("その他の記載（原文から残った文）", "Other text (left over from the source)")}>
            <textarea className="input !h-auto py-3" rows={3} value={d.notes} onChange={(e) => set("notes", e.target.value)} />
          </F>
        </section>

        <QuestionsSection lang={lang} d={d} set={set} />
      </div>

      <aside className="grid gap-4 lg:sticky lg:top-20" aria-label={tx("プレビューと提出", "Preview and submit")}>
        <div ref={previewRef} className="scroll-mt-24">
          <div className="w-full mb-3"><Segmented label={tx("表示", "View")} value={panel} onChange={setPanel} options={[{ value: "preview", label: tx("求職者の見え方", "Worker preview") }, { value: "forecast", label: tx("応募者予測", "Applicant forecast") }]} /></div>
          {panel === "preview" ? <WorkerPreview job={job} d={d} lang={lang} verified={verified} /> : <Forecast lang={lang} d={d} job={job} setParsed={setParsed} />}
        </div>
        <SubmitBox lang={lang} blockers={blockers} editStatus={editStatus} onSave={onSave} />
      </aside>
    </div>
  );
}

// ---- Visa theo ngành (H03.7) -----------------------------------------------

function VisaSection({ lang, field }: { lang: Lang; field: Draft["field"] }) {
  const tx = (ja: string, en: string) => (lang === "ja" ? ja : en);
  const rows = (Object.keys(VISAS) as VisaId[]).map((id) => {
    const v = VISAS[id];
    if (v.block) return { id, v, ok: false, why: id === "engineer" ? tx("技術・人文知識・国際業務では製造ラインの作業に従事できません。", "Engineer/Specialist status doesn't permit factory-line work.") : tx("技能実習生は自由に転職できません。特定技能への移行が先に必要です。", "Technical interns can't freely switch employers; they must move to SSW first.") };
    if (v.weeklyHourCap) return { id, v, ok: false, why: tx(`留学生の就労は週${v.weeklyHourCap}時間まで（資格外活動許可）。フルタイム求人には応募できません。`, `Students may work up to ${v.weeklyHourCap} hrs/week. Full-time posts can't accept them.`) };
    if (v.fields === "any") return { id, v, ok: true, why: tx("就労制限なし", "No work restriction") };
    if (!field) return { id, v, ok: false, why: tx("業種を選ぶと判定します", "Pick an industry to decide") };
    return v.fields.includes(field) ? { id, v, ok: true, why: tx("この業種で就労可", "Allowed for this industry") } : { id, v, ok: false, why: tx("業種が異なるため対象外", "Different industry, not eligible") };
  });
  return (
    <section className="card p-5 md:p-6" aria-labelledby="sec-visa" data-id="visa-list">
      <h2 id="sec-visa" className="t-h3">{tx("受け入れ可能な在留資格", "Residence statuses accepted")}</h2>
      <p className="t-sm text-muted mt-1 mb-4">{tx("業種から自動判定。法令外の在留資格は追加できません。対象外の方には求人が表示されません。", "Set automatically from the industry. You can't add statuses outside the law. Ineligible workers won't see this post.")}</p>
      <ul className="grid gap-2">
        {rows.map((r) => (
          <li key={r.id} className={`flex items-start gap-3 rounded-xl px-3 py-2.5 ${r.ok ? "well" : "border border-dashed border-line"}`}>
            <Icon name={r.ok ? "check-circle" : "lock-01"} size={18} className={`mt-0.5 ${r.ok ? "" : "text-muted"}`} />
            <span className="flex-1 min-w-0">
              <span className={`block font-medium ${r.ok ? "" : "text-muted"}`}>{lang === "ja" ? r.v.ja : r.v.en}</span>
              <span className="t-sm text-muted">{r.why}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---- Câu hỏi thêm (H03.12) -------------------------------------------------

function QuestionsSection({ lang, d, set }: { lang: Lang; d: Draft; set: <K extends DraftKey>(k: K, v: Draft[K]) => void }) {
  const tx = (ja: string, en: string) => (lang === "ja" ? ja : en);
  const unused = QUESTION_TEMPLATES.filter((q) => !d.questions.some((x) => x.id === q.id));
  return (
    <section className="card p-5 md:p-6" aria-labelledby="sec-q">
      <h2 id="sec-q" className="t-h3">{tx("応募時の追加質問", "Extra questions for applicants")}</h2>
      <p className="t-sm text-muted mt-1 mb-4">{tx("選択式の短い質問。回答は候補者詳細に表示されます（求職者にはベトナム語で表示）。", "Short multiple-choice questions. Answers show on the candidate page (workers see them in Vietnamese).")}</p>
      {d.questions.length === 0 && <p className="t-sm text-muted mb-3">{tx("追加質問はありません。", "No extra questions.")}</p>}
      <ul className="grid gap-2 mb-3">
        {d.questions.map((q) => (
          <li key={q.id} className="well px-4 py-3 flex items-start gap-3">
            <span className="flex-1 min-w-0"><span className="block font-medium">{lang === "ja" ? q.ja : q.en}</span><span className="t-sm text-muted">{q.options.map((o) => (lang === "ja" ? o.ja : o.en)).join(" / ")} · {tx("推奨回答", "suggested")}: {lang === "ja" ? q.options[0].ja : q.options[0].en}</span></span>
            <button type="button" className="icon-btn sm pressable" aria-label={tx("削除", "Remove")} onClick={() => set("questions", d.questions.filter((x) => x.id !== q.id))}><Icon name="x-medium" size={16} /></button>
          </li>
        ))}
      </ul>
      {unused.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {unused.map((q) => <button key={q.id} type="button" className="btn btn-xs btn-secondary pressable" onClick={() => set("questions", [...d.questions, q])}><Icon name="plus" size={14} />{lang === "ja" ? q.ja : q.en}</button>)}
        </div>
      )}
    </section>
  );
}

// ---- Xem trước như người lao động thấy (H03.9) -------------------------------

const PV: Record<WL, Record<string, string>> = {
  vi: { est: "ước tính", net: "Thực nhận/tháng", gross: "Tổng trước khấu trừ", shift: "Ca", ot: "Tăng ca", dorm: "Ký túc xá", noDorm: "Không có ký túc xá", skills: "Kỹ năng", jp: "Tiếng Nhật", visa: "Visa nhận", verified: "KINTRA đã xác minh", pending: "Đang xác minh", hrs: "giờ/tháng", month: "tháng", none: "Không yêu cầu", base: "Lương cơ bản", otL: "Tăng ca", night: "Phụ cấp ca đêm", si: "Bảo hiểm xã hội", tax: "Thuế thu nhập", resident: "Thuế cư trú", dormL: "Ký túc xá", util: "Điện nước", start: "Bắt đầu trong", days: "ngày", newPlant: "Nhà máy mới", bonus: "Thưởng chuyên cần" },
  en: { est: "estimate", net: "Take-home/month", gross: "Gross before deductions", shift: "Shift", ot: "Overtime", dorm: "Dorm", noDorm: "No dorm", skills: "Skills", jp: "Japanese", visa: "Visas accepted", verified: "Verified by KINTRA", pending: "Verification pending", hrs: "hrs/month", month: "month", none: "Not required", base: "Base pay", otL: "Overtime", night: "Night-shift allowance", si: "Social insurance", tax: "Income tax", resident: "Resident tax", dormL: "Dormitory", util: "Utilities", start: "Start within", days: "days", newPlant: "New plant", bonus: "Attendance bonus" },
  ja: { est: "試算", net: "手取り/月", gross: "控除前の総支給", shift: "勤務", ot: "残業", dorm: "寮", noDorm: "寮なし", skills: "スキル", jp: "日本語", visa: "対象の在留資格", verified: "KINTRA確認済み", pending: "確認中", hrs: "時間/月", month: "月", none: "不問", base: "基本給", otL: "残業手当", night: "深夜手当", si: "社会保険料", tax: "所得税", resident: "住民税", dormL: "寮費", util: "水道光熱費", start: "入社時期", days: "日以内", newPlant: "新設工場", bonus: "皆勤手当" },
};
const LINE_KEY: Record<string, string> = { base: "base", ot: "otL", night: "night", si: "si", tax: "tax", resident: "resident", dorm: "dormL", util: "util" };

function WorkerPreview({ job, d, lang, verified }: { job: Job; d: Draft; lang: Lang; verified: boolean }) {
  const [wl, setWl] = useState<WL>("vi");
  const p = PV[wl];
  const usesDorm = d.dormMode === "yes";
  const th = takeHome(job, usesDorm);
  const yen = (n: number) => `¥${Math.round(n).toLocaleString("ja-JP")}`;
  const title = wl === "ja" ? job.titleJa : wl === "en" ? job.titleEn : job.title;
  const visas = (Object.keys(VISAS) as VisaId[]).filter((id) => { const v = VISAS[id]; return !v.block && !v.weeklyHourCap && (v.fields === "any" || v.fields.includes(job.field)); });
  const ready = d.hourly !== null && d.city !== null;
  return (
    <section className="card overflow-hidden" aria-label={lang === "ja" ? "求職者の見え方" : "Worker preview"} data-id="worker-preview">
      <div className="flex items-center justify-between gap-3 px-4 pt-4">
        <span className="t-sm text-muted">{lang === "ja" ? "表示言語" : "Worker language"}</span>
        <div className="w-[180px]"><Segmented size="sm" label="Preview language" value={wl} onChange={setWl} options={[{ value: "vi", label: "VI" }, { value: "en", label: "EN" }, { value: "ja", label: "日本語" }]} /></div>
      </div>
      <div className="p-4 grid gap-3" lang={wl}>
        <div className="rounded-[20px] ink p-5">
          <p className="t-sm muted-ink">{wl === "ja" ? job.companyJa : job.company}</p>
          <p className="t-sm muted-ink flex items-center gap-1"><Icon name={verified ? "check-verified" : "hourglass"} size={14} />{verified ? p.verified : p.pending}{job.isNewPlant && ` · ${p.newPlant}`}</p>
          <h3 className="t-h3 mt-2">{title || "—"}</h3>
          <p className="text-[clamp(28px,3vw,36px)] font-semibold tnum mt-2 leading-none">{ready ? yen(th.net) : "—"}</p>
          <p className="t-sm muted-ink mt-1">{p.net} · {p.est}</p>
        </div>
        <dl className="grid grid-cols-2 gap-2 t-sm">
          <div className="well p-3"><dt className="text-muted">{p.shift}</dt><dd className="font-medium">{d.shift ? shiftLabel(d.shift, wl) : "—"}</dd></div>
          <div className="well p-3"><dt className="text-muted">{p.ot}</dt><dd className="font-medium tnum">~{job.otHours} {p.hrs}</dd></div>
          <div className="well p-3"><dt className="text-muted">{p.dorm}</dt><dd className="font-medium tnum">{usesDorm ? `${yen(job.dorm ?? 0)}/${p.month}` : p.noDorm}</dd></div>
          <div className="well p-3"><dt className="text-muted">{p.jp}</dt><dd className="font-medium">{job.jlptMin ? JLPT_SHORT[job.jlptMin] : p.none}</dd></div>
          <div className="well p-3"><dt className="text-muted">{p.start}</dt><dd className="font-medium tnum">{job.startWithinDays} {p.days}</dd></div>
          <div className="well p-3"><dt className="text-muted">{p.bonus}</dt><dd className="font-medium tnum">{yen(job.attendanceBonus)}</dd></div>
        </dl>
        {ready && (
          <div className="t-sm">
            <p className="font-medium mb-1">{p.gross}: <span className="tnum">{yen(th.gross)}</span> <span className="text-muted">({p.est})</span></p>
            <ul className="grid gap-0.5">
              {[...th.earnings.map((l) => ({ ...l, sign: "+" })), ...th.deductions.map((l) => ({ ...l, sign: "−" }))].map((l) => (
                <li key={l.key} className="flex justify-between gap-3"><span className="text-muted">{p[LINE_KEY[l.key]] ?? l.key}</span><span className="tnum">{l.sign}{yen(l.amount)}</span></li>
              ))}
            </ul>
          </div>
        )}
        <div className="t-sm">
          <p className="text-muted mb-1">{p.skills}</p>
          <div className="flex flex-wrap gap-1.5">
            {job.required.map((k) => <span key={k} className="badge badge-md bg-brand-soft text-brand">{SKILLS[k][wl]}</span>)}
            {job.nice.map((k) => <span key={k} className="badge badge-md">{SKILLS[k][wl]}</span>)}
            {job.certs.map((k) => <span key={k} className="badge badge-md badge-outline">{CERTS[k][wl]}</span>)}
            {job.required.length + job.nice.length + job.certs.length === 0 && <span className="text-muted">{p.none}</span>}
          </div>
        </div>
        <div className="t-sm"><p className="text-muted mb-1">{p.visa}</p><p>{visas.map((v) => VISAS[v][wl]).join(" · ")}</p></div>
      </div>
    </section>
  );
}

// ---- Dự báo số ứng viên (H03.10) -------------------------------------------

function Forecast({ lang, d, job, setParsed }: { lang: Lang; d: Draft; job: Job; setParsed: (fn: (p: Parsed) => Parsed) => void }) {
  const s = useApp();
  const tx = (ja: string, en: string) => (lang === "ja" ? ja : en);
  const count = (j: Job) => {
    let great = 0, possible = 0;
    for (const c of SEED_CANDIDATES) {
      const m = scoreMatch(c.profile, j, s.config.weights);
      if (!m.gate.pass) continue;
      const f = fitOf(m, s.config.threshold);
      if (f === "great") great++; else if (f === "possible") possible++;
    }
    return { great: great * FORECAST_FACTOR, possible: possible * FORECAST_FACTOR };
  };
  const base = count(job);
  const tries: { label: string; patch: Partial<Draft> }[] = [];
  if (d.jlptMin && d.jlptMin > 0) tries.push({ label: tx(`日本語を ${JLPT_SHORT[d.jlptMin]} → ${d.jlptMin - 1 ? JLPT_SHORT[d.jlptMin - 1] : "不問"} に下げる`, `Lower Japanese ${JLPT_SHORT[d.jlptMin]} → ${d.jlptMin - 1 ? JLPT_SHORT[d.jlptMin - 1] : "none"}`), patch: { jlptMin: d.jlptMin - 1 } });
  if (d.certs.length) tries.push({ label: tx("資格なしでも経験年数があれば可にする", "Accept experience without the certificate"), patch: { certs: [] } });
  if (d.dormMode === "no") tries.push({ label: tx("寮を用意する（月¥20,000）", "Offer a dorm (¥20,000/mo)"), patch: { dormMode: "yes", dorm: 20000 } });
  if (d.required.length) tries.push({ label: tx("必須スキルを歓迎に変更", "Make required skills nice-to-have"), patch: { required: [], nice: [...new Set([...d.nice, ...d.required])] } });
  if (d.startWithinDays !== null && d.startWithinDays < 60) tries.push({ label: tx(`入社時期を ${d.startWithinDays + 30} 日以内に延ばす`, `Extend start to within ${d.startWithinDays + 30} days`), patch: { startWithinDays: d.startWithinDays + 30 } });
  const tips = tries
    .map((t) => ({ ...t, gain: count(toJob({ ...d, ...t.patch }, "x", { name: job.company, nameJa: job.companyJa }, true)).great - base.great }))
    .filter((t) => t.gain > 0)
    .sort((a, b) => b.gain - a.gain)
    .slice(0, 3);
  const low = base.great < (d.headcount ?? 0);
  return (
    <section className="card p-5" aria-label={tx("応募者予測", "Applicant forecast")} data-id="forecast">
      <p className="t-sm text-muted">{tx("半径30km・現在の登録者から（試算）", "Within 30 km, from current members (estimate)")}</p>
      <div className="grid grid-cols-2 gap-3 mt-3">
        <div className="well p-4"><p className="t-sm text-muted">{tx("高い適合", "Great fit")}</p><p className="t-h2 tnum">{base.great}</p><p className="t-sm text-muted">{tx("名 · 試算", "people · estimate")}</p></div>
        <div className="well p-4"><p className="t-sm text-muted">{tx("適合の可能性", "Possible fit")}</p><p className="t-h2 tnum">{base.possible}</p><p className="t-sm text-muted">{tx("名 · 試算", "people · estimate")}</p></div>
      </div>
      {low && tips.length > 0 && (
        <div className="mt-4">
          <p className="font-medium mb-2">{tx("条件を少し緩めると", "Loosen a little to reach more people")}</p>
          <ul className="grid gap-2">
            {tips.map((t) => (
              <li key={t.label}>
                <button type="button" className="pressable w-full text-left flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 hover:bg-pale" onClick={() => setParsed((p) => ({ ...p, draft: { ...p.draft, ...t.patch } }))}>
                  <span className="flex-1 t-sm">{t.label}</span>
                  <span className="badge badge-md bg-brand-soft text-brand tnum">+{t.gain} {tx("名", "")}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {!low && <p className="t-sm mt-4 flex gap-2"><Icon name="check-circle" size={16} />{tx("募集人数に対して十分な候補者が見込めます（試算）。", "Enough likely candidates for the headcount (estimate).")}</p>}
      <p className="t-sm text-muted mt-4">{tx(`デモ用サンプル候補者を同じスコアで採点し、×${FORECAST_FACTOR} で換算した試算値です。`, `Demo sample candidates scored the same way, scaled ×${FORECAST_FACTOR}. An estimate.`)}</p>
    </section>
  );
}

// ---- Gửi duyệt (H03.13) ----------------------------------------------------

function SubmitBox({ lang, blockers, editStatus, onSave }: { lang: Lang; blockers: string[]; editStatus?: PostStatus; onSave: (k: SaveKind) => void }) {
  const tx = (ja: string, en: string) => (lang === "ja" ? ja : en);
  const live = editStatus && editStatus !== "draft";
  return (
    <section className="card p-5" aria-label={tx("提出", "Submit")} data-id="submit-box">
      {blockers.length > 0 ? (
        <>
          <p className="font-medium flex items-center gap-2"><Icon name="lock-01" size={18} />{tx("まだ審査に提出できません", "Not ready for review yet")}</p>
          <ul className="mt-2 grid gap-1 t-sm text-muted list-disc pl-5">{blockers.map((b) => <li key={b}>{b}</li>)}</ul>
        </>
      ) : (
        <p className="font-medium flex items-center gap-2"><Icon name="check-circle" size={18} />{tx("審査に提出できます", "Ready to submit for review")}</p>
      )}
      <div className="grid gap-2 mt-4">
        {live ? (
          <Button block size="lg" disabled={blockers.length > 0} onClick={() => onSave("keep")}>{tx("変更を保存（すぐ反映）", "Save changes (applies now)")}</Button>
        ) : (
          <Button block size="lg" iconRight="arrow-right" disabled={blockers.length > 0} onClick={() => onSave("review")}>{tx("審査に提出", "Submit for review")}</Button>
        )}
        {!live && <Button block size="lg" variant="secondary" onClick={() => onSave("draft")}>{tx("下書き保存", "Save draft")}</Button>}
      </div>
      <p className="t-sm text-muted mt-3">{tx("下書きは未入力・要確認があっても保存できます。", "Drafts save even with empty or flagged fields.")}</p>
    </section>
  );
}

// ---- Bước 4: chờ duyệt (H03.14) --------------------------------------------

function ReviewStep({ lang, id }: { lang: Lang; id: string }) {
  const s = useApp();
  const tx = (ja: string, en: string) => (lang === "ja" ? ja : en);
  const post = s.posts[id];
  const job = findJob(id, s.customJobs);
  const open = post?.status === "open";
  const [left, setLeft] = useState(REVIEW_SECONDS);
  useEffect(() => {
    if (open) return;
    if (left <= 0) { s.setPostStatus(id, "open"); return; }
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left, open]); // eslint-disable-line react-hooks/exhaustive-deps
  const checks = [
    { ja: "最低賃金・給与表示の正確さ", en: "Minimum wage and pay accuracy" },
    { ja: "業種と在留資格の整合", en: "Industry matches accepted residence statuses" },
    { ja: "金品による勧誘表現がないこと", en: "No cash / gift inducements" },
    { ja: "勤務条件（時間・寮・契約）の明記", en: "Working conditions stated (hours, dorm, contract)" },
  ];
  return (
    <section className="card p-6 md:p-8 max-w-[760px]" aria-live="polite" data-id="review-status">
      <span className={`badge badge-md ${open ? "badge-solid" : "badge-outline"}`}><Icon name={open ? "check-verified" : "hourglass"} size={14} />{open ? tx("掲載中", "Live") : tx("審査中", "In review")}</span>
      <h2 className="t-h2 mt-3">{open ? tx("求人を掲載しました", "Your job post is live") : tx("KINTRAが審査しています", "KINTRA is reviewing your post")}</h2>
      {job && <p className="text-muted mt-1">{job.titleJa} · {CITIES[job.city].ja} · {tx(`${job.headcount}名`, `${job.headcount} openings`)}</p>}
      {!open && (
        <>
          <p className="mt-5 font-medium">{tx("確認する項目", "What we check")}</p>
          <ul className="mt-2 grid gap-2">{checks.map((c) => <li key={c.en} className="flex gap-3"><Icon name="shield-tick" size={18} />{tx(c.ja, c.en)}</li>)}</ul>
          <p className="t-sm text-muted mt-5">{tx(`通常1営業日以内。シミュレーション：約${left}秒後に掲載されます。`, `Usually within 1 business day. Simulated: goes live in about ${left}s.`)}</p>
          <Button className="mt-4" variant="secondary" onClick={() => s.setPostStatus(id, "open")}>{tx("審査を完了する（デモ）", "Finish review (demo)")}</Button>
        </>
      )}
      {open && (
        <>
          <p className="mt-4">{tx("在留資格の条件を満たす求職者の求人一覧に表示されています。適合度は他の求人と同じ基準で計算されます。", "It now shows in the job list of workers whose residence status fits, with fit levels scored like every other post.")}</p>
          <div className="flex flex-wrap gap-2 mt-5">
            <Link href="/hr/jobs" className="btn btn-md btn-primary pressable">{tx("求人管理へ", "Go to job posts")}<Icon name="arrow-right" size={18} /></Link>
            <Link href={`/hr/jobs/${id}/edit`} className="btn btn-md btn-secondary pressable"><Icon name="edit-02" size={18} />{tx("編集", "Edit")}</Link>
          </div>
        </>
      )}
    </section>
  );
}
