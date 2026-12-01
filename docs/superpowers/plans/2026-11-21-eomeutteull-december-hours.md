# 어믜뜰 12월 영업시간 변경 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 2026년 12월 1일부터 적용할 새 영업시간을 중앙 데이터, 공개 화면, FAQ, Restaurant JSON-LD에 일관되게 반영하되 12월 1일 최종 승인 전에는 운영 배포하지 않는다.

**Architecture:** `lib/content/store.ts`가 영업 정책의 단일 기준을 유지하고, 새 `lib/content/opening-hours.ts`가 화면 문구를 생성한다. 화면은 과거 점심·저녁 배열 구조를 가정하지 않고 포맷터를 사용하며, JSON-LD는 고객용 `24:00` 대신 검색엔진용 `00:00`을 직렬화한다.

**Tech Stack:** Next.js 16, React 19, TypeScript 5, Node.js test runner, ESLint, Vercel

## Global Constraints

- 적용 시작일은 2026년 12월 1일이며 종료일 없이 유지한다.
- 화~금은 16:00~24:00, 토·일·공휴일은 11:30~24:00이다.
- 브레이크타임은 없고 라스트오더는 23:00이다.
- 매주 월요일은 정기휴무이며 공휴일이 월요일과 겹쳐도 휴무한다.
- 설날 당일과 추석 당일은 휴무한다.
- 고객 화면에는 `24:00`, Restaurant JSON-LD에는 `00:00`을 사용한다.
- 운영 사이트는 2026년 12월 1일 사용자의 최종 승인 전까지 변경하지 않는다.
- 사용자 소유 미추적 파일 `docs/superpowers/plans/2026-07-27-search-indexing-completion.md`는 수정·추가·삭제하지 않는다.

---

### Task 1: 중앙 영업시간 모델과 포맷터

**Files:**
- Create: `lib/content/opening-hours.ts`
- Modify: `lib/content/types.ts`
- Modify: `lib/content/store.ts`
- Create: `tests/opening-hours.test.mjs`
- Modify: `tests/content-model.test.mjs`

**Interfaces:**
- Produces: `formatOpeningPeriod(period: OpeningPeriod): string`
- Produces: `formatOpeningHours(periods: readonly OpeningPeriod[]): string`
- Produces: `formatBreakTime(breakTime: string | null): string`
- Produces: `formatClosureSummary(store: Pick<StoreInfo, "regularClosure" | "holidayClosure">): string`
- Produces: `OpeningPeriod.displayCloses`, `STORE.breakTime`, `STORE.publicHolidayPolicy`, `STORE.hoursEffectiveFrom`

- [ ] **Step 1: 실패하는 포맷터 테스트 작성**

`tests/opening-hours.test.mjs`를 다음 내용으로 만든다.

```js
import assert from "node:assert/strict";
import test from "node:test";

import {
  formatBreakTime,
  formatClosureSummary,
  formatOpeningHours,
  formatOpeningPeriod,
} from "../lib/content/opening-hours.ts";

const periods = [
  { label: "화~금", days: ["Tuesday", "Wednesday", "Thursday", "Friday"], opens: "16:00", closes: "00:00", displayCloses: "24:00" },
  { label: "토·일·공휴일", days: ["Saturday", "Sunday"], opens: "11:30", closes: "00:00", displayCloses: "24:00" },
];

test("opening-hour formatters preserve customer-facing midnight", () => {
  assert.equal(formatOpeningPeriod(periods[0]), "화~금 16:00~24:00");
  assert.equal(formatOpeningHours(periods), "화~금 16:00~24:00 · 토·일·공휴일 11:30~24:00");
});

test("opening-hour formatters describe no break and retained closures", () => {
  assert.equal(formatBreakTime(null), "브레이크타임 없음");
  assert.equal(
    formatClosureSummary({ regularClosure: "매주 월요일", holidayClosure: "설·추석 당일" }),
    "매주 월요일 · 설·추석 당일 휴무",
  );
});
```

- [ ] **Step 2: 포맷터 테스트가 올바르게 실패하는지 확인**

Run: `node --test tests/opening-hours.test.mjs`

Expected: FAIL because `lib/content/opening-hours.ts` does not exist.

- [ ] **Step 3: 중앙 데이터 계약을 새 정책으로 변경**

`tests/content-model.test.mjs`의 기존 영업시간 기대값을 다음으로 교체하고 정책 필드를 검사한다.

```js
assert.deepEqual(STORE.openingPeriods, [
  { label: "화~금", days: ["Tuesday", "Wednesday", "Thursday", "Friday"], opens: "16:00", closes: "00:00", displayCloses: "24:00" },
  { label: "토·일·공휴일", days: ["Saturday", "Sunday"], opens: "11:30", closes: "00:00", displayCloses: "24:00" },
]);
assert.equal(STORE.breakTime, null);
assert.equal(STORE.lastOrder, "23:00");
assert.equal(STORE.regularClosure, "매주 월요일");
assert.equal(STORE.holidayClosure, "설·추석 당일");
assert.equal(STORE.publicHolidayPolicy, "공휴일이 월요일인 경우 정기휴무");
assert.equal(STORE.hoursEffectiveFrom, "2026-12-01");
```

- [ ] **Step 4: 중앙 데이터 계약이 기존 값 때문에 실패하는지 확인**

Run: `node --test tests/content-model.test.mjs`

Expected: FAIL showing the old periods, `21:00`, and missing policy fields.

- [ ] **Step 5: 타입과 포맷터 구현**

`lib/content/types.ts`의 `OpeningPeriod`에 `displayCloses: string`을 추가하고 `StoreInfo`에 다음 필드를 추가한다.

```ts
breakTime: string | null;
publicHolidayPolicy: string;
hoursEffectiveFrom: string;
```

`lib/content/opening-hours.ts`를 다음 내용으로 만든다.

```ts
import type { OpeningPeriod, StoreInfo } from "./types";

export function formatOpeningPeriod(period: OpeningPeriod) {
  return `${period.label} ${period.opens}~${period.displayCloses}`;
}

export function formatOpeningHours(periods: readonly OpeningPeriod[]) {
  return periods.map(formatOpeningPeriod).join(" · ");
}

export function formatBreakTime(breakTime: string | null) {
  return breakTime ?? "브레이크타임 없음";
}

export function formatClosureSummary(
  store: Pick<StoreInfo, "regularClosure" | "holidayClosure">,
) {
  return `${store.regularClosure} · ${store.holidayClosure} 휴무`;
}
```

- [ ] **Step 6: `STORE`와 FAQ에 확정 정책 반영**

`lib/content/store.ts`의 영업 관련 값을 다음으로 바꾼다.

```ts
lastOrder: "23:00",
breakTime: null,
regularClosure: "매주 월요일",
holidayClosure: "설·추석 당일",
publicHolidayPolicy: "공휴일이 월요일인 경우 정기휴무",
hoursEffectiveFrom: "2026-12-01",
openingPeriods: [
  { label: "화~금", days: ["Tuesday", "Wednesday", "Thursday", "Friday"], opens: "16:00", closes: "00:00", displayCloses: "24:00" },
  { label: "토·일·공휴일", days: ["Saturday", "Sunday"], opens: "11:30", closes: "00:00", displayCloses: "24:00" },
],
verifiedAt: "2026-11-21",
verificationSource: "매장 운영자 확인",
```

브레이크타임 FAQ 답변은 다음처럼 중앙 데이터에서 생성한다.

```ts
{ question: "브레이크 타임이 있나요?", answer: STORE.breakTime ?? "브레이크타임은 없습니다." },
```

- [ ] **Step 7: Task 1 테스트 통과 확인**

Run: `node --test tests/opening-hours.test.mjs tests/content-model.test.mjs`

Expected: PASS.

- [ ] **Step 8: Task 1 커밋**

```bash
git add lib/content/types.ts lib/content/store.ts lib/content/opening-hours.ts tests/opening-hours.test.mjs tests/content-model.test.mjs
git commit -m "feat: centralize December business hours"
```

---

### Task 2: 홈페이지와 오시는 길을 중앙 영업시간으로 전환

**Files:**
- Modify: `components/site/latest-store-facts.tsx`
- Modify: `components/site/visit-facts.tsx`
- Modify: `components/site/location-panel.tsx`
- Modify: `app/location/page.tsx`
- Modify: `tests/homepage-contract.test.mjs`
- Modify: `tests/routes-contract.test.mjs`

**Interfaces:**
- Consumes: Task 1의 네 포맷터와 새 `STORE` 필드
- Produces: 새 영업시간을 하드코딩 없이 표시하는 공개 컴포넌트

- [ ] **Step 1: 홈페이지 렌더링 계약을 새 문구로 변경**

`tests/homepage-contract.test.mjs`에서 과거 세 기간 구조를 검사하는 테스트를 다음 결과 검사로 바꾼다.

```js
assert.equal(facts["화~금"], "16:00~24:00");
assert.equal(facts["토·일·공휴일"], "11:30~24:00");
assert.equal(facts.브레이크타임, "없음");
assert.equal(facts.라스트오더, "23:00");
assert.equal(facts.휴무, "매주 월요일 · 설·추석 당일 휴무");
```

`LatestStoreFacts` 렌더링 기대값은 다음으로 바꾼다.

```js
assert.equal(
  displayedFacts(renderLatestFacts()).영업,
  "화~금 16:00~24:00 · 토·일·공휴일 11:30~24:00 · 브레이크타임 없음 · 매주 월요일",
);
```

- [ ] **Step 2: 홈페이지 계약의 실패 확인**

Run: `node --test tests/homepage-contract.test.mjs`

Expected: FAIL because the components still destructure three old periods and print a break.

- [ ] **Step 3: 오시는 길 계약을 중앙 데이터 사용으로 변경**

`tests/routes-contract.test.mjs`에 다음 검사를 추가한다.

```js
const page = read("app/location/page.tsx");
const panel = read("components/site/location-panel.tsx");
const source = `${page}\n${panel}`;
assert.match(page, /formatOpeningPeriod/);
assert.match(page, /formatBreakTime/);
assert.match(page, /formatClosureSummary/);
assert.match(panel, /STORE\.openingPeriods\.map/);
assert.match(panel, /period\.displayCloses/);
assert.match(panel, /STORE\.publicHolidayPolicy/);
assert.doesNotMatch(source, /11:00~22:00|15:30~16:30|21:00/);
```

- [ ] **Step 4: 오시는 길 계약의 실패 확인**

Run: `node --test tests/routes-contract.test.mjs`

Expected: FAIL because `app/location/page.tsx` still contains old literal hours.

- [ ] **Step 5: 홈페이지 컴포넌트 구현**

`components/site/latest-store-facts.tsx`의 영업 값은 다음 포맷터 결과로 만든다.

```ts
value: `${formatOpeningHours(STORE.openingPeriods)} · ${formatBreakTime(STORE.breakTime)} · ${STORE.regularClosure}`,
```

`components/site/visit-facts.tsx`는 모든 기간을 반복하고 정책 행을 추가한다.

```tsx
{STORE.openingPeriods.map((period) => (
  <div key={period.label}>
    <dt>{period.label}</dt>
    <dd>{period.opens}~{period.displayCloses}</dd>
  </div>
))}
<div><dt>브레이크타임</dt><dd>{STORE.breakTime ?? "없음"}</dd></div>
<div><dt>라스트오더</dt><dd>{STORE.lastOrder}</dd></div>
<div><dt>휴무</dt><dd>{formatClosureSummary(STORE)}</dd></div>
<div><dt>공휴일 안내</dt><dd>{STORE.publicHolidayPolicy}</dd></div>
```

- [ ] **Step 6: 위치 패널과 오시는 길 구현**

`components/site/location-panel.tsx`는 `period.displayCloses`를 사용하고 다음 정책을 표시한다.

```tsx
<p>{formatBreakTime(STORE.breakTime)}</p>
<p>라스트오더: {STORE.lastOrder}</p>
<p>휴무: {formatClosureSummary(STORE)}</p>
<p>{STORE.publicHolidayPolicy}</p>
```

`app/location/page.tsx`의 `ProofStrip`은 중앙 데이터에서 생성한다.

```tsx
<ProofStrip
  items={[
    ...STORE.openingPeriods.map(formatOpeningPeriod),
    formatBreakTime(STORE.breakTime),
    `라스트오더 ${STORE.lastOrder}`,
    formatClosureSummary(STORE),
  ]}
/>
```

- [ ] **Step 7: Task 2 테스트 통과 확인**

Run: `node --test tests/homepage-contract.test.mjs tests/routes-contract.test.mjs`

Expected: PASS.

- [ ] **Step 8: Task 2 커밋**

```bash
git add components/site/latest-store-facts.tsx components/site/visit-facts.tsx components/site/location-panel.tsx app/location/page.tsx tests/homepage-contract.test.mjs tests/routes-contract.test.mjs
git commit -m "feat: publish December hours across storefront"
```

---

### Task 3: 검색 구조화 데이터와 오래된 문구 회귀 방지

**Files:**
- Modify: `tests/seo-schema.test.mjs`
- Modify: `tests/content-model.test.mjs`
- Verify: `lib/seo/schema.ts`
- Verify: `app/faq/page.tsx`

**Interfaces:**
- Consumes: `STORE.openingPeriods`의 `days`, `opens`, `closes`
- Produces: 화~금 16:00~00:00, 토~일 11:30~00:00의 Restaurant JSON-LD

- [ ] **Step 1: JSON-LD 계약 테스트 작성**

`tests/seo-schema.test.mjs`에 다음 테스트를 추가한다.

```js
test("restaurant schema publishes December hours with midnight as 00:00", () => {
  assert.deepEqual(restaurantSchema().openingHoursSpecification, [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Tuesday", "Wednesday", "Thursday", "Friday"], opens: "16:00", closes: "00:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Saturday", "Sunday"], opens: "11:30", closes: "00:00" },
  ]);
  assert.doesNotMatch(JSON.stringify(restaurantSchema().openingHoursSpecification), /24:00/);
});
```

- [ ] **Step 2: JSON-LD 테스트 실행**

Run: `node --test tests/seo-schema.test.mjs`

Expected: PASS after Task 1 because `lib/seo/schema.ts` already maps `days`, `opens`, and `closes`. If it fails, change only that mapper to produce the exact expected objects.

- [ ] **Step 3: 오래된 공개 문구 회귀 테스트 추가**

`tests/content-model.test.mjs`에 다음 테스트를 추가한다.

```js
test("public storefront source does not retain obsolete business hours", () => {
  const publicSources = [
    "app/page.tsx",
    "app/location/page.tsx",
    "app/faq/page.tsx",
    "components/site/latest-store-facts.tsx",
    "components/site/visit-facts.tsx",
    "components/site/location-panel.tsx",
    "lib/content/store.ts",
  ].map(read).join("\n");
  assert.doesNotMatch(publicSources, /11:00~22:00|15:30~16:30|라스트오더[^\n]*21:00/);
  assert.match(publicSources, /브레이크타임은 없습니다|breakTime: null/);
});
```

- [ ] **Step 4: Task 3 테스트 통과 확인**

Run: `node --test tests/content-model.test.mjs tests/seo-schema.test.mjs`

Expected: PASS and no obsolete public source strings.

- [ ] **Step 5: Task 3 커밋**

```bash
git add tests/content-model.test.mjs tests/seo-schema.test.mjs
git commit -m "test: lock December hours and search schema"
```

`lib/seo/schema.ts` 또는 `app/faq/page.tsx`가 테스트를 만족하기 위해 변경됐다면 같은 커밋에 명시적으로 추가한다.

---

### Task 4: 전체 검증과 12월 배포 관문 준비

**Files:**
- Verify: all changed implementation and test files
- Do not modify: `docs/superpowers/plans/2026-07-27-search-indexing-completion.md`

**Interfaces:**
- Consumes: Tasks 1~3의 코드와 테스트
- Produces: 병합 전 검증 증거와 운영 배포가 차단된 준비 브랜치

- [ ] **Step 1: 오래된 시간 검색**

Run: `rg -n "11:00~22:00|15:30~16:30|21:00|화~금 점심|화~금 저녁" app components lib tests`

Expected: 부정 회귀 테스트 패턴 외에 공개 구현에서 오래된 시간이 발견되지 않는다.

- [ ] **Step 2: 전체 테스트 실행**

Run: `pnpm test`

Expected: 모든 필수 테스트 PASS. 환경 의존 선택 테스트만 기존과 동일하게 SKIP 가능.

- [ ] **Step 3: 린트 실행**

Run: `pnpm lint`

Expected: exit 0 with no ESLint errors.

- [ ] **Step 4: 프로덕션 빌드 실행**

Run: `pnpm build --webpack`

Expected: exit 0, TypeScript validation PASS, all static pages generated.

- [ ] **Step 5: 로컬 화면 검증**

Run: `pnpm dev --hostname 127.0.0.1 --port 3016`

Verify at `http://127.0.0.1:3016/` and `http://127.0.0.1:3016/location`:

- 1440px, 390px, 320px에서 영업시간 행이 잘리지 않는다.
- `24:00`, `23:00`, 브레이크타임 없음, 월요일·설·추석 당일 휴무가 보인다.
- 공휴일이 월요일인 경우 휴무라는 문구가 보인다.
- 브라우저 콘솔 오류가 없다.

- [ ] **Step 6: 최종 변경 검토**

Run: `git diff origin/main...HEAD --check`

Run: `git status --short`

Expected: diff check PASS. 사용자 소유 미추적 파일만 별도로 남고 구현 파일은 모두 커밋되어 있다.

- [ ] **Step 7: 준비 완료 상태 보고**

브랜치와 검증 결과를 사용자에게 보고한다. 사용자의 별도 승인 없이는 `main` 병합, Vercel 운영 배포, 네이버 스마트플레이스 수정, 검색엔진 재수집을 실행하지 않는다. 2026년 12월 1일에 최종 승인을 받은 뒤 배포 순서를 실행한다.
