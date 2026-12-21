'use client';

/**
 * DỰNG — vùng nội dung trang màn Flow viewer: canvas kiểu FigJam (D6) + khung thiết bị chứa iframe prototype + toolbar 4 mode (D7).
 * v3 (2026-11-29, D13 — mẫu /flow của thầy: Điều hướng · Sân khấu · Inspect): canvas CHỈ chứa khung màn; mọi điều khiển cố định ở mép
 *   vùng canvas (CanvasBar, `data-chrome`): trên-trái pill breadcrumb `Nhóm › Flow › n. Màn` (thay tiêu đề 2 dòng bám khung) ·
 *   trên-giữa đổi thiết bị (DeviceSwitch — dời từ chân side panel) · trên-phải Thông tin luồng (mở nổi đè cột phải) + Chạy lại + mở tab mới ·
 *   dưới-giữa toolbar 4 mode · dưới-phải zoom (dời khỏi đáy cột phải — hết bị nút "Ghi chú UI" của UI Annotate đè).
 *   Khung Mobile = vỏ iPhone (viền, bo lớn, Dynamic Island, status bar giả — iframe bắt đầu DƯỚI status bar, không che prototype; màu status bar
 *   lấy theo đỉnh prototype). Desktop / Tablet: khung phẳng như cũ.
 *   Cột phải = Inspect (DevInspector, cắm vào FlowRightColumn qua portal) ở mode Default (chỉ đọc — overlay vẽ khung, không chặn bấm) + Dev
 *   (trỏ chọn element). Mode Dev: bấm vỏ máy = chép context cả màn cho AI.
 * Canvas (canvas-view.ts): cuộn / trackpad = pan · Ctrl/Cmd + cuộn hoặc pinch = zoom quanh con trỏ · giữ Space + kéo / nút giữa = pan ·
 *   MỌI mode: giữ CHUỘT PHẢI kéo = pan (cả trên prototype). Shift+1 = vừa khung · Shift+0 = 100%.
 *   Phím mode: V Default · N Note · C Comment · D Dev. Cmd/Ctrl + \ = ẩn / hiện chrome. ← / → (side panel — FlowPanel) = màn trước / sau;
 *   bấm trong prototype thì chuyển ra qua FLOW_NAV_EVENT.
 * 1 iframe / trang (v2). Đổi mode V/N/C/D KHÔNG nạp lại iframe (2026-11-24): `applyMode` gỡ lớp mode cũ, gắn lớp mode mới.
 *   Chạy lại = dựng lại iframe về src của màn (giữ mode / zoom / cỡ). Inspect quét DOM lúc nạp, lúc đổi cỡ / vào mode Default · Dev, và khi bấm Quét lại.
 * Thẻ Mô tả bước (plan-flow-graph G2, StepCard): mode Default + Dev, nổi cạnh phải khung như panel Ghi chú; nút trên-phải / "Tắt mô tả" bật tắt (prefs `stepCard`).
 *   Canvas hẹp (chừa chỗ thẻ thì khung < 50%) → tự thu Inspect, khung + thẻ dùng chỗ cột phải (QC 2026-12-20 đợt 12 #1); mở lại Inspect vẫn hẹp → thẻ dính mép phải vùng canvas.
 *   Chấm số chỗ bấm (G3): "Bước sau" có `@data-id` → chấm brand đánh số trên element trong iframe (overlay dev-inspect, chỉ khi thẻ đang hiện) ·
 *   bấm chấm = đi bước đó · rê dòng ở thẻ = nháy element · không thấy element / màn không inspect được → thẻ ghi "chưa gắn chỗ bấm".
 * Mode Comment (UI Annotate): danh sách ghi chú của engine ở khối cạnh phải khung. Mode Note (NOTE RULE): dot đỏ trong iframe + NotePanel cạnh khung,
 *   editable (next dev): click element → soạn rule → POST /api/notes → router.refresh().
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import { Badge } from '@zen/foundation/badge/Badge';
import { Button } from '@zen/foundation/button/Button';
import { Icon } from '@zen/foundation/icon/Icon';
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Tooltip } from '@zen/foundation/tooltip/Tooltip';
import { IconAlignLeftLine, IconInfoCircleLine, IconLinkExternalLine, IconRefreshCw01Line } from '@zen/foundation/icon/icons';
import { cn } from '@zen/lib/cn';
import { DeviceSwitch, useBreakpoint } from '@zen/snowflake/workspace/breakpoint-switch/BreakpointSwitch';
import { CanvasBar } from '@zen/snowflake/workspace/canvas-bar/CanvasBar';
import { FlowBreadcrumb } from '@zen/snowflake/workspace/flow-breadcrumb/FlowBreadcrumb';
import { FlowToolbar, type FlowMode } from '@zen/snowflake/workspace/flow-toolbar/FlowToolbar';
import { ZoomControls } from '@zen/snowflake/workspace/zoom-controls/ZoomControls';
import { DevInspector } from '@zen/snowflake/workspace/dev-inspector/DevInspector';
import { useInfoOverlay } from '@zen/snowflake/workspace/flow-right-column/FlowRightColumn';
import { NotePanel, type NoteDoc, type NoteDraft, type NoteFields } from '@zen/snowflake/workspace/note-panel/NotePanel';
import { StepCard } from '@zen/snowflake/workspace/step-card/StepCard';
import { useDocDrawer } from '@zen/snowflake/workspace/doc-drawer/DocDrawer';
import { spotNumbers, type StepGraph } from '@/lib/flow-graph';
import { readPrefs, writePrefs, STEP_CARD_OPEN_EVENT } from '@/lib/workspace-prefs';
import { attachNoteOverlay, describe, selectorOf, type NoteOverlay } from '@/lib/note-overlay';
import type { Note } from '@/lib/store/notes';
import { injectUiAnnotate, type UiAnnotateHandle } from '@/lib/ui-annotate';
import { isChromeToggleKey, toggleChrome } from '@/lib/chrome';
import { aiContext, attachDevInspector, inspect, scanScreen, type DevInspector as DevHandle, type ScreenScan, type Spot } from '@/lib/dev-inspect';
import { DotGrid } from '@zen/recipes/structure/dot-grid/DotGrid';
import { clampZoom, useCanvasView, type View } from '@zen/recipes/structure/canvas-viewport/useCanvasView';
import { deviceHeight, deviceName, frameSize, hasPhoneShell, IOS_MODELS } from '@/lib/device';
import { iosModelForCutout, useIosCutout } from '@/lib/use-ios-cutout';
import { IosDeviceFrame } from '@zen/snowflake/workspace/ios-device-frame/IosDeviceFrame';
import { FLOW_NAV_EVENT, stateLabel } from '@/lib/flow-nav';
import { isTypingTarget, plainKey } from '@/lib/keys';
import type { FlowState } from '@/lib/store/flows';

const GRID = 24;
/** Chừa chỗ hàng điều khiển (trên) + toolbar (dưới) khi "vừa khung" */
const FIT_PAD = { top: 68, bottom: 76, side: 48 };
/** Panel Ghi chú cạnh khung — w-90 (360) · khe với khung · cao tối thiểu khi zoom nhỏ */
const NOTE = { w: 360, gap: 24, minH: 320 };
/** Chừa chỗ thẻ Mô tả bước mà khung nhỏ hơn mức này → thẻ dính mép phải canvas thay vì đẩy khung (plan-flow-graph G2) */
const STEP_DOCK_SCALE = 0.5;
/** Thẻ Mô tả bước bám dọc (QC 2026-12-20 đợt 9 #1): khung trôi lên khỏi vùng nhìn → thẻ dính dưới hàng điều khiển, chừa toolbar dưới (như thẻ dính mép) */
const STEP_STICKY = { top: 56, bottom: 64 };

/** Mode nhớ qua các lần đổi state trong phiên (reload = về Default) */
let lastMode: FlowMode = 'default';

/** Phím chọn nhanh mode toolbar */
const MODE_KEYS: Record<string, FlowMode> = { KeyV: 'default', KeyN: 'note', KeyC: 'comment', KeyD: 'dev' };

/** Màu nền ở đỉnh prototype (cho status bar giả) — đi ngược tổ tiên tới nền không trong suốt. null = không đọc được */
function topColor(doc: Document, w: number): string | null {
  const win = doc.defaultView;
  let el = doc.elementFromPoint(w / 2, 1);
  while (el && win) {
    const c = win.getComputedStyle(el).backgroundColor;
    if (c && !/rgba?\([^)]*,\s*0\)$/.test(c) && c !== 'transparent') return c;
    el = el.parentElement;
  }
  return null;
}
const isDark = (rgb: string) => {
  const [r, g, b] = (rgb.match(/[\d.]+/g) ?? []).map(Number);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128;
};

export type FlowViewerProps = {
  flowId: string;
  flowTitle: string;
  /** Nhóm của flow (field `group`) — đoạn đầu breadcrumb */
  group: string;
  /** Luồng có trang Tổng quan → đoạn Flow của breadcrumb bấm về đó */
  hasOverview: boolean;
  /** Số màn trong flow (từ 1) */
  stateNo: number;
  state: FlowState;
  /** Ghi chú mode Note của state này (modules/prototype/flows/{flow}/notes/{state}.json) */
  notes: Note[];
  /** library.md — chip dẫn nguồn của ghi chú */
  docs: NoteDoc[];
  /** next dev → soạn / sửa / xoá ghi chú được */
  editable: boolean;
  /** Đồ thị luồng của màn (plan-flow-graph G2) + tổng số màn của luồng → thẻ Mô tả bước. Không truyền = không có thẻ */
  /** `req` / `reqDoc` — mã yêu cầu của bước + tài liệu mở khi bấm mã (QC 2026-12-20 đợt 9 #9) */
  step?: { graph: StepGraph; total: number; req?: string[]; reqDoc?: { id: string; title: string } | null };
  /** Tên comp DS (`data-ds`) → trang Design System — badge DS trong Inspect thành link. Không truyền = badge thường */
  dsLinks?: Record<string, string>;
  dataId?: string;
};


/** QC 2026-12-20 đợt 1 #1: vỏ iPhone = máy thật, không có thanh cuộn → ẩn thanh cuộn trong prototype (vẫn cuộn được). Khung Desktop / Tablet giữ */
const PHONE_SCROLL_STYLE = 'ws-phone-no-scrollbar';
function setPhoneScrollbar(doc: Document, hide: boolean) {
  const cur = doc.getElementById(PHONE_SCROLL_STYLE);
  if (!hide) return cur?.remove();
  if (cur || !doc.head) return;
  const el = doc.createElement('style');
  el.id = PHONE_SCROLL_STYLE;
  el.textContent = '*{scrollbar-width:none}*::-webkit-scrollbar{display:none}';
  doc.head.appendChild(el);
}
export function FlowViewer({ flowId, flowTitle, group, hasOverview, stateNo, state, notes, docs, editable, step, dsLinks, dataId = 'flow-viewer' }: FlowViewerProps) {
  const router = useRouter();
  const { bp } = useBreakpoint();
  const { dock, infoOpen, setInfoOpen } = useInfoOverlay();
  const [inspectOpen, setInspectOpen] = useState(true);
  const viewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  /** Khối nổi cạnh phải khung (panel Ghi chú / danh sách Comment) — cuộn trong khối không pan canvas */
  const noteBoxRef = useRef<HTMLDivElement>(null);
  const drawer = useDocDrawer();
  const commentHostRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  /** Engine Comment của document đang nạp (null = chưa bơm) · đang bơm (tránh bơm 2 lần khi đổi mode liên tục) */
  const annotateRef = useRef<{ win: Window; handle: UiAnnotateHandle | null; pending: boolean } | null>(null);
  const inspectable = state.inspectable;
  const [mode, setModeState] = useState<FlowMode>(() => (inspectable ? lastMode : 'default'));
  const { view, viewRef, setView, zoomAt, dragging, startDrag, moveDrag, endDrag } = useCanvasView(viewportRef, {
    // Cuộn trong panel Ghi chú (nằm trên canvas) = cuộn panel, không pan
    ignoreWheel: (e) => !(e.ctrlKey || e.metaKey) && !!noteBoxRef.current?.contains(e.target as Node),
  });
  const [ready, setReady] = useState(false);
  const [space, setSpace] = useState(false);
  /** Thẻ Mô tả bước (prefs `stepCard`) — đọc ngay lúc dựng phía client để lần "vừa khung" đầu đã chừa chỗ thẻ; thẻ chỉ vẽ sau `ready` nên không lệch hydrate */
  const [stepOpen, setStepOpenState] = useState(() => (typeof window === 'undefined' ? true : readPrefs().stepCard));
  const setStepOpen = useCallback((v: boolean) => {
    setStepOpenState(v);
    writePrefs({ stepCard: v });
  }, []);
  // QC 2026-12-20 đợt 6 #3: bấm số nhánh ở panel trái → mở thẻ Mô tả bước
  useEffect(() => {
    const open = () => setStepOpen(true);
    window.addEventListener(STEP_CARD_OPEN_EVENT, open);
    return () => window.removeEventListener(STEP_CARD_OPEN_EVENT, open);
  }, [setStepOpen]);
  /** Chạy lại = đổi key iframe → nạp lại src của màn */
  const [run, setRun] = useState(0);
  /** Người dùng đã pan / zoom → thôi tự đặt lại camera khi vùng canvas đổi cỡ */
  const touchedRef = useRef(false);
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const h = deviceHeight(bp);
  const shell = hasPhoneShell(bp);
  const frame = frameSize(bp);
  /** Đời iPhone của vỏ (QC 2026-11-29 — khung chung thư viện iOS): 375 → 13 mini · 390 → 14.
   *  QC 2026-11-29 đợt sau: chọn tai thỏ | Dynamic Island ở Thông tin luồng (useIosCutout) — island = iPhone 16 Pro, giữ bề rộng breakpoint */
  const [cutout] = useIosCutout();
  const phone = iosModelForCutout(bp, cutout);
  const [statusBg, setStatusBg] = useState<string | null>(null);
  /* Đổi khổ không nạp lại iframe → bật / tắt thanh cuộn theo vỏ máy ngay trên document đang mở.
     Iframe nạp xong trước khi React gắn onLoad (lần mở trang đầu) → áp luôn ở đây */
  useEffect(() => {
    try {
      const doc = frameRef.current?.contentDocument;
      if (doc && doc.readyState !== 'loading') setPhoneScrollbar(doc, shell);
    } catch {
      /* khác origin */
    }
  }, [shell]);

  /* Inspect */
  const devRef = useRef<DevHandle | null>(null);
  const [screen, setScreen] = useState<ScreenScan | null>(null);
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const [selected, setSelected] = useState<Element | null>(null);
  const [outline, setOutline] = useState(false);
  const outlineRef = useRef(outline);
  outlineRef.current = outline;
  const [shellCopied, setShellCopied] = useState(false);
  /* Note */
  const noteRef = useRef<NoteOverlay | null>(null);
  const notesRef = useRef(notes);
  notesRef.current = notes;
  const [draft, setDraft] = useState<NoteDraft | null>(null);
  const [draftEl, setDraftEl] = useState<Element | null>(null);
  const [activeNote, setActiveNote] = useState<string | null>(null);
  const [missing, setMissing] = useState<string[]>([]);
  /* Chấm số chỗ bấm (G3) — số khớp "Bước sau" của thẻ · data-id không thấy trên màn */
  const spotList = useMemo((): (Spot & { href: string })[] => {
    if (!step) return [];
    const nums = spotNumbers(step.graph.next);
    return step.graph.next.flatMap((r, i) => (nums[i] ? [{ n: nums[i], hotspot: r.hotspot, title: r.label || r.title, href: r.href }] : []));
  }, [step]);
  const spotListRef = useRef(spotList);
  spotListRef.current = spotList;
  const [spotsMissing, setSpotsMissing] = useState<string[]>([]);
  /** QC 2026-12-20 đợt 7 #2: chỗ bấm đã từng thấy trên màn (từ lúc nạp) — giờ mất = khách đã rời màn trong prototype (đóng popup, sang bước khác), không phải "chưa gắn" */
  const seenSpotsRef = useRef(new Set<string>());
  useEffect(() => {
    seenSpotsRef.current = new Set();
  }, [state.id, run]);

  const setMode = (m: FlowMode) => {
    lastMode = m;
    setModeState(m);
    setSelected(null);
    setDraft(null);
    setDraftEl(null);
    setActiveNote(null);
  };

  /** Vùng nhìn thấy (main, giữa các khối nổi) — toạ độ trong canvas.
   *  QC 2026-12-20 đợt 12 #1: Inspect đang thu (mode Default / Dev) → vùng nhìn kéo tới mép phải cột phải (cột chỉ còn hàng nút trên + zoom dưới).
   *  `open: true` = đo như lúc Inspect mở (main), để quyết định có cần thu Inspect không */
  const inspectSide = mode === 'default' || mode === 'dev';
  const stageRect = useCallback(
    (open?: boolean) => {
      const c = viewportRef.current?.getBoundingClientRect();
      const m = stageRef.current?.getBoundingClientRect();
      if (!c || !m) return null;
      const right = !open && inspectSide && !inspectOpen && dock ? dock.getBoundingClientRect().right : m.right;
      return { x: m.left - c.left, y: m.top - c.top, width: right - m.left, height: m.height };
    },
    [inspectSide, inspectOpen, dock],
  );

  /** Vừa khung (gồm vỏ máy) — mode Note / Comment canh giữa cả cụm khung + panel cạnh khung (panel không scale).
   *  Thẻ Mô tả bước (G2) cũng chừa chỗ cạnh khung. QC 2026-12-20 đợt 12 #1: chừa chỗ mà khung < STEP_DOCK_SCALE khi Inspect mở
   *  (vd 1319 có side panel) → xin thu Inspect (`stepRoom`), khung + thẻ dùng luôn chỗ cột phải — thẻ luôn nằm bên phải khung, không đè.
   *  Vẫn hẹp (người dùng mở lại Inspect, màn quá nhỏ) → thẻ dính mép phải vùng canvas (`stepDocked`, đè lên nền), khung giữ cỡ như không có thẻ */
  const [stepDocked, setStepDocked] = useState(false);
  const [stepRoom, setStepRoom] = useState(false);
  const fitView = useCallback((): View | null => {
    const r = stageRect();
    if (!r) return null;
    const availH = r.height - FIT_PAD.top - FIT_PAD.bottom;
    const scaleIn = (w: number, extra: number) => clampZoom(Math.min(1, (w - FIT_PAD.side * 2 - extra) / frame.w, availH / frame.h));
    const place = (extra: number): View => {
      const s = scaleIn(r.width, extra);
      return { s, x: r.x + Math.max(FIT_PAD.side, (r.width - frame.w * s - extra) / 2), y: r.y + FIT_PAD.top + Math.max(0, (availH - frame.h * s) / 2) };
    };
    const side = NOTE.w + NOTE.gap;
    if (mode === 'note' || mode === 'comment') return place(side);
    const card = !!step && stepOpen;
    const open = stageRect(true);
    setStepRoom(card && !!open && scaleIn(open.width, side) < STEP_DOCK_SCALE);
    const withCard = card ? place(side) : null;
    const docked = !!withCard && withCard.s < STEP_DOCK_SCALE;
    setStepDocked(docked);
    if (!docked) return withCard ?? place(0);
    // Thẻ dính mép phải: khung dạt sát trái để thẻ che ít nhất (cỡ khung như không có thẻ)
    const v = place(0);
    return { ...v, x: r.x + FIT_PAD.side };
  }, [frame.w, frame.h, mode, stageRect, step, stepOpen]);

  /* Bật / tắt thẻ, đổi mode → chỉ tính lại thẻ dính mép hay nằm cạnh khung (fitView ghi `stepDocked`), KHÔNG đổi camera */
  useEffect(() => {
    fitView();
  }, [fitView]);

  const fit = useCallback(() => {
    const v = fitView();
    if (v) setView(v);
  }, [fitView, setView]);
  const zoomCenter = useCallback(
    (next: number) => {
      touchedRef.current = true;
      const r = stageRect();
      if (r) zoomAt(r.x + r.width / 2, r.y + r.height / 2, next);
    },
    [zoomAt, stageRect],
  );

  /* Đặt camera lúc mở màn + khi đổi breakpoint (trước khi vẽ). Đổi mode / Chạy lại KHÔNG tự zoom — giữ tỉ lệ đang xem */
  const placeRef = useRef(() => {});
  placeRef.current = () => {
    const v = fitView();
    if (v) setView(v, true);
  };
  useLayoutEffect(() => {
    placeRef.current();
    setReady(true);
    touchedRef.current = false;
  }, [bp, h]);
  /* QC 2026-12-20 đợt 12 #1: Inspect thu / mở (tự thu chừa chỗ thẻ, hoặc người dùng bấm) → vùng nhìn đổi bề rộng; chưa chạm camera thì đặt lại vừa khung */
  useEffect(() => {
    if (!touchedRef.current) placeRef.current();
  }, [inspectOpen]);
  /* Vùng canvas đổi cỡ (đo lần đầu chưa ổn định, thu / mở side panel, kéo rộng cột phải) mà người dùng CHƯA chạm camera → đặt lại vừa khung */
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (!touchedRef.current) placeRef.current();
    });
    ro.observe(el);
    const touch = () => (touchedRef.current = true);
    const vp = viewportRef.current;
    vp?.addEventListener('wheel', touch, { capture: true, passive: true });
    vp?.addEventListener('pointerdown', touch, { capture: true });
    return () => {
      ro.disconnect();
      vp?.removeEventListener('wheel', touch, { capture: true });
      vp?.removeEventListener('pointerdown', touch, { capture: true });
    };
  }, []);

  /* Note: danh sách đổi (sau khi ghi + refresh) → cắm lại dot · element đang soạn → viền */
  useEffect(() => {
    noteRef.current?.setNotes(notes.map((n) => ({ id: n.id, sel: n.sel })));
  }, [notes]);
  useEffect(() => {
    noteRef.current?.setTarget(draftEl);
  }, [draftEl]);

  const postNote = async (body: Record<string, unknown>) => {
    const res = await fetch('/api/notes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ flow: flowId, state: state.id, ...body }) });
    const out = (await res.json().catch(() => ({}))) as { error?: string; notes?: Note[] };
    if (!res.ok) throw new Error(out.error ?? `Lỗi ${res.status}`);
    router.refresh();
    return out.notes ?? [];
  };
  const saveNote = async (f: NoteFields) => {
    const target = draft?.target ?? {};
    if (draft?.id) await postNote({ action: 'update', id: draft.id, note: { ...f, ...target } });
    else {
      const list = await postNote({ action: 'add', note: { ...f, ...target } });
      setActiveNote(list[list.length - 1]?.id ?? null);
    }
    setDraft(null);
    setDraftEl(null);
  };
  const deleteNote = async (id: string) => {
    await postNote({ action: 'remove', id });
    if (draft?.id === id) {
      setDraft(null);
      setDraftEl(null);
    }
  };

  /** Quét lại DOM của document đang nạp (Inspect) */
  const rescan = useCallback(() => {
    let doc: Document | null = null;
    try {
      doc = frameRef.current?.contentDocument ?? null;
    } catch {
      doc = null;
    }
    if (!doc?.body) return;
    setScreen(scanScreen(doc));
    setSelected((el) => (el?.isConnected ? el : null));
  }, []);

  /* Đổi cỡ (layout prototype đổi) → quét lại sau khi DOM cập nhật */
  useEffect(() => {
    if (modeRef.current === 'default' || modeRef.current === 'dev') rescan();
  }, [bp, rescan]);

  /* Chọn thẻ → khung chọn trong prototype; dữ liệu Inspect tính từ bảng token của lần quét */
  useEffect(() => {
    devRef.current?.select(selected);
  }, [selected]);
  // Tính 1 lần / lần chọn (getComputedStyle cả cây con) — không chạy lại mỗi khung hình khi pan / zoom
  const inspection = useMemo(() => (selected?.isConnected && screen ? inspect(selected, screen.tokens) : null), [selected, screen]);

  useEffect(() => () => {
    devRef.current?.destroy();
    noteRef.current?.destroy();
  }, []);

  const contextText = (pick: boolean) => {
    const sc = screenRef.current;
    if (!sc) return '';
    const file = state.app || !inspectable ? '' : state.path.replace(/^\.?\//, '').split(/[?#]/)[0];
    return aiContext({
      title: `${group ? `${group} › ` : ''}${flowTitle} › ${stateLabel(stateNo, state.title)}`,
      source: [
        `- Flow / màn: \`${flowId}\` / \`${state.id}\` (Flow viewer: /flow/${flowId}/${state.id})`,
        file ? `- File prototype: \`${file}\`` : '',
        `- URL: ${new URL(state.src, window.location.origin).href}`,
        `- Khung: ${deviceName(bp)} ${bp}px`,
      ].filter(Boolean),
      screen: sc,
      pick: pick && inspection ? inspection : null,
    });
  };
  const copyScreen = async () => {
    try {
      await navigator.clipboard.writeText(contextText(false));
      setShellCopied(true);
      setTimeout(() => setShellCopied(false), 1500);
    } catch {
      /* clipboard bị chặn */
    }
  };

  /* Phím: Space giữ = tay kéo · Shift+1 vừa khung · Shift+0 = 100% · Esc = bỏ chọn / huỷ soạn */
  const onKey = useCallback(
    (e: KeyboardEvent) => {
      if (isTypingTarget(e)) return;
      if (e.key === 'Escape' && e.type === 'keydown' && (modeRef.current === 'dev' || modeRef.current === 'default')) {
        setSelected(null);
        return;
      }
      if (e.key === 'Escape' && e.type === 'keydown' && modeRef.current === 'note') {
        setDraft(null);
        setDraftEl(null);
        setActiveNote(null);
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setSpace(e.type === 'keydown');
        return;
      }
      // QC 2026-12-20 đợt 3 #2: R = Chạy lại prototype (như nút Chạy lại)
      if (e.code === 'KeyR' && e.type === 'keydown' && !e.repeat && plainKey(e)) {
        e.preventDefault();
        setRun((n) => n + 1);
        return;
      }
      const next = MODE_KEYS[e.code];
      if (next && e.type === 'keydown' && !e.repeat && plainKey(e)) {
        if (next !== 'default' && !inspectable) return;
        e.preventDefault();
        if (next !== modeRef.current) setMode(next);
        return;
      }
      if (e.type !== 'keydown' || !e.shiftKey || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === 'Digit1') fit();
      else if (e.code === 'Digit0') zoomCenter(1);
      else return;
      e.preventDefault();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- setMode chỉ gọi setter
    [fit, zoomCenter, inspectable],
  );
  useEffect(() => {
    const blur = () => setSpace(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      window.removeEventListener('blur', blur);
    };
  }, [onKey]);

  /* Prototype cùng origin: chuyển Ctrl+cuộn + phím canvas / ← → từ iframe ra ngoài; lớp theo mode do applyMode gắn */
  const onFrameLoad = (frameEl: HTMLIFrameElement) => {
    let win: Window | null = null;
    try {
      win = frameEl.contentWindow;
      if (!win?.document) return; // khác origin → truy cập ném lỗi
    } catch {
      setStatusBg(null);
      return;
    }
    win.addEventListener(
      'wheel',
      (e) => {
        // Cuộn thường = cuộn prototype; Ctrl/Cmd + cuộn = zoom canvas quanh con trỏ
        if (!viewportRef.current || !(e.ctrlKey || e.metaKey)) return;
        e.preventDefault();
        const fr = frameEl.getBoundingClientRect();
        const vr = viewportRef.current.getBoundingClientRect();
        const s = viewRef.current.s;
        zoomAt(fr.left - vr.left + e.clientX * s, fr.top - vr.top + e.clientY * s, s * Math.exp(-e.deltaY * 0.01));
      },
      { passive: false },
    );
    win.addEventListener('keydown', onKey);
    win.addEventListener('keydown', (e) => {
      // Cmd/Ctrl + \ khi focus trong prototype → ẩn / hiện chrome (ChromeToggle chỉ nghe window ngoài)
      if (isChromeToggleKey(e) && !e.repeat) {
        e.preventDefault();
        toggleChrome();
        return;
      }
      // ← / → không bị prototype dùng (không gõ, không preventDefault) → side panel chuyển màn
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.defaultPrevented && plainKey(e) && !isTypingTarget(e)) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent(FLOW_NAV_EVENT, { detail: e.key === 'ArrowLeft' ? -1 : 1 }));
      }
    });
    win.addEventListener('keyup', onKey);
    // Giữ chuột phải trên prototype = pan canvas, mọi mode (capture ở window — chạy trước engine trong iframe)
    win.addEventListener(
      'pointerdown',
      (e) => {
        if (e.button !== 2) return;
        e.preventDefault();
        e.stopPropagation();
        startDrag(e);
      },
      true,
    );
    win.addEventListener('pointermove', (e) => moveDrag(e), true);
    win.addEventListener('pointerup', endDrag, true);
    win.addEventListener('contextmenu', (e) => e.preventDefault(), true);
    annotateRef.current = null; // document mới (trang trong prototype đổi) → engine cũ đã mất
    setPhoneScrollbar(win.document, shell);
    setStatusBg(topColor(win.document, bp));
    setSelected(null);
    setScreen(scanScreen(win.document));
    applyMode(frameEl);
  };

  /** Gỡ lớp của mode cũ, gắn lớp mode hiện tại vào document đang nạp — KHÔNG nạp lại iframe */
  const applyMode = (frameEl: HTMLIFrameElement) => {
    let win: Window | null = null;
    try {
      win = frameEl.contentWindow;
      if (!win?.document?.body) return;
    } catch {
      return;
    }
    const mode = modeRef.current;
    devRef.current?.destroy();
    devRef.current = null;
    noteRef.current?.destroy();
    noteRef.current = null;
    setSelected(null);
    const ann = annotateRef.current?.win === win ? annotateRef.current : null;
    if (mode !== 'comment') ann?.handle?.pause();
    if (mode === 'comment') {
      if (ann?.handle) ann.handle.resume(commentHostRef.current);
      else if (!ann) {
        const slot = { win, handle: null as UiAnnotateHandle | null, pending: true };
        annotateRef.current = slot;
        injectUiAnnotate(frameEl, { panelHost: commentHostRef.current })
          .then((h) => {
            slot.handle = h;
            slot.pending = false;
            // Đổi mode trong lúc đang nạp engine → áp theo mode hiện tại (khối Comment có thể đã dựng lại)
            if (h && modeRef.current !== 'comment') h.pause();
            else h?.resume(commentHostRef.current);
          })
          .catch((err) => console.warn(err));
      }
    }
    if (mode === 'dev' || mode === 'default') {
      const root = getComputedStyle(document.documentElement);
      devRef.current = attachDevInspector(frameEl, {
        onSelect: setSelected,
        pick: mode === 'dev',
        onSpot: (n) => {
          const hit = spotListRef.current.find((s) => s.n === n);
          if (hit) router.push(hit.href);
        },
        onSpotsMissing: (m: string[]) => {
          for (const s of spotListRef.current) if (!m.includes(s.hotspot)) seenSpotsRef.current.add(s.hotspot);
          setSpotsMissing(m);
        },
        colors: {
          accent: root.getPropertyValue('--zen-border-color-brand-primary').trim(),
          onAccent: root.getPropertyValue('--zen-object-color-onbrand').trim(),
          flash: root.getPropertyValue('--zen-border-color-error').trim(),
        },
      });
      devRef.current?.outlineAll(outlineRef.current);
      devRef.current?.setSpots(showSpotsRef.current ? spotListRef.current : []);
    }
    if (mode === 'note') {
      const root = getComputedStyle(document.documentElement);
      const v = (name: string) => root.getPropertyValue(name).trim();
      noteRef.current = attachNoteOverlay(frameEl, {
        editable,
        colors: { accent: v('--zen-border-color-brand-primary'), onAccent: v('--zen-object-color-onbrand'), note: v('--zen-bg-color-error'), onNote: v('--zen-object-color-oncolor') },
        onPick: (el) => {
          setDraftEl(el);
          setActiveNote(null);
          // Đang soạn → đổi chỗ gắn, giữ chữ đã gõ. Chưa soạn → mở rule mới
          setDraft((d) => ({ id: d?.id ?? null, target: { sel: selectorOf(el), ...describe(el) } }));
        },
        onDot: (id) => setActiveNote((cur) => (cur === id ? null : id)),
        onResolve: setMissing,
      });
      noteRef.current?.setNotes(notesRef.current.map((n) => ({ id: n.id, sel: n.sel })));
    }
  };
  const applyModeRef = useRef(applyMode);
  applyModeRef.current = applyMode;
  /* Đổi mode → áp lên iframe đang có (lần nạp đầu do onLoad lo). Chạy sau commit: khối Comment / Note đã có trong DOM */
  const firstModeRef = useRef(true);
  useEffect(() => {
    if (firstModeRef.current) {
      firstModeRef.current = false;
      return;
    }
    if (frameRef.current) applyModeRef.current(frameRef.current);
    if (mode === 'default' || mode === 'dev') rescan();
  }, [mode, rescan]);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    // Pan: chuột phải (mọi mode) · nút giữa · Space + chuột trái. Chuột trái thường không pan
    if (!(e.button === 2 || e.button === 1 || (e.button === 0 && space))) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    startDrag(e);
  };

  const showInspect = mode === 'default' || mode === 'dev';
  const showStep = !!step && stepOpen && ready && showInspect;
  /* QC 2026-12-20 đợt 9 #1: đo cao thẻ cạnh khung — bám dọc không để thẻ vượt đáy khung */
  const [stepH, setStepH] = useState(0);
  useEffect(() => {
    const el = noteBoxRef.current;
    if (!showStep || stepDocked || !el) return;
    const ro = new ResizeObserver(() => setStepH(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [showStep, stepDocked]);
  const stepPos = (() => {
    const frameH = Math.max(frame.h * view.s, NOTE.minH);
    const r = stageRect();
    if (!r) return { top: view.y, maxHeight: frameH };
    const minTop = r.y + STEP_STICKY.top;
    const top = Math.max(view.y, Math.min(minTop, view.y + frameH - stepH));
    // thấp nhất 160 — khung gần trôi hết khỏi vùng nhìn thì thẻ không co bẹp
    return { top, maxHeight: Math.max(160, Math.min(view.y + frameH - top, r.y + r.height - STEP_STICKY.bottom - top)) };
  })();
  const showSpotsRef = useRef(showStep);
  showSpotsRef.current = showStep;
  /* Thẻ hiện / ẩn → cắm / gỡ chấm (overlay mới gắn lại ở applyMode) */
  useEffect(() => {
    devRef.current?.setSpots(showStep ? spotList : []);
  }, [showStep, spotList]);
  const stepCard = step && (
    <StepCard
      dataId="flow-step"
      flowId={flowId}
      flowTitle={flowTitle}
      stateId={state.id}
      title={state.title}
      desc={state.desc}
      no={stateNo}
      total={step.total}
      graph={step.graph}
      req={step.req}
      reqDoc={step.reqDoc?.title}
      onReq={step.reqDoc ? (code) => drawer.open(step.reqDoc!.id, step.reqDoc!.title, code) : undefined}
      onClose={() => setStepOpen(false)}
      onSpotHover={(n) => devRef.current?.hoverSpot(n)}
      /* Màn không inspect được (URL ngoài / khác origin) → không vẽ chấm nào */
      missing={inspectable ? spotsMissing : spotList.map((s) => s.hotspot)}
      left={inspectable ? spotsMissing.filter((h) => seenSpotsRef.current.has(h)) : []}
      onRerun={() => setRun((n) => n + 1)}
    />
  );
  /* QC 2026-11-29 (đợt 10): cụm nút trên-phải (Thông tin luồng · Chạy lại · Mở tab mới) — Inspect thu gọn thì dời vào cột phải,
     nằm ngay cạnh nút "Hiện Inspect" (trước đứng giữa khoảng trống của cột), dạng icon · mở Inspect thì về mép phải canvas như cũ */
  const renderActions = (inColumn: boolean) => (
    <div data-id={`${dataId}-actions`} className="flex items-center gap-1 rounded-zen-pill border zen-bg-layer-3 p-1 shadow-zen-container">
      {/* QC 2026-12-20 đợt 6 #2: nút Thông tin luồng cùng kiểu trạng thái với nút Mô tả bước — tắt = flat, bật = secondary (trước tắt = primary đen) */}
      {/* QC 2026-12-20 đợt 3 #1: bỏ nút chữ «Thông tin luồng» (`-info-btn`) — mọi khổ chỉ còn nút icon, tên ở tooltip */}
      <span className="inline-flex">
        <Tooltip content="Thông tin luồng" side="bottom" dataId={`${dataId}-info-icon-tooltip`}>
          <IconButton dataId={`${dataId}-info-icon`} icon={IconInfoCircleLine} label="Thông tin luồng" size="sm" level={infoOpen ? 'secondary' : 'flat'} aria-pressed={infoOpen} onClick={() => setInfoOpen((v) => !v)} />
        </Tooltip>
      </span>
      {step && (
        <Tooltip content={stepOpen ? 'Ẩn mô tả bước' : 'Hiện mô tả bước'} side="bottom" dataId={`${dataId}-step-tooltip`}>
          <IconButton dataId={`${dataId}-step-toggle`} icon={IconAlignLeftLine} label="Mô tả bước" size="sm" level={stepOpen ? 'secondary' : 'flat'} aria-pressed={stepOpen} onClick={() => setStepOpen(!stepOpen)} />
        </Tooltip>
      )}
      <Tooltip content="Chạy lại — nạp lại prototype từ đầu (R)" side="bottom" dataId={`${dataId}-rerun-tooltip`}>
        <IconButton dataId={`${dataId}-rerun`} icon={IconRefreshCw01Line} label="Chạy lại prototype" size="sm" level="flat" onClick={() => setRun((n) => n + 1)} />
      </Tooltip>
      <Tooltip content={`Mở prototype ở tab mới · ${state.path}`} side="bottom" dataId={`${dataId}-open-tooltip`}>
        <IconButton dataId={`${dataId}-open`} icon={IconLinkExternalLine} label="Mở prototype ở tab mới" size="sm" level="flat" onClick={() => window.open(state.src, '_blank', 'noopener')} />
      </Tooltip>
    </div>
  );

  const iframe = (
    <iframe
      ref={frameRef}
      key={`${state.src}#${run}`}
      data-id={`${dataId}-frame`}
      title={`Prototype — ${state.title}`}
      src={state.src}
      onLoad={(e) => onFrameLoad(e.currentTarget)}
      className="block w-full border-0 zen-bg-layer-3"
      style={{ height: shell ? h - IOS_MODELS[phone].statusBar : h }}
    />
  );

  return (
    <>
      {/* Canvas — tràn cả khung workspace (định vị theo `workspace`), nằm dưới mọi khối nổi; chỉ chứa khung màn */}
      <div
        ref={viewportRef}
        data-id={`${dataId}-canvas`}
        onPointerDown={onPointerDown}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onContextMenu={(e) => e.preventDefault()}
        /* QC 2026-11-29: canvas lùi 8px cả 4 cạnh (đợt sau thêm cạnh trái — sát rail) + bo góc so với khung chứa (trước tràn cả workspace-body) — dải ngoài = nền container (layout.tsx)
            QC 2026-11-29 (đợt 7): thêm viền + shadow nhẹ (shadow-zen-bottom_01) — như Tổng quan
            Đợt 8: lùi / viền / shadow dời lên khung `workspace-canvas` (layout.tsx, mọi trang) — canvas chấm trải inset-0 trong khung */
        data-flow-canvas=""
        className={cn('absolute inset-0 overflow-hidden rounded-zen-lg touch-none bg-ws-canvas', dragging ? 'cursor-grabbing' : space && 'cursor-grab')}
      >
        {/* plan-zen Z7: nền chấm = DotGrid ZEN (trước là background-image ngay trên khung canvas) */}
        <DotGrid gap={GRID} scale={view.s} x={view.x} y={view.y} color="var(--ws-canvas-dot)" dataId={`${dataId}-dots`} />
        <div className={cn('absolute left-0 top-0 origin-top-left', !ready && 'invisible')} style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})` }}>
          {shell ? (
            /* Vỏ iPhone — mode Dev: bấm viền = chép context cả màn. QC 2026-11-29: khung chung thư viện iOS (IosDeviceFrame), iframe bắt đầu dưới status bar */
            <IosDeviceFrame
              dataId={dataId}
              model={phone}
              width={bp}
              height={h}
              safeArea="top"
              statusBg={statusBg ?? undefined}
              content={statusBg && isDark(statusBg) ? 'light' : 'dark'}
              homeContent="dark" /* QC 2026-11-29: home indicator luôn đen — đáy màn prototype nền sáng */
              onClick={mode === 'dev' ? copyScreen : undefined}
              title={mode === 'dev' ? 'Bấm vỏ máy = chép context cả màn cho AI' : undefined}
              className={mode === 'dev' ? 'cursor-copy' : undefined}
            >
              {iframe}
            </IosDeviceFrame>
          ) : (
            <div data-id={`${dataId}-device`} className="overflow-hidden rounded-zen-md border zen-bg-layer-3 shadow-zen-bottom_03" style={{ width: bp, height: h }}>
              {iframe}
            </div>
          )}
        </div>

        {/* Panel Ghi chú — nổi cạnh phải khung (wireframe Frame 2), cao bằng khung */}
        {mode === 'note' && (
          <div
            ref={noteBoxRef}
            data-id={`${dataId}-note-box`}
            className={cn('absolute flex', !ready && 'invisible')}
            style={{ left: view.x + frame.w * view.s + NOTE.gap, top: view.y, height: Math.max(frame.h * view.s, NOTE.minH) }}
          >
            <NotePanel
              dataId="flow-note"
              notes={notes}
              missing={missing}
              breakpoint={bp}
              activeId={activeNote}
              editable={editable}
              docs={docs}
              draft={draft}
              onEdit={(n) => {
                setActiveNote(null);
                setDraft({ id: n.id, target: null });
                setDraftEl(null);
                noteRef.current?.reveal(n.id);
              }}
              onCancel={() => {
                setDraft(null);
                setDraftEl(null);
              }}
              onSave={saveNote}
              onDelete={deleteNote}
              onHover={(id) => noteRef.current?.highlight(id ?? activeNote)}
              onReveal={(id) => {
                setActiveNote(id);
                noteRef.current?.reveal(id);
              }}
            />
          </div>
        )}

        {/* Thẻ Mô tả bước (plan-flow-graph G2) — mode Default + Dev, cùng chỗ panel Ghi chú; cao theo nội dung, tối đa bằng khung.
            Canvas hẹp → thẻ dính mép phải vùng canvas (vẽ trong `main` bên dưới) */}
        {showStep && !stepDocked && (
          <div
            ref={noteBoxRef}
            data-id={`${dataId}-step-box`}
            className="absolute flex"
            /* QC 2026-12-20 đợt 9 #1: vẫn bám cạnh phải khung, nhưng bám dọc vùng nhìn khi khung trôi lên (stepPos) */
            style={{ left: view.x + frame.w * view.s + NOTE.gap, ...stepPos }}
          >
            {stepCard}
          </div>
        )}

        {/* Danh sách Comment (UI Annotate) — cùng chỗ panel Ghi chú; ui-annotate.ts dời panel của engine vào shadow root của khối này */}
        {mode === 'comment' && (
          <div
            ref={noteBoxRef}
            data-id={`${dataId}-comment-box`}
            className={cn('absolute flex w-90', !ready && 'invisible')}
            style={{ left: view.x + frame.w * view.s + NOTE.gap, top: view.y, height: Math.max(frame.h * view.s, NOTE.minH) }}
          >
            <div ref={commentHostRef} data-id={`${dataId}-comment-list`} className="flex min-w-0 flex-1" />
          </div>
        )}

        {/* Space / đang kéo → phủ lên iframe để nó không ăn chuột */}
        {(space || dragging) && <div data-id={`${dataId}-pan-shield`} className="absolute inset-0" />}
      </div>

      {/* Vùng nhìn thấy: chỉ chứa hàng điều khiển cố định — chuột xuyên qua xuống canvas */}
      <main ref={stageRef} data-id={dataId} className="@container pointer-events-none relative z-10 min-w-0 flex-1">
        {showStep && stepDocked && (
          <div data-id={`${dataId}-step-dock`} data-chrome="" className="pointer-events-auto absolute bottom-16 right-0 top-14 flex items-start">
            <div className="flex max-h-full">{stepCard}</div>
          </div>
        )}
        <CanvasBar
          dataId={`${dataId}-bar`}
          topLeft={
            <>
              <FlowBreadcrumb
                dataId={`${dataId}-breadcrumb`}
                group={group}
                flowTitle={flowTitle}
                flowHref={hasOverview ? `/flow/${flowId}` : undefined}
                current={stateLabel(stateNo, state.title)}
                readOnly={!inspectable}
              />
              {shellCopied && (
                <Badge dataId={`${dataId}-shell-copied`} size="sm" tone="green">
                  Đã chép context cả màn
                </Badge>
              )}
            </>
          }
          topCenter={
            <div className="rounded-zen-pill border zen-bg-layer-3 p-1 shadow-zen-container">
              <DeviceSwitch dataId={`${dataId}-device-switch`} />
            </div>
          }
          topRight={
            showInspect && !inspectOpen ? undefined : showInspect ? (
              renderActions(false)
            ) : (
              // QC 2026-12-20 đợt 9 #6: Note / Comment — cột phải trống (không Inspect) → cụm nút dời ra mép phải như lúc thu Inspect, không nhảy vào trong
              <div className="translate-x-(--ws-info-w)">{renderActions(false)}</div>
            )
          }
          bottomCenter={<FlowToolbar dataId={`${dataId}-toolbar`} mode={mode} onChange={setMode} inspectable={inspectable} />}
          bottomRight={
            // QC 2026-12-09: thu gọn cột phải (Inspect) → zoom dịch sang sát lề phải, chiếm chỗ cột đang trống (chấp nhận đè nút "Ghi chú UI" của Annotate)
            <div className={cn('transition-transform duration-(--transition-duration-zen-base) ease-zen-standard', showInspect && !inspectOpen && 'translate-x-(--ws-info-w)')}>
              <ZoomControls dataId={`${dataId}-zoom`} scale={view.s} onZoom={zoomCenter} onFit={fit} />
            </div>
          }
        />
      </main>
      {/* Cột phải (FlowRightColumn): Inspect ở mode Default + Dev; Note / Comment để trống (panel nổi cạnh khung) */}
      {dock &&
        showInspect &&
        createPortal(
          <div className="pointer-events-auto flex min-h-0 flex-1 flex-col">
            <DevInspector
              dataId="flow-dev"
              mode={mode}
              locked={!inspectable}
              screen={screen}
              data={inspection}
              shell={shell}
              outline={outline}
              onOutline={(on) => {
                setOutline(on);
                devRef.current?.outlineAll(on);
              }}
              onRescan={rescan}
              onSelect={setSelected}
              onHover={(el) => devRef.current?.hover(el)}
              onLocate={(els) => devRef.current?.flash(els)}
              getContext={() => contextText(true)}
              collapsedActions={renderActions(true)}
              onOpenChange={setInspectOpen}
              autoCollapse={stepRoom}
              dsLinks={dsLinks}
            />
          </div>,
          dock,
        )}
    </>
  );
}
