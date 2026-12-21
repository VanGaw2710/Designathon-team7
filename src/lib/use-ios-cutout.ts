'use client';

/**
 * Kiểu vỏ iPhone của Flow viewer (QC 2026-11-29 — user muốn đổi sang khung có pill, chọn ở cột phải "Thông tin luồng"):
 * `notch` = tai thỏ, đời máy theo breakpoint (375 → 13 mini · 390 → 14) · `island` = Dynamic Island (iPhone 16 Pro), giữ bề rộng breakpoint.
 * Lưu prefs `iosCutout` (nhớ qua luồng / lần tải). Panel và canvas là 2 cây component riêng → báo nhau qua sự kiện window.
 */
import { useSyncExternalStore } from 'react';
import { iosModelFor, type IosModel } from '@/lib/device';
import { readPrefs, writePrefs, type IosCutout } from '@/lib/workspace-prefs';

const EVENT = 'ws-ios-cutout';

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};

export function useIosCutout(): [IosCutout, (v: IosCutout) => void] {
  const value = useSyncExternalStore(subscribe, () => (readPrefs().iosCutout === 'island' ? 'island' : 'notch'), () => 'notch' as IosCutout);
  const set = (v: IosCutout) => {
    writePrefs({ iosCutout: v });
    window.dispatchEvent(new Event(EVENT));
  };
  return [value, set];
}

/** Đời máy dựng vỏ theo kiểu đã chọn */
export const iosModelForCutout = (w: number, cutout: IosCutout): IosModel => (cutout === 'island' ? 'iphone-16-pro' : iosModelFor(w));
