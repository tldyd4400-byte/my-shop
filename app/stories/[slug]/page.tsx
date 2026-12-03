import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { JsonLd } from "@/components/seo/json-ld";
import { AnalyticsLink } from "@/components/site/analytics-link";
import { ExperienceSteps } from "@/components/site/experience-steps";
import { FaqList } from "@/components/site/faq-list";
import { GroupBookingGuide } from "@/components/site/group-booking-guide";
import { GroupDiningActions } from "@/components/site/group-dining-actions";
import { HeroMedia } from "@/components/site/hero-media";
import { LocationMap } from "@/components/site/location-map";
import { ReservationCta } from "@/components/site/reservation-cta";
import { StoryCard } from "@/components/site/story-card";
import { StoryReadTracker } from "@/components/site/story-read-tracker";
import { LOCATION_MAP } from "@/lib/content/location-map";
import { getStory, STORIES } from "@/lib/content/stories";
import { FAQ_ITEMS, GALBIJJIM_FAQ_ITEMS, GROUP_STORY_FAQ_ITEMS, GROUP_BOOKING_STEPS, GROUP_PARKING_FACTS, MENU_ITEMS, STORE } from "@/lib/content/store";
import { createPageMetadata } from "@/lib/seo/metadata";
import { articleSchema, breadcrumbSchema, faqSchema } from "@/lib/seo/schema";

type StoryPageProps = { params: Promise<{ slug: string }> };

function storyFaqItems(slug: string) {
  if (slug === "cheongju-group-dining") return GROUP_STORY_FAQ_ITEMS;
  if (slug === "cheongju-galbijjim-guide") return GALBIJJIM_FAQ_ITEMS;
  if (slug === "family-dining-guide") {
    return [FAQ_ITEMS[2], FAQ_ITEMS[5], FAQ_ITEMS[6], FAQ_ITEMS[7]];
  }

  if (slug === "self-bar-guide") {
    return [FAQ_ITEMS[4], FAQ_ITEMS[5]];
  }

  if (slug === "spicy-or-soy") {
    return [FAQ_ITEMS[4], FAQ_ITEMS[6]];
  }

  return FAQ_ITEMS.slice(4);
}

export function generateStaticParams() {
  return STORIES.map((story) => ({ slug: story.slug }));
}

export async function generateMetadata({ params }: StoryPageProps) {
  const { slug } = await params;
  const story = getStory(slug);

  if (!story) {
    return {};
  }

  return createPageMetadata({
    title: `${story.title} | 어믜뜰`,
    description: story.description,
    path: `/stories/${story.slug}`,
    image: story.image,
    type: "article",
  });
}

export default async function StoryPage({ params }: StoryPageProps) {
  const { slug } = await params;
  const story = getStory(slug);

  if (!story) {
    notFound();
  }

  const related = STORIES.filter((item) => item.slug !== story.slug).slice(0, 2);
  const faqs = storyFaqItems(story.slug);
  const isGroupStory = story.slug === "cheongju-group-dining";
  const isGalbijjimStory = story.slug === "cheongju-galbijjim-guide";
  const hasDirectAnswerFaq = isGroupStory || isGalbijjimStory;

  return (
    <main className="story-detail">
      <JsonLd
        data={[
          articleSchema(story),
          ...(hasDirectAnswerFaq ? [faqSchema(faqs)] : []),
          breadcrumbSchema([
            { name: "홈", path: "/" },
            { name: "이야기", path: "/stories" },
            { name: story.title, path: `/stories/${story.slug}` },
          ]),
        ]}
      />
      <StoryReadTracker />

      <HeroMedia
        eyebrow={isGroupStory ? "GROUP DINING · 청주 모임·회식" : `${story.category} · ${story.readingTime} 읽기`}
        title={isGroupStory ? `청주 모임·회식, 한 팀 최대 ${STORE.maxGroupSize}명` : story.title}
        description={isGroupStory ? (
          <>
            통대관 사전 협의 · {GROUP_PARKING_FACTS.location}<br />
            {STORE.privateHireMinimum}<br />
            전화 전: {STORE.groupConsultation.join(" · ")}
          </>
        ) : story.description}
        image={story.image}
        imageAlt={story.imageAlt}
      >
        {isGroupStory ? (
          <GroupDiningActions placement="group_story_hero" />
        ) : (
          <a className="button button-primary" href="#article">이야기 읽기</a>
        )}
        {isGalbijjimStory ? (
          <AnalyticsLink className="button button-secondary" href={STORE.bookingUrl} target="_blank" rel="noreferrer" eventName="naver_reservation_click" placement="galbijjim_story_hero">네이버에서 예약하기</AnalyticsLink>
        ) : null}
      </HeroMedia>

      {isGroupStory ? <GroupBookingGuide /> : null}

      <article id="article" className={`article-body section-pad${isGroupStory ? " group-article" : ""}`}>
        <div className="shell">
          <p className="story-dates">
            <time dateTime={story.publishedAt}>{story.publishedAt} 작성</time>
            <span aria-hidden="true"> · </span>
            <time dateTime={story.modifiedAt}>{story.modifiedAt} 수정</time>
          </p>
          {story.sections.map((section) => (
            <section
              className={section.image ? "story-section" : "story-section story-section--text"}
              key={section.heading}
            >
              {section.image === LOCATION_MAP.src ? (
                <LocationMap sizes="(max-width: 767px) calc(100vw - 48px), (max-width: 1344px) calc(52.38vw - 50.29px), 654px" />
              ) : section.image ? (
                <Image
                  src={section.image}
                  alt={section.imageAlt ?? ""}
                  width={760}
                  height={500}
                  sizes="(max-width: 767px) calc(100vw - 48px), 50vw"
                />
              ) : null}
              <div>
                <h2>{section.heading}</h2>
                <p>{section.body}</p>
                {isGroupStory && section === story.sections[1] ? (
                  <ol className="group-process">
                    {GROUP_BOOKING_STEPS.map((step, index) => (
                      <li key={step.title}>
                        <p className="eyebrow">0{index + 1}</p>
                        <h3>{step.title}</h3>
                        <p>{step.body}</p>
                      </li>
                    ))}
                  </ol>
                ) : null}
                {isGroupStory && section === story.sections[2] ? (
                  <div className="menu-grid group-menu-grid">
                    {MENU_ITEMS.filter((item) => item.category === "set").map((item) => (
                      <article key={item.slug}>
                        {item.image ? <Image src={item.image} alt={item.imageAlt ?? ""} width={640} height={420} sizes="(max-width: 767px) calc(100vw - 84px), 45vw" /> : null}
                        <h3>{item.name}</h3><strong>{item.price}</strong>
                        <p>{item.includes}</p><p>{item.description}</p>
                        {item.minimumOrder ? <p>{item.minimumOrder}인 이상 주문</p> : null}
                      </article>
                    ))}
                  </div>
                ) : null}
                {isGroupStory && section === story.sections[3] ? (
                  <AnalyticsLink className="button button-secondary" href={STORE.directionsUrl} target="_blank" rel="noreferrer" eventName="naver_map_click" placement="group_story_parking">네이버 지도에서 보기</AnalyticsLink>
                ) : null}
              </div>
            </section>
          ))}
        </div>
      </article>

      {story.slug === "how-to-enjoy-ribs" ? <ExperienceSteps /> : null}

      <section className="story-faq section-pad surface-paper">
        <div className="shell story-faq-grid">
          <div>
            <p className="eyebrow">{isGroupStory ? "GROUP · PRIVATE HIRE" : "FAQ"}</p>
            <h2>{isGroupStory ? "모임과 회식, 이렇게 준비합니다" : "함께 확인하면 좋은 질문"}</h2>
            <p>메뉴 선택과 방문 전에 필요한 내용을 확인하세요.</p>
            {hasDirectAnswerFaq ? (
              <p>
                <Link className="button button-secondary" href="/reviews">
                  최신 방문자 반응 확인하기
                </Link>
              </p>
            ) : null}
          </div>
          <FaqList items={faqs} openAll />
        </div>
      </section>

      {isGroupStory ? (
        <nav className="group-related-links section-pad surface-hanji" aria-label="모임 준비 관련 정보">
          <div className="shell">
            <p className="eyebrow">PLAN WITH VERIFIED DETAILS</p>
            <h2>메뉴와 방문 정보를 함께 확인하세요</h2>
            <div className="group-dining-actions">
              <Link className="button button-tertiary" href="/menu">메뉴 보기</Link>
              <Link className="button button-tertiary" href="/store">매장·좌석 보기</Link>
              <Link className="button button-tertiary" href="/location">오시는 길·주차</Link>
              <Link className="button button-tertiary" href="/faq">예약 FAQ</Link>
              <Link className="button button-tertiary" href="/reviews">최근 후기 확인</Link>
            </div>
          </div>
        </nav>
      ) : null}

      {isGroupStory ? (
        <section className="group-contact section-pad">
          <div className="shell split-section">
            <div>
              <p className="eyebrow">PLAN YOUR GATHERING</p>
              <h2>날짜·시간·인원을 알려주시면 모임에 맞춰 안내해 드립니다</h2>
              <p>한 팀 최대 {STORE.maxGroupSize}명 · {STORE.privateHire}</p>
              <p>{STORE.corkage} · 주류 주문은 필수가 아닙니다.</p>
            </div>
            <GroupDiningActions placement="group_story_bottom" />
          </div>
        </section>
      ) : null}

      <section className="related-stories section-pad">
        <div className="shell story-listing">
          <div className="section-heading">
            <h2>다음 이야기</h2>
            <p>방문 준비와 메뉴 선택을 더 자세히 알아보세요.</p>
          </div>
          <div className="story-grid">
            {related.map((item) => (
              <StoryCard key={item.slug} story={item} />
            ))}
          </div>
        </div>
      </section>

      {!isGroupStory ? <ReservationCta placement="story_bottom" /> : null}
    </main>
  );
}
