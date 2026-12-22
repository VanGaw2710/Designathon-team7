"use client";
import Link from "next/link";
import { useState } from "react";
import { IconButton, Button, Icon, Chip, Surface } from "@vn/components/ui";
import { Input } from "@vn/components/Field";
import { Screen, TopBar } from "@vn/components/worker/Shell";
import { AIThinking } from "@vn/components/worker/Blocks";
import { findJob } from "@vn/lib/hr-state";
import { answer, suggestedQuestions, type Answer } from "@vn/lib/ask";
import { jobTitle, useLang, useT } from "@vn/lib/i18n";
import { useApp, useJobs, useNow, useViewer } from "@vn/lib/store";

/** AI Q&A: ask in Vietnamese, English or Japanese, answers cite specific jobs. */
export default function Ask() {
  const { p } = useViewer();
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
    { title: t("Tìm trong việc làm đang tuyển", "掲載中の求人から検索", "Searching open jobs"), sub: t("Lương thực nhận, ký túc xá, người Việt", "手取り給与・寮・先輩の人数", "Take-home pay, dorms, co-workers") },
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
    <Screen>
      <TopBar title={t("Hỏi trợ lý AI", "AIアシスタントに質問", "Ask AI assistant")} sub={t("Trả lời từ việc làm trong app", "アプリ内の求人データから回答", "Answers from jobs in this app")} />
      <div className="px-5 lg:px-0 max-w-[640px] grid grid-cols-1 gap-4 pb-40">
        {log.length === 0 && !busy && (
          <Surface as="section" variant="outline" pad="md">
            <p className="t-sub">{t("Bạn muốn biết gì?", "何を知りたいですか？", "What would you like to know?")}</p>
            <p className="t-sm text-muted mt-1">{t("Hỏi bằng tiếng Việt, gõ hoặc nói. Trợ lý chỉ dẫn số [1], [2] tới việc cụ thể.", "入力または音声で質問できます。[1]、[2]で対象求人に移動します。", "Type or speak your question. Citations [1], [2] link to specific jobs.")}</p>
            <div className="mt-3 flex flex-wrap gap-2">{suggested.map((s) => <Chip wrap key={s} onClick={() => ask(s)}>{s}</Chip>)}</div>
          </Surface>
        )}
        {log.map((x, i) => (
          <article key={i} className="grid grid-cols-1 gap-2">
            <p className="justify-self-end max-w-[85%] rounded-2xl rounded-br-md ink px-3 py-2">{x.q}</p>
            <Surface pad="sm">
              <p className="t-sm font-semibold flex items-center gap-1.5 mb-1.5"><Icon name="stars-01" solid size={16} />{t("Trợ lý", "アシスタント", "Assistant")}</p>
              <p>{x.a}</p>
              {x.cites.length > 0 && (
                <ol className="mt-3 grid grid-cols-1 gap-1.5">
                  {x.cites.map((id, k) => {
                    const j = findJob(id, custom)!;
                    return <li key={id}><Surface as={Link} variant="inset" href={`/worker/jobs/${id}`} className="flex items-center gap-2 px-3 py-2 pressable t-sm"><b className="tnum">[{k + 1}]</b><span className="flex-1 min-w-0 truncate">{jobTitle(j, lang)} · {j.company}</span><Icon name="chevron-right-01" size={16} /></Surface></li>;
                  })}
                </ol>
              )}
            </Surface>
          </article>
        ))}
        {busy && (
          <Surface pad="sm">
            <p className="justify-self-end mb-3 t-sm text-muted">“{busy}”</p>
            <AIThinking steps={thinkSteps} stepMs={500} onDone={() => { setLog((l) => [...l, answer(busy, p, jobs, now)]); setBusy(null); }} />
          </Surface>
        )}
        {last && !busy && (
          <div className="flex flex-wrap gap-2">{last.follow.map((f) => <Chip wrap key={f} onClick={() => ask(f)}>{f}</Chip>)}</div>
        )}
        <p className="t-sm text-muted">{t("Trợ lý trả lời từ dữ liệu việc làm trong app. Bạn luôn là người quyết định.", "アプリ内の求人データをもとに回答します。最終判断はご自身で行ってください。", "Answers come from jobs listed in the app. You make the final choice.")}</p>
      </div>

      {/* QC 2026-12-22: Chatbot là tab → ô hỏi nằm trên BottomNav (cao 64px + safe-b) ở mobile */}
      <form className="fixed bottom-[calc(64px+max(16px,env(safe-area-inset-bottom)))] lg:bottom-0 inset-x-0 z-20 lg:left-[max(248px,calc((100vw-1440px)/2+248px))] bg-[color-mix(in_oklab,var(--color-bg-canvas)_90%,transparent)] backdrop-blur-xl border-t border-hair" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
        <div className="mx-auto max-w-[640px] px-5 py-3 flex gap-2">
          <IconButton variant="secondary" pressed={listening} label={listening ? t("Đang nghe", "聞き取り中", "Listening") : t("Nói câu hỏi", "音声で質問", "Speak question")} onClick={mic} disabled={listening}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg></IconButton>
          <Input className="flex-1" value={listening ? t("Đang nghe…", "聞き取り中…", "Listening…") : q} onChange={(e) => setQ(e.target.value)} placeholder={t("Hỏi về lương, ký túc xá, ngày bắt đầu…", "給与・寮・開始日などを質問…", "Ask about pay, dorms, start date…")} aria-label={t("Câu hỏi", "質問", "Question")} readOnly={listening} />
          <Button type="submit" disabled={!q.trim() || !!busy} aria-label={t("Gửi câu hỏi", "質問を送信", "Send question")} icon="send-01">{t("Hỏi", "質問", "Ask")}</Button>
        </div>
      </form>
    </Screen>
  );
}
