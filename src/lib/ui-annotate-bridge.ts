/**
 * Cầu UI Annotate trang cha ↔ iframe cùng origin (2026-11-30, back-port từ DMX-AI-UI) — tab Design System nhúng nội dung trong iframe
 * (preview comp `/ds-preview/…` qua `DsComponentShell`; DS ngoài nhúng iframe thì gọi `bridgeUiAnnotate(frame)`).
 *
 * Lỗi trước đó: iframe đặt cờ `__uiAnnotateLoaded` để engine KHÔNG chạy bên trong → chỉ engine trang cha sống, mà engine
 * chỉ thấy document của chính nó: (1) rê / click trong iframe không chọn được element · (2) focus đang trong iframe thì
 * Esc / A không tới trang cha → bật A rồi không thoát được.
 *
 * Cách sửa (cách cũ khi engine còn là bản sync ZEN; từ 2026-12-14 engine sở hữu ở workspace — plan-zen Z-B — sửa thẳng được, đánh dấu `[WS]`): bơm thêm 1 engine vào iframe, ẩn nút / toast / panel
 * của nó (dùng của trang cha), rồi giữ 2 engine CÙNG trạng thái chọn thẻ: bên nào bật / tắt (A, Esc) thì bên kia theo.
 * Ghi chú, cờ bật overlay, ghim… dùng chung kho localStorage `uia::` — 2 document cùng origin tự đồng bộ qua sự kiện `storage`.
 * Ghi chú tạo trong iframe nhớ path của iframe (vd `/ds-preview/zen/button`) — trừ khi truyền `frameId` (plan-dmx-docs D2, nhiều demo / trang):
 *   nhớ path trang workspace + id demo, iframe phải có `data-uia-frame={frameId}` để panel trang cha tìm tới.
 */
const SCRIPTS = ['store.js', 'react-probe.js', 'shared.js', 'content.js'];

/** Trong iframe: ẩn nút "Ghi chú UI", toast, panel — trang cha đã có */
const HIDE_CSS = `#fab, #flash, #panel { display: none !important; }`;

type AnnotateWindow = Window & { __uiAnnotateLoaded?: boolean; __uiaBridged?: boolean; __uiaFrame?: { id: string; page: () => { url: string; path: string; title: string } }; KeyboardEvent: typeof KeyboardEvent };

const engineHost = (doc: Document) =>
  [...doc.documentElement.children].find((el) => el.shadowRoot?.getElementById('fab')) as HTMLElement | undefined;

/** Engine trang cha nạp lazy → chờ tối đa ~10s */
async function waitHost(doc: Document, tries = 50): Promise<HTMLElement | undefined> {
  for (let i = 0; i < tries; i++) {
    const h = engineHost(doc);
    if (h) return h;
    await new Promise((r) => setTimeout(r, 200));
  }
  return undefined;
}

async function bridge(frame: HTMLIFrameElement, frameId?: string) {
  const win = frame.contentWindow as AnnotateWindow | null;
  const doc = frame.contentDocument;
  if (!win || !doc?.body || win.__uiaBridged || doc.location.href === 'about:blank') return;
  const parentHost = await waitHost(document);
  const pFab = parentHost?.shadowRoot?.getElementById('fab');
  if (!pFab || frame.contentDocument !== doc || win.__uiaBridged) return;
  win.__uiaBridged = true;

  // Cờ do EMBED_SCRIPT / previewInitScript đặt để engine đứng ngoài — gỡ rồi tự nạp
  win.__uiAnnotateLoaded = false;
  if (frameId) win.__uiaFrame = { id: frameId, page: () => ({ url: location.href, path: location.pathname + location.search, title: document.title }) };
  for (const name of SCRIPTS) {
    if (doc.querySelector(`script[data-ui-annotate="${name}"]`)) continue;
    await new Promise<void>((resolve, reject) => {
      const s = doc.createElement('script');
      s.src = `/ui-annotate/${name}`;
      s.dataset.uiAnnotate = name;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error(`ui-annotate: không tải được ${name}`));
      doc.body.appendChild(s);
    });
  }
  const fHost = engineHost(doc);
  const fFab = fHost?.shadowRoot?.getElementById('fab');
  if (!fHost?.shadowRoot || !fFab) return;
  const hide = doc.createElement('style');
  hide.textContent = HIDE_CSS;
  fHost.shadowRoot.appendChild(hide);

  /* Giữ trạng thái chọn thẻ (class `picking` của nút = pickLatch của engine) khớp 2 bên.
     Bật = phím A · tắt = Esc (Esc luôn thoát được, A bị bỏ qua khi đang gõ / đang mở ô ghi chú) */
  const press = (d: Document, w: Window & { KeyboardEvent: typeof KeyboardEvent }, on: boolean) => {
    if (typeof w.KeyboardEvent !== 'function') return; // iframe đã bị thay
    const k = on ? { key: 'a', code: 'KeyA' } : { key: 'Escape', code: 'Escape' };
    d.dispatchEvent(new w.KeyboardEvent('keydown', { bubbles: true, ...k }));
  };
  const picking = (fab: HTMLElement) => fab.classList.contains('picking');
  const follow = (src: HTMLElement, dst: HTMLElement, d: Document, w: Window & { KeyboardEvent: typeof KeyboardEvent }) => () => {
    if (!frame.isConnected || frame.contentDocument !== doc) return obs.forEach((o) => o.disconnect());
    if (picking(src) !== picking(dst)) press(d, w, picking(src));
  };
  const obs = [
    new MutationObserver(follow(pFab, fFab, doc, win)),
    new MutationObserver(follow(fFab, pFab, document, window)),
  ];
  obs[0].observe(pFab, { attributes: true, attributeFilter: ['class'] });
  obs[1].observe(fFab, { attributes: true, attributeFilter: ['class'] });
  /* Esc ở bên nào cũng tắt chọn thẻ cả 2 bên. Cần riêng vì 2 bên có thể lệch: engine bỏ qua A khi ô ghi chú bên đó đang mở
     → trang cha bật, iframe không → Esc trong iframe chỉ đóng ô, không đổi class nên observer không chạy → trang cha kẹt chọn thẻ */
  const onEscFrame = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && e.isTrusted && picking(pFab)) press(document, window, false);
  };
  const onEscParent = (e: KeyboardEvent) => {
    if (!frame.isConnected || frame.contentDocument !== doc) return window.removeEventListener('keydown', onEscParent, true);
    if (e.key === 'Escape' && e.isTrusted && picking(fFab)) press(doc, win, false);
  };
  win.addEventListener('keydown', onEscFrame, true);
  window.addEventListener('keydown', onEscParent, true);

  // iframe nạp lúc trang cha đang chọn thẻ → bật theo
  setTimeout(() => {
    if (picking(pFab) && !picking(fFab)) press(doc, win, true);
  }, 200);

  /* Alt+Shift+A (mở danh sách) bấm khi focus trong iframe → mở panel của trang cha, không mở panel ẩn của iframe.
     Capture ở window chạy trước engine (capture ở document) */
  win.addEventListener(
    'keydown',
    (e) => {
      if (!(e.altKey && e.shiftKey && e.code === 'KeyA')) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      document.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'A', code: 'KeyA', altKey: true, shiftKey: true }));
    },
    true
  );
}

/** Bắc cầu cho trang iframe đang hiện (gọi trong onLoad). Gọi lặp trên cùng 1 trang không sao */
export function bridgeUiAnnotateNow(frame: HTMLIFrameElement, frameId?: string) {
  void bridge(frame, frameId).catch((err) => console.warn(err));
}

/** Gắn cầu cho 1 iframe — chạy lại mỗi lần iframe nạp trang mới. Trả hàm gỡ listener */
export function bridgeUiAnnotate(frame: HTMLIFrameElement): () => void {
  const run = () => bridgeUiAnnotateNow(frame);
  frame.addEventListener('load', run);
  if (frame.contentDocument?.readyState === 'complete') run();
  return () => frame.removeEventListener('load', run);
}
