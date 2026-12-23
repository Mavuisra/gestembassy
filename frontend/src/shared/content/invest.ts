/**
 * Orientation investissement sources publiques :
 * - ANAPI (anapi.cd) : Code des investissements, potentialités, incitations
 * - Primature RDC / AIM Congress 2025 : diversification
 * - Protocole ANAPI KOTRA (juin 2024, Séoul)
 * L'Ambassade oriente ; les procédures d'agrément relèvent de l'ANAPI / autorités compétentes.
 */

export type InvestLocale = "fr" | "en" | "ko";

export function investText(
 locale: InvestLocale,
 fr: string,
 en: string,
 ko: string,
): string {
 if (locale === "ko") return ko;
 if (locale === "en") return en;
 return fr;
}

export const INVEST_LINKS = {
 anapi: "https://anapi.cd/",
 anapiPotentialites: "https://anapi.cd/potentialites",
 evisa: "https://evisa.gouv.cd/",
} as const;

export const INVEST_HERO = [
 {
 image: "/images/invest/kinshasa-skyline.jpg",
 credit: "Irene2005 — Wikimedia Commons (CC BY 2.0)",
 altFr: "Vue de Kinshasa, avec le fleuve Congo en arrière-plan.",
 altEn: "View of Kinshasa, with the Congo River in the background.",
 altKo: "콩고 강을 배경으로 한 킨샤사 전경.",
 },
 {
 image: "/images/invest/kinshasa-boulevard.jpg",
 credit: "MONUSCO/Myriam Asmani — Wikimedia Commons (CC BY-SA 2.0)",
 altFr: "Boulevard du 30 juin, axe du centre d'affaires de Kinshasa.",
 altEn: "Boulevard du 30 juin, the main business avenue in Kinshasa.",
 altKo: "킨샤사 비즈니스 거리인 6월 30일 대로.",
 },
] as const;

export const INVEST_SECTORS = [
 {
 key: "mining",
 image: "/images/invest/copper-bags.jpg",
 credit: "Pascalmmp — Wikimedia Commons (CC BY-SA 4.0)",
 altFr: "Sacs de concentré de cuivre sur un site minier du Haut-Katanga.",
 altEn: "Bags of copper concentrate at a mining site in Haut-Katanga.",
 altKo: "오트카탕가 광산 현장의 구리 정광 포대.",
 titleFr: "Mines et minerais critiques",
 titleEn: "Mining and critical minerals",
 titleKo: "광업·핵심 광물",
 bodyFr:
 "Cuivre, cobalt, lithium, coltan et or : secteurs majeurs d'intérêt pour les partenaires industriels, notamment dans les chaînes électriques et électroniques.",
 bodyEn:
 "Copper, cobalt, lithium, coltan and gold: key sectors for industrial partners, especially electric and electronics supply chains.",
 bodyKo:
 "구리, 코발트, 리튬, 콜탄, 금: 전기·전자 공급망 등 산업 파트너의 주요 관심 분야.",
 },
 {
 key: "energy",
 image: "/images/invest/inga.jpg",
 credit: "Radio Okapi — Wikimedia Commons (CC BY 2.0)",
 altFr: "Barrage hydroélectrique d'Inga sur le fleuve Congo.",
 altEn: "Inga hydropower dam on the Congo River.",
 altKo: "콩고 강의 잉가 수력 댐.",
 titleFr: "Énergie et électrification",
 titleEn: "Energy and electrification",
 titleKo: "에너지·전력화",
 bodyFr:
 "Potentiel hydroélectrique élevé (dont Inga), solaire et renouvelables. Priorité nationale pour l'industrialisation et l'électrification rurale.",
 bodyEn:
 "High hydropower potential (including Inga), solar and renewables. A national priority for industrialisation and rural electrification.",
 bodyKo:
 "높은 수력 잠재력(잉가 포함), 태양광·재생에너지. 산업화와 농촌 전력화의 국가 우선과제.",
 },
 {
 key: "infra",
 image: "/images/invest/matadi-bridge.jpg",
 credit: "3nigma — Wikimedia Commons (CC BY-SA 3.0)",
 altFr: "Pont Maréchal, pont suspendu au-dessus du fleuve Congo à Matadi.",
 altEn: "Matadi Bridge, a suspension bridge over the Congo River.",
 altKo: "마타디에서 콩고 강을 가로지르는 현수교.",
 titleFr: "Infrastructures et BTP",
 titleEn: "Infrastructure and construction",
 titleKo: "인프라·건설",
 bodyFr:
 "Routes, ports, aéroports, ferroviaire, génie civil et logements pilier de la stratégie de diversification présentée par le Gouvernement.",
 bodyEn:
 "Roads, ports, airports, rail, civil engineering and housing a pillar of the Government's diversification strategy.",
 bodyKo:
 "도로, 항만, 공항, 철도, 토목, 주택 정부의 다각화 전략의 핵심 축.",
 },
 {
 key: "agriculture",
 image: "/images/invest/agriculture.jpg",
 credit: "MONUSCO / Abel Kavanagh — Wikimedia Commons (CC BY-SA 2.0)",
 altFr: "Mosaïque de champs agricoles dans le Nord-Kivu.",
 altEn: "Patchwork of agricultural fields in North Kivu.",
 altKo: "북키부의 농경지 풍경.",
 titleFr: "Agriculture et agro-industrie",
 titleEn: "Agriculture and agribusiness",
 titleKo: "농업·농식품",
 bodyFr:
 "Vastes terres arables, pêche, élevage, stockage et transformation. Éligible au Code des investissements ; axe de diversification hors mines.",
 bodyEn:
 "Vast arable land, fisheries, livestock, storage and processing. Eligible under the Investment Code; a diversification priority beyond mining.",
 bodyKo:
 "광활한 경작지, 어업, 축산, 저장·가공. 투자법 적용 가능; 광업 외 다각화 축.",
 },
 {
 key: "tech",
 image: "/images/invest/kinshasa-skyline.jpg",
 credit: "Irene2005 — Wikimedia Commons (CC BY 2.0)",
 altFr: "Skyline de Kinshasa, centre des services urbains.",
 altEn: "Kinshasa skyline, hub of urban services.",
 altKo: "도시 서비스의 중심인 킨샤사 스카이라인.",
 titleFr: "Numérique et services",
 titleEn: "Digital and services",
 titleKo: "디지털·서비스",
 bodyFr:
 "Programme « RDC Digital 2030 », télécoms, e-commerce, santé, éducation, transports et services industriels éligibles.",
 bodyEn:
 "“DRC Digital 2030” programme, telecoms, e-commerce, health, education, transport and eligible industrial services.",
 bodyKo:
 "「RDC Digital 2030」, 통신, 전자상거래, 보건, 교육, 운송 및 적격 산업 서비스.",
 },
 {
 key: "tourism",
 image: "/images/invest/virunga.jpg",
 credit: "Wikimedia Commons — Virunga National Park Landscape",
 altFr: "Volcan du parc national des Virunga au coucher du soleil.",
 altEn: "Virunga National Park volcano at sunset.",
 altKo: "해질녘 비룽가 국립공원 화산.",
 titleFr: "Tourisme et industries culturelles",
 titleEn: "Tourism and cultural industries",
 titleKo: "관광·문화산업",
 bodyFr:
 "Aménagements touristiques, hôtellerie et industries culturelles (livre, cinéma, audiovisuel) figurent parmi les secteurs éligibles à l'ANAPI.",
 bodyEn:
 "Tourism development, hospitality and cultural industries (publishing, film, audiovisual) are among ANAPI-eligible sectors.",
 bodyKo:
 "관광 개발, 호텔, 문화산업(출판·영화·영상)은 ANAPI 적격 분야에 포함됩니다.",
 },
] as const;

export const INVEST_PLACES = [
 {
 key: "malachite",
 image: "/images/invest/malachite.jpg",
 credit: "Didier Descouens — Wikimedia Commons (CC BY-SA 3.0)",
 placeFr: "Katanga",
 placeEn: "Katanga",
 placeKo: "카탕가",
 titleFr: "Malachite de Kolwezi",
 titleEn: "Kolwezi malachite",
 titleKo: "콜웨지 공작석",
 bodyFr: "Minerai emblématique de la ceinture cuprifère du Katanga.",
 bodyEn: "An emblematic ore of the Katanga copper belt.",
 bodyKo: "카탕가 구리 벨트의 대표적인 광물.",
 },
 {
 key: "copper",
 image: "/images/invest/copper-bags.jpg",
 credit: "Pascalmmp — Wikimedia Commons (CC BY-SA 4.0)",
 placeFr: "Haut-Katanga",
 placeEn: "Haut-Katanga",
 placeKo: "오트카탕가",
 titleFr: "Concentré de cuivre",
 titleEn: "Copper concentrate",
 titleKo: "구리 정광",
 bodyFr: "Sacs de concentré de cuivre sur un site d'exploitation minière.",
 bodyEn: "Bags of copper concentrate at a mining site.",
 bodyKo: "광산 현장의 구리 정광 포대.",
 },
 {
 key: "inga",
 image: "/images/invest/inga.jpg",
 credit: "Radio Okapi — Wikimedia Commons (CC BY 2.0)",
 placeFr: "Kongo-Central",
 placeEn: "Kongo-Central",
 placeKo: "콩고상트랄",
 titleFr: "Barrage d'Inga",
 titleEn: "Inga Dam",
 titleKo: "잉가 댐",
 bodyFr: "Principal complexe hydroélectrique du fleuve Congo, près de Matadi.",
 bodyEn: "The main hydropower complex on the Congo River, near Matadi.",
 bodyKo: "마타디 인근 콩고 강의 주요 수력 발전 단지.",
 },
 {
 key: "matadi",
 image: "/images/invest/matadi-bridge.jpg",
 credit: "3nigma — Wikimedia Commons (CC BY-SA 3.0)",
 placeFr: "Matadi",
 placeEn: "Matadi",
 placeKo: "마타디",
 titleFr: "Pont Maréchal",
 titleEn: "Matadi Bridge",
 titleKo: "마타디 다리",
 bodyFr: "Pont rail-route suspendu au-dessus du fleuve Congo, porte du port de Matadi.",
 bodyEn: "A road-rail suspension bridge over the Congo River at the port of Matadi.",
 bodyKo: "마타디 항구의 콩고 강을 가로지르는 철도·도로 현수교.",
 },
 {
 key: "cassava",
 image: "/images/invest/cassava.jpg",
 credit: "MONUSCO / Abel Kavanagh — Wikimedia Commons (CC BY-SA 2.0)",
 placeFr: "Goma, Nord-Kivu",
 placeEn: "Goma, North Kivu",
 placeKo: "고마, 북키부",
 titleFr: "Culture du manioc",
 titleEn: "Cassava cultivation",
 titleKo: "카사바 재배",
 bodyFr: "Champ de manioc sur les hauteurs du lac Vert, agriculture des hautes terres.",
 bodyEn: "A cassava field on the highlands of Lake Vert, highland agriculture.",
 bodyKo: "베르 호수 고원의 카사바 밭.",
 },
 {
 key: "kinshasa",
 image: "/images/invest/kinshasa-skyline.jpg",
 credit: "Irene2005 — Wikimedia Commons (CC BY 2.0)",
 placeFr: "Kinshasa",
 placeEn: "Kinshasa",
 placeKo: "킨샤사",
 titleFr: "Capitale économique",
 titleEn: "Economic capital",
 titleKo: "경제 수도",
 bodyFr: "Kinshasa, centre des services, de la finance et des partenariats internationaux.",
 bodyEn: "Kinshasa, hub for services, finance and international partnerships.",
 bodyKo: "서비스·금융·국제 파트너십의 중심지 킨샤사.",
 },
 {
 key: "goma",
 image: "/images/invest/goma-quarry.jpg",
 credit: "MONUSCO / Abel Kavanagh — Wikimedia Commons (CC BY-SA 2.0)",
 placeFr: "Goma, Nord-Kivu",
 placeEn: "Goma, North Kivu",
 placeKo: "고마, 북키부",
 titleFr: "Carrière près de Goma",
 titleEn: "Quarry near Goma",
 titleKo: "고마 인근 채석장",
 bodyFr: "Exploitation de matériaux de construction, utile aux infrastructures et au BTP.",
 bodyEn: "Extraction of construction materials, relevant to infrastructure and building works.",
 bodyKo: "인프라·건설에 쓰이는 건축 자재 채취.",
 },
] as const;

export const INVEST_KOREA_IMAGE = {
 image: "/images/invest/kinshasa-boulevard.jpg",
 credit: "MONUSCO/Myriam Asmani — Wikimedia Commons (CC BY-SA 2.0)",
 altFr: "Boulevard du 30 juin à Kinshasa, axe du centre d'affaires.",
 altEn: "Boulevard du 30 juin in Kinshasa, the main business avenue.",
 altKo: "킨샤사 비즈니스 거리인 6월 30일 대로.",
} as const;

export const INVEST_INCENTIVES = {
 fr: {
 title: "Cadre d'incitations (ANAPI)",
 items: [
 "Code des investissements (loi n°004/2002) : exonérations douanières et fiscales pour projets agréés.",
 "Avantages douaniers : exonération des droits à l'importation d'équipements et matériels (sous conditions).",
 "Avantages fiscaux : exonération de l'impôt sur les bénéfices et profits (IBP) et de l'impôt foncier pendant la durée d'agrément.",
 "Durée selon la région économique : 3 ans (A Kinshasa), 4 ans (B), 5 ans (C reste du pays).",
 "Seuil indicatif d'investissement : à partir de 200 000 USD (10 000 USD pour PME/PMI), valeur ajoutée ≥ 35 %.",
 "Frais de dépôt ANAPI (indicatif) : 1 000 USD (grande entreprise) / 500 USD (PME-PMI).",
 ],
 },
 en: {
 title: "Incentive framework (ANAPI)",
 items: [
 "Investment Code (Act No. 004/2002): customs and tax exemptions for approved projects.",
 "Customs benefits: exemption from import duties on equipment and materials (subject to conditions).",
 "Tax benefits: exemption from corporate income tax (IBP) and property tax for the approval period.",
 "Duration by economic region: 3 years (A Kinshasa), 4 years (B), 5 years (C rest of the country).",
 "Indicative investment threshold: from USD 200,000 (USD 10,000 for SMEs), value added ≥ 35%.",
 "ANAPI filing fees (indicative): USD 1,000 (large company) / USD 500 (SME).",
 ],
 },
 ko: {
 title: "인센티브 체계 (ANAPI)",
 items: [
 "투자법(법률 제004/2002호): 승인 프로젝트에 대한 관세·세제 면제.",
 "관세 혜택: 설비·기자재 수입 관세 면제(조건 적용).",
 "세제 혜택: 승인 기간 동안 법인세(IBP) 및 재산세 면제.",
 "경제권역별 기간: A(킨샤사) 3년, B 4년, C(기타) 5년.",
 "투자 규모 안내: 20만 USD 이상(중소기업 1만 USD), 부가가치 ≥ 35%.",
 "ANAPI 접수비(안내): 대기업 1,000 USD / 중소기업 500 USD.",
 ],
 },
} as const;

export const INVEST_KOREA = {
 fr: {
 title: "Partenariat RDC République de Corée",
 body: "En juin 2024, l'ANAPI et la KOTRA ont signé à Séoul un protocole d'accord visant à favoriser les investissements, les échanges commerciaux et le transfert de savoir-faire. Les secteurs cités incluent l'agriculture, l'énergie, les infrastructures, l'éducation et les mines. L'Ambassade accompagne l'orientation des partenaires intéressés.",
 },
 en: {
 title: "DRC Republic of Korea partnership",
 body: "In June 2024, ANAPI and KOTRA signed a memorandum of understanding in Seoul to promote investment, trade and know-how transfer. Sectors cited include agriculture, energy, infrastructure, education and mining. The Embassy helps orient interested partners.",
 },
 ko: {
 title: "콩고 대한민국 파트너십",
 body: "2024년 6월 서울에서 ANAPI와 KOTRA가 투자·교역·노하우 이전을 위한 양해각서를 체결했습니다. 농업, 에너지, 인프라, 교육, 광업 등이 언급되었습니다. 대사관은 관심 파트너의 안내를 지원합니다.",
 },
} as const;
