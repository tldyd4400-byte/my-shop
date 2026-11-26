import type { OpeningPeriod, StoreInfo } from "./types";

export function formatOpeningPeriod(period: OpeningPeriod) {
  return `${period.label} ${period.opens}~${period.displayCloses}`;
}

export function formatOpeningHours(periods: readonly OpeningPeriod[]) {
  return periods.map(formatOpeningPeriod).join(" · ");
}

export function formatBreakTime(breakTime: string | null) {
  return `브레이크타임 ${breakTime ?? "없음"}`;
}

export function formatClosureSummary(store: Pick<StoreInfo, "regularClosure" | "holidayClosure">) {
  return `${store.regularClosure} · ${store.holidayClosure} 휴무`;
}
