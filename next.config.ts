import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  // Dev chạy Turbopack (`next dev --turbopack`, 2026-11-24 — user báo chuyển tab lag). A/B ở DMX-AI-UI lúc máy nhẹ (load ~5), webpack → Turbopack:
  // sửa 1 file 2,5–4,5s → 0,7–2,7s · RAM server 2,75GB → 0,9GB · mở route lần đầu 6,6–9,5s → 1,1–4,5s; webpack còn bỏ route không mở sau 60s.
  // Đổi lại: Turbopack (Next 15.5) ghi lại 15 manifest + writeToDisk ở MỌI request → route handler (/proto · /assets · /shots) ~330ms/lần
  // (webpack 35–136ms). Cả lượt mở màn prototype / chuyển tab thì không nhanh hơn rõ → giữ Turbopack. Quay về webpack thì thêm `onDemandEntries`.
  // Build production vẫn webpack (giữ plugin icon bên dưới).
  // Repo nằm trong worktree → Next thấy thêm package-lock.json của repo cha và lấy NHẦM gốc là repo cha
  // (theo dõi cả .claude/worktrees/* — mỗi worktree ~380MB node_modules). Gốc = thư mục chạy lệnh (dev / build luôn chạy ở gốc dự án).
  turbopack: { root: process.cwd() },
  // Route /proto đọc prototype từ đĩa lúc chạy → khai để Vercel đóng gói kèm function (PLAN §5 Phase 3)
  // Đường dẫn nội dung khai ở src/lib/store/root.ts — file config không import được nó → dời thư mục thì sửa tay cả đây (plan-modules P2)
  outputFileTracingIncludes: {
    '/proto/**': ['./modules/prototype/demos/**/*'],
    // Kho ảnh: route /assets đọc kho STORE_DIR lúc chạy (modules/design-system/CLAUDE.md › Ảnh).
    // Key là glob khớp tên route — `[...path]` bị hiểu là lớp ký tự, KHÔNG khớp → dùng `/assets/**` (kiểm .nft.json ở DMX-AI-UI 2026-11-22)
    '/assets/**': ['./modules/design-system/ds-dmx/assets/store/*', './modules/design-system/zen-kaiz/assets/store/*'], // repo tắt ds-dmx → kho ở zen-kaiz (root.ts › DS_DEFAULT_ID)
    // Route động (/flow/…, /design-system/[lib], /api/notes…) đọc context/ · modules/ qua src/lib/store lúc chạy — đường dẫn ghép từ
    // process.cwd() nên trace tĩnh không thấy → khai tay (file chữ nhỏ). Thiếu dòng này lên Vercel là 500
    // 2026-11-23 (Flow viewer v2): chỉ file chữ của flows + manifest ảnh — ảnh Tổng quan đóng gói riêng cho route /shots, không nhét vào mọi function
    '/**': [
      './context/*.md',
      './modules/product/*.md',
      './modules/handoff/gates.md', // [BTCK] khối Cổng bàn giao
      './modules/prototype/flows/**/*.md',
      './modules/prototype/flows/**/*.json',
      // Tab DS › ĐMX tầng Screen đọc screen.md lúc chạy (P13)
      './modules/prototype/screens/*/screen.md',
      // Tab UX Writing đọc kho luật lúc chạy (src/writing/core/layout.ts)
      './modules/ux-writing/**/*.md',
      './modules/design-system/libraries.json',
      './modules/design-system/ds-dmx/assets/shots/*/manifest.json',
    ],
    '/shots/**': ['./modules/design-system/ds-dmx/assets/shots/*/*.webp'],
    // Tab Research (2026-11-26): /research/… đọc modules/research/items/*.json lúc chạy (ảnh đi qua route /assets)
    '/research/**': ['./modules/research/items/*.json'],
    // Drawer xem tài liệu .md (tab Tổng quan) đọc file trong repo lúc chạy
    // Chế độ Asset tab Design System (PLAN §5.11 B): liệt kê ảnh demo ZEN · biến font trong tokens.css · manifest kho ảnh lúc chạy
    '/design-system/asset': [
      './modules/design-system/zen-kaiz/assets/**/*',
      './modules/design-system/zen-kaiz/tokens/tokens.css',
      './modules/design-system/ds-dmx/assets/store/manifest.json',
      // Ảnh ĐMX theo thư mục (ds-assets.ts › dmxImages) — chỉ cần liệt kê tên, file ảnh phục vụ qua /ds-assets/**
      './modules/design-system/ds-dmx/assets/{brands,coreflow,media}/**/*',
    ],
    // Drawer tài liệu: modules/**/*.md đã gồm docs ZEN (zen-kaiz/docs/)
    '/api/doc': ['./context/**/*.md', './modules/**/*.md', './plan/**/*.md', './knowledge/**/*.md'],
    // Trang component DS v2 (PLAN §5.11 E): hướng dẫn AID đọc lúc request (src/lib/store/ds-guide.ts) — khoá aid_* trong doc.md ZEN (plan-zen Z2);
    // thiếu dòng này lên live thì Description về bản dự phòng ZEN
    // DS ĐMX 7 tầng (plan-modules P7): tab DS + llms.txt đọc doc.md · docs/introduction.md · tokens/tokens.json lúc request (src/lib/store/ds-dmx.ts · ds-dmx-docs.ts)
    '/design-system/**': [
      './modules/design-system/zen-kaiz/**/doc.md',
      './modules/design-system/ds-dmx/**/doc.md',
      './modules/design-system/ds-dmx/docs/*.md',
      './modules/design-system/ds-dmx/tokens/tokens.json',
    ],
    // Ảnh DS (plan-modules P4): route /ds-assets/<ds>/… đọc modules/design-system/<ds>/assets/ — /zen/… rewrite vào đây
    '/ds-assets/**': ['./modules/design-system/*/assets/**/*'],
    // App Việc Nhanh (route group (viecnhanh)): ảnh /showcase/… đọc viecnhanh-prototype/public lúc chạy
    '/showcase/**': ['./viecnhanh-prototype/public/showcase/**/*'],
  },
  // Ảnh demo docs ZEN: URL /zen/… giữ nguyên, file ở modules/design-system/zen-kaiz/assets/ (plan-modules P4)
  async rewrites() {
    return [{ source: '/zen/:path*', destination: '/ds-assets/zen-kaiz/:path*' }];
  },
  // Trang docs ĐMX đứng riêng đã gỡ (plan-dmx-docs D6 · Q5) — link cũ trong doc.md / tài liệu về tab Design System. Không đụng /ds/dmx-preview
  async redirects() {
    return [{ source: '/ds/dmx/:path*', destination: '/design-system/ds-dmx/:path*', permanent: false }];
  },
  // Icon ZEN (1.585 glyph, 1,1MB): trang docs Iconography `import * as icons` → webpack coi MỌI export là "đang dùng" →
  // không tree-shake → cả bộ (237KB gzip) tải ở MỌI route. Cho riêng file đó 1 bản module tách (`?all`, nằm trong chunk
  // của trang Iconography) → bản chính chỉ còn icon thật sự dùng (First Load /overview 358 → 141KB).
  // File đó nằm ở modules/design-system/zen-kaiz/docs/examples/ (plan-zen Z2) — regex issuer khớp đuôi đường dẫn nên không đổi.
  // Request khớp đuôi `icon/icons` (alias `@zen/foundation/icon/icons`, trước Z2 là `atoms/Icon/icons`).
  // 2026-11-29 (PLAN §5.11 B): thêm src/lib/asset-icons.ts — lưới Asset cần cả bộ → bản `?all` chỉ nằm ở chunk trang /design-system/asset.
  // Chỉ build production (dev không tree-shake). Bỏ webpack (Turbopack) → phải làm lại cách khác.
  webpack(config, { webpack, dev, isServer }) {
    if (!dev && !isServer) {
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(/[\\/]foundation[\\/]icon[\\/]icons$/, (r: { request: string; contextInfo?: { issuer?: string } }) => {
          if (/[\\/](?:docs[\\/]examples[\\/]iconography\.tsx|lib[\\/]asset-icons\.ts)$/.test(r.contextInfo?.issuer ?? '')) r.request += '?all';
        }),
      );
    }
    return config;
  },
};

export default nextConfig;
