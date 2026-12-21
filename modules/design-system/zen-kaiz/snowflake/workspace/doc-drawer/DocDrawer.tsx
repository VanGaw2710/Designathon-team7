'use client';

/**
 * DỰNG — drawer phải xem tài liệu .md của library (tab Tổng quan, 2026-11-22). ZEN FREE không có Drawer → dựng theo token ZEN.
 * Provider bọc nội dung tab: Library + Timeline gọi `useDocDrawer().open(id)` — không chuyển trang.
 * Nạp theo nhu cầu: mở drawer mới GET /api/doc?id= (markdown render ở server). <dialog> showModal → Esc + bẫy focus native.
 * Công cụ làm việc → trượt vào ease-zen-standard ≤ motion-fast, không nảy (ui.md › Animation rule).
 * QC 2026-12-03:
 * - Kéo mép trái đổi bề rộng (ResizeHandle · prefs docWidth) — rộng nhất vẫn chừa nền để còn bấm ra ngoài đóng
 * - Nút </> (chỉ next dev + file .md trong context/ · modules/, trừ source-of-truth/) → chế độ Markdown. "Lưu đề xuất" KHÔNG ghi file: thêm 1 đề xuất vào localStorage
 *   → hộp thư /qc, Claude áp vào file + ghi changelog (src/lib/doc-proposals.ts). "Lưu thẳng vào file" = sửa vặt, không qua AI (POST /api/doc).
 *   Dòng `<!-- AI: … -->` = nhờ AI viết đoạn đó. Đang sửa dở mà đóng / huỷ → hỏi lại ngay ở thanh dưới (không mở hộp thoại chồng)
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Badge } from '@zen/foundation/badge/Badge';
import { Button } from '@zen/foundation/button/Button';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Skeleton } from '@zen/foundation/skeleton/Skeleton';
import { Icon } from '@zen/foundation/icon/Icon';
import { Tooltip } from '@zen/foundation/tooltip/Tooltip';
import { IconArrowUpRightLine, IconCode02Line, IconPlayCircleLine, IconStars01Line, IconXSmallLine } from '@zen/foundation/icon/icons';
import { InlineMessage } from '@zen/foundation/inline-message/InlineMessage';
import { TextField } from '@zen/foundation/input/Input';
import { cn } from '@zen/lib/cn';
import { ResizeHandle } from '@zen/snowflake/workspace/resize-handle/ResizeHandle';
import { addProposal, DOC_PROPOSALS_KEY, lineStats, newAiRequests, readProposals, removeProposal, type DocProposal } from '@/lib/doc-proposals';
import { formatDate } from '@/lib/format';
import { DOC_WIDTH, readPrefs, writePrefs } from '@/lib/workspace-prefs';

type Doc = { id: string; title: string; type: string; href: string; date: string; demo: string; html: string | null; editable?: boolean; markdown?: string };
type State = { id: string; title: string } & ({ status: 'loading' } | { status: 'ok'; doc: Doc } | { status: 'error'; error: string });
type Edit = { base: string; draft: string; reason: string };

/** Sửa tài liệu chỉ ở next dev — bản deploy chỉ để review (QC 2026-12-03) */
const EDITABLE = process.env.NODE_ENV === 'development';
/** Chừa nền bên trái drawer để còn bấm ra ngoài đóng: p-3 hai bên (24) + 160 */
const BACKDROP_GAP = 184;

async function requestDoc(url: string, init?: RequestInit): Promise<Doc> {
  const res = await fetch(url, init);
  const out = (await res.json().catch(() => ({}))) as Doc & { error?: string };
  if (!res.ok) throw new Error(out.error ?? `Lỗi ${res.status}`);
  return out;
}

/** 15:32 03/12 — vi-VN của Intl ra "03-12" khi chỉ lấy ngày + tháng */
const when = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())} ${p(d.getDate())}/${p(d.getMonth() + 1)}`;
};
const isSaveKey = (e: KeyboardEvent) => (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's';

/** `find` (QC 2026-12-20 đợt 9 #9): nạp xong cuộn tới đoạn đầu tiên chứa chữ này (vd mã `REQ-006`) và tô nhạt — thẻ Mô tả bước dùng */
const Ctx = createContext<{ open: (id: string, title: string, find?: string) => void } | null>(null);

export function useDocDrawer() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useDocDrawer phải nằm trong <DocDrawerProvider>');
  return c;
}

export function DocDrawerProvider({ children, dataId = 'doc-drawer' }: { children: ReactNode; dataId?: string }) {
  const [state, setState] = useState<State | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const req = useRef(0);
  const [width, setWidth] = useState<number>(DOC_WIDTH.default);
  const [vw, setVw] = useState(() => (typeof window === 'undefined' ? 0 : window.innerWidth));
  const [edit, setEdit] = useState<Edit | null>(null);
  /** Đang sửa dở mà đóng drawer (close) / rời chế độ Markdown (leave) → hỏi ở thanh dưới */
  const [ask, setAsk] = useState<'close' | 'leave' | null>(null);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [proposals, setProposals] = useState<DocProposal[]>([]);
  const [find, setFind] = useState<string | null>(null);
  const articleRef = useRef<HTMLElement>(null);

  /** quiet = nạp lại tài liệu đang mở, giữ nội dung cũ tới khi có bản mới (không hiện skeleton) */
  const load = useCallback((id: string, title: string, quiet = false) => {
    const n = ++req.current;
    if (!quiet) setState({ id, title, status: 'loading' });
    requestDoc(`/api/doc?id=${encodeURIComponent(id)}`)
      .then((doc) => n === req.current && setState({ id, title, status: 'ok', doc }))
      .catch((e: Error) => n === req.current && setState({ id, title, status: 'error', error: e.message }));
  }, []);

  const open = useCallback(
    (id: string, title: string, target?: string) => {
      setFind(target ?? null);
      setEdit(null);
      setAsk(null);
      setNotice(null);
      setWidth(readPrefs().docWidth);
      setVw(window.innerWidth);
      setProposals(readProposals());
      load(id, title);
    },
    [load],
  );
  const close = () => {
    req.current++;
    setFind(null);
    setState(null);
    setEdit(null);
    setAsk(null);
  };

  const dirty = !!edit && edit.draft.trim() !== edit.base.trim();
  const requestClose = () => (dirty ? setAsk('close') : close());
  const leaveEdit = () => (dirty ? setAsk('leave') : setEdit(null));
  const stay = () => {
    setAsk(null);
    taRef.current?.focus();
  };
  const discard = () => {
    if (ask === 'close') return close();
    setEdit(null);
    setAsk(null);
  };

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (state && !d.open) d.showModal();
    else if (!state && d.open) d.close();
  }, [state]);

  /* Nạp xong + có `find` → cuộn tới đoạn đầu tiên chứa mã, tô nền vàng nhạt (ưu tiên đoạn mở mục: «REQ-006 —») */
  const loaded = state?.status === 'ok' ? state.doc.html : null;
  useEffect(() => {
    const art = articleRef.current;
    if (!find || !loaded || !art || edit) return;
    const blocks = [...art.querySelectorAll<HTMLElement>('h1, h2, h3, h4, p, li, td')];
    const hit = blocks.find((b) => (b.textContent ?? '').includes(`${find} —`)) ?? blocks.find((b) => (b.textContent ?? '').includes(find));
    if (!hit) return;
    hit.scrollIntoView({ block: 'start' });
    hit.dataset.docFind = '';
    return () => {
      delete hit.dataset.docFind;
    };
  }, [find, loaded, edit]);

  const isOpen = !!state;
  useEffect(() => {
    if (!isOpen) return;
    const on = () => setVw(window.innerWidth);
    addEventListener('resize', on);
    return () => removeEventListener('resize', on);
  }, [isOpen]);

  // Hộp thư xoá đề xuất Claude đã áp (qc-inbox.js phát StorageEvent) / tab khác thêm bớt → đọc lại danh sách;
  // đang ở chế độ đọc thì nạp lại tài liệu luôn vì file có thể vừa đổi
  const docId = state?.id;
  const docTitle = state?.title ?? '';
  const reading = state?.status === 'ok' && !edit;
  useEffect(() => {
    if (!docId) return;
    const on = (e: StorageEvent) => {
      if (e.key !== DOC_PROPOSALS_KEY) return;
      setProposals(readProposals());
      if (reading) load(docId, docTitle, true);
    };
    addEventListener('storage', on);
    return () => removeEventListener('storage', on);
  }, [docId, docTitle, reading, load]);

  const doc = state?.status === 'ok' ? state.doc : null;
  const canEdit = EDITABLE && !!doc?.editable && typeof doc.markdown === 'string';
  const mine = state ? proposals.filter((p) => p.doc === state.id) : [];
  const base = edit?.base ?? '';
  const draft = edit?.draft ?? '';
  const stats = useMemo(() => lineStats(base, draft), [base, draft]);
  const ai = useMemo(() => newAiRequests(base, draft), [base, draft]);

  /** Rộng nhất theo màn đang mở — luôn chừa nền bên trái */
  const limits = { ...DOC_WIDTH, max: Math.max(DOC_WIDTH.min, Math.min(DOC_WIDTH.max, vw - BACKDROP_GAP)) };
  const panelWidth = Math.min(limits.max, Math.max(limits.min, width));

  const startEdit = () => {
    if (typeof doc?.markdown !== 'string') return;
    setNotice(null);
    setSaveError(null);
    setEdit({ base: doc.markdown, draft: doc.markdown, reason: '' });
  };

  /** KHÔNG ghi file — thêm 1 đề xuất, hộp thư /qc mang về cho Claude áp (QC 2026-12-03) */
  const saveProposal = () => {
    if (!state || !doc || !edit || !dirty || busy) return;
    addProposal({ doc: state.id, title: doc.title, href: doc.href, base: edit.base, text: edit.draft, reason: edit.reason.trim(), page: location.pathname });
    setProposals(readProposals());
    setEdit(null);
    setAsk(null);
  };

  /** Sửa vặt — ghi thẳng phần thân vào file (chỉ next dev), file đổi từ lúc mở thì server từ chối */
  const saveDirect = async () => {
    if (!state || !edit || !dirty || ai.length) return;
    const { id, title } = state;
    setBusy(true);
    setSaveError(null);
    try {
      const next = await requestDoc('/api/doc', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id, base: edit.base, markdown: edit.draft }),
      });
      req.current++;
      setState({ id, title, status: 'ok', doc: next });
      setEdit(null);
      setAsk(null);
      setNotice(`Đã lưu thẳng vào ${next.href} — không qua AI, không ghi changelog`);
    } catch (e) {
      setSaveError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  /** Chèn dòng nhờ AI viết tại con trỏ — đứng riêng 1 dòng, con trỏ đặt sẵn chỗ gõ yêu cầu */
  const insertAi = () => {
    const ta = taRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const pre = s > 0 && value[s - 1] !== '\n' ? '\n' : '';
    const post = e < value.length && value[e] !== '\n' ? '\n' : '';
    const head = `${pre}<!-- AI: `;
    ta.focus();
    ta.setRangeText(`${head} -->${post}`, s, e, 'start');
    ta.setSelectionRange(s + head.length, s + head.length);
    const v = ta.value;
    setEdit((x) => x && { ...x, draft: v });
    setSaveError(null);
  };

  const withdraw = (id: string) => {
    removeProposal(id);
    setProposals(readProposals());
  };

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <dialog
        ref={ref}
        data-id={dataId}
        aria-labelledby={`${dataId}-title`}
        onCancel={(e) => {
          e.preventDefault();
          // Esc lần 2 lúc đang hỏi "Bỏ thay đổi?" = đóng, bỏ bản sửa — khớp Chrome: 2 lần Esc liền nhau thì trình duyệt tự đóng dialog dù đã chặn (CloseWatcher)
          if (ask) close();
          else requestClose();
        }}
        // Trình duyệt tự đóng dialog (trường hợp trên) → đồng bộ lại state, không để panel treo trong dialog đã đóng
        onClose={() => state && close()}
        className="fixed inset-0 m-0 size-full max-h-none max-w-none bg-transparent p-0 backdrop:bg-transparent"
      >
        {state && (
          <div className="flex size-full justify-end p-3">
            {/* Nền mờ cùng nhịp panel (motion-fast) — animate-zen-fade-in mặc định 300ms, chậm hơn panel */}
            <div data-id={`${dataId}-backdrop`} className="absolute inset-0 animate-[zen-fade-in_var(--transition-duration-zen-fast)_var(--ease-zen-standard)_both] zen-bg-overlay" onClick={requestClose} />
            {/* QC 2026-12-03: bề rộng động (kéo mép trái) → style width; bỏ overflow-hidden để tay kéo không bị cắt nửa */}
            <aside
              ref={panelRef}
              data-id={`${dataId}-panel`}
              style={{ width: panelWidth }}
              className="ws-float relative flex max-w-full animate-[zen-slide-in-right_var(--transition-duration-zen-fast)_var(--ease-zen-standard)_both] flex-col"
            >
              <ResizeHandle
                edge="left"
                limits={limits}
                label="Kéo để đổi bề rộng drawer tài liệu"
                dataId={`${dataId}-resize`}
                getWidth={() => panelRef.current?.getBoundingClientRect().width ?? panelWidth}
                onResize={(w, persist) => {
                  setWidth(w);
                  if (persist) writePrefs({ docWidth: w });
                }}
              />
              <header data-id={`${dataId}-header`} className="flex items-start gap-3 border-b px-(--zen-space-inset_xl) py-4">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <h2 id={`${dataId}-title`} data-id={`${dataId}-title`} className="text-zen-subheading font-zen-bold zen-object-primary">
                    {doc?.title ?? state.title}
                  </h2>
                  {doc && (
                    <p data-id={`${dataId}-meta`} className="flex flex-wrap items-center gap-2 text-zen-body_sm zen-object-tertiary">
                      {doc.type && (
                        <Badge dataId={`${dataId}-type`} size="sm">
                          {doc.type}
                        </Badge>
                      )}
                      <code data-id={`${dataId}-path`}>{doc.href}</code>
                      {doc.date && <span>· {formatDate(doc.date)}</span>}
                    </p>
                  )}
                  {/* QC 2026-11-30: link demo dưới mô tả — chỉ tài liệu có `demo` trong library.md, mở tab mới (prototype /proto/… là trang riêng) */}
                  {doc?.demo && (
                    <a
                      data-id={`${dataId}-demo`}
                      href={doc.demo}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex w-fit items-center gap-1 rounded-zen-xs text-zen-body_sm zen-object-link underline-offset-2 hover:underline"
                    >
                      <Icon glyph={IconPlayCircleLine} size={16} className="shrink-0" />
                      Xem demo
                      <Icon glyph={IconArrowUpRightLine} size={16} className="shrink-0" />
                    </a>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {canEdit && (
                    <Tooltip content={edit ? 'Về chế độ đọc' : 'Sửa markdown'} side="bottom" dataId={`${dataId}-mode-tooltip`}>
                      <IconButton
                        dataId={`${dataId}-mode`}
                        icon={IconCode02Line}
                        label={edit ? 'Về chế độ đọc' : 'Sửa markdown'}
                        aria-pressed={!!edit}
                        level={edit ? 'secondary' : 'flat'}
                        size="sm"
                        onClick={edit ? leaveEdit : startEdit}
                      />
                    </Tooltip>
                  )}
                  <IconButton dataId={`${dataId}-close`} icon={IconXSmallLine} label="Đóng (Esc)" level="flat" size="sm" onClick={requestClose} />
                </div>
              </header>
              <div data-id={`${dataId}-body`} className={cn('min-h-0 flex-1 px-(--zen-space-inset_xl) py-4', edit ? 'flex flex-col gap-2' : 'overflow-y-auto')}>
                {edit ? (
                  <>
                    <div data-id={`${dataId}-editor-bar`} className="flex items-center gap-2">
                      <p className="min-w-0 flex-1 text-zen-body_sm zen-object-tertiary">Sửa thẳng chữ, hoặc chèn dòng nhờ AI viết tại chỗ cần · Cmd/Ctrl+S lưu đề xuất</p>
                      <Button dataId={`${dataId}-ai`} level="flat" size="sm" leadingIcon={IconStars01Line} onClick={insertAi}>
                        Nhờ AI viết
                      </Button>
                    </div>
                    <textarea
                      ref={taRef}
                      data-id={`${dataId}-editor`}
                      aria-label={`Markdown — ${doc?.title ?? state.title}`}
                      value={edit.draft}
                      spellCheck={false}
                      autoFocus
                      onChange={(e) => {
                        const v = e.target.value;
                        setEdit((x) => x && { ...x, draft: v });
                        setSaveError(null);
                      }}
                      onKeyDown={(e) => {
                        if (!isSaveKey(e)) return;
                        e.preventDefault();
                        saveProposal();
                      }}
                      className="min-h-0 flex-1 resize-none rounded-zen-input_md zen-bg-neutral_subtle p-3 font-mono text-zen-body_sm zen-object-primary"
                    />
                  </>
                ) : (
                  <>
                    {notice && (
                      <InlineMessage dataId={`${dataId}-notice`} theme="positive" dismissible onDismiss={() => setNotice(null)} className="mb-4">
                        {notice}
                      </InlineMessage>
                    )}
                    {mine.length > 0 && (
                      <InlineMessage dataId={`${dataId}-pending`} theme="info" title={`${mine.length} đề xuất chờ AI áp vào file`} className="mb-4">
                        <p>
                          Gõ <code>/qc</code> bên Claude để áp — áp xong đề xuất tự biến khỏi đây.
                        </p>
                        <ul data-id={`${dataId}-pending-list`} className="mt-2 flex flex-col gap-1">
                          {mine.map((p) => {
                            const st = lineStats(p.base, p.text);
                            const n = newAiRequests(p.base, p.text).length;
                            return (
                              <li key={p.id} data-id={`${dataId}-pending-item`} className="flex items-center gap-2">
                                <span className="min-w-0 flex-1 truncate text-zen-body_sm zen-object-secondary">
                                  {when(p.at)} · +{st.add} −{st.del} dòng{n ? ` · ${n} dòng nhờ AI` : ''}
                                  {p.reason ? ` · ${p.reason}` : ''}
                                </span>
                                <Button dataId={`${dataId}-pending-withdraw`} level="flat" size="xs" onClick={() => withdraw(p.id)}>
                                  Rút lại
                                </Button>
                              </li>
                            );
                          })}
                        </ul>
                      </InlineMessage>
                    )}
                    {state.status === 'loading' && (
                      <div data-id={`${dataId}-loading`} className="flex flex-col gap-3">
                        <Skeleton size="sm" className="w-2/3" />
                        <Skeleton size="2xs" className="w-full" />
                        <Skeleton size="2xs" className="w-full" />
                        <Skeleton size="2xs" className="w-4/5" />
                      </div>
                    )}
                    {state.status === 'error' && (
                      <InlineMessage dataId={`${dataId}-error`} theme="negative" title="Không đọc được tài liệu">
                        {state.error}
                      </InlineMessage>
                    )}
                    {doc && doc.html === null && (
                      <InlineMessage dataId={`${dataId}-missing`} theme="warning" title="Chưa có file">
                        Tạo file <code>{doc.href}</code> trong repo rồi mở lại.
                      </InlineMessage>
                    )}
                    {doc?.html && <article ref={articleRef} data-id={`${dataId}-content`} className="zen-prose text-zen-body_md [&_table]:table [&_table]:w-full [&_[data-doc-find]]:rounded-zen-sm [&_[data-doc-find]]:zen-bg-warning_subtle" dangerouslySetInnerHTML={{ __html: doc.html }} />}
                  </>
                )}
              </div>
              {edit && (
                <footer data-id={`${dataId}-footer`} className="flex flex-col gap-2 border-t px-(--zen-space-inset_xl) py-3">
                  <TextField
                    dataId={`${dataId}-reason`}
                    size="sm"
                    aria-label="Lý do sửa"
                    placeholder="Lý do sửa — AI ghi vào bảng Lịch sử thay đổi (không bắt buộc)"
                    value={edit.reason}
                    onChange={(e) => {
                      const v = e.target.value;
                      setEdit((x) => x && { ...x, reason: v });
                    }}
                    onKeyDown={(e) => {
                      if (!isSaveKey(e)) return;
                      e.preventDefault();
                      saveProposal();
                    }}
                  />
                  {/* Nút dồn TRÁI: chip "Ghi chú UI" của UI Annotate (next dev — đúng lúc có chế độ sửa) cố định góc dưới phải, nổi trên cả dialog */}
                  {ask ? (
                    <div data-id={`${dataId}-discard`} role="alert" className="flex items-center gap-2">
                      <p className="text-zen-body_md font-zen-medium zen-object-primary">Bỏ các thay đổi chưa lưu?</p>
                      <Button dataId={`${dataId}-discard-confirm`} level="danger-subtle" size="sm" onClick={discard}>
                        Bỏ thay đổi
                      </Button>
                      <Button dataId={`${dataId}-discard-stay`} level="flat" size="sm" onClick={stay}>
                        Ở lại sửa
                      </Button>
                      <p className="min-w-0 flex-1 truncate text-zen-body_sm zen-object-tertiary">Esc lần nữa: đóng, bỏ luôn</p>
                    </div>
                  ) : (
                    <div data-id={`${dataId}-actions`} className="flex items-center gap-2">
                      <Button dataId={`${dataId}-save`} level="primary" size="sm" disabled={!dirty || busy} onClick={saveProposal}>
                        Lưu đề xuất
                      </Button>
                      <Tooltip content="Sửa vặt (chính tả): ghi ngay vào file, không qua AI, không ghi changelog" dataId={`${dataId}-save-direct-tooltip`}>
                        <Button dataId={`${dataId}-save-direct`} level="tertiary" size="sm" loading={busy} disabled={!dirty || ai.length > 0} onClick={saveDirect}>
                          Lưu thẳng vào file
                        </Button>
                      </Tooltip>
                      <Button dataId={`${dataId}-cancel`} level="flat" size="sm" onClick={leaveEdit}>
                        Huỷ
                      </Button>
                      <p
                        data-id={`${dataId}-status`}
                        aria-live="polite"
                        className={cn('min-w-0 flex-1 truncate text-zen-body_sm', saveError ? 'zen-object-error' : 'zen-object-tertiary')}
                      >
                        {saveError ??
                          (dirty ? `Đã sửa · +${stats.add} −${stats.del} dòng${ai.length ? ` · ${ai.length} dòng nhờ AI → chỉ Lưu đề xuất` : ''}` : 'Chưa sửa gì')}
                      </p>
                    </div>
                  )}
                </footer>
              )}
            </aside>
          </div>
        )}
      </dialog>
    </Ctx.Provider>
  );
}
