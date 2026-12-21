import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { prefsInitScript } from '@/lib/workspace-prefs';
import { ScrollbarReveal } from '@zen/snowflake/workspace/scrollbar-reveal/ScrollbarReveal';
import { UiAnnotate } from '@zen/snowflake/workspace/ui-annotate/UiAnnotate';
import '../globals.css';
import { ChromeToggle } from '@zen/snowflake/workspace/chrome-toggle/ChromeToggle';
import { WorkspaceRail } from '@zen/snowflake/workspace/workspace-rail/WorkspaceRail';
import { getFlows } from '@/lib/store/flows';
import { defaultLibrary, getLibraries } from '@/lib/store/libraries';
import { libraryEntryHref } from './design-system/entry';
import { moduleOn } from '@/lib/store/root';

/**
 * ROOT LAYOUT của workspace (plan-modules P7, theo DMX-AI-UI 2026-11-22) — gộp `src/app/layout.tsx` cũ vào đây.
 * Repo có nhiều root layout (route group) để CSS không đè nhau: `(workspace)` dùng token ZEN (`src/app/globals.css`),
 * `(ds-dmx)` (/ds/dmx-preview/… · /s/…) dùng token ĐMX (`(ds-dmx)/ds-dmx.css`) · `/ds-preview` có root layout riêng (token ZEN, không rail).
 * Token 2 DS trùng tên khác giá trị (`--color-*`, `--radius-*`, `--font-sans`) → chung 1 file là vỡ 1 trong 2. Đi qua lại 2 nhóm = tải lại trang.
 */
const inter = Inter({ subsets: ['latin', 'latin-ext', 'vietnamese'], variable: '--font-inter', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin', 'latin-ext', 'vietnamese'], variable: '--font-jetbrains', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Workspace', template: '%s · Workspace' },
  description: 'Workspace dự án — context, timeline, flow prototype, design system, hand-off.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

/**
 * Khung chung 4 tab (wireframe PLAN §1 + tab Research 2026-11-26). Tab Research không cần link riêng: /research chính là trang đích.
 * QC 2026-11-29: rail TÁCH KHỎI canvas — cột sát mép trái, cao hết màn, nền container + viền phải (trước: khối nổi ghép liền side panel).
 * Canvas be nhạt chỉ còn là `workspace-body`: mọi khối nổi (side panel, nội dung, panel phải) nằm TRONG canvas, bo góc, cách mép.
 * Flow viewer trải canvas cả `workspace-body` (khối định vị — `relative`) phía sau các khối nổi. QC 2026-11-29: canvas lùi 8px cả 4 cạnh,
 *   bo góc — trang có `[data-flow-canvas]` thì nền body = container (dải quanh canvas liền màu rail).
 * QC 2026-11-29 (đợt 8): khung canvas áp cho MỌI trang — `workspace-body` = dải trắng (nền container) 4px trên · phải · dưới, bỏ trái (sát rail);
 *   bên trong `workspace-canvas` = canvas be bo góc + viền + shadow nhẹ, khối nổi cách mép canvas 8px (trước 4px). Flow viewer trải canvas
 *   chấm `inset-0` trong khung này (khối định vị = `workspace-canvas`).
 * Cmd/Ctrl + \ ẩn / hiện mọi khối `data-chrome` (ChromeToggle).
 */
export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  // Link rail đi thẳng trang đích (2026-11-24): /flow → flow đầu · /design-system → trang đầu của thư viện mặc định (design-system/entry.ts).
  // Lỗi đọc → rail dùng link gốc (trang gốc tự redirect)
  const [flows, libs] = await Promise.all([getFlows().catch(() => []), getLibraries().catch(() => [])]);
  const lib = libs.length ? defaultLibrary(libs) : undefined;
  const firstFlow = flows.find((f) => !f.hidden); // như /flow (flow/page.tsx) — luồng `hidden` không nằm trong side panel
  const railHrefs = {
    flow: firstFlow ? `/flow/${firstFlow.id}` : undefined,
    'design-system': lib ? await libraryEntryHref(lib).catch(() => undefined) : undefined,
  };

  /* 5 mode token ZEN — mặc định workspace: light · neutral · rounded · compact · base-14 (ui.md). Chỉ theme đổi được */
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
      <head>
        <script dangerouslySetInnerHTML={{ __html: prefsInitScript }} />
      </head>
      <body>
        <div data-id="workspace" className="relative isolate flex h-dvh overflow-hidden zen-bg-layer-3">
          <ChromeToggle />
          <WorkspaceRail hrefs={railHrefs} hidden={moduleOn('research') ? [] : ['research' as const]} />
          <div data-id="workspace-body" className="flex min-w-0 flex-1 zen-bg-layer-3 py-1 pr-1">
            <div data-id="workspace-canvas" className="relative isolate flex min-w-0 flex-1 gap-3 rounded-zen-lg border bg-ws-canvas p-2 shadow-zen-bottom_01">
              {children}
            </div>
          </div>
        </div>
        <ScrollbarReveal />
        {/* Ghi chú UI (A + click · Alt+Shift+A danh sách) trên chính trang workspace — mode Comment trong iframe là công cụ riêng */}
        <UiAnnotate />
      </body>
    </html>
  );
}
