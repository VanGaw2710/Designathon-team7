/**
 * Trang đích thật khi mở 1 thư viện Design System — rail trỏ thẳng tới đây (2026-11-24, user báo tab Design System lag 3,6s).
 * Bỏ bước redirect của trang gốc thư viện: mỗi redirect = thêm 1 lượt hỏi server, và ở dev Next đi tiếp bằng router.replace trong
 * effect → StrictMode chạy 2 lần → trang đích bị gọi 2 lần chồng nhau (đo: redirect 0,3s rồi trang đích 1,7s + 2,1s).
 * Trang gốc /design-system/{lib} vẫn redirect như cũ cho link gõ tay — đổi trang đầu ở 1 bên thì đổi cả bên kia (`[lib]/page.tsx`).
 * Repo dự án có thư viện route riêng (`"route": true`) muốn rail đi thẳng trang đầu của nó → thêm case theo `lib.id` ở đầu hàm.
 */
import { DMX_DS_BASE } from '@/lib/ds-nav';
import { IOS_ENTRIES, IOS_LIB } from '@/lib/ios-ds';
import type { Library } from '@/lib/store/libraries';

export async function libraryEntryHref(lib: Library): Promise<string> {
  if (lib.id === 'ds-dmx') return DMX_DS_BASE; // ds-dmx/[[...path]] — trang gốc = tổng quan 7 tầng, không redirect (plan-modules P7)
  if (lib.id === IOS_LIB) return `/design-system/${IOS_LIB}/${IOS_ENTRIES[0].slug}`; // ios/page.tsx — QC 2026-11-29: đổi thư viện không qua redirect
  if (lib.route) return `/design-system/${lib.id}`; // thư viện có route riêng → trang gốc của nó tự redirect
  return `/design-system/${lib.id}`; // [lib]/page.tsx — thư viện có docs = trang tổng quan component (Z8), placeholder = báo trống
}

/** Trang đích của mọi thư viện — dropdown LibrarySwitch đi thẳng tới đây (QC 2026-11-29: đổi thư viện bị giật — trước qua redirect trang gốc) */
export async function libraryEntryHrefs(libs: Library[]): Promise<Record<string, string>> {
  return Object.fromEntries(await Promise.all(libs.map(async (l) => [l.id, await libraryEntryHref(l)] as const)));
}
