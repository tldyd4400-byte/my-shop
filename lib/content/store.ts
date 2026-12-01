import type { DiningStep, FaqItem, MenuCategory, MenuItem, ReviewItem, ReviewSnapshot, StoreInfo, VisitIntentItem } from "./types";

const parkingFee: string = "무료";

export const GROUP_PARKING_FACTS = {
  fee: parkingFee,
  location: `건물 뒤 ${parkingFee} 지상주차장`,
  summary: `${parkingFee} 주차`,
  vehicleCount: "단체 차량 수",
  consultationTiming: "예약 전에",
} as const;

export const STORE: StoreInfo = {
  name: "어믜뜰",
  fullName: "어믜뜰 등갈비찜 청주봉명동본점",
  url: "https://eomeutteull.com",
  phoneDisplay: "0507-1449-0004",
  phoneHref: "tel:050714490004",
  address: "충북 청주시 흥덕구 백봉로 213-1 1층",
  postalAddress: {
    streetAddress: "백봉로 213-1 1층",
    addressLocality: "청주시 흥덕구",
    addressRegion: "충청북도",
    addressCountry: "KR",
  },
  parking: `${GROUP_PARKING_FACTS.location} · 점심시간 및 17시 이후 도로 주차 가능`,
  tableCount: 12,
  totalSeatCount: 52,
  get seats() {
    return `${this.tableCount}테이블 · ${this.totalSeatCount}석 · 6인 단체석 2테이블`;
  },
  minGroupSize: 2,
  maxGroupSize: 52,
  get groupBooking() {
    return `한 팀 최대 ${this.maxGroupSize}명 · 통대관 가능 · 날짜·시간·인원 사전 협의`;
  },
  privateHire: "최대 인원 이용 시 통대관 협의",
  privateHireMinimum: "정해진 최소 인원이나 최소 금액 없음",
  groupParking: `${GROUP_PARKING_FACTS.location}이 있으며 ${GROUP_PARKING_FACTS.vehicleCount}는 ${GROUP_PARKING_FACTS.consultationTiming} 상담해 주세요.`,
  groupConsultation: ["희망 날짜", "희망 시간", "예상 인원"],
  corkage: "외부 주류 반입 가능 · 콜키지 무료",
  lastOrder: "23:00",
  breakTime: null,
  regularClosure: "매주 월요일",
  holidayClosure: "설·추석 당일",
  publicHolidayPolicy: "공휴일이 월요일인 경우에도 정기휴무입니다.",
  hoursEffectiveFrom: "2026-12-01",
  hoursVerifiedAt: "2026-11-21",
  hoursVerificationSource: "매장 운영자 확인",
  accessibility: ["휠체어 이용 가능 출입구", "휠체어 이용 가능 좌석", "휠체어 이용 가능 화장실"],
  familyFacilities: ["유아의자", "어린이밥"],
  placeUrl: "https://map.naver.com/p/entry/place/2021816208",
  reviewUrl: "https://pcmap.place.naver.com/restaurant/2021816208/review/visitor",
  bookingUrl:
    "https://m.booking.naver.com/booking/6/bizes/1611967/items/7499930?area=bmp&theme=place",
  directionsUrl:
    "https://map.naver.com/p/search/%EC%B6%A9%EB%B6%81%20%EC%B2%AD%EC%A3%BC%EC%8B%9C%20%ED%9D%A5%EB%8D%95%EA%B5%AC%20%EB%B0%B1%EB%B4%89%EB%A1%9C%20213-1",
  image: "/images/eomeuittul/hero-table.jpg",
  openingPeriods: [
    { label: "화~금", days: ["Tuesday", "Wednesday", "Thursday", "Friday"], opens: "16:00", closes: "00:00", displayCloses: "24:00" },
    { label: "토·일·공휴일", days: ["Saturday", "Sunday"], opens: "11:30", closes: "00:00", displayCloses: "24:00" },
  ],
  verifiedAt: "2026-11-07",
  verificationSource: "네이버 스마트플레이스·공개 플레이스",
};

const menuItem = (
  item: Omit<MenuItem, "includes" | "image" | "imageAlt"> &
    Partial<Pick<MenuItem, "includes" | "image" | "imageAlt">>,
): MenuItem => ({
  includes: "",
  image: STORE.image,
  imageAlt: `${item.name} 메뉴 안내`,
  ...item,
});

export const MENU_ITEMS: readonly MenuItem[] = [
  menuItem({ slug: "spicy-set", category: "set", name: "매운등갈비찜 세트 1인", price: "19,900원", priceAmount: 19900, description: "매콤한 육수에 채소를 더해 샤브처럼 끓여 먹는 대표 메뉴", includes: "등갈비찜 · 셀프바 · 수제우유빙수", minimumOrder: 2, badge: "대표", image: "/images/eomeuittul/spicy-ribs.jpg", imageAlt: "어믜뜰 매운등갈비찜 세트" }),
  menuItem({ slug: "soy-set", category: "set", name: "간장등갈비찜 세트 1인", price: "19,900원", priceAmount: 19900, description: "달콤짭짤하고 맵지 않아 아이와 부모님도 편하게 즐기는 메뉴", includes: "등갈비찜 · 셀프바 · 수제우유빙수", minimumOrder: 2, image: "/images/eomeuittul/soy-ribs.jpg", imageAlt: "어믜뜰 간장등갈비찜 세트" }),
  menuItem({ slug: "milk-bingsu", category: "side", name: "특별한 수제우유빙수", price: "무료", priceAmount: 0, description: "식사 후 제공되는 특별한 후식", badge: "후식 서비스", image: "/images/eomeuittul/step-4-bingsu.png", imageAlt: "어믜뜰 수제우유빙수" }),
  menuItem({ slug: "imgung-rice", category: "side", name: "임궁밥", price: "4,900원", priceAmount: 4900, description: "곤드레와 궁채나물로 만든 나물밥", image: "/images/eomeuittul/imgung-rice.jpg", imageAlt: "곤드레와 궁채나물로 만든 임궁밥" }),
  menuItem({ slug: "buckwheat-pancake", category: "side", name: "메밀전", price: "4,900원", priceAmount: 4900, description: "등갈비찜과 곁들이기 좋은 고소한 메밀전", image: "/images/eomeuittul/buckwheat-pancake.jpg", imageAlt: "어믜뜰 메밀전" }),
  menuItem({ slug: "beef-pancake", category: "side", name: "육전", price: "12,000원", priceAmount: 12000, description: "부드러운 소고기에 계란옷을 입혀 구운 육전" }),
  menuItem({ slug: "green-onion-roll", category: "side", name: "바삭대파전병", price: "3,000원", priceAmount: 3000, description: "바삭하게 즐기는 대파전병" }),
  menuItem({ slug: "flat-dumpling", category: "side", name: "납작만두", price: "2,000원", priceAmount: 2000, description: "노릇하게 구운 바삭하고 쫄깃한 납작만두" }),
  menuItem({ slug: "kids-rice", category: "side", name: "어린이밥", price: "3,500원", priceAmount: 3500, description: "간장등갈비로 구성한 어린이 메뉴" }),
  menuItem({ slug: "steamed-egg", category: "side", name: "계란찜", price: "2,000원", priceAmount: 2000, description: "매운맛을 부드럽게 잡아주는 계란찜" }),
  menuItem({ slug: "extra-soy-ribs", category: "extra", name: "간장등갈비 추가", price: "15,000원", priceAmount: 15000, description: "달콤짭짤한 간장등갈비 추가" }),
  menuItem({ slug: "extra-spicy-ribs", category: "extra", name: "매운등갈비 추가", price: "15,000원", priceAmount: 15000, description: "매콤한 등갈비 추가" }),
  menuItem({ slug: "extra-beef", category: "extra", name: "우삼겹 100g 추가", price: "4,900원", priceAmount: 4900, description: "국물과 함께 즐기는 고소한 우삼겹" }),
  menuItem({ slug: "takeout-spicy-single", category: "takeout", name: "포장 반조리 매운등갈비찜 단품 1인", price: "14,000원", priceAmount: 14000, description: "집이나 캠핑에서 끓여 먹는 반조리 단품", minimumOrder: 2, badge: "포장 할인" }),
  menuItem({ slug: "takeout-soy-single", category: "takeout", name: "포장 반조리 간장등갈비찜 단품 1인", price: "14,000원", priceAmount: 14000, description: "집이나 캠핑에서 끓여 먹는 반조리 단품", minimumOrder: 2, badge: "포장 할인" }),
  menuItem({ slug: "takeout-spicy-set", category: "takeout", name: "포장 반조리 매운등갈비찜 세트 1인", price: "19,000원", priceAmount: 19000, description: "셀프바 구성까지 함께 즐기는 반조리 세트", badge: "포장 할인" }),
  menuItem({ slug: "takeout-soy-set", category: "takeout", name: "포장 반조리 간장등갈비찜 세트 1인", price: "19,000원", priceAmount: 19000, description: "셀프바 구성까지 함께 즐기는 반조리 세트", badge: "포장 할인" }),
];

export const REVIEW_SNAPSHOT: ReviewSnapshot = {
  rating: 4.94,
  ratingCount: 425,
  participants: 389,
  visitorReviewCount: 446,
  blogReviewCount: 213,
  totalDisplayedReviewCount: 666,
  checkedAt: "2026-11-07",
  sourceLabel: "네이버 플레이스 공개 리뷰 화면",
  sourceUrl: STORE.reviewUrl,
};

export function getSignatureSetTerms(items: readonly MenuItem[]) {
  const spicySet = items.find((item) => item.slug === "spicy-set");
  const soySet = items.find((item) => item.slug === "soy-set");
  const sharedTerms =
    spicySet &&
    soySet &&
    spicySet.price === soySet.price &&
    spicySet.minimumOrder === soySet.minimumOrder
      ? { price: spicySet.price, minimumOrder: spicySet.minimumOrder }
      : undefined;

  return {
    sets: [spicySet, soySet].filter((item) => item !== undefined),
    sharedTerms,
  };
}

function setOrderSentence(price: string, minimumOrder?: number) {
  return minimumOrder === undefined
    ? `${price}입니다.`
    : `${price}이며 ${minimumOrder}인 이상 주문합니다.`;
}

const { sets: signatureSets, sharedTerms } = getSignatureSetTerms(MENU_ITEMS);
const [firstSet, secondSet] = signatureSets;
const setCategoryDescription = firstSet && secondSet && firstSet.minimumOrder === secondSet.minimumOrder
  ? [
      "매운맛과 간장맛 중 선택",
      firstSet.minimumOrder === undefined ? "" : `${firstSet.minimumOrder}인 이상 주문`,
    ].filter(Boolean).join(" · ")
  : signatureSets
      .map(({ name, minimumOrder }) => minimumOrder === undefined ? name : `${name} ${minimumOrder}인 이상 주문`)
      .join(" · ");

export const MENU_CATEGORIES: readonly MenuCategory[] = [
  { id: "set", label: "대표 세트", description: setCategoryDescription },
  { id: "side", label: "곁들임", description: "등갈비찜과 함께 즐기는 식사와 사이드" },
  { id: "extra", label: "추가 메뉴", description: "더 푸짐하게 즐기는 등갈비와 우삼겹" },
  { id: "takeout", label: "포장 할인", description: "집과 캠핑에서도 끓여 먹는 반조리 메뉴" },
];

const firstVisitOrder = sharedTerms
  ? `매운 등갈비찜 또는 간장 등갈비찜 세트는 1인 ${setOrderSentence(sharedTerms.price, sharedTerms.minimumOrder)}`
  : signatureSets
      .map(({ name, price, minimumOrder }) => `${name}: ${setOrderSentence(price, minimumOrder)}`)
      .join(" ");

const childMeal = STORE.familyFacilities.find((facility) => facility === "어린이밥");
const highChair = STORE.familyFacilities.find((facility) => facility === "유아의자");
const familyVisitFacilities = childMeal
  ? [childMeal, ...STORE.familyFacilities.filter((facility) => facility !== childMeal)]
  : STORE.familyFacilities;
const wheelchairPrefix = "휠체어 이용 가능 ";
const accessibilitySummary = STORE.accessibility.length > 0 && STORE.accessibility.every((item) => item.startsWith(wheelchairPrefix))
  ? wheelchairPrefix + STORE.accessibility.map((item) => item.slice(wheelchairPrefix.length)).join("·")
  : STORE.accessibility.join("·");
const familyFaqMenu = childMeal && highChair && STORE.familyFacilities.length === 2
  ? `맵지 않은 간장 등갈비찜과 ${childMeal}이 있고 ${highChair}를 이용할 수 있습니다.`
  : [
      "맵지 않은 간장 등갈비찜을 선택할 수 있습니다.",
      familyVisitFacilities.length ? `가족 편의시설: ${familyVisitFacilities.join("·")}.` : "",
    ].filter(Boolean).join(" ");

export const HOME_FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "처음 방문하면 무엇을 주문하나요?",
    answer: [firstVisitOrder, "셀프바에서 고른 재료를 함께 끓여 먹습니다."]
      .filter(Boolean)
      .join(" "),
  },
  {
    question: "아이와 함께 먹을 수 있나요?",
    answer: [
      familyFaqMenu,
      accessibilitySummary ? `${accessibilitySummary}도 등록되어 있습니다.` : "",
    ].filter(Boolean).join(" "),
  },
  {
    question: "회식은 몇 명까지 가능한가요?",
    answer: `한 팀 최대 ${STORE.maxGroupSize}명까지 이용할 수 있으며 최대 인원 이용 시 통대관으로 협의합니다. 날짜·시간·예상 인원을 전화로 알려주세요.`,
  },
  {
    question: "주차와 예약은 어떻게 하나요?",
    answer: `${GROUP_PARKING_FACTS.location}을 이용할 수 있습니다. 일반 식사는 네이버 예약, 단체·통대관은 전화 상담을 이용합니다.`,
  },
];

export const VISIT_INTENT_ITEMS: readonly VisitIntentItem[] = [
  {
    id: "first-visit",
    number: "01",
    label: "처음 방문",
    title: "메뉴를 고르고 셀프바와 함께 끓여요",
    summary:
      "매운맛·간장맛 선택 → 채소와 사리 담기 → 샤브처럼 끓이기 → 수제우유빙수",
    href: "/menu",
    ctaLabel: "메뉴와 이용 방법 보기",
    placement: "home_intent_first_visit",
  },
  {
    id: "family-dining",
    number: "02",
    label: "가족외식",
    title: "아이부터 부모님까지 함께 고르기 좋은 메뉴",
    summary: ["맵지 않은 간장맛", ...familyVisitFacilities, accessibilitySummary].filter(Boolean).join(" · "),
    href: "/stories/family-dining-guide",
    ctaLabel: "가족 방문 정보 보기",
    placement: "home_intent_family_dining",
  },
  {
    id: "group-dining",
    number: "03",
    label: "모임·회식",
    title: `${STORE.minGroupSize}명부터 한 팀 최대 ${STORE.maxGroupSize}명까지`,
    summary: `${STORE.seats} · ${STORE.privateHire} · ${GROUP_PARKING_FACTS.location} · 날짜·시간·예상 인원 상담`,
    href: "/stories/cheongju-group-dining",
    ctaLabel: "단체 이용 자세히 보기",
    placement: "home_intent_group_dining",
    featured: true,
  },
];

export const REVIEW_FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "어믜뜰 후기에서 가장 많이 언급되는 장점은 무엇인가요?",
    answer:
      "2026년 11월 7일 확인한 네이버 방문자 반응에서는 음식의 맛과 고기 품질이 가장 많이 언급됐고, 친절한 응대와 넉넉한 양, 넓은 매장도 반복적으로 언급됐습니다.",
  },
  {
    question: "가족외식이나 회식에 적합한가요?",
    answer: "어믜뜰은 유아의자와 어린이밥을 갖추고 있으며 한 팀 최대 52명까지 이용할 수 있어 가족외식과 회식 모두 사전 상담이 가능합니다.",
  },
  {
    question: "매운 음식을 못 먹어도 이용할 수 있나요?",
    answer: "매운 등갈비찜 대신 달콤짭짤한 간장 등갈비찜을 선택할 수 있습니다.",
  },
  {
    question: "주차와 예약, 최대 인원은 어떻게 되나요?",
    answer: "건물 뒤 무료 지상주차장을 이용할 수 있고 네이버 예약이 가능하며, 한 팀 최대 52명과 최대 인원 통대관은 날짜·시간·인원을 사전에 상담해 주세요.",
  },
];

export const FAQ_ITEMS: readonly FaqItem[] = [
  { question: "월요일에도 영업하나요?", answer: `${STORE.regularClosure}은 정기휴무입니다. ${STORE.publicHolidayPolicy}` },
  { question: "브레이크 타임이 있나요?", answer: STORE.breakTime ? `브레이크타임은 ${STORE.breakTime}입니다.` : "브레이크타임은 없습니다." },
  { question: "주차할 수 있나요?", answer: "건물 뒤 무료 지상주차장을 이용할 수 있습니다." },
  { question: "포장이나 배달이 되나요?", answer: "포장은 가능하며 배달은 운영하지 않습니다." },
  { question: "매운맛이 걱정돼요.", answer: "매운 등갈비찜과 간장 등갈비찜 중 선택할 수 있습니다." },
  { question: "네이버 예약 혜택이 있나요?", answer: "네이버 예약 페이지에서 현재 제공되는 최신 혜택을 확인해 주세요." },
  { question: "아이와 함께 갈 수 있나요?", answer: "유아의자를 이용할 수 있습니다." },
  { question: "단체 이용이 가능한가요?", answer: "단체 이용이 가능하며 방문 전 전화 문의를 권장합니다." },
  { question: "콜키지 비용이 있나요?", answer: "외부 주류를 가져올 수 있으며 콜키지는 무료입니다. 주류 주문은 필수가 아닙니다." },
  { question: "휠체어로 이용할 수 있나요?", answer: "휠체어 이용 가능 출입구와 좌석, 화장실이 있습니다." },
  { question: "포장 메뉴는 할인되나요?", answer: "반조리 단품은 1인 14,000원, 반조리 세트는 1인 19,000원으로 준비되어 있습니다. 단품은 2인 이상 주문입니다." },
];

export const GROUP_FAQ_ITEMS: readonly FaqItem[] = [
  { question: "한 팀 몇 명까지 이용할 수 있나요?", answer: "한 팀 최대 52명까지 이용할 수 있으며 최대 인원 이용 시 통대관으로 협의합니다." },
  { question: "매장을 통대관할 수 있나요?", answer: "최대 인원 이용 시 통대관으로 협의할 수 있습니다." },
  { question: "최소 인원이나 최소 금액이 있나요?", answer: "정해진 최소 조건은 없으며 날짜·시간·인원을 사전에 협의합니다." },
  { question: "회식 메뉴는 어떻게 선택하나요?", answer: "매운맛과 간장맛 중 취향에 맞게 선택할 수 있습니다. 자세한 구성은 예약 전에 매장과 확인해 주세요." },
  { question: "단체 차량도 주차할 수 있나요?", answer: "건물 뒤 무료 지상주차장이 있으며 차량 수는 미리 상담해 주세요." },
];

export const GROUP_STORY_FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: "청주에서 50명 안팎의 회식이 가능한가요?",
    answer: `어믜뜰은 한 팀 최대 ${STORE.maxGroupSize}명까지 이용할 수 있으며 최대 인원 이용 시 통대관으로 협의합니다.`,
  },
  {
    question: "단체 예약은 어떻게 하나요?",
    answer: "날짜·시간·예상 인원을 전화로 알려주시면 좌석과 준비 사항을 안내합니다. 일반 식사는 네이버 예약에서 가능한 시간을 확인할 수 있습니다.",
  },
  {
    question: "단체 차량을 주차할 수 있나요?",
    answer: STORE.groupParking,
  },
];

export const GALBIJJIM_FAQ_ITEMS: readonly FaqItem[] = [
  { question: "청주갈비찜으로 어떤 메뉴를 먹을 수 있나요?", answer: "매운 등갈비찜과 간장 등갈비찜을 선택할 수 있습니다." },
  { question: "매운 음식을 못 먹어도 방문할 수 있나요?", answer: "간장 등갈비찜을 선택할 수 있어 아이와 함께하는 가족외식이나 여러 취향이 모인 자리에도 맞추기 좋습니다." },
  { question: "청주 봉명동에서 주차가 가능한가요?", answer: "건물 뒤 무료 지상주차장을 이용할 수 있습니다." },
  { question: "회식이나 단체 모임도 가능한가요?", answer: "한 팀 최대 52명까지 이용할 수 있으며 최대 인원 이용 시 통대관으로 협의합니다." },
];

export const GROUP_BOOKING_STEPS = [
  { title: "날짜 확인", body: "희망 날짜와 시간을 알려주세요." },
  { title: "인원 상담", body: "예상 인원과 좌석 구성을 맞춥니다." },
  { title: "메뉴 선택", body: "매운맛과 간장맛을 함께 고릅니다." },
  { title: "최종 확정", body: "통대관 여부와 준비 사항을 확정합니다." },
] as const;

export const REVIEW_ITEMS: readonly ReviewItem[] = [
  {
    title: "부드러운 등갈비와 만족스러운 맛",
    summary: "최근 확인한 방문자 후기와 반응 집계에서 음식의 맛과 고기 품질이 반복적으로 언급됩니다.",
    sourceLabel: "네이버 방문자 반응 요약",
    sourceUrl: STORE.reviewUrl,
    checkedAt: "2026-11-07",
  },
  {
    title: "샤브식 등갈비와 다양한 셀프바",
    summary: "채소와 사리를 취향대로 더해 끓이고 메밀전, 임궁밥, 수제우유빙수까지 이어지는 식사 경험이 언급됩니다.",
    sourceLabel: "네이버 방문자 반응 요약",
    sourceUrl: STORE.reviewUrl,
    checkedAt: "2026-11-07",
  },
  {
    title: "가족외식과 회식에 편한 공간",
    summary: "넓고 깔끔한 공간, 단체 이용과 가족 방문, 친절한 응대가 반복적으로 언급됩니다.",
    sourceLabel: "네이버 방문자 반응 요약",
    sourceUrl: STORE.reviewUrl,
    checkedAt: "2026-11-07",
  },
];

export const DINING_STEPS: readonly DiningStep[] = [
  { number: "01", title: "등갈비찜 선택", body: "매운맛과 간장맛 중 취향에 맞게 고릅니다.", media: "/images/eomeuittul/step-1-ribs.png", mediaType: "image", alt: "채소와 함께 차려진 어믜뜰 등갈비찜" },
  { number: "02", title: "재료 담기", body: "셀프바에서 채소, 버섯, 떡과 당면을 담습니다.", media: "/images/eomeuittul/step-2-selfbar.jpg", mediaType: "image", alt: "채소와 버섯, 떡과 당면이 준비된 어믜뜰 셀프바" },
  { number: "03", title: "샤브처럼 끓이기", body: "고른 재료를 등갈비찜과 함께 끓여 나누어 먹습니다.", media: "/media/eomeuittul/step-3-shabu-720p.mp4", mediaType: "video", alt: "등갈비찜에 셀프바 재료를 넣어 끓이는 모습" },
  { number: "04", title: "빙수로 마무리", body: "매콤한 한 상 뒤 수제우유빙수로 마무리합니다.", media: "/images/eomeuittul/step-4-bingsu.png", mediaType: "image", alt: "어믜뜰 수제우유빙수" },
];
