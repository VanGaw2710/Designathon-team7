/**
 * Mode Note (NOTE RULE) — lớp phủ trong iframe prototype CÙNG ORIGIN. Không React, không đụng DOM của prototype ngoài 1 host Shadow DOM.
 * - Dot đỏ đánh số cắm góc trên trái element có ghi chú (port ý "dot Rule" của UI Annotate v2.9) — bấm = mở thẻ ở panel Ghi chú
 * - editable: hover viền + click chọn element để ghi chú (chặn click → prototype không điều hướng). Read-only: chỉ dot
 * - Element không tìm thấy theo `sel` (hoặc đang ẩn ở breakpoint này) → báo qua onResolve để panel hiện cảnh báo
 */
const HOST_ATTR = 'data-ws-note-overlay';
const BLOCKED = ['click', 'dblclick', 'auxclick', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'contextmenu', 'submit'] as const;
const DOT = 20;

export type NoteAnchor = { id: string; sel: string };

export type NoteOverlay = {
  setNotes(list: NoteAnchor[]): void;
  /** Element đang soạn ghi chú (viền đậm) */
  setTarget(el: Element | null): void;
  /** Rê thẻ ở panel → viền element tương ứng */
  highlight(id: string | null): void;
  /** Bấm thẻ ở panel → cuộn tới element + viền */
  reveal(id: string): void;
  destroy(): void;
};

export type NoteOverlayOptions = {
  editable: boolean;
  colors: { accent: string; onAccent: string; note: string; onNote: string };
  onPick: (el: Element) => void;
  onDot: (id: string) => void;
  onResolve: (missing: string[]) => void;
};

/** Selector ổn định nhất có thể: #id duy nhất → chuỗi tag.class:nth-of-type từ tổ tiên gần nhất có id / body */
export function selectorOf(el: Element): string {
  const doc = el.ownerDocument;
  const esc = (s: string) => (typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(s) : s.replace(/[^\w-]/g, '\\$&'));
  const parts: string[] = [];
  let cur: Element | null = el;
  while (cur && cur !== doc.body && cur !== doc.documentElement) {
    if (cur.id && doc.querySelectorAll(`#${esc(cur.id)}`).length === 1) {
      parts.unshift(`#${esc(cur.id)}`);
      break;
    }
    let part = cur.tagName.toLowerCase();
    const cls = Array.from(cur.classList).filter((c) => !/^(is-|has-)?(active|selected|hover|focus|open)$/.test(c)).slice(0, 2);
    if (cls.length) part += cls.map((c) => `.${esc(c)}`).join('');
    const parent: Element | null = cur.parentElement;
    if (parent) {
      const same = Array.from(parent.children).filter((c) => c.tagName === cur!.tagName);
      if (same.length > 1) part += `:nth-of-type(${same.indexOf(cur) + 1})`;
    }
    parts.unshift(part);
    cur = parent;
  }
  return parts.join(' > ') || el.tagName.toLowerCase();
}

/** Tên thẻ + chữ đầu (để nhận ra element khi selector lệch) */
export function describe(el: Element) {
  const raw = (el as HTMLElement).innerText ?? el.textContent ?? '';
  return { tag: el.tagName.toLowerCase(), text: raw.replace(/\s+/g, ' ').trim().slice(0, 80) };
}

export function attachNoteOverlay(frame: HTMLIFrameElement, opts: NoteOverlayOptions): NoteOverlay | null {
  let win: Window | null = null;
  let doc: Document | null = null;
  try {
    win = frame.contentWindow;
    doc = frame.contentDocument;
  } catch {
    return null;
  }
  if (!win || !doc?.body) return null;
  const W = win;
  const D = doc;
  const { accent, onAccent, note, onNote } = opts.colors;

  const host = D.createElement('div');
  host.setAttribute(HOST_ATTR, '');
  host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483647;';
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = `<style>
    .b{position:fixed;box-sizing:border-box;pointer-events:none;display:none;border-radius:2px}
    .h{border:1px dashed ${accent}}
    .t{border:2px solid ${accent}}
    .n{border:2px solid ${note}}
    .l{position:fixed;display:none;padding:1px 4px;border-radius:2px;background:${accent};color:${onAccent};
       font:500 11px/16px ui-monospace,SFMono-Regular,Menlo,monospace;white-space:nowrap;pointer-events:none}
    .d{position:fixed;width:${DOT}px;height:${DOT}px;border-radius:999px;background:${note};color:${onNote};
       font:600 11px/${DOT}px Inter,system-ui,sans-serif;text-align:center;pointer-events:auto;cursor:pointer;
       box-shadow:0 0 0 3px color-mix(in srgb, ${note} 28%, transparent),0 2px 6px rgb(0 0 0 / .25);
       transition:transform 120ms cubic-bezier(.2,0,0,1)}
    .d:hover,.d.on{transform:scale(1.15)}
  </style><div class="b h"></div><div class="b t"></div><div class="b n"></div><div class="l"></div><div class="dots"></div>`;
  D.documentElement.appendChild(host);
  const [hoverBox, targetBox, noteBox] = Array.from(shadow.querySelectorAll<HTMLElement>('.b'));
  const tag = shadow.querySelector<HTMLElement>('.l')!;
  const dotsLayer = shadow.querySelector<HTMLElement>('.dots')!;

  let anchors: NoteAnchor[] = [];
  let resolved = new Map<string, Element>();
  let dots = new Map<string, HTMLElement>();
  let hovered: Element | null = null;
  let target: Element | null = null;
  let lit: string | null = null;
  let raf = 0;
  let lastMissing = '';

  const visible = (el: Element) => el.isConnected && el.getClientRects().length > 0;

  const resolve = () => {
    resolved = new Map();
    for (const a of anchors) {
      let el: Element | null = null;
      try {
        el = D.querySelector(a.sel);
      } catch {
        /* selector hỏng (sửa tay) → coi như không thấy */
      }
      if (el && visible(el)) resolved.set(a.id, el);
    }
    const missing = anchors.filter((a) => !resolved.has(a.id)).map((a) => a.id);
    const key = missing.join(',');
    if (key !== lastMissing) {
      lastMissing = key;
      opts.onResolve(missing);
    }
  };

  const place = (box: HTMLElement, el: Element | null | undefined) => {
    if (!el || !el.isConnected) {
      box.style.display = 'none';
      return null;
    }
    const r = el.getBoundingClientRect();
    Object.assign(box.style, { display: 'block', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    return r;
  };

  const draw = () => {
    raf = 0;
    place(hoverBox, hovered && hovered !== target ? hovered : null);
    place(targetBox, target);
    place(noteBox, lit ? resolved.get(lit) : null);
    const t = target ?? hovered;
    if (t && opts.editable) {
      const r = t.getBoundingClientRect();
      tag.textContent = `${t.tagName.toLowerCase()} · ${Math.round(r.width)}×${Math.round(r.height)}`;
      tag.style.display = 'block';
      tag.style.left = `${Math.max(0, r.left)}px`;
      tag.style.top = r.bottom + 20 < W.innerHeight ? `${r.bottom + 2}px` : `${Math.max(0, r.top - 18)}px`;
    } else tag.style.display = 'none';
    anchors.forEach((a) => {
      const d = dots.get(a.id);
      const el = resolved.get(a.id);
      if (!d) return;
      if (!el) {
        d.style.display = 'none';
        return;
      }
      const r = el.getBoundingClientRect();
      d.style.display = 'block';
      d.style.left = `${Math.min(W.innerWidth - DOT - 2, Math.max(2, r.left - DOT / 2))}px`;
      d.style.top = `${Math.min(W.innerHeight - DOT - 2, Math.max(2, r.top - DOT / 2))}px`;
      d.classList.toggle('on', lit === a.id);
    });
  };
  const schedule = () => {
    if (!raf) raf = W.requestAnimationFrame(draw);
  };

  const renderDots = () => {
    dotsLayer.replaceChildren();
    dots = new Map();
    anchors.forEach((a, i) => {
      const d = D.createElement('div');
      d.className = 'd';
      d.textContent = String(i + 1);
      d.dataset.id = a.id;
      d.title = `Ghi chú ${i + 1}`;
      d.addEventListener('mouseenter', () => {
        lit = a.id;
        schedule();
      });
      d.addEventListener('mouseleave', () => {
        lit = null;
        schedule();
      });
      dotsLayer.appendChild(d);
      dots.set(a.id, d);
    });
  };

  const dotOf = (e: Event) =>
    e.composedPath().find((n): n is HTMLElement => !!(n as HTMLElement).classList?.contains('d') && !!(n as HTMLElement).dataset?.id && dotsLayer.contains(n as Node));
  const pickable = (e: Event) => {
    const t = e.target as Element | null;
    if (!t || t.nodeType !== 1 || t === D.documentElement || t === D.body || t.hasAttribute(HOST_ATTR)) return null;
    return t;
  };

  const onMove = (e: Event) => {
    if (!opts.editable) return;
    const el = dotOf(e) ? null : pickable(e);
    if (el !== hovered) {
      hovered = el;
      schedule();
    }
  };
  const onOut = (e: MouseEvent) => {
    if (!e.relatedTarget) {
      hovered = null;
      schedule();
    }
  };
  const block = (e: Event) => {
    const d = dotOf(e);
    // Read-only: chỉ chặn để bấm dot, còn lại prototype chạy bình thường
    if (!opts.editable && !d) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.type !== 'click') return;
    if (d) return opts.onDot(d.dataset.id!);
    const el = pickable(e);
    if (el) opts.onPick(el);
  };
  const onLayout = () => {
    resolve();
    schedule();
  };

  W.addEventListener('pointermove', onMove, true);
  D.addEventListener('mouseout', onOut, true);
  BLOCKED.forEach((t) => W.addEventListener(t, block, true));
  W.addEventListener('scroll', schedule, true);
  W.addEventListener('resize', onLayout);
  // Prototype đổi DOM (JS của nó) → tìm lại element
  const mo = new MutationObserver(onLayout);
  mo.observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });

  return {
    setNotes(list) {
      anchors = list;
      renderDots();
      onLayout();
    },
    setTarget(el) {
      target = el;
      schedule();
    },
    highlight(id) {
      lit = id;
      schedule();
    },
    reveal(id) {
      const el = resolved.get(id);
      if (!el) return;
      el.scrollIntoView({ block: 'center', inline: 'nearest' });
      lit = id;
      schedule();
    },
    destroy() {
      W.removeEventListener('pointermove', onMove, true);
      D.removeEventListener('mouseout', onOut, true);
      BLOCKED.forEach((t) => W.removeEventListener(t, block, true));
      W.removeEventListener('scroll', schedule, true);
      W.removeEventListener('resize', onLayout);
      mo.disconnect();
      if (raf) W.cancelAnimationFrame(raf);
      host.remove();
    },
  };
}
