'use client';

/**
 * DỰNG — công tắc chế độ tab Design System `Thư viện | Asset` (PLAN §5.11 A · B — mẫu của thầy: công tắc đầu panel). Bọc Segmented ZEN cỡ sm có icon.
 * Nằm ở slot `toolbar` của SidePanel → đứng yên khi cuộn danh sách. Asset = route /design-system/asset (cùng ô rail Design System — D4).
 * Đổi chế độ = về đúng chỗ đã xem ở chế độ kia (trang docs · bộ lọc Asset — sessionStorage, mỗi tab trình duyệt 1 bản);
 * chưa có thì Thư viện → `libraryHref` (trang đầu thư viện) · Asset → /design-system/asset.
 */
import { usePathname, useRouter } from 'next/navigation';
import { IconBookOpenLine, IconImageLine } from '@zen/foundation/icon/icons';
import { Segmented } from '@zen/foundation/segmented/Segmented';
import { DS_ASSET_HREF } from '@/lib/ds-nav';

type Mode = 'library' | 'asset';
const KEY: Record<Mode, string> = { library: 'ws:ds-last-library', asset: 'ws:ds-last-asset' };

export function DsModeSwitch({ libraryHref, dataId = 'design-system-mode' }: { libraryHref: string; dataId?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const mode: Mode = pathname === DS_ASSET_HREF ? 'asset' : 'library';

  const go = (next: string) => {
    if (next === mode) return;
    let target = next === 'asset' ? DS_ASSET_HREF : libraryHref;
    try {
      sessionStorage.setItem(KEY[mode], window.location.pathname + window.location.search);
      target = sessionStorage.getItem(KEY[next as Mode]) || target;
    } catch {
      /* chặn storage — dùng link mặc định */
    }
    router.push(target);
  };

  return (
    <Segmented
      dataId={dataId}
      aria-label="Chế độ Design System"
      size="sm"
      block
      value={mode}
      onChange={go}
      options={[
        { value: 'library', label: 'Thư viện', icon: IconBookOpenLine },
        { value: 'asset', label: 'Asset', icon: IconImageLine },
      ]}
    />
  );
}
