import { formatBreakTime, formatClosureSummary } from "@/lib/content/opening-hours";
import { STORE } from "@/lib/content/store";

import { AnalyticsLink } from "./analytics-link";
import { LocationMap } from "./location-map";

export function LocationPanel() {
  return (
    <section className="location-panel section-pad">
      <div className="shell location-grid">
        <div className="location-details">
          <h2>{STORE.fullName}</h2>
          <p>{STORE.address}</p>
          <dl className="location-hours">
            {STORE.openingPeriods.map((period) => (
              <div key={period.label}>
                <dt>{period.label}</dt>
                <dd>
                  {period.opens}~{period.displayCloses}
                </dd>
              </div>
            ))}
          </dl>
          <p>{formatBreakTime(STORE.breakTime)} · 라스트오더: {STORE.lastOrder}</p>
          <p>{formatClosureSummary(STORE)}</p>
          <p>{STORE.publicHolidayPolicy}</p>
          <p>{STORE.parking}</p>
          <AnalyticsLink
            className="button button-secondary"
            href={STORE.directionsUrl}
            target="_blank"
            rel="noreferrer"
            eventName="naver_map_click"
            placement="location_panel"
          >
            네이버 지도에서 보기
          </AnalyticsLink>
        </div>
        <LocationMap
          className="location-map"
          sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 1344px) calc(50vw - 48px), 624px"
        />
      </div>
    </section>
  );
}
