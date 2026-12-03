import { AnalyticsLink } from "@/components/site/analytics-link";
import { GROUP_DINING_PATH } from "@/lib/content/group-dining";
import { GROUP_PARKING_FACTS, STORE } from "@/lib/content/store";

export function HomeGroupSummary() {
  return (
    <section className="home-group-summary surface-paper" aria-labelledby="home-group-title">
      <div className="shell">
        <div className="home-group-summary-card">
          <h2 id="home-group-title">청주 봉명동 모임 안내</h2>
          <p>한 팀 최대 {STORE.maxGroupSize}명 · 통대관 사전 협의 · {GROUP_PARKING_FACTS.location}</p>
          <p>{STORE.groupConsultation.join("·")}을 준비해 주세요.</p>
          <AnalyticsLink
            className="button button-tertiary"
            href={GROUP_DINING_PATH}
            eventName="visit_intent_click"
            placement="home_group_summary"
          >
            모임 이용 안내 <span aria-hidden="true">→</span>
          </AnalyticsLink>
        </div>
      </div>
    </section>
  );
}
