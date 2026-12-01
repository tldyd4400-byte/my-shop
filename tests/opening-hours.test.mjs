import assert from "node:assert/strict";
import test from "node:test";
import * as content from "../lib/content/store.ts";
import { restaurantSchema } from "../lib/seo/schema.ts";

const { STORE, FAQ_ITEMS } = content;
const regularHours = [
  { label: "화~금", days: ["Tuesday", "Wednesday", "Thursday", "Friday"], opens: "16:00", closes: "00:00", displayCloses: "24:00" },
  { label: "토·일·공휴일", days: ["Saturday", "Sunday"], opens: "11:30", closes: "00:00", displayCloses: "24:00" },
];

test("December policy includes midnight closing and holiday exceptions", () => {
  assert.deepEqual(STORE.openingPeriods, regularHours);
  assert.equal(STORE.hoursEffectiveFrom, "2026-12-01");
  assert.equal(STORE.lastOrder, "23:00");
  assert.equal(STORE.breakTime, null);
  assert.equal(STORE.regularClosure, "매주 월요일");
  assert.equal(STORE.holidayClosure, "설·추석 당일");
  assert.equal(STORE.publicHolidayPolicy, "공휴일이 월요일인 경우에도 정기휴무입니다.");
});

test("display formatters keep 24:00 and closure information", async () => {
  const { formatOpeningPeriod, formatOpeningHours, formatBreakTime, formatClosureSummary } =
    await import("../lib/content/opening-hours.ts");
  assert.equal(formatOpeningPeriod(regularHours[0]), "화~금 16:00~24:00");
  assert.equal(formatOpeningHours(regularHours), "화~금 16:00~24:00 · 토·일·공휴일 11:30~24:00");
  assert.equal(formatBreakTime(null), "브레이크타임 없음");
  assert.equal(formatBreakTime("15:30~16:30"), "브레이크타임 15:30~16:30");
  assert.equal(formatClosureSummary(STORE), "매주 월요일 · 설·추석 당일 휴무");
});

test("the hours FAQs give the approved break and Monday exceptions", () => {
  assert.equal(FAQ_ITEMS[1].answer, "브레이크타임은 없습니다.");
  assert.match(FAQ_ITEMS[0].answer, /공휴일이 월요일인 경우에도 정기휴무입니다/);
});

test("Restaurant JSON-LD gives regular hours and uses next-day midnight", () => {
  assert.deepEqual(restaurantSchema().openingHoursSpecification, regularHours.map(({ days, opens }) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: days,
    opens,
    closes: "00:00",
  })));
});
