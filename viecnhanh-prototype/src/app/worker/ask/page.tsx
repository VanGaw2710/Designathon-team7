"use client";
import { useState } from "react";
import { IconButton, Button, Icon, Chip, Surface } from "@vn/components/ui";
import { Input } from "@vn/components/Field";
import { Screen } from "@vn/components/worker/Shell";
import { AIThinking } from "@vn/components/worker/Blocks";
import { JobSummaryCard } from "@vn/components/JobSummaryCard";
import { fitOf, scoreMatch } from "@vn/lib/scoring";
import { findJob } from "@vn/lib/hr-state";
import { answer, suggestedQuestions, type Answer } from "@vn/lib/ask";
import { useLang, useT } from "@vn/lib/i18n";
import { useApp, useJobs, useNow, useViewer } from "@vn/lib/store";

/** AI Q&A: ask in Vietnamese, English or Japanese, answers cite specific jobs. */
export default function Ask() {
  const { p, guest } = useViewer();
  const cfg = useApp((s) => s.config);
  const jobs = useJobs();
  const custom = useApp((s) => s.customJobs);
  const lang = useLang();
  const t = useT();
  const now = useNow(60000);
  const [q, setQ] = useState("");
  const [log, setLog] = useState<Answer[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [listening, setListening] = useState(false);

  const suggested = suggestedQuestions(lang);
  const thinkSteps = [
    { title: t("Đọc câu hỏi của bạn", "質問を読み取り中", "Reading your question"), sub: t("Tiếng Việt, tiếng Anh hoặc tiếng Nhật", "ベトナム語・英語・日本語に対応", "English, Vietnamese, or Japanese") },
    { title: t("Tìm trong việc làm đang tuyển", "掲載中の求人から検索", "Searching open jobs"), sub: t("Lương về tay, ký túc xá, người Việt", "手取り給与・寮・先輩の人数", "Take-home pay, dorms, co-workers") },
  ];

  const ask = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setQ("");
    setBusy(trimmed);
  };
  const mic = () => {
    setListening(true);
    setTimeout(() => { setListening(false); setQ(suggested[1]); }, 1500);
  };
  const last = log.at(-1);

  return (
    <Screen className="max-w-[640px] lg:mx-auto">
      <h1 className="t-h1 px-3 lg:px-0 pt-3 lg:pt-4 mb-3">{t("Hỏi ", "", "Ask ")}<span className="t-key">HitoGo</span>{t("", "に質問", "")}</h1>
      <div className="px-3 lg:px-0 max-w-[640px] grid grid-cols-1 gap-3 pb-40">
        {log.length === 0 && !busy && (
          <Surface as="section" variant="outline" pad="md">
            <p className="t-sub">{t("Bạn muốn biết gì?", "何を知りたいですか？", "What would you like to know?")}</p>
            <p className="t-sm text-muted mt-1">{t("Hỏi bằng tiếng Việt, gõ hoặc nói. Trợ lý trả lời ngắn, kèm tối đa 3 việc.", "入力または音声で質問できます。短い回答と最大3件の求人を表示します。", "Type or speak. You get a short answer and up to 3 jobs.")}</p>
            <div className="mt-3 flex flex-wrap gap-2">{suggested.map((s) => <Chip wrap key={s} onClick={() => ask(s)}>{s}</Chip>)}</div>
          </Surface>
        )}
        {log.map((x, i) => (
          <article key={i} className="grid grid-cols-1 gap-2">
            <p className="justify-self-end max-w-[85%] rounded-2xl ink px-3 py-2">{x.q}</p>
            <Surface pad="sm">
              <p className="t-sm font-semibold flex items-center gap-1.5 mb-1.5"><Icon name="stars-01" solid size={16} />{t("Trợ lý", "アシスタント", "Assistant")}</p>
              <p>{x.a}</p>
            </Surface>
            {x.cites.map((id) => { const j = findJob(id, custom)!; return <JobSummaryCard key={id} job={j} dorm={p.relocate} />; })}
          </article>
        ))}
        {busy && (
          <Surface pad="sm">
            <p className="justify-self-end mb-3 t-sm text-muted">“{busy}”</p>
            <AIThinking steps={thinkSteps} stepMs={500} onDone={() => { setLog((l) => [...l, answer(busy, p, jobs, now, { weights: cfg.weights, threshold: cfg.threshold, guest })]); setBusy(null); }} />
          </Surface>
        )}
        {last && !busy && (
          <div className="flex flex-wrap gap-2">{last.follow.map((f) => <Chip wrap key={f} onClick={() => ask(f)}>{f}</Chip>)}</div>
        )}
        <p className="t-sm text-muted">{t("Trợ lý trả lời từ dữ liệu việc làm trong app. Bạn luôn là người quyết định.", "アプリ内の求人データをもとに回答します。最終判断はご自身で行ってください。", "Answers come from jobs listed in the app. You make the final choice.")}</p>
      </div>

      {/* QC 2026-12-22: Chatbot là tab → ô hỏi nằm trên BottomNav (cao 64px + safe-b) ở mobile
          QC 2026-12-23: cùng khung 1440 với phần trả lời, trước chừa 248px cho cột trái đã bỏ nên lệch phải */}
      <form className="fixed bottom-[calc(60px+max(20px,env(safe-area-inset-bottom)))] lg:bottom-0 inset-x-0 z-20 bg-canvas" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
        <div className="mx-auto max-w-[1440px] lg:px-4">
        <div className="mx-auto max-w-[640px] px-3 lg:px-0 py-3 flex gap-2">
          <IconButton variant="secondary" pressed={listening} label={listening ? t("Đang nghe", "聞き取り中", "Listening") : t("Nói câu hỏi", "音声で質問", "Speak question")} onClick={mic} disabled={listening} icon="mic" />
          <Input className="flex-1" value={listening ? t("Đang nghe…", "聞き取り中…", "Listening…") : q} onChange={(e) => setQ(e.target.value)} placeholder={t("Hỏi về lương, ký túc xá, ngày bắt đầu…", "給与・寮・開始日などを質問…", "Ask about pay, dorms, start date…")} aria-label={t("Câu hỏi", "質問", "Question")} readOnly={listening} />
          <Button type="submit" disabled={!q.trim() || !!busy} aria-label={t("Gửi câu hỏi", "質問を送信", "Send question")} icon="send-01">{t("Hỏi", "質問", "Ask")}</Button>
        </div>
        </div>
      </form>
    </Screen>
  );
}
