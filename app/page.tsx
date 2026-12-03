import Image from "next/image";
import Link from "next/link";

import { JsonLd } from "@/components/seo/json-ld";
import { AnalyticsLink } from "@/components/site/analytics-link";
import { ExperienceSteps } from "@/components/site/experience-steps";
import { FaqList } from "@/components/site/faq-list";
import { HeroMedia } from "@/components/site/hero-media";
import { GroupDiningPanel } from "@/components/site/group-dining-panel";
import { HomeGroupSummary } from "@/components/site/home-group-summary";
import { LatestStoreFacts } from "@/components/site/latest-store-facts";
import { LocationPanel } from "@/components/site/location-panel";
import { MenuCategoryGrid } from "@/components/site/menu-category-grid";
import { OnlineReviewCards } from "@/components/site/online-review-cards";
import { ReservationCta } from "@/components/site/reservation-cta";
import { ReviewSnapshot } from "@/components/site/review-snapshot";
import { VisitFacts } from "@/components/site/visit-facts";
import { VisitIntentGrid } from "@/components/site/visit-intent-grid";
import { GROUP_CONSULTATION_HREF } from "@/lib/content/group-dining";
import {
  getSignatureSetTerms,
  GROUP_PARKING_FACTS,
  HOME_FAQ_ITEMS,
  MENU_ITEMS,
  REVIEW_ITEMS,
  STORE,
} from "@/lib/content/store";
import { loadPublicOnlineReviews } from "@/lib/online-reviews/public";
import { createPageMetadata } from "@/lib/seo/metadata";
import {
  faqSchema,
  restaurantSchema,
  websiteSchema,
} from "@/lib/seo/schema";

export const metadata = createPageMetadata({
  title: "청주갈비찜·회식·가족외식 | 어믜뜰 청주봉명동본점",
  description: `청주 봉명동에서 매운·간장 등갈비찜과 셀프바를 샤브처럼 즐겨보세요. 청주 회식과 가족외식, 최대 ${STORE.maxGroupSize}명 통대관 상담, ${GROUP_PARKING_FACTS.summary}와 네이버 예약이 가능합니다.`,
  path: "/",
});

export const revalidate = 3600;

function priceAndMinimum(price: string, minimumOrder?: number) {
  return minimumOrder === undefined ? price : `${price} · ${minimumOrder}인 이상`;
}

export default async function HomePage() {
  const { sets, sharedTerms } = getSignatureSetTerms(MENU_ITEMS);
  const setDescription = sharedTerms
    ? `매운·간장 등갈비찜 세트 1인 ${priceAndMinimum(sharedTerms.price, sharedTerms.minimumOrder)}`
    : sets
        .map(({ name, price, minimumOrder }) => `${name} ${priceAndMinimum(price, minimumOrder)}`)
        .join(" / ");
  const heroDescription = [
    setDescription,
    `최대 ${STORE.maxGroupSize}명 단체 이용과 통대관 상담`,
    GROUP_PARKING_FACTS.summary,
  ].filter(Boolean).join(" · ");
  const homeFaqs = HOME_FAQ_ITEMS;
  const onlineReviews = await loadPublicOnlineReviews(3);

  return (
    <main>
      <JsonLd
        data={[websiteSchema(), restaurantSchema(), faqSchema(homeFaqs)]}
      />

      <HeroMedia
        eyebrow="BRAND FILM · 청주 봉명동"
        title={
          <>
            <span>회식도 가족외식도,</span>
            <br />
            함께 끓여 더 즐거운 한 상
          </>
        }
        description={heroDescription}
        image="/images/eomeuittul/hero-poster.webp"
        imageAlt="등갈비찜과 메밀전, 채소가 함께 차려진 어믜뜰 한 상"
        video="/media/eomeuittul/hero-brand-720p.mp4"
      >
        <AnalyticsLink
          className="button button-primary"
          href={GROUP_CONSULTATION_HREF}
          eventName="visit_intent_click"
          placement="home_hero_group"
        >
          단체·통대관 문의
        </AnalyticsLink>
        <AnalyticsLink
          className="button button-secondary"
          href={STORE.bookingUrl}
          target="_blank"
          rel="noreferrer"
          eventName="naver_reservation_click"
          placement="home_hero"
        >
          네이버 예약
        </AnalyticsLink>
        <AnalyticsLink
          className="button button-tertiary"
          href="/menu"
          eventName="visit_intent_click"
          placement="home_hero_menu"
        >
          전체 메뉴 보기
        </AnalyticsLink>
      </HeroMedia>

      <HomeGroupSummary />
      <LatestStoreFacts />
      <VisitIntentGrid />

      <section className="brand-story section-pad">
        <div className="shell split-section">
          <Image
            src="/images/eomeuittul/hero-table.jpg"
            alt="어믜뜰 등갈비찜 한 상"
            width={640}
            height={440}
          />
          <div>
            <p className="eyebrow">
              늘 자식 쪽으로 기울던 접시, 그날의 식탁
            </p>
            <h2>엄마의 마음으로 푸짐하게 차려내는 한 상</h2>
            <p>
              좋은 것은 자식 앞으로 밀어주시고 하나라도 더 챙겨주시던
              마음. 어믜뜰은 누군가를 배부르게 먹이고 싶은 그 마음을 닮은
              식당입니다.
            </p>
          </div>
        </div>
      </section>

      <ExperienceSteps />

      <section className="menu-preview section-pad">
        <div className="shell">
          <h2>한 상에 빠짐없이 담았습니다</h2>
          <MenuCategoryGrid compact />
        </div>
      </section>

      <GroupDiningPanel placement="home_group" />
      <ReservationCta placement="home_mid" />

      <section className="review-preview section-pad surface-paper">
        <div className="shell">
          <h2>손님이 남긴 어믜뜰 후기</h2>
          <ReviewSnapshot />
          <ul className="review-preview-topics" aria-label="네이버 방문자 반응 요약">
            {REVIEW_ITEMS.map((review) => <li key={review.title}>{review.title}</li>)}
          </ul>
          <Link className="button button-tertiary" href="/reviews">
            후기 모아보기 <span aria-hidden="true">→</span>
          </Link>
          {onlineReviews.length > 0 ? (
            <OnlineReviewCards reviews={onlineReviews} />
          ) : null}
        </div>
      </section>

      <section className="faq-section section-pad surface-paper">
        <div className="shell">
          <h2>방문 전 궁금한 점</h2>
          <FaqList items={homeFaqs} openAll />
        </div>
      </section>

      <VisitFacts />
      <LocationPanel />
    </main>
  );
}
