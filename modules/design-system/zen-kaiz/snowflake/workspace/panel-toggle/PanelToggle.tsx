'use client';

/**
 * DỰNG — nút thu / mở side panel trái. QC 2026-11-29: nút nằm TRONG chính side panel (đầu panel = thu · ô nổi lúc panel thu = mở lại),
 * trước ở đáy rail (Flow viewer v3). Đáy rail giờ là nút thu / mở chính rail (WorkspaceRail).
 * Cờ `data-panel-collapsed` trên <html> (globals.css ẩn [data-dock], hiện ô mở lại) + lưu prefs panelCollapsed.
 * Mỗi chỗ đặt 1 hành động cố định (`action`) — 2 nút không phải đồng bộ state với nhau.
 */
import { IconButton } from '@zen/foundation/icon-button/IconButton';
import { Tooltip } from '@zen/foundation/tooltip/Tooltip';
import { IconLayoutLeftLine, IconLayoutLeftSolid } from '@zen/foundation/icon/icons';
import { applyPanelCollapsed, writePrefs } from '@/lib/workspace-prefs';

export function PanelToggle({ action, dataId = 'panel-toggle' }: { action: 'collapse' | 'expand'; dataId?: string }) {
  const collapse = action === 'collapse';
  const label = collapse ? 'Thu side panel' : 'Mở side panel';
  const onClick = () => {
    applyPanelCollapsed(collapse);
    writePrefs({ panelCollapsed: collapse });
  };
  return (
    <Tooltip content={label} side={collapse ? 'bottom' : 'right'} dataId={`${dataId}-tooltip`}>
      <IconButton dataId={dataId} icon={collapse ? IconLayoutLeftSolid : IconLayoutLeftLine} label={label} level="flat" size={collapse ? 'xs' : 'sm'} onClick={onClick} />
    </Tooltip>
  );
}
