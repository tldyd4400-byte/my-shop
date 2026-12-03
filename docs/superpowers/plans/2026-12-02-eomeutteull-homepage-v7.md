# 어믜뜰 홈페이지 V7 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Help group visitors reach phone consultation, keep individual bookings one click away, and display the same verified Naver review snapshot on the home and reviews pages.

**Architecture:** Keep the existing Next.js routes, hero media, tracking component, and public review loader. Add a short group handoff after the home hero, target the consultation buttons on the existing group story, and render one shared review snapshot in each existing review area.

**Tech Stack:** Next.js App Router, React/TypeScript, CSS modules and existing theme tokens, pnpm, Node test runner.

## Global Constraints

- Work in `C:/vibecoding/my-shop/.worktrees/eomeutteull-search-growth` on `codex/eomeutteull-homepage-v7`. Preserve the unrelated untracked July indexing plan.
- Follow `docs/superpowers/specs/2026-12-02-eomeutteull-homepage-v7-design.md` and approved Pencil frames `v7p000w`, `v7p001q`, `v7p002f`, `v7p0033` in `C:/vibecoding/my-shop/초안`. Change the sketch first if the design direction changes.
- Keep the existing URLs, canonical URLs and sitemap, brand film and poster, menu prices, December hours, and mobile phone/directions/reservation bar. Do not modify Naver Booking settings, map providers, scraping, cron, database configuration, or credentials.
- Use only the approved 2026.12.02 snapshot: rating 4.94 / 5, visitor-review tab 476, blog-review tab 251. Do not show the top-line total, ratings/participant counts from older evidence, a computed sum, or rating structured data. Do not add a second review section to home.
- At 320px and 390px, no horizontal scrolling, cutoff text, or obscured links. Main consultation and reservation targets must be at least 48px tall and keyboard reachable.
- Do not place real calls or bookings in verification. No push, merge, or live deployment before separate final approval.

---

### Task 1: Separate group consultation from ordinary booking

**Files:** Modify `app/page.tsx`, `app/stories/[slug]/page.tsx`, `app/globals.css`, `components/site/group-dining-actions.tsx`, `components/site/group-booking-guide.tsx`, and `tests/homepage-contract.test.mjs` / `tests/routes-contract.test.mjs`. Create `components/site/home-group-summary.tsx` and `lib/content/group-dining.ts`.

**Interfaces:** Consume existing `STORE.maxGroupSize`, `STORE.privateHireMinimum`, `STORE.groupConsultation`, `STORE.phoneHref`, `STORE.bookingUrl`, `GROUP_PARKING_FACTS.location`, and `AnalyticsLink`. Produce `GROUP_DINING_PATH`, `GROUP_CONSULTATION_ID`, `GROUP_CONSULTATION_HREF`, and `HomeGroupSummary()`.

- [ ] **RED:** Update the old home hero expectations to group/booking/menu order and add `<HomeGroupSummary` immediately after `<HeroMedia` in the section-order contract and block count (12 → 13). Add the following assertions to the existing group story route test:

  ```js
  const actions = read("components/site/group-dining-actions.tsx");
  assert.match(actions, /id=\{placement === "group_story_hero" \? GROUP_CONSULTATION_ID : undefined\}/);
  assert.match(actions, /href=\{STORE\.phoneHref\}[\s\S]*?eventName="group_inquiry_click"/);
  assert.match(actions, /href=\{STORE\.bookingUrl\}[\s\S]*?eventName="naver_reservation_click"/);
  assert.match(page, /한 팀 최대 \$\{STORE\.maxGroupSize\}명/);
  assert.match(page, /STORE\.privateHireMinimum/);
  assert.match(page, /GROUP_PARKING_FACTS\.location/);
  assert.match(page, /STORE\.groupConsultation\.join\(" · "\)/);
  ```

  In the home hero test assert `href={GROUP_CONSULTATION_HREF}`, `eventName="visit_intent_click"`, and `placement="home_hero_group"` for the primary action; assert `href={STORE.bookingUrl}`, `eventName="naver_reservation_click"`, and `placement="home_hero"` for the secondary action. Keep existing new-window and menu checks. Add a separate test that the summary links to `GROUP_DINING_PATH` and reads capacity, parking, and consultation fields from central content.

- [ ] Run `node --test tests/homepage-contract.test.mjs tests/routes-contract.test.mjs tests/analytics-contract.test.mjs`. Confirm failures for the legacy booking-first hero, missing home summary, and missing consultation anchor.

- [ ] **GREEN:** Define the shared path and unique anchor in `lib/content/group-dining.ts`:

  ```ts
  export const GROUP_DINING_PATH = "/stories/cheongju-group-dining";
  export const GROUP_CONSULTATION_ID = "group-consultation";
  export const GROUP_CONSULTATION_HREF = `${GROUP_DINING_PATH}#${GROUP_CONSULTATION_ID}`;
  ```

  Use the following two hero actions before the unchanged menu action:

  ```tsx
  <AnalyticsLink className="button button-primary" href={GROUP_CONSULTATION_HREF} eventName="visit_intent_click" placement="home_hero_group">
    단체·통대관 문의
  </AnalyticsLink>
  <AnalyticsLink className="button button-secondary" href={STORE.bookingUrl} target="_blank" rel="noreferrer" eventName="naver_reservation_click" placement="home_hero">
    네이버 예약
  </AnalyticsLink>
  ```

  Render `<HomeGroupSummary />` immediately after `</HeroMedia>`. Its heading is “청주 봉명동 모임 안내”; its facts are `한 팀 최대 {STORE.maxGroupSize}명 · 통대관 사전 협의 · {GROUP_PARKING_FACTS.location}`; its prompt is `{STORE.groupConsultation.join("·")}을 준비해 주세요.`. Render the “모임 이용 안내” link as an `AnalyticsLink` to `GROUP_DINING_PATH` with `visit_intent_click` and placement `home_group_summary`. Use the existing shell and paper surface, with a `min-height: 48px` link and wrapping text.

  In the group-only story branch use `title={isGroupStory ? `청주 모임·회식, 한 팀 최대 ${STORE.maxGroupSize}명` : story.title}` and `description` JSX showing `통대관 사전 협의 · {GROUP_PARKING_FACTS.location}`, `STORE.privateHireMinimum`, and `전화 전: {STORE.groupConsultation.join(" · ")}`. Keep the real store image and its alt text. Set the ID on only the hero `GroupDiningActions` wrapper with `id={placement === "group_story_hero" ? GROUP_CONSULTATION_ID : undefined}`. Label the links “전화로 단체·통대관 상담” and “일반 식사: 네이버 예약”; keep their phone/URL, event names, and existing placements. Replace the hardcoded free-parking proof label in `GroupBookingGuide` with `GROUP_PARKING_FACTS.location`, preserving the vehicle count advisory. Give the anchor `scroll-margin-top: 96px` and keep existing group button sizes.

- [ ] Re-run the RED command: all selected tests pass. Check the newly introduced home guide link tracks guide navigation only; the story phone click still tracks inquiry only. If staging task commits, include only the files listed above.

### Task 2: One dated review snapshot on both pages

**Files:** Modify `lib/content/store.ts`, `lib/content/types.ts`, `app/page.tsx`, `app/reviews/page.tsx`, `app/reviews/reviews.module.css`, `tests/content-model.test.mjs`, `tests/homepage-contract.test.mjs`, `tests/routes-contract.test.mjs`, and `tests/public-online-reviews.test.mjs`. Create `components/site/review-snapshot.tsx` and `components/site/review-snapshot.module.css`.

**Interfaces:** `REVIEW_SNAPSHOT` keeps `rating`, `visitorReviewCount`, `blogReviewCount`, `checkedAt`, `sourceLabel`, `sourceUrl`; `ReviewSnapshot()` reads it centrally. `REVIEW_ITEMS` stays three records, sharing that same date and source. Keep existing `loadPublicOnlineReviews(3 | 6)` calls and `OnlineReviewCards` conditional approval display.

- [ ] **RED:** Replace outdated totals and date expectations in review contract tests with the full object below. Assert one `<ReviewSnapshot />` per page, no duplicate review heading/region, no `ratingCount|participants|totalDisplayedReviewCount|AggregateRating` on the review surfaces, a visible `time[dateTime]`, and the non-live note. Keep the approved card loading and fallback regression expectations (home renders summaries whether or not approved cards exist; detail preserves summaries and renders approved cards only when available). Retain metadata, FAQ, original source, and link checks.

  ```js
  assert.deepEqual(REVIEW_SNAPSHOT, {
    rating: 4.94,
    visitorReviewCount: 476,
    blogReviewCount: 251,
    checkedAt: "2026-12-02",
    sourceLabel: "네이버 플레이스 공개 화면",
    sourceUrl: STORE.reviewUrl,
  });
  ```

- [ ] Run `node --test tests/content-model.test.mjs tests/homepage-contract.test.mjs tests/routes-contract.test.mjs tests/public-online-reviews.test.mjs`. Confirm failures for old counts and absence of the shared component.

- [ ] **GREEN:** Update `REVIEW_SNAPSHOT` to the asserted object and remove `ratingCount`, `participants`, and `totalDisplayedReviewCount` from the type. Keep `STORE.reviewUrl`, which points to the Naver public visitor reviews for place 2021816208. Change the three review titles and their source-backed summaries to:

  | Title | Summary |
  | --- | --- |
  | 음식의 맛과 고기 품질 | 확인한 방문자 후기에서 등갈비찜의 맛과 고기 품질이 자주 언급됐어요. |
  | 친절한 응대 | 직원의 친절한 안내와 응대가 인상적이었다는 반응이 있었어요. |
  | 넉넉한 양과 넓은 매장 | 음식 양이 넉넉하고 매장이 넓어 함께 식사하기 좋았다는 반응이 있었어요. |

  In each item keep `sourceLabel: "네이버 방문자 반응 요약"`, use `sourceUrl: REVIEW_SNAPSHOT.sourceUrl` and `checkedAt: REVIEW_SNAPSHOT.checkedAt`. The new shared component renders:

  ```tsx
  <aside className={styles.snapshot} aria-label="네이버 플레이스 후기 확인 수치">
    <div className={styles.metrics}>
      <strong>네이버 평점 {REVIEW_SNAPSHOT.rating} / 5</strong>
      <span>방문자 리뷰 {REVIEW_SNAPSHOT.visitorReviewCount}건</span>
      <span>블로그 리뷰 {REVIEW_SNAPSHOT.blogReviewCount}건</span>
    </div>
    <p>
      {REVIEW_SNAPSHOT.sourceLabel} ·{" "}
      <time dateTime={REVIEW_SNAPSHOT.checkedAt}>
        {REVIEW_SNAPSHOT.checkedAt.replaceAll("-", ".")}
      </time>{" "}확인
    </p>
    <p>각 탭의 표시 건수이며 실시간 집계가 아닙니다.</p>
  </aside>
  ```

  Style `.snapshot` with `background: var(--hanji); border: 1px solid var(--line); border-radius: 6px; padding: clamp(16px, 4vw, 24px)`; `.metrics` is a wrapping flex row (`gap: 8px 20px`), and at `max-width: 767px` uses `flex-direction: column`. Keep all snapshot text in normal flow.

  Put the snapshot directly under “손님이 남긴 어믜뜰 후기” in the existing home review section. Keep a visible source-backed list of the three titles and the `/reviews` link “후기 모아보기”; append `<OnlineReviewCards reviews={onlineReviews} />` only if `onlineReviews.length > 0`. On the detail page, remove the duplicate `ProofStrip` and old rating aside; place `<ReviewSnapshot />` in the evidence header ahead of the three review cards. Keep one clearly named “네이버에서 후기 원문 보기” action pointing to `STORE.reviewUrl`, the separately identified conditional approved blog cards, and the existing FAQ and navigation. Delete only the CSS selectors for the replaced snapshot, including their responsive overrides.

- [ ] Re-run the RED command and confirm all selected tests pass, including the loader's DB-not-configured and lookup-failure cases. Keep the December-hours, media, sitemap and canonical tests unchanged.

### Task 3: Full verification and approval handoff

- [ ] Run `pnpm test`, `pnpm lint`, and `pnpm build` from the V7 worktree. Baseline evidence: the visible-terms guard uses a Windows junction and fails with EPERM in the default sandbox; it passed (9/9) in the reviewed execution environment. If the default command reproduces EPERM, run the unchanged full tests with tool approval rather than skipping the test or changing its logic.
- [ ] Start the local production build with `pnpm start --hostname 127.0.0.1 --port 3016` (choose a free nearby port if 3016 is already in use). At 320px, 390px and desktop, inspect `/`, `/stories/cheongju-group-dining`, and `/reviews`. Compare against the four approved screenshots. Check no horizontal overflow, buttons at least 48px, keyboard focus and fixed bottom bar, unchanged film/poster and the three dated review values.
- [ ] Exercise home → consultation anchor with the keyboard, verify phone and booking destinations without opening the app/site, and verify home → reviews → Naver visitor-review target. Verify main phrases and original SEO/booking navigation remain present. Capture representative mobile/desktop previews and summarize findings.
- [ ] Run `git -c safe.directory=C:/vibecoding/my-shop/.worktrees/eomeutteull-search-growth diff --check` and `git -c safe.directory=C:/vibecoding/my-shop/.worktrees/eomeutteull-search-growth status --short --branch`. Request a scoped code review before integration. Present verification status and any unresolved warnings for user review; do not publish or merge.

## Local execution record — 2026.12.02 KST

- Tasks 1–2 implemented inline and verified with failing-then-passing V7 contract tests. The existing location, hours, menu prices, hero media, public routes and review approval loader were retained.
- Task 3: `pnpm test` passed 286, failed 0; the unrelated authenticated runtime integration check was skipped by its existing condition. `pnpm lint`, `pnpm build --webpack`, and `git diff --check` passed. Windows required an approved execution environment for the temporary junction, build writes and local browser connections. The existing nested-lockfile workspace warning remains; the webpack production build finished.
- Chromium verification against the local production build passed for home, group story and reviews at 320, 390 and 1440px. Main actions were 54–88px tall; no horizontal overflow or obstructed tested targets. Keyboard activation reached the consultation fragment; Tab moved to the phone link. External destination URLs were checked without calling or booking.
- Independent read-only code review found no blocking issues. Changes remain in the local V7 worktree. Nothing was pushed, merged, or deployed.
