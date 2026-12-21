'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@zen/lib/cn';
import { Toast, type ToastProps } from './Toast';
import { motionEase, motionMs } from '@zen/lib/motion';

type ToastInput = Omit<ToastProps, 'onClose' | 'paused' | 'dataId'> & { id?: string };
type Item = ToastInput & { id: string };

const Ctx = createContext<{ toast: (t: ToastInput) => string; dismiss: (id: string) => void }>({ toast: () => '', dismiss: () => {} });

/** Gọi toast từ bất kỳ component con của <Toaster>: const { toast } = useToast(); toast({ tone: 'positive', title: 'Đã lưu' }) */
export const useToast = () => useContext(Ctx);

/**
 * Toaster — provider + vùng xếp toast. Vị trí: đáy giữa (mobile) / đáy phải (desktop).
 * `contained` = định vị absolute trong khung cha (dùng cho demo trong khung mobile).
 */
export function Toaster({ children, contained = false, max = 3 }: { children: ReactNode; contained?: boolean; max?: number }) {
  const [items, setItems] = useState<Item[]>([]);
  const dismiss = useCallback((id: string) => setItems((xs) => xs.filter((x) => x.id !== id)), []);
  const toast = useCallback(
    (t: ToastInput) => {
      const id = t.id ?? Math.random().toString(36).slice(2);
      setItems((xs) => [...xs.filter((x) => x.id !== id), { duration: 4000, ...t, id }].slice(-max));
      return id;
    },
    [max],
  );
  return (
    <Ctx.Provider value={{ toast, dismiss }}>
      {children}
      <div data-ds="Toaster"
        aria-live="polite"
        className={cn(
          'pointer-events-none z-50 flex flex-col items-center gap-2 p-4 sm:items-end',
          contained ? 'absolute inset-x-0 bottom-0' : 'fixed inset-x-0 bottom-0 sm:left-auto sm:w-full sm:max-w-xl',
        )}
      >
        {items.map((it) => (
          <ToastItem key={it.id} item={it} onDone={() => dismiss(it.id)} />
        ))}
      </div>
    </Ctx.Provider>
  );
}

/** 1 toast: slide-in, tự đóng theo duration (dừng khi hover), vuốt ngang > 80px để đóng, exit animation trước khi gỡ. */
function ToastItem({ item, onDone }: { item: Item; onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const drag = useRef<{ x: number; dx: number } | null>(null);
  const closing = useRef(false);
  const remaining = useRef(item.duration ?? 0);
  const started = useRef(Date.now());

  const close = useCallback(
    (dir = 0) => {
      if (closing.current || !ref.current) return;
      closing.current = true;
      const from = ref.current.style.transform || 'none';
      ref.current
        .animate(
          [
            { transform: from, opacity: 1 },
            { transform: dir ? `translateX(${dir * 120}%)` : 'translateY(12px) scale(0.95)', opacity: 0 },
          ],
          { duration: motionMs('fast'), easing: motionEase('exit'), fill: 'forwards' },
        )
        .finished.then(onDone);
    },
    [onDone],
  );

  useEffect(() => {
    if (!item.duration || paused) return;
    started.current = Date.now();
    const t = setTimeout(() => close(), remaining.current);
    return () => {
      clearTimeout(t);
      remaining.current -= Date.now() - started.current;
    };
  }, [paused, item.duration, close]);

  return (
    <div data-ds="ToastItem"
      ref={ref}
      className="pointer-events-auto w-full max-w-lg animate-zen-slide-up touch-pan-y select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        drag.current = { x: e.clientX, dx: 0 };
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!drag.current || !ref.current) return;
        drag.current.dx = e.clientX - drag.current.x;
        ref.current.style.transform = `translateX(${drag.current.dx}px)`;
        ref.current.style.opacity = String(1 - Math.min(Math.abs(drag.current.dx) / 240, 0.6));
      }}
      onPointerUp={() => {
        if (!drag.current || !ref.current) return;
        const dx = drag.current.dx;
        drag.current = null;
        if (Math.abs(dx) > 80) close(Math.sign(dx));
        else {
          ref.current.animate([{ transform: ref.current.style.transform }, { transform: 'translateX(0)' }], { duration: motionMs('slow'), easing: motionEase('smooth') });
          ref.current.style.transform = '';
          ref.current.style.opacity = '';
        }
      }}
    >
      <Toast {...item} paused={paused} onClose={() => close()} dataId={`toast-${item.id}`} />
    </div>
  );
}
