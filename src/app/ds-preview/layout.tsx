import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import '../globals.css';

/**
 * Root layout riêng cho /ds-preview (plan-modules P7, theo DMX-AI-UI 2026-11-29) — repo có nhiều root layout (route group) nên KHÔNG có
 * `src/app/layout.tsx`. Iframe preview comp ZEN: token ZEN (globals.css), không rail / UI Annotate (trang cha bắc cầu engine vào iframe —
 * src/lib/ui-annotate-bridge.ts). Mode token chép từ trang cha bằng `previewInitScript` trong page.tsx.
 */
const inter = Inter({ subsets: ['latin', 'latin-ext', 'vietnamese'], variable: '--font-inter', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin', 'latin-ext', 'vietnamese'], variable: '--font-jetbrains', display: 'swap' });

export const metadata: Metadata = { title: 'Preview', robots: { index: false } };
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function DsPreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="vi"
      className={`${inter.variable} ${mono.variable}`}
      data-theme="light"
      data-emphasis="neutral"
      data-radius="rounded"
      data-density="compact"
      data-type="base-14"
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  );
}
