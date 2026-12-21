'use client';

import { useEffect, useRef, useState } from 'react';
import { AIInsightCard, AIThinkingSteps } from '@zen/recipes/ui/ai-kit/AIKit';
import { Button } from '@zen/foundation/button/Button';
import { InlineMessage } from '@zen/foundation/inline-message/InlineMessage';
import { ChatComposer, ChatHeader, ChatMessageActions, ChatMessageBubble, ChatRunStatus, ChatStarter, ChatThread, type ChatRunState } from '@zen/recipes/ui/ai-kit/Chat';
import { AICitations, ChatAttachButton, ChatAttachments, ChatFeedback, type ChatFeedbackValue } from '@zen/recipes/ui/ai-kit/ChatExtras';
import type { UploadItem } from '@zen/recipes/ui/file-upload/FileUpload';

/* DỰNG — nội dung mock */
export function Insight() {
  const [state, setState] = useState<'idle' | 'loading' | 'applied' | 'dismissed'>('idle');
  if (state === 'dismissed')
    return (
      <Button level="secondary" size="sm" onClick={() => setState('idle')} dataId="ai-demo-restore">
        Hiện lại gợi ý
      </Button>
    );
  return (
    <div className="w-full max-w-sm">
      <AIInsightCard
        impactTag={state === 'applied' ? 'Đã áp dụng' : 'Tiết kiệm ~120.000đ/tháng'}
        impactTone={state === 'applied' ? 'accent' : 'positive'}
        title="Dời giờ chạy máy giặt sang 11:00–14:00"
        description="Khung giờ tấm pin phát nhiều nhất trong ngày."
        reasoning="3 tuần gần đây bạn giặt lúc 20:00, khi điện lấy từ lưới. Từ 11:00–14:00 hệ thống thường dư khoảng 2,1 kWh."
        primaryAction={state === 'applied' ? undefined : { label: 'Áp dụng', loading: state === 'loading', onClick: () => { setState('loading'); setTimeout(() => setState('applied'), 900); } }}
        secondaryAction={{ label: 'Để tôi chỉnh giờ', onClick: () => {} }}
        onDismiss={() => setState('dismissed')}
        dataId="ai-demo"
      />
    </div>
  );
}

const STEPS = [
  { id: 'read', label: 'Đọc ảnh', detail: 'Ảnh rõ, đủ sáng' },
  { id: 'detect', label: 'Tìm vùng lá bị bệnh', detail: 'Thấy 2 vùng đốm nâu' },
  { id: 'match', label: 'Đối chiếu 48 loại bệnh phổ biến', detail: 'Gần nhất: đạo ôn lá (độ tin cậy 87%)' },
  { id: 'advise', label: 'Soạn gợi ý xử lý', detail: 'Ưu tiên biện pháp ít hoá chất' },
];

export function Steps() {
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(false);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <AIThinkingSteps
        key={run}
        steps={STEPS}
        autoPlay
        intervalMs={700}
        onComplete={() => setDone(true)}
        dataId="ai-steps-demo"
      />
      {done && (
        <div className="animate-zen-slide-up">
          <InlineMessage tone="positive" title="Phân tích xong" dataId="ai-steps-done">
            Kết quả chỉ để tham khảo — hỏi cán bộ khuyến nông khi cần.
          </InlineMessage>
        </div>
      )}
      <Button level="secondary" size="sm" className="self-start" onClick={() => { setDone(false); setRun((r) => r + 1); }} dataId="ai-steps-replay">
        Chạy lại
      </Button>
    </div>
  );
}

/* ---------- Khung chat (QC 2026-12-14) — DỰNG: câu trả lời mock, stream giả bằng setInterval ---------- */
type Msg = { id: number; author: 'user' | 'assistant'; text: string; state?: 'complete' | 'stopped'; files?: string[] };
const SOURCES = [
  { id: 'ss', title: 'Thông số TV Samsung 55 inch — trang sản phẩm', href: '#samsung' },
  { id: 'lg', title: 'Thông số TV LG 55 inch — trang sản phẩm', href: '#lg' },
];
const PROMPTS = [
  { id: 'tv', label: 'So sánh hai TV 55 inch', prompt: 'So sánh giúp tôi TV Samsung 55 inch và LG 55 inch' },
  { id: 'fridge', label: 'Tủ lạnh nào tiết kiệm điện?', prompt: 'Tủ lạnh nào dưới 10 triệu tiết kiệm điện nhất?' },
  { id: 'error', label: 'Thử một câu bị lỗi', prompt: 'Câu này mô phỏng lỗi kết nối' },
];
const ANSWER = 'Cả hai đều 4K, 120Hz. Samsung sáng hơn, hợp phòng nhiều nắng. LG góc nhìn rộng và màu đen sâu hơn, hợp xem phim buổi tối. Nếu phòng khách có cửa sổ lớn, chọn Samsung; xem phim là chính, chọn LG.';

/** Khung chat hoàn chỉnh: mở đầu → gửi → đang xử lý → trả lời hiện dần (Dừng được) → sao chép / tạo lại · câu thứ 3 mô phỏng lỗi + Thử lại */
export function Demo() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState<ChatRunState>('idle');
  const [live, setLive] = useState('');
  const [copied, setCopied] = useState<number | null>(null);
  const [lastPrompt, setLastPrompt] = useState('');
  const [rating, setRating] = useState<Record<number, ChatFeedbackValue>>({});
  const [files, setFiles] = useState<UploadItem[]>([]);
  const timer = useRef(0);
  /* DỰNG — tải giả: tệp .exe báo lỗi, còn lại chạy % rồi xong */
  const addFiles = (list: File[]) => {
    const items = list.map((f, i) => ({ id: `${Date.now()}-${i}`, name: f.name, size: f.size, status: 'uploading' as const, progress: 0 }));
    setFiles((cur) => [...cur, ...items]);
    items.forEach((it) => {
      if (it.name.endsWith('.exe')) return window.setTimeout(() => setFiles((cur) => cur.map((x) => (x.id === it.id ? { ...x, status: 'error', error: 'Không hỗ trợ tệp .exe' } : x))), 600);
      [40, 80, 100].forEach((p, k) => window.setTimeout(() => setFiles((cur) => cur.map((x) => (x.id === it.id ? { ...x, progress: p, status: p === 100 ? 'done' : 'uploading' } : x))), 350 * (k + 1)));
    });
  };
  const liveRef = useRef('');
  useEffect(() => () => window.clearInterval(timer.current), []);

  const run = (prompt: string) => {
    setLastPrompt(prompt);
    setStatus('loading');
    liveRef.current = '';
    setLive('');
    window.setTimeout(() => {
      if (prompt.includes('lỗi')) return setStatus('error');
      setStatus('streaming');
      const words = ANSWER.split(' ');
      let i = 0;
      timer.current = window.setInterval(() => {
        liveRef.current = words.slice(0, ++i).join(' ');
        setLive(liveRef.current);
        if (i >= words.length) finish('complete');
      }, 60);
    }, 700);
  };
  const finish = (state: 'complete' | 'stopped') => {
    window.clearInterval(timer.current);
    const text = liveRef.current;
    setMsgs((m) => [...m, { id: Date.now(), author: 'assistant', text, state }]);
    setLive('');
    setStatus(state === 'stopped' ? 'stopped' : 'idle');
  };
  const send = (text: string) => {
    const attached = files.filter((f) => f.status === 'done').map((f) => f.name);
    setMsgs((m) => [...m, { id: Date.now(), author: 'user', text: attached.length ? `${text}\n\nĐính kèm: ${attached.join(', ')}` : text }]);
    setFiles([]);
    setDraft('');
    run(text);
  };
  const reset = () => {
    window.clearInterval(timer.current);
    setMsgs([]);
    setLive('');
    setStatus('idle');
  };

  return (
    <div data-id="ai-chat-demo" className="flex h-140 w-full max-w-md flex-col overflow-hidden rounded-zen-2xl border zen-border-neutral_pale zen-bg-layer-3 shadow-zen-bottom_01">
      <ChatHeader subtitle="Tư vấn chọn sản phẩm điện máy" onNewChat={msgs.length ? reset : undefined} dataId="ai-chat-demo-header" />
      <ChatThread
        emptyState={<ChatStarter description="Hỏi về sản phẩm, so sánh hay tư vấn chọn mua." prompts={PROMPTS} onSelect={send} dataId="ai-chat-demo-starter" />}
        liveContent={
          (status === 'loading' || status === 'streaming' || status === 'error' || status === 'stopped') && (
            <div className="flex flex-col gap-3">
              {status === 'streaming' && <ChatMessageBubble author="assistant" content={live} state="streaming" dataId="ai-chat-demo-live" />}
              <ChatRunStatus status={status} onRetry={() => run(lastPrompt.replace('lỗi', 'ổn'))} dataId="ai-chat-demo-status" />
            </div>
          )
        }
        dataId="ai-chat-demo-thread"
      >
        {msgs.map((m) => (
          <ChatMessageBubble
            key={m.id}
            author={m.author}
            content={m.text}
            state={m.state}
            actions={
              m.author === 'assistant' && (
                <div className="flex flex-col gap-2">
                <AICitations sources={SOURCES} dataId={`ai-chat-demo-sources-${m.id}`} />
                <div className="flex flex-wrap items-center gap-1">
                <ChatMessageActions
                  copyState={copied === m.id ? 'copied' : 'idle'}
                  onCopy={() => { void navigator.clipboard?.writeText(m.text); setCopied(m.id); window.setTimeout(() => setCopied(null), 1500); }}
                  onRegenerate={() => { setMsgs((all) => all.filter((x) => x.id !== m.id)); run(lastPrompt); }}
                  disabled={status === 'loading' || status === 'streaming'}
                  dataId={`ai-chat-demo-actions-${m.id}`}
                />
                <ChatFeedback value={rating[m.id] ?? null} onChange={(v) => setRating((r) => ({ ...r, [m.id]: v }))} dataId={`ai-chat-demo-feedback-${m.id}`} />
                </div>
                </div>
              )
            }
            dataId={`ai-chat-demo-msg-${m.id}`}
          />
        ))}
      </ChatThread>
      <ChatComposer
        value={draft}
        onChange={setDraft}
        onSubmit={send}
        onStop={() => finish('stopped')}
        status={status}
        leadingActions={<ChatAttachButton onAdd={addFiles} dataId="ai-chat-demo-attach" />}
        attachments={<ChatAttachments items={files} onRemove={(id) => setFiles((cur) => cur.filter((f) => f.id !== id))} dataId="ai-chat-demo-files" />}
        hint="AI có thể sai — kiểm tra lại thông tin quan trọng."
        dataId="ai-chat-demo-composer"
      />
    </div>
  );
}

/** Bubble 3 trạng thái: hoàn tất (kèm thao tác) · đang hiện dần · đã dừng */
export function Bubbles() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4" data-id="ai-bubbles-demo">
      <ChatMessageBubble author="user" content="Máy lọc nước RO có cần thay lõi thường xuyên không?" dataId="ai-bubbles-demo-user" />
      <ChatMessageBubble author="assistant" content="Lõi thô nên thay 3–6 tháng, lõi RO khoảng 2–3 năm tuỳ chất lượng nước." actions={<ChatMessageActions onCopy={() => {}} onRegenerate={() => {}} dataId="ai-bubbles-demo-actions" />} dataId="ai-bubbles-demo-done" />
      <ChatMessageBubble author="assistant" content="Đang tìm các mẫu máy lọc nước" state="streaming" dataId="ai-bubbles-demo-streaming" />
      <ChatMessageBubble author="assistant" content="Mẫu phù hợp gia đình 4 người là" state="stopped" dataId="ai-bubbles-demo-stopped" />
    </div>
  );
}

/** Ô nhập: trống (Gửi khoá) · đang chạy (nút Dừng) · bị khoá — kèm 4 trạng thái của ChatRunStatus */
export function Composer() {
  const [v, setV] = useState('');
  return (
    <div className="flex w-full max-w-md flex-col gap-3" data-id="ai-composer-demo">
      <ChatComposer value={v} onChange={setV} onSubmit={() => setV('')} dataId="ai-composer-demo-idle" />
      <ChatComposer value="So sánh hai TV 55 inch" onChange={() => {}} onSubmit={() => {}} onStop={() => {}} status="streaming" dataId="ai-composer-demo-running" />
      <ChatComposer value="" onChange={() => {}} onSubmit={() => {}} disabled placeholder="Trợ lý đang bảo trì" dataId="ai-composer-demo-disabled" />
      <div className="flex flex-col gap-2 px-4">
        <ChatRunStatus status="loading" dataId="ai-composer-demo-loading" />
        <ChatRunStatus status="streaming" dataId="ai-composer-demo-streaming" />
        <ChatRunStatus status="stopped" dataId="ai-composer-demo-stopped" />
        <ChatRunStatus status="error" onRetry={() => {}} dataId="ai-composer-demo-error" />
      </div>
    </div>
  );
}

/** Khối P1: nguồn tham chiếu · đánh giá câu trả lời · chip tệp đính kèm (đang tải / xong / lỗi) */
export function Extras() {
  const [v, setV] = useState<ChatFeedbackValue>('up');
  const files: UploadItem[] = [
    { id: 'a', name: 'hoa-don-thang-11.pdf', size: 482000, status: 'done' },
    { id: 'b', name: 'anh-tu-lanh.webp', size: 1240000, status: 'uploading', progress: 60 },
    { id: 'c', name: 'setup.exe', size: 3100000, status: 'error', error: 'Không hỗ trợ tệp .exe' },
  ];
  return (
    <div className="flex w-full max-w-md flex-col gap-6" data-id="ai-extras-demo">
      <AICitations sources={SOURCES} defaultOpen dataId="ai-extras-demo-sources" />
      <div className="flex flex-col gap-2">
        <ChatFeedback value={v} onChange={setV} dataId="ai-extras-demo-feedback" />
        <ChatFeedback value={null} onChange={() => {}} status="saving" dataId="ai-extras-demo-feedback-saving" />
        <ChatFeedback value="down" onChange={() => {}} status="error" dataId="ai-extras-demo-feedback-error" />
      </div>
      <ChatAttachments items={files} onRemove={() => {}} onRetry={() => {}} dataId="ai-extras-demo-files" />
    </div>
  );
}
