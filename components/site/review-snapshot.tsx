import { REVIEW_SNAPSHOT } from "@/lib/content/store";

import styles from "./review-snapshot.module.css";

export function ReviewSnapshot() {
  return (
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
  );
}
