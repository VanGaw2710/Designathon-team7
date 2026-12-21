/**
 * Mode Comment (D7) — bơm engine UI Annotate của ZEN (public/ui-annotate/ — sở hữu trong workspace, plan-zen Z-B) vào iframe prototype CÙNG ORIGIN.
 * Giữ nguyên engine vanilla (PLAN §3) — KHÔNG sửa public/ui-annotate/. Workspace chỉ nạp script rồi chỉnh từ ngoài. Chỉ chạy ở client.
 * Kho ghi chú: localStorage `uia::notes::{origin}` (chung origin workspace), mỗi note nhớ path → ghim đúng trang prototype.
 *
 * 2026-11-22 — chỉnh từ ngoài engine (giữ nguyên giao diện annotation):
 *  - Danh sách (#panel) dời RA NGOÀI iframe, vào `panelHost` (FlowViewer đặt cạnh phải khung như panel Ghi chú), luôn mở
 *  - Luôn ở chế độ chọn thẻ: click đâu mở ô ghi chú ở đó. Click chỗ khác khi ô đang trống → mở ô mới ở chỗ mới;
 *    ô đã có chữ → giữ ô, chặn click rơi xuống prototype
 *  - Ẩn hướng dẫn (nút "Ghi chú UI" / toast gợi ý / dấu "?") + dòng chip loại UI | Nội dung | Userflow | Bug
 */
const SCRIPTS = ['store.js', 'react-probe.js', 'shared.js', 'content.js'];
const ENABLED_KEY = 'uia::settings::enabled';

type AnnotateWindow = Window & { __uiAnnotateLoaded?: boolean; KeyboardEvent: typeof KeyboardEvent };

/** CSS thêm vào shadow root của engine (trong iframe) */
const HIDE_CSS = `
  #fab, #flash, #input .kinds, #input .help, .item .kind { display: none !important; }
`;
/** CSS cho panel khi đã dời ra panelHost: bỏ fixed góc phải, lấp đầy khối chứa */
const PANEL_CSS = `
  :host { display: flex; width: 100%; height: 100%; font: 13px/1.45 var(--font-sans, Inter, ui-sans-serif, system-ui, sans-serif); }
  #panel {
    position: relative !important; inset: auto !important; width: 100% !important; max-width: none !important;
    height: 100% !important; max-height: none !important; animation: none !important;
  }
`;

export type UiAnnotateOptions = {
  /** Khối (trong document workspace) nhận danh sách ghi chú. Không truyền → panel nằm trong iframe như engine gốc */
  panelHost?: HTMLElement | null;
};

/** Điều khiển engine đã bơm — đổi mode Flow viewer KHÔNG nạp lại iframe (2026-11-24 user), nên Comment chỉ tạm ngưng / bật lại */
export type UiAnnotateHandle = {
  /** Ẩn overlay + ngưng chọn thẻ (mode khác Comment). Ghi chú đã lưu không đụng tới, KHÔNG ghi cờ enabled vào kho (kho dùng chung với lớp annotate của workspace) */
  pause(): void;
  /** Bật lại, dời danh sách vào panelHost mới (khối Comment dựng lại mỗi lần vào mode) */
  resume(panelHost?: HTMLElement | null): void;
};

/** Bật engine trong iframe đã load. Trả null nếu iframe khác origin / chưa có document */
export async function injectUiAnnotate(frame: HTMLIFrameElement, opts: UiAnnotateOptions = {}): Promise<UiAnnotateHandle | null> {
  const win = frame.contentWindow as AnnotateWindow | null;
  const doc = frame.contentDocument;
  if (!win || !doc?.body) return null;
  if (win.__uiAnnotateLoaded) return null;

  // Lần trước tắt overlay bằng Alt+Shift+H (nhớ trong kho) → vào mode Comment là bật lại
  try {
    localStorage.setItem(ENABLED_KEY, 'true');
  } catch {
    /* localStorage bị chặn — engine vẫn chạy, chỉ không lưu được */
  }

  // Tuần tự: content.js cần window.AN (shared.js), shared.js cần window.UIAStore (store.js)
  for (const name of SCRIPTS) {
    await new Promise<void>((resolve, reject) => {
      const s = doc.createElement('script');
      s.src = `/ui-annotate/${name}`;
      s.dataset.uiAnnotate = name;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error(`ui-annotate: không tải được ${name}`));
      doc.body.appendChild(s);
    });
  }

  // Engine gắn host (shadow root mở) vào <html> ngay khi content.js chạy
  const host = [...doc.documentElement.children].find((el) => el.shadowRoot?.getElementById('panel')) as HTMLElement | undefined;
  const root = host?.shadowRoot;
  const panel = root?.getElementById('panel');
  const fab = root?.getElementById('fab');
  if (!host || !root || !panel || !fab) return null;

  const hide = doc.createElement('style');
  hide.textContent = HIDE_CSS;
  root.appendChild(hide);

  let active = true;
  // iframe đã bị thay (đổi state) mà observer / timer còn chạy → window cũ không còn constructor, bỏ qua
  const key = (k: KeyboardEventInit) => {
    if (typeof win.KeyboardEvent !== 'function') return;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { bubbles: true, ...k }));
  };
  const pressA = () => key({ key: 'a', code: 'KeyA' });
  const openPanel = () => key({ key: 'A', code: 'KeyA', altKey: true, shiftKey: true });
  const input = () => root.getElementById('input');
  const overlayOff = () => fab.classList.contains('off');

  /* Danh sách → panelHost (ngoài iframe). Node giữ nguyên listener khi dời document — engine vẫn vẽ lại vào đúng node này */
  let themeObs: MutationObserver | null = null;
  const attachPanel = (outer: HTMLElement | null | undefined) => {
    if (!outer) return;
    const sr = outer.shadowRoot ?? outer.attachShadow({ mode: 'open' });
    sr.replaceChildren();
    root.querySelectorAll('style').forEach((st) => sr.appendChild(document.importNode(st, true)));
    const extra = document.createElement('style');
    extra.textContent = PANEL_CSS;
    sr.append(extra, panel);
    const syncTheme = () => outer.setAttribute('data-uia-theme', host.getAttribute('data-uia-theme') ?? 'light');
    syncTheme();
    themeObs?.disconnect();
    themeObs = new MutationObserver(syncTheme);
    themeObs.observe(host, { attributes: true, attributeFilter: ['data-uia-theme'] });
  };
  attachPanel(opts.panelHost);
  // Engine đóng panel (Esc…) → mở lại: panel là cột cố định của mode Comment
  new MutationObserver(() => {
    if (active && panel.style.display === 'none' && !overlayOff()) openPanel();
  }).observe(panel, { attributes: true, attributeFilter: ['style'] });

  /* Luôn chọn thẻ: hết ô ghi chú mà chưa ở chế độ chọn → bật lại (fab.picking = trạng thái chọn của engine) */
  const ensurePick = () => {
    if (active && !input() && !fab.classList.contains('picking') && !overlayOff()) pressA();
  };
  new MutationObserver(ensurePick).observe(root, { childList: true });
  new MutationObserver(ensurePick).observe(fab, { attributes: true, attributeFilter: ['class'] });

  /* Ô ghi chú đang mở + click chỗ khác trên prototype */
  let swallow = false;
  const onDown = (e: PointerEvent | MouseEvent) => {
    const box = input();
    if (!active || e.button !== 0 || !box || e.composedPath().includes(host)) return;
    const ta = box.querySelector('textarea');
    if (!ta?.value.trim()) {
      // Ô trống → đóng (nút Huỷ của engine) rồi bật chọn: click này mở ô mới ngay tại đây
      (box.querySelector('.actions > button:not(.primary)') as HTMLButtonElement | null)?.click();
      pressA();
      return;
    }
    // Ô có chữ → giữ ô, không cho click rơi xuống prototype
    swallow = true;
    e.preventDefault();
    e.stopPropagation();
  };
  const onRest = (e: Event) => {
    if (!swallow) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'click') swallow = false;
  };
  win.addEventListener('pointerdown', onDown, true);
  for (const t of ['mousedown', 'pointerup', 'mouseup', 'click']) win.addEventListener(t, onRest, true);

  /* Đang tạm ngưng: chặn phím tắt của engine (A, Alt+Shift+…) + Alt+click — capture ở window chạy trước engine (capture ở document).
     Phím trong ô nhập của prototype vẫn đi bình thường */
  const isTyping = (t: EventTarget | null) => {
    const el = t as HTMLElement | null;
    return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName ?? ''));
  };
  const blockKey = (e: KeyboardEvent) => {
    if (active || isTyping(e.target)) return;
    if ((e.code === 'KeyA' && !e.metaKey && !e.ctrlKey) || (e.altKey && e.shiftKey)) e.stopImmediatePropagation();
  };
  const blockAlt = (e: MouseEvent) => {
    if (!active && e.altKey) e.stopImmediatePropagation();
  };
  win.addEventListener('keydown', blockKey, true);
  for (const t of ['pointerdown', 'mousedown', 'mousemove', 'click']) win.addEventListener(t, blockAlt as EventListener, true);

  // Engine khởi động bất đồng bộ (đọc kho) → chờ 1 nhịp rồi mở danh sách + bật chọn thẻ
  setTimeout(() => {
    if (!active) return;
    if (opts.panelHost) openPanel();
    ensurePick();
  }, 150);

  return {
    pause() {
      if (!active) return;
      // Đóng ô đang soạn (nút Huỷ) + thoát chọn thẻ (Esc) TRƯỚC khi chặn phím
      (input()?.querySelector('.actions > button:not(.primary)') as HTMLButtonElement | null)?.click();
      if (fab.classList.contains('picking')) key({ key: 'Escape', code: 'Escape' });
      active = false;
      swallow = false;
      host.style.display = 'none';
    },
    resume(panelHost) {
      host.style.display = '';
      active = true;
      attachPanel(panelHost);
      setTimeout(() => {
        if (!active) return;
        if (panelHost && panel.style.display === 'none') openPanel();
        ensurePick();
      }, 0);
    },
  };
}
