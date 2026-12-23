"use client";
import { useEffect, useState, type ReactNode } from "react";
import { useT } from "@vn/lib/i18n";
import { urlParam } from "@vn/lib/store";
import { Button } from "./Button";
import { EmptyState } from "./Feedback";

type State = "ok" | "loading" | "empty" | "offline" | "error";

/** Trạng thái của màn có dữ liệu. Mất mạng thì tự nhận. `?state=loading|empty|offline|error` để Flow viewer mở thẳng từng trạng thái. */
export function useScreenState(): State {
  const [state, setState] = useState<State>("ok");
  useEffect(() => {
    const forced = urlParam("state") as State | null;
    if (forced && ["loading", "empty", "offline", "error"].includes(forced)) { setState(forced); return; }
    const sync = () => setState(navigator.onLine ? "ok" : "offline");
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => { window.removeEventListener("online", sync); window.removeEventListener("offline", sync); };
  }, []);
  return state;
}

/** Bọc phần dữ liệu của màn: đang tải, trống, mất mạng, lỗi đều có hình riêng. `empty` do từng màn viết vì mỗi màn có việc làm tiếp khác nhau. */
export function DataScreen({ state, isEmpty, empty, rows = 3, rowClass = "h-32", children }: { state: State; isEmpty?: boolean; empty: ReactNode; rows?: number; rowClass?: string; children: ReactNode }) {
  const t = useT();
  if (state === "loading")
    return (
      <div role="status" className="grid gap-3">
        <span className="sr-only">{t("Đang tải", "読み込み中", "Loading")}</span>
        {Array.from({ length: rows }, (_, i) => <div key={i} aria-hidden className={`skeleton !rounded-2xl ${rowClass}`} />)}
      </div>
    );
  if (state === "offline" || state === "error") {
    const off = state === "offline";
    return (
      <EmptyState live icon={off ? "wifi-off" : "alert-circle"}
        title={off ? t("Mất mạng rồi", "オフラインです", "You're offline") : t("Chưa tải được", "読み込めませんでした", "Couldn't load")}
        action={<Button variant="secondary" icon="refresh-ccw-01" onClick={() => location.replace(location.pathname)}>{t("Thử lại", "再試行", "Try again")}</Button>}>
        {off ? t("Kiểm tra wifi hoặc 4G rồi thử lại. Hồ sơ của bạn vẫn còn nguyên.", "Wi-Fiまたはモバイル通信を確認してください。データは保存されています。", "Check your connection. Your data is safe.") : t("Lỗi do HitoGo, không phải do bạn. Thử lại sau ít phút.", "HitoGo側の問題です。しばらくしてから再試行してください。", "This is on us. Try again in a few minutes.")}
      </EmptyState>
    );
  }
  return <>{isEmpty || state === "empty" ? empty : children}</>;
}
