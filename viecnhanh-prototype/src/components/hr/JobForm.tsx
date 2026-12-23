"use client";
// H03 · Đăng tin bằng AI — docs/prd/L6-hr-dang-tin.md (§5.2–5.3, §6 H03) · luật chung LC-01, LC-04, LC-09, LC-12.
// /hr/jobs/new (tạo) · /hr/jobs/[id]/edit (sửa). Mở thẳng trạng thái: ?step=source|reading|form|preview|review · ?sample=clean|flawed
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { IconButton, ButtonLink, Button, Icon, InlineNote, Picker, Segmented, Toggle, toast, Chip, Surface, Badge, PostStatusBadge, EmptyState, Step, Stepper, stepAt } from "@vn/components/ui";
import { JobSummaryCard } from "@vn/components/JobSummaryCard";
import { UiScope } from "@vn/components/UiScope";
import { Field, FilePicker, Input, NumberInput, Textarea, type FieldProps } from "@vn/components/Field";
import { CERTS, CITIES, JLPT_SHORT, KEY_JOB_ID, SEED_CANDIDATES, SKILLS, VISAS, jobById, type CertId, type CityId, type Job, type SkillId, type VisaId } from "@vn/lib/data";
import { REVIEW_MS, findJob, type PostStatus } from "@vn/lib/hr-state";
import { AICHI_MIN_WAGE, EMPTY_DRAFT, JD_CLEAN, JD_FLAWED, LURE_RE, QUESTION_TEMPLATES, parseJd, sampleParsed, type Draft, type DraftKey, type Parsed } from "@vn/lib/jd-samples";
import { takeHome, yen } from "@vn/lib/pay";
import { fitOf, scoreMatch, visasFor } from "@vn/lib/scoring";
import { shiftLabel } from "@vn/lib/labels";
import { urlParam, useApp, useNow } from "@vn/lib/store";

type Step = "source" | "reading" | "form" | "review";
type Lang = "ja" | "vi";
type WL = "vi" | "en" | "ja";

/** Dự báo tính trên ~11 hồ sơ mẫu → nhân hệ số mẫu để ra số giống thật, luôn ghi "ước tính" (L6-R08). */
const FORECAST_FACTOR = 9;
/** Tên hiện cho người lao động: bỏ đuôi pháp nhân, khớp tên ở các tin khác của công ty. */
const shortName = (name: string) => name.replace(/\s+(Co\.,?\s*Ltd\.?|Inc\.?|K\.K\.)$/i, "");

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
    id, company: shortName(company.name), companyJa: company.nameJa, title: d.title || d.titleJa, titleEn: d.titleEn || d.titleJa, titleJa: d.titleJa,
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
  const tx = (ja: string, vi: string) => (lang === "ja" ? ja : vi);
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
      <EmptyState titleAs="h1" icon="briefcase" title={tx("求人が見つかりません", "Không tìm thấy tin")} action={<ButtonLink variant="secondary" href="/hr/jobs">{tx("求人管理へ戻る", "Về danh sách tin")}</ButtonLink>} />
    );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div>
          <Link href="/hr/jobs" className="link-hit t-sm text-muted hover:text-fg"><Icon name="arrow-left" size={16} />{tx("求人管理", "Tin tuyển dụng")}</Link>
          <h1 className="t-h2">{editId ? tx("求人を編集", "Sửa tin tuyển dụng") : tx("AIで求人を作成", "Tạo tin bằng AI")}</h1>
          <p className="text-muted mt-1">{editId ? `${editJob!.titleJa} · ${editJob!.title}` : tx("求人票やJDを貼り付けるだけ。AIが項目を埋め、ベトナム語に翻訳します。", "Dán mô tả công việc hoặc 求人票. AI điền form và dịch sang tiếng Việt.")}</p>
        </div>
        {!editId && <PostSteps step={step} lang={lang} />}
      </div>

      {!verified && step !== "review" && (
        <div className="mb-3">
          <InlineNote icon="hourglass" tone="warning">
            <b>{tx("会社情報を確認中です。", "Công ty đang được xác minh.")}</b>{" "}
            {tx("下書きの作成・保存はできますが、審査への提出は確認完了後になります。", "Bạn soạn và lưu nháp được. Xác minh xong mới gửi duyệt được.")}{" "}
            <Link href="/hr/signup?view=status" className="font-semibold underline underline-offset-2">{tx("確認状況を見る", "Xem tình trạng")}</Link>
          </InlineNote>
        </div>
      )}

      {step === "source" && <SourceStep lang={lang} onRead={startReading} onManual={() => { setParsed({ draft: EMPTY_DRAFT, quotes: {}, flags: {} }); setStep("form"); }} onClone={(j) => { setParsed({ draft: { ...jobToDraft(j), headcount: null }, quotes: {}, flags: { headcount: { ja: "複製元の人数です。今回の募集人数を入力してください。", vi: "Đây là số người của tin cũ. Nhập số người cần lần này." } } }); setStep("form"); }} />}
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
            else { toast(st === "draft" ? tx("下書きを保存しました", "Đã lưu bản nháp") : tx("変更を保存しました", "Đã lưu thay đổi"), "check-circle"); router.push("/hr/jobs"); }
          }}
        />
      )}
      {step === "review" && savedId && <ReviewStep lang={lang} id={savedId} />}
    </div>
  );
}

// ---------------------------------------------------------------------------

function PostSteps({ step, lang }: { step: Step; lang: Lang }) {
  const items: { k: Step; ja: string; vi: string }[] = [
    { k: "source", ja: "取り込み", vi: "Nguồn" },
    { k: "reading", ja: "AI読み取り", vi: "AI đọc" },
    { k: "form", ja: "確認・修正", vi: "Kiểm tra" },
    { k: "review", ja: "審査", vi: "Duyệt" },
  ];
  const at = items.findIndex((i) => i.k === step);
  return (
    <Stepper variant="inline" label={lang === "ja" ? "進捗" : "Tiến độ"}>
      {items.map((i, n) => <Step key={i.k} state={stepAt(n, at)} label={lang === "ja" ? i.ja : i.vi} />)}
    </Stepper>
  );
}

// ---- Bước 1: nguồn (H03.1, H03.16) -----------------------------------------

function SourceStep({ lang, onRead, onManual, onClone }: { lang: Lang; onRead: (p: Parsed) => void; onManual: () => void; onClone: (j: Job) => void }) {
  const s = useApp();
  const tx = (ja: string, vi: string) => (lang === "ja" ? ja : vi);
  const [text, setText] = useState("");
  const [file, setFile] = useState<string | null>(null);
  const companyJobs = Object.values(s.posts).map((p) => findJob(p.jobId, s.customJobs)).filter((j): j is Job => !!j);

  return (
    <div className="grid lg:grid-cols-2 gap-3">
      <Surface as="section" pad="lg" className="lg:row-span-2" aria-labelledby="src-paste">
        <div className="flex items-center gap-3 mb-1"><Icon name="magic-wand-01" /><h2 id="src-paste" className="t-h3">{tx("JDを貼り付ける", "Dán mô tả công việc")}</h2></div>
        <p className="t-sm text-muted mb-3">{tx("日本語の求人文をそのまま貼り付けてください。AIが項目を抽出します。", "Dán nguyên văn tiếng Nhật. AI tách ra từng mục.")}</p>
        <Textarea aria-label={tx("求人文", "Nội dung tin")} value={text} onChange={(e) => setText(e.target.value)} rows={12} placeholder={"【募集職種】…\n【勤務地】…\n【時給】…"}
          className="font-[family-name:var(--font-mono)] t-sm leading-relaxed" />
        <div className="flex flex-wrap gap-2 mt-3">
          <span className="t-sm text-muted self-center">{tx("サンプル:", "Mẫu:")}</span>
          <Button size="xs" variant="secondary" onClick={() => setText(JD_CLEAN)}>{tx("整ったJD", "Tin đầy đủ")}</Button>
          <Button size="xs" variant="secondary" onClick={() => setText(JD_FLAWED)}>{tx("問題のあるJD", "Tin có lỗi")}</Button>
        </div>
        <Button className="mt-3" block size="lg" icon="stars-01" disabled={!text.trim()} onClick={() => onRead(parseJd(text))}>{tx("AIで読み取る", "Đọc bằng AI")}</Button>
      </Surface>

      <Surface as="section" pad="lg" aria-labelledby="src-pdf">
        <div className="flex items-center gap-3 mb-1"><Icon name="file-check" /><h2 id="src-pdf" className="t-h3">{tx("求人票（PDF）をアップロード", "Tải 求人票 (PDF) lên")}</h2></div>
        <p className="t-sm text-muted mb-3">{tx("ハローワーク様式の求人票に対応（デモではファイル内容は読み取らず、サンプル結果を表示します）。", "Dùng được mẫu của Hello Work (bản demo không đọc file, chỉ hiện kết quả mẫu).")}</p>
        <div className="flex flex-wrap items-center gap-3">
          <FilePicker accept="application/pdf,image/*" onPick={(f) => { setFile(f.name); onRead(sampleParsed("clean")); }}>{tx("ファイルを選択", "Chọn file")}</FilePicker>
          <Button variant="ghost" onClick={() => { setFile("kyujinhyo_sample.pdf"); onRead(sampleParsed("clean")); }}>{tx("サンプルPDFで試す", "Thử PDF mẫu")}</Button>
          {file && <span className="t-sm text-muted">{file}</span>}
        </div>
      </Surface>

      <Surface as="section" pad="lg" aria-labelledby="src-clone">
        <div className="flex items-center gap-3 mb-1"><Icon name="refresh-ccw-01" /><h2 id="src-clone" className="t-h3">{tx("過去の求人を複製", "Nhân bản tin cũ")}</h2></div>
        <p className="t-sm text-muted mb-3">{tx("条件をコピーして、人数だけ入れ直します。", "Giữ nguyên điều kiện, chỉ nhập lại số người.")}</p>
        {companyJobs.length === 0 ? <p className="t-sm text-muted">{tx("複製できる求人はまだありません。", "Chưa có tin để nhân bản.")}</p> : (
          <ul className="grid gap-1 -mx-2">
            {companyJobs.slice(0, 5).map((j) => (
              <li key={j.id}>
                <button type="button" onClick={() => onClone(j)} className="pressable w-full flex items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-pale">
                  <span className="flex-1 min-w-0"><span className="block font-medium">{j.titleJa}</span><span className="t-sm text-muted">{CITIES[j.city].ja} · ¥{j.hourly.toLocaleString("en-US")}/{tx("時", "giờ")}</span></span>
                  <Icon name="chevron-right-01" size={16} className="text-faint" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="hair-b my-4" />
        <Button variant="ghost" className="-ml-2" icon="edit-02" onClick={onManual}>{tx("手入力で作成", "Nhập tay")}</Button>
      </Surface>
    </div>
  );
}

// ---- Bước 2: AI đọc (H03.2) ------------------------------------------------

function ReadingStep({ lang, frozen, onDone }: { lang: Lang; frozen: boolean; onDone: () => void }) {
  const tx = (ja: string, vi: string) => (lang === "ja" ? ja : vi);
  const steps = [
    { ja: "文書を読み取り中", vi: "Đang đọc tài liệu", icon: "file-check" as const },
    { ja: "項目に分解（職種・時給・寮・スキル…）", vi: "Tách từng mục (tên việc, lương, ký túc xá, tay nghề)", icon: "layout-grid-01" as const },
    { ja: "チェック（最低賃金・在留資格・勧誘表現）", vi: "Kiểm tra (lương tối thiểu, visa, câu mời chào)", icon: "shield-tick" as const },
    { ja: "ベトナム語に翻訳", vi: "Dịch sang tiếng Việt", icon: "translate" as const },
  ];
  const [at, setAt] = useState(frozen ? 2 : 0);
  useEffect(() => {
    if (frozen) return;
    if (at >= steps.length) { const t = setTimeout(onDone, 350); return () => clearTimeout(t); }
    const t = setTimeout(() => setAt((n) => n + 1), 700);
    return () => clearTimeout(t);
  }, [at, frozen]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Surface as="section" className="p-4 md:p-5 ">
      <p className="t-eyebrow mb-3">{tx("AI 読み取り · シミュレーション", "AI đang đọc, mô phỏng")}</p>
      <h2 className="t-h3 mb-4">{tx("求人内容を整理しています", "Đang sắp xếp nội dung tin")}</h2>
      <Stepper label={tx("AIの処理状況", "Tiến độ của AI")} announce={steps[at] ? tx(steps[at].ja, steps[at].vi) : tx("完了しました", "Xong")}>
        {steps.map((st, i) => <Step key={st.vi} state={stepAt(i, at)} icon={st.icon} label={tx(st.ja, st.vi)} />)}
      </Stepper>
      <p className="t-sm text-muted mt-4">{tx("デモのため実際のAI・OCR・翻訳は使っていません。結果はサンプルです。", "Bản demo không chạy AI, OCR hay dịch thật. Kết quả là dữ liệu mẫu.")}</p>
    </Surface>
  );
}

// ---- Bước 3: form + xem trước + dự báo + gửi --------------------------------

type SaveKind = "draft" | "review" | "keep";

/** Ô của form đăng tin: Field + dấu hiệu AI (chưa có, cần xác nhận, câu nguồn).
    Phải khai ngoài FormStep: khai trong lúc vẽ thì mỗi lần gõ ô bị dựng lại và mất con trỏ. */
const AiReview = createContext<{ parsed: Parsed; lang: Lang; confirm: (k: DraftKey) => void } | null>(null);
function F({ k, req, ...rest }: { k: DraftKey; req?: boolean } & Pick<FieldProps, "label" | "hint" | "error" | "group" | "children">) {
  const { parsed, lang, confirm } = useContext(AiReview)!;
  const tx = (ja: string, vi: string) => (lang === "ja" ? ja : vi);
  const flag = parsed.flags[k];
  const quote = parsed.quotes[k];
  const id = `in-${k}`;
  return (
    <Field {...rest} id={id} data-id={`f-${k}`} required={req} describedBy={[flag && `${id}-flag`, quote && `${id}-quote`].filter(Boolean).join(" ")}
      tags={<>{req && isEmpty(parsed.draft, k) && <Badge tone="dashed">{tx("未入力", "Chưa điền")}</Badge>}{flag && <Badge tone="warning">{tx("要確認", "Cần kiểm tra")}</Badge>}</>}
      footer={<>
        {flag && (
          <div className="flex flex-wrap items-start gap-3 rounded-xl border border-dashed border-line-strong p-3 t-sm">
            <Icon name="alert-triangle" size={16} className="mt-0.5" />
            <span id={`${id}-flag`} className="flex-1 min-w-[180px]">{tx(flag.ja, flag.vi)}</span>
            <Button size="xs" variant="secondary" onClick={() => confirm(k)}>{tx("この内容で確認済み", "Đúng rồi, giữ nguyên")}</Button>
          </div>
        )}
        {quote && <p id={`${id}-quote`} className="t-sm text-muted flex gap-1.5"><Icon name="file-check" size={14} className="mt-0.5 shrink-0" /><span>{tx("原文", "Nguyên văn")}: 「{quote}」</span></p>}
      </>} />
  );
}

function FormStep({ lang, parsed, setParsed, panel, setPanel, previewRef, verified, company, editStatus, onSave }: {
  lang: Lang; parsed: Parsed; setParsed: (fn: (p: Parsed) => Parsed) => void; panel: "preview" | "forecast"; setPanel: (p: "preview" | "forecast") => void;
  previewRef: React.RefObject<HTMLDivElement | null>; verified: boolean; company: { name: string; nameJa: string }; editStatus?: PostStatus; onSave: (k: SaveKind) => void;
}) {
  const tx = (ja: string, vi: string) => (lang === "ja" ? ja : vi);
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
  if (missing.length) blockers.push(tx(`必須項目が ${missing.length} 件未入力です`, `Còn ${missing.length} mục bắt buộc chưa điền`));
  if (flagKeys.length) blockers.push(tx(`要確認が ${flagKeys.length} 件残っています`, `Còn ${flagKeys.length} mục cần kiểm tra`));
  if (lures.length) blockers.push(tx("金品による勧誘表現が含まれています", "Có câu mời chào bằng tiền hoặc quà"));
  if (lowWage) blockers.push(tx(`時給が愛知県の最低賃金（¥${AICHI_MIN_WAGE.yen.toLocaleString("en-US")}）を下回っています`, `Lương giờ thấp hơn mức tối thiểu của Aichi (¥${AICHI_MIN_WAGE.yen.toLocaleString("en-US")})`));
  if (!verified) blockers.push(tx("会社情報の確認が完了していません", "Công ty chưa xác minh xong"));

  const removeLure = (l: { where: string; text: string }) => {
    if (l.where === "notes") set("notes", d.notes.split("\n").filter((x) => x.trim() !== l.text).join("\n"));
    else if (l.where === "perks") set("perks", d.perks.filter((x) => x !== l.text));
  };

  const num = (k: DraftKey, v: number | null, unit: string) => <NumberInput value={v} onValue={(n) => set(k, n as never)} unit={unit} />;
  const chips = <T extends string>(all: Record<T, { ja: string; vi: string }>, val: T[], key: DraftKey) => (
    <div className="flex flex-wrap gap-2">
      {(Object.keys(all) as T[]).map((id) => {
        const on = val.includes(id);
        return <Chip key={id} selected={on} onClick={() => set(key, (on ? val.filter((x) => x !== id) : [...val, id]) as never)}>{tx(all[id].ja, all[id].vi)}</Chip>;
      })}
    </div>
  );

  return (
    <AiReview value={{ parsed, lang, confirm: confirmFlag }}>
    <div className="grid lg:grid-cols-[minmax(0,1fr)_400px] gap-4 items-start">
      <div className="grid gap-3 min-w-0">
        {(missing.length > 0 || flagKeys.length > 0) && (
          <InlineNote icon="info-circle">
            {tx(`AIが読み取れなかった項目が ${missing.length} 件、確認が必要な項目が ${flagKeys.length} 件あります。印の付いた欄を確認してください。`, `AI chưa đọc được ${missing.length} mục, cần kiểm tra ${flagKeys.length} mục. Xem các ô có nhãn.`)}
          </InlineNote>
        )}

        {lures.length > 0 && (
          <Surface as="section" pad="md" className="border-2 border-[var(--color-border-neutral-solid)]" role="alert" data-id="lure-flag">
            <div className="flex items-center gap-2 mb-2"><Icon name="alert-circle" /><h2 className="font-semibold">{tx("金品による勧誘表現が見つかりました", "Có câu mời chào bằng tiền hoặc quà")}</h2></div>
            <p className="t-sm text-muted mb-3">{tx("2025年4月1日施行の改正職業安定法施行規則により、求職者への金銭・物品の提供による勧誘は禁止されています。削除するまで審査に提出できません。", "Từ 1/4/2025, luật Nhật cấm dùng tiền hay quà để mời người tìm việc. Xoá câu này rồi mới gửi duyệt được.")}</p>
            <ul className="grid gap-2">
              {lures.map((l) => (
                <Surface as="li" variant="inset" key={l.text} className="flex flex-wrap items-center gap-3 px-3 py-2">
                  <span className="flex-1 min-w-[200px] t-sm">「{l.text}」</span>
                  {l.where !== "title" && <Button size="xs" variant="secondary" onClick={() => removeLure(l)}>{tx("この文を削除", "Xoá câu này")}</Button>}
                </Surface>
              ))}
            </ul>
            <p className="t-sm mt-3">{tx("採用者へHitoGo Plusを贈りたい場合は、掲載後に「掲載を強化」の「Plus特典」をオンにしてください。求職者には採用決定後にのみ表示されます。", "Muốn tặng HitoGo Plus cho người được tuyển thì bật “Tặng Plus” trong phần Đẩy tin sau khi đăng. Người lao động chỉ thấy sau khi được nhận.")}</p>
          </Surface>
        )}

        <p className="t-sm text-muted">{tx("* は必須項目です。", "* là mục bắt buộc.")}</p>
        <Surface as="section" className="p-3 md:p-4 grid gap-3" aria-labelledby="sec-basic">
          <h2 id="sec-basic" className="t-h3">{tx("基本情報", "Thông tin chính")}</h2>
          <F k="titleJa" label={tx("職種名（日本語）", "Tên việc (tiếng Nhật)")} req><Input value={d.titleJa} onChange={(e) => set("titleJa", e.target.value)} /></F>
          <div className="grid md:grid-cols-2 gap-3">
            <F k="title" label={tx("職種名（ベトナム語、AI翻訳）", "Tên việc (tiếng Việt, AI dịch)")} req><Input lang="vi" value={d.title} onChange={(e) => set("title", e.target.value)} /></F>
            <F k="titleEn" label={tx("職種名（英語、AI翻訳）", "Tên việc (tiếng Anh, AI dịch)")} req><Input lang="en" value={d.titleEn} onChange={(e) => set("titleEn", e.target.value)} /></F>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <F k="city" label={tx("勤務地（市）", "Nơi làm việc (thành phố)")} req>
              <Picker id="in-city" label={tx("勤務地", "Thành phố")} value={d.city ?? ""} onChange={(v: CityId) => set("city", v)} searchable
                options={(Object.keys(CITIES) as CityId[]).map((c) => ({ value: c, label: lang === "ja" ? CITIES[c].ja : CITIES[c].vi, sub: lang === "ja" ? CITIES[c].vi : CITIES[c].ja }))} />
            </F>
            <F group k="field" label={tx("業種", "Ngành")} req hint={tx("業種によって受け入れ可能な在留資格が決まります。", "Ngành quyết định tư cách lưu trú nào làm được.")}>
              <Segmented label={tx("業種", "Ngành")} value={d.field ?? ("" as never)} onChange={(v) => set("field", v)} options={[{ value: "mfg", label: tx("工業製品製造", "Công nghiệp") }, { value: "food", label: tx("飲食料品製造", "Thực phẩm") }]} />
            </F>
          </div>
          <label className="flex items-center justify-between gap-3"><span><span className="font-medium">{tx("新設工場", "Nhà máy mới")}</span><span className="block t-sm text-muted">{tx("求職者に「新しい工場」と表示", "Người lao động thấy nhãn “Nhà máy mới”")}</span></span><Toggle checked={d.isNewPlant} onChange={(v) => set("isNewPlant", v)} label={tx("新設工場", "Nhà máy mới")} /></label>
        </Surface>

        <Surface as="section" className="p-3 md:p-4 grid gap-3" aria-labelledby="sec-pay">
          <h2 id="sec-pay" className="t-h3">{tx("給与・勤務", "Lương và giờ làm")}</h2>
          <div className="grid md:grid-cols-2 gap-3">
            <F k="hourly" label={tx("時給", "Lương giờ")} req error={lowWage && tx(`愛知県の最低賃金 ¥${AICHI_MIN_WAGE.yen.toLocaleString("en-US")}（${AICHI_MIN_WAGE.from} 改定・サンプル値）を下回っています。`, `Thấp hơn lương tối thiểu Aichi ¥${AICHI_MIN_WAGE.yen.toLocaleString("en-US")} (từ ${AICHI_MIN_WAGE.from}, số mẫu).`)}>{num("hourly", d.hourly, tx("円/時", "yên/giờ"))}</F>
            <F group k="shift" label={tx("勤務形態", "Ca làm")} req>
              <Segmented label={tx("勤務形態", "Ca làm")} value={d.shift ?? ("" as never)} onChange={(v) => set("shift", v)} options={(["day", "rotating", "night"] as const).map((x) => ({ value: x, label: shiftLabel(x, lang) }))} />
            </F>
            <F k="otHours" label={tx("月平均残業", "Tăng ca trung bình tháng")} req>{num("otHours", d.otHours, tx("時間", "giờ"))}</F>
            <F k="attendanceBonus" label={tx("皆勤手当", "Thưởng chuyên cần")}>{num("attendanceBonus", d.attendanceBonus, tx("円/月", "yên/tháng"))}</F>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <F group k="dormMode" label={tx("寮", "Ký túc xá")} req>
              <Segmented label={tx("寮", "Ký túc xá")} value={d.dormMode ?? ("" as never)} onChange={(v) => set("dormMode", v)} options={[{ value: "yes", label: tx("あり", "Có") }, { value: "no", label: tx("なし", "Không") }]} />
            </F>
            {d.dormMode === "yes" && <F k="dorm" label={tx("寮費", "Tiền ký túc xá")} req>{num("dorm", d.dorm, tx("円/月", "yên/tháng"))}</F>}
          </div>
        </Surface>

        <Surface as="section" className="p-3 md:p-4 grid gap-3" aria-labelledby="sec-req">
          <h2 id="sec-req" className="t-h3">{tx("応募条件", "Yêu cầu")}</h2>
          <F group k="required" label={tx("必須スキル", "Tay nghề bắt buộc")}>{chips<SkillId>(SKILLS, d.required, "required")}</F>
          <F group k="nice" label={tx("歓迎スキル", "Tay nghề cộng điểm")}>{chips<SkillId>(SKILLS, d.nice, "nice")}</F>
          <F group k="certs" label={tx("必要資格", "Chứng chỉ bắt buộc")}>{chips<CertId>(CERTS, d.certs, "certs")}</F>
          <F group k="jlptMin" label={tx("日本語（最低）", "Tiếng Nhật (tối thiểu)")} req>
            <Segmented label="JLPT" value={d.jlptMin ?? (-1 as number)} onChange={(v) => set("jlptMin", v)} options={JLPT_SHORT.map((l, i) => ({ value: i, label: i === 0 ? tx("不問", "Không cần") : l }))} />
          </F>
          <div className="grid md:grid-cols-3 gap-3">
            <F k="startWithinDays" label={tx("入社時期", "Vào làm trong")} req>{num("startWithinDays", d.startWithinDays, tx("日以内", "ngày"))}</F>
            <F k="headcount" label={tx("募集人数", "Số người cần")} req>{num("headcount", d.headcount, tx("名", "người"))}</F>
            <F k="contractMonths" label={tx("契約期間（有期）", "Hợp đồng có thời hạn")}>{num("contractMonths", d.contractMonths, tx("ヶ月", "tháng"))}</F>
          </div>
          <label className="flex items-center justify-between gap-3"><span className="font-medium">{tx("契約更新あり", "Có gia hạn hợp đồng")}</span><Toggle checked={d.renewable} onChange={(v) => set("renewable", v)} label={tx("契約更新あり", "Có gia hạn hợp đồng")} /></label>
        </Surface>

        <VisaSection lang={lang} field={d.field} />

        <Surface as="section" className="p-3 md:p-4 grid gap-3" aria-labelledby="sec-perks">
          <h2 id="sec-perks" className="t-h3">{tx("福利厚生・その他", "Phúc lợi và ghi chú")}</h2>
          <F k="perks" label={tx("福利厚生（1行に1つ・ベトナム語で表示）", "Phúc lợi (mỗi dòng một mục, hiện tiếng Việt)")}>
            <Textarea rows={3} value={d.perks.join("\n")} onChange={(e) => set("perks", e.target.value.split("\n"))} />
          </F>
          <F k="notes" label={tx("その他の記載（原文から残った文）", "Nội dung khác (còn lại từ bản gốc)")}>
            <Textarea rows={3} value={d.notes} onChange={(e) => set("notes", e.target.value)} />
          </F>
        </Surface>

        <QuestionsSection lang={lang} d={d} set={set} />
      </div>

      <aside className="grid gap-3 lg:sticky lg:top-20" aria-label={tx("プレビューと提出", "Xem trước và gửi")}>
        <div ref={previewRef} className="scroll-mt-24">
          <div className="w-full mb-3"><Segmented label={tx("表示", "Xem")} value={panel} onChange={setPanel} options={[{ value: "preview", label: tx("求職者の見え方", "Người lao động thấy") }, { value: "forecast", label: tx("応募者予測", "Dự báo ứng viên") }]} /></div>
          {panel === "preview" ? <WorkerPreview job={job} d={d} lang={lang} verified={verified} /> : <Forecast lang={lang} d={d} job={job} setParsed={setParsed} />}
        </div>
        <SubmitBox lang={lang} blockers={blockers} editStatus={editStatus} onSave={onSave} />
      </aside>
    </div>
    </AiReview>
  );
}

// ---- Visa theo ngành (H03.7) -----------------------------------------------

function VisaSection({ lang, field }: { lang: Lang; field: Draft["field"] }) {
  const tx = (ja: string, vi: string) => (lang === "ja" ? ja : vi);
  const rows = (Object.keys(VISAS) as VisaId[]).map((id) => {
    const v = VISAS[id];
    if (v.block) return { id, v, ok: false, why: id === "engineer" ? tx("技術・人文知識・国際業務では製造ラインの作業に従事できません。", "Visa kỹ sư, nhân văn không làm được công việc dây chuyền.") : tx("技能実習生は自由に転職できません。特定技能への移行が先に必要です。", "Thực tập sinh không tự đổi công ty được, cần chuyển sang kỹ năng đặc định trước.") };
    if (v.weeklyHourCap) return { id, v, ok: false, why: tx(`留学生の就労は週${v.weeklyHourCap}時間まで（資格外活動許可）。フルタイム求人には応募できません。`, `Du học sinh làm tối đa ${v.weeklyHourCap} giờ/tuần, không nhận việc toàn thời gian được.`) };
    if (v.fields === "any") return { id, v, ok: true, why: tx("就労制限なし", "Không giới hạn ngành") };
    if (!field) return { id, v, ok: false, why: tx("業種を選ぶと判定します", "Chọn ngành để kiểm tra") };
    return v.fields.includes(field) ? { id, v, ok: true, why: tx("この業種で就労可", "Làm được ngành này") } : { id, v, ok: false, why: tx("業種が異なるため対象外", "Khác ngành, chưa làm được") };
  });
  return (
    <Surface as="section" className="p-3 md:p-4" aria-labelledby="sec-visa" data-id="visa-list">
      <h2 id="sec-visa" className="t-h3">{tx("受け入れ可能な在留資格", "Tư cách lưu trú nhận được")}</h2>
      <p className="t-sm text-muted mt-1 mb-3">{tx("業種から自動判定。法令外の在留資格は追加できません。対象外の方にも表示されますが、応募前に警告が出ます。", "Tự tính theo ngành, không thêm được ngoài luật. Người chưa hợp vẫn thấy tin, kèm cảnh báo trước khi nộp.")}</p>
      <ul className="grid gap-2">
        {rows.map((r) => (
          <li key={r.id} className={`flex items-start gap-3 rounded-xl px-3 py-2.5 ${r.ok ? "well" : "border border-dashed border-line"}`}>
            <Icon name={r.ok ? "check-circle" : "lock-01"} size={18} className={`mt-0.5 ${r.ok ? "" : "text-muted"}`} />
            <span className="flex-1 min-w-0">
              <span className={`block font-medium ${r.ok ? "" : "text-muted"}`}>{lang === "ja" ? r.v.ja : r.v.vi}</span>
              <span className="t-sm text-muted">{r.why}</span>
            </span>
          </li>
        ))}
      </ul>
    </Surface>
  );
}

// ---- Câu hỏi thêm (H03.12) -------------------------------------------------

function QuestionsSection({ lang, d, set }: { lang: Lang; d: Draft; set: <K extends DraftKey>(k: K, v: Draft[K]) => void }) {
  const tx = (ja: string, vi: string) => (lang === "ja" ? ja : vi);
  const unused = QUESTION_TEMPLATES.filter((q) => !d.questions.some((x) => x.id === q.id));
  return (
    <Surface as="section" className="p-3 md:p-4" aria-labelledby="sec-q">
      <h2 id="sec-q" className="t-h3">{tx("応募時の追加質問", "Câu hỏi thêm cho ứng viên")}</h2>
      <p className="t-sm text-muted mt-1 mb-3">{tx("選択式の短い質問。回答は候補者詳細に表示されます（求職者にはベトナム語で表示）。", "Câu hỏi ngắn, chọn đáp án. Câu trả lời hiện trong hồ sơ ứng viên (người lao động thấy tiếng Việt).")}</p>
      {d.questions.length === 0 && <p className="t-sm text-muted mb-3">{tx("追加質問はありません。", "Chưa có câu hỏi thêm.")}</p>}
      <ul className="grid gap-2 mb-3">
        {d.questions.map((q) => (
          <Surface as="li" variant="inset" key={q.id} className="px-3 py-3 flex items-start gap-3">
            <span className="flex-1 min-w-0"><span className="block font-medium">{lang === "ja" ? q.ja : q.vi}</span><span className="t-sm text-muted">{q.options.map((o) => (lang === "ja" ? o.ja : o.vi)).join(" / ")} · {tx("推奨回答", "nên chọn")}: {lang === "ja" ? q.options[0].ja : q.options[0].vi}</span></span>
            <IconButton size="sm" icon="x-medium" label={tx("削除", "Xoá")} onClick={() => set("questions", d.questions.filter((x) => x.id !== q.id))} />
          </Surface>
        ))}
      </ul>
      {unused.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {unused.map((q) => <Button size="xs" variant="secondary" icon="plus" key={q.id} onClick={() => set("questions", [...d.questions, q])}>{lang === "ja" ? q.ja : q.vi}</Button>)}
        </div>
      )}
    </Surface>
  );
}

// ---- Xem trước như người lao động thấy (H03.9) -------------------------------

const PV: Record<WL, Record<string, string>> = {
  vi: { est: "ước tính", net: "Về tay/tháng", gross: "Tổng trước khấu trừ", shift: "Ca", ot: "Tăng ca", dorm: "Ký túc xá", noDorm: "Không có ký túc xá", skills: "Kỹ năng", jp: "Tiếng Nhật", visa: "Visa nhận", verified: "HitoGo đã xác minh", pending: "Đang xác minh", hrs: "giờ/tháng", month: "tháng", none: "Không yêu cầu", base: "Lương cơ bản", otL: "Tăng ca", night: "Phụ cấp ca đêm", si: "Bảo hiểm xã hội", tax: "Thuế thu nhập", resident: "Thuế cư trú", dormL: "Ký túc xá", util: "Điện nước", start: "Bắt đầu trong", days: "ngày", newPlant: "Nhà máy mới", bonus: "Thưởng chuyên cần" },
  en: { est: "estimate", net: "Take-home/month", gross: "Gross before deductions", shift: "Ca làm", ot: "Overtime", dorm: "Dorm", noDorm: "No dorm", skills: "Skills", jp: "Japanese", visa: "Visas accepted", verified: "Verified by HitoGo", pending: "Verification pending", hrs: "hrs/month", month: "month", none: "Not required", base: "Base pay", otL: "Overtime", night: "Night-shift allowance", si: "Social insurance", tax: "Income tax", resident: "Resident tax", dormL: "Ký túc xá", util: "Utilities", start: "Vào làm trong", days: "ngày", newPlant: "Nhà máy mới", bonus: "Thưởng chuyên cần" },
  ja: { est: "試算", net: "手取り/月", gross: "控除前の総支給", shift: "勤務", ot: "残業", dorm: "寮", noDorm: "寮なし", skills: "スキル", jp: "日本語", visa: "対象の在留資格", verified: "HitoGo確認済み", pending: "確認中", hrs: "時間/月", month: "月", none: "不問", base: "基本給", otL: "残業手当", night: "深夜手当", si: "社会保険料", tax: "所得税", resident: "住民税", dormL: "寮費", util: "水道光熱費", start: "入社時期", days: "日以内", newPlant: "新設工場", bonus: "皆勤手当" },
};
const LINE_KEY: Record<string, string> = { base: "base", ot: "otL", night: "night", si: "si", tax: "tax", resident: "resident", dorm: "dormL", util: "util" };

function WorkerPreview({ job, d, lang, verified }: { job: Job; d: Draft; lang: Lang; verified: boolean }) {
  const [wl, setWl] = useState<WL>("vi");
  const p = PV[wl];
  const usesDorm = d.dormMode === "yes";
  const th = takeHome(job, usesDorm);
  const visas = visasFor(job.field);
  const ready = d.hourly !== null && d.city !== null;
  return (
    <Surface as="section" className="overflow-hidden" aria-label={lang === "ja" ? "求職者の見え方" : "Người lao động thấy"} data-id="worker-preview">
      <div className="flex items-center justify-between gap-3 px-3 pt-3">
        <span className="t-sm text-muted">{lang === "ja" ? "表示言語" : "Ngôn ngữ hiển thị"}</span>
        <div className="w-[180px]"><Segmented label="Preview language" value={wl} onChange={setWl} options={[{ value: "vi", label: "VI" }, { value: "en", label: "EN" }, { value: "ja", label: "日本語" }]} /></div>
      </div>
      <div className="p-3 grid gap-3" lang={wl}>
        <p className="t-sm font-semibold" lang={lang}>{lang === "ja" ? "求人一覧での表示" : "Trong danh sách việc"}</p>
        {/* Đúng thẻ người lao động thấy, đúng ngôn ngữ đang chọn, chỉ xem */}
        <UiScope role="worker" lang={wl}><JobSummaryCard readOnly job={ready ? job : { ...job, hourly: 0 }} dorm={usesDorm} /></UiScope>
        <p className="t-sm font-semibold mt-2" lang={lang}>{lang === "ja" ? "求人詳細での表示" : "Trong chi tiết việc"}</p>
        <p className="flex flex-wrap gap-1.5">
          <Badge icon={verified ? "check-verified" : "hourglass"}>{verified ? p.verified : p.pending}</Badge>
          {job.isNewPlant && <Badge tone="solid">{p.newPlant}</Badge>}
        </p>
        <dl className="grid grid-cols-2 gap-2 t-sm">
          <Surface variant="inset" className="p-3"><dt className="text-muted">{p.shift}</dt><dd className="font-medium">{d.shift ? shiftLabel(d.shift, wl) : "—"}</dd></Surface>
          <Surface variant="inset" className="p-3"><dt className="text-muted">{p.ot}</dt><dd className="font-medium tnum">~{job.otHours} {p.hrs}</dd></Surface>
          <Surface variant="inset" className="p-3"><dt className="text-muted">{p.dorm}</dt><dd className="font-medium tnum">{usesDorm ? `${yen(job.dorm ?? 0)}/${p.month}` : p.noDorm}</dd></Surface>
          <Surface variant="inset" className="p-3"><dt className="text-muted">{p.jp}</dt><dd className="font-medium">{job.jlptMin ? JLPT_SHORT[job.jlptMin] : p.none}</dd></Surface>
          <Surface variant="inset" className="p-3"><dt className="text-muted">{p.start}</dt><dd className="font-medium tnum">{job.startWithinDays} {p.days}</dd></Surface>
          <Surface variant="inset" className="p-3"><dt className="text-muted">{p.bonus}</dt><dd className="font-medium tnum">{yen(job.attendanceBonus)}</dd></Surface>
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
            {job.required.map((k) => <Badge key={k} tone="brand">{SKILLS[k][wl]}</Badge>)}
            {job.nice.map((k) => <Badge key={k}>{SKILLS[k][wl]}</Badge>)}
            {job.certs.map((k) => <Badge key={k} tone="outline">{CERTS[k][wl]}</Badge>)}
            {job.required.length + job.nice.length + job.certs.length === 0 && <span className="text-muted">{p.none}</span>}
          </div>
        </div>
        <div className="t-sm"><p className="text-muted mb-1">{p.visa}</p><p>{visas.map((v) => VISAS[v][wl]).join(" · ")}</p></div>
      </div>
    </Surface>
  );
}

// ---- Dự báo số ứng viên (H03.10) -------------------------------------------

function Forecast({ lang, d, job, setParsed }: { lang: Lang; d: Draft; job: Job; setParsed: (fn: (p: Parsed) => Parsed) => void }) {
  const s = useApp();
  const tx = (ja: string, vi: string) => (lang === "ja" ? ja : vi);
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
  if (d.jlptMin && d.jlptMin > 0) tries.push({ label: tx(`日本語を ${JLPT_SHORT[d.jlptMin]} → ${d.jlptMin - 1 ? JLPT_SHORT[d.jlptMin - 1] : "不問"} に下げる`, `Hạ tiếng Nhật từ ${JLPT_SHORT[d.jlptMin]} xuống ${d.jlptMin - 1 ? JLPT_SHORT[d.jlptMin - 1] : "không cần"}`), patch: { jlptMin: d.jlptMin - 1 } });
  if (d.certs.length) tries.push({ label: tx("資格なしでも経験年数があれば可にする", "Nhận người có kinh nghiệm dù chưa có chứng chỉ"), patch: { certs: [] } });
  if (d.dormMode === "no") tries.push({ label: tx("寮を用意する（月¥20,000）", "Có ký túc xá (¥20,000/tháng)"), patch: { dormMode: "yes", dorm: 20000 } });
  if (d.required.length) tries.push({ label: tx("必須スキルを歓迎に変更", "Đổi tay nghề bắt buộc thành cộng điểm"), patch: { required: [], nice: [...new Set([...d.nice, ...d.required])] } });
  if (d.startWithinDays !== null && d.startWithinDays < 60) tries.push({ label: tx(`入社時期を ${d.startWithinDays + 30} 日以内に延ばす`, `Lùi ngày vào làm tới ${d.startWithinDays + 30} ngày`), patch: { startWithinDays: d.startWithinDays + 30 } });
  const tips = tries
    .map((t) => ({ ...t, gain: count(toJob({ ...d, ...t.patch }, "x", { name: job.company, nameJa: job.companyJa }, true)).great - base.great }))
    .filter((t) => t.gain > 0)
    .sort((a, b) => b.gain - a.gain)
    .slice(0, 3);
  const low = base.great < (d.headcount ?? 0);
  return (
    <Surface as="section" pad="md" aria-label={tx("応募者予測", "Dự báo ứng viên")} data-id="forecast">
      <p className="t-sm text-muted">{tx("現在の登録者から（試算）", "Từ người đang có tài khoản (ước tính)")}</p>
      <div className="grid grid-cols-2 gap-3 mt-3">
        <Surface variant="inset" pad="sm"><p className="t-sm text-muted">{tx("条件をほぼ満たす", "Đạt phần lớn yêu cầu")}</p><p className="t-h2 tnum">{base.great}</p><p className="t-sm text-muted">{tx("名 · 試算", "người, ước tính")}</p></Surface>
        <Surface variant="inset" pad="sm"><p className="t-sm text-muted">{tx("一部不足", "Còn thiếu vài yêu cầu")}</p><p className="t-h2 tnum">{base.possible}</p><p className="t-sm text-muted">{tx("名 · 試算", "người, ước tính")}</p></Surface>
      </div>
      {low && tips.length > 0 && (
        <div className="mt-3">
          <p className="font-medium mb-2">{tx("条件を少し緩めると", "Nới điều kiện để có thêm người")}</p>
          <ul className="grid gap-2">
            {tips.map((t) => (
              <li key={t.label}>
                <button type="button" className="pressable w-full text-left flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 hover:bg-pale" onClick={() => setParsed((p) => ({ ...p, draft: { ...p.draft, ...t.patch } }))}>
                  <span className="flex-1 t-sm">{t.label}</span>
                  <Badge tone="brand" className="tnum">+{t.gain} {tx("名", "")}</Badge>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {!low && <p className="t-sm mt-3 flex gap-2"><Icon name="check-circle" size={16} />{tx("募集人数に対して十分な候補者が見込めます（試算）。", "Đủ ứng viên cho số người cần (ước tính).")}</p>}
      <p className="t-sm text-muted mt-3">{tx(`デモ用サンプル候補者を同じスコアで採点し、×${FORECAST_FACTOR} で換算した試算値です。`, `Chấm bằng ứng viên mẫu của bản demo rồi nhân ${FORECAST_FACTOR}. Số ước tính.`)}</p>
    </Surface>
  );
}

// ---- Gửi duyệt (H03.13) ----------------------------------------------------

function SubmitBox({ lang, blockers, editStatus, onSave }: { lang: Lang; blockers: string[]; editStatus?: PostStatus; onSave: (k: SaveKind) => void }) {
  const tx = (ja: string, vi: string) => (lang === "ja" ? ja : vi);
  const live = editStatus && editStatus !== "draft";
  return (
    <Surface as="section" pad="md" aria-label={tx("提出", "Gửi")} data-id="submit-box">
      {blockers.length > 0 ? (
        <>
          <p className="font-medium flex items-center gap-2"><Icon name="lock-01" size={18} />{tx("まだ審査に提出できません", "Chưa gửi duyệt được")}</p>
          <ul className="mt-2 grid gap-1 t-sm text-muted list-disc pl-5">{blockers.map((b) => <li key={b}>{b}</li>)}</ul>
        </>
      ) : (
        <p className="font-medium flex items-center gap-2"><Icon name="check-circle" size={18} />{tx("審査に提出できます", "Gửi duyệt được rồi")}</p>
      )}
      <div className="grid gap-2 mt-3">
        {live ? (
          <Button block size="lg" disabled={blockers.length > 0} onClick={() => onSave("keep")}>{tx("変更を保存（すぐ反映）", "Lưu thay đổi (áp dụng ngay)")}</Button>
        ) : (
          <Button block size="lg" iconRight="arrow-right" disabled={blockers.length > 0} onClick={() => onSave("review")}>{tx("審査に提出", "Gửi duyệt")}</Button>
        )}
        {!live && <Button block size="lg" variant="secondary" onClick={() => onSave("draft")}>{tx("下書き保存", "Lưu nháp")}</Button>}
      </div>
      <p className="t-sm text-muted mt-3">{tx("下書きは未入力・要確認があっても保存できます。", "Còn mục trống hay cần kiểm tra vẫn lưu nháp được.")}</p>
    </Surface>
  );
}

// ---- Bước 4: chờ duyệt (H03.14) --------------------------------------------

function ReviewStep({ lang, id }: { lang: Lang; id: string }) {
  const s = useApp();
  const tx = (ja: string, vi: string) => (lang === "ja" ? ja : vi);
  const post = s.posts[id];
  const job = findJob(id, s.customJobs);
  const open = post?.status === "open";
  // Chuyển sang "Đang tuyển" do useAutoReview ở layout lo, ở đây chỉ hiện đồng hồ
  const left = Math.max(0, Math.ceil(((post?.submittedAt ?? 0) + REVIEW_MS - useNow(1000)) / 1000));
  const checks = [
    { ja: "最低賃金・給与表示の正確さ", vi: "Lương tối thiểu và cách ghi lương" },
    { ja: "業種と在留資格の整合", vi: "Ngành khớp với tư cách lưu trú nhận được" },
    { ja: "金品による勧誘表現がないこと", vi: "Không mời chào bằng tiền hay quà" },
    { ja: "勤務条件（時間・寮・契約）の明記", vi: "Ghi rõ điều kiện làm việc (giờ, ký túc xá, hợp đồng)" },
  ];
  return (
    <Surface as="section" className="p-4 md:p-5" data-id="review-status">
      <PostStatusBadge status={open ? "open" : "review"} />
      {/* Chỉ tiêu đề được đọc lên: phần dưới có đồng hồ đếm từng giây */}
      <h2 className="t-h2 mt-3" role="status">{open ? tx("求人を掲載しました", "Tin đã đăng") : tx("HitoGoが審査しています", "HitoGo đang duyệt tin")}</h2>
      {job && <p className="text-muted mt-1">{job.titleJa} · {CITIES[job.city].ja} · {tx(`${job.headcount}名`, `cần ${job.headcount} người`)}</p>}
      {!open && (
        <>
          <p className="mt-3 font-medium">{tx("確認する項目", "Các mục kiểm tra")}</p>
          <ul className="mt-2 grid gap-2">{checks.map((c) => <li key={c.vi} className="flex gap-3"><Icon name="shield-tick" size={18} />{tx(c.ja, c.vi)}</li>)}</ul>
          <p className="t-sm text-muted mt-3">{tx(`通常1営業日以内。シミュレーション：約${left}秒後に掲載されます。`, `Thường trong 1 ngày làm việc. Mô phỏng: khoảng ${left} giây nữa tin hiện.`)}</p>
          <Button className="mt-3" variant="secondary" onClick={() => s.setPostStatus(id, "open")}>{tx("審査を完了する（デモ）", "Duyệt xong (demo)")}</Button>
        </>
      )}
      {open && (
        <>
          <p className="mt-3">{tx("求人一覧に表示されています。条件の照合は他の求人と同じ基準です。", "Tin đang hiện trong danh sách việc. Độ tương thích tính như mọi tin khác.")}</p>
          <div className="flex flex-wrap gap-2 mt-3">
            <ButtonLink iconRight="arrow-right" href="/hr/jobs">{tx("求人管理へ", "Tới danh sách tin")}</ButtonLink>
            <ButtonLink variant="secondary" icon="edit-02" href={`/hr/jobs/${id}/edit`}>{tx("編集", "Sửa")}</ButtonLink>
          </div>
        </>
      )}
    </Surface>
  );
}
