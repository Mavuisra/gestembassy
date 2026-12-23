import {
  TOURISM_HERO,
  TOURISM_HIGHLIGHTS,
  TOURISM_PLACES,
  TOURISM_PRACTICAL,
  UNESCO_SITES,
} from "./tourism";
import {
  INVEST_HERO,
  INVEST_INCENTIVES,
  INVEST_KOREA,
  INVEST_KOREA_IMAGE,
  INVEST_PLACES,
  INVEST_SECTORS,
} from "./invest";
import { SCHOLARSHIP_PROGRAMS, SCHOLARSHIP_STEPS } from "./scholarships";

export function defaultEditorialPayload(slug: string): Record<string, unknown> {
  if (slug === "tourism") {
    return {
      hero: TOURISM_HERO,
      unesco: UNESCO_SITES,
      places: TOURISM_PLACES,
      highlights: TOURISM_HIGHLIGHTS,
      practical: TOURISM_PRACTICAL,
    };
  }
  if (slug === "invest") {
    return {
      hero: INVEST_HERO,
      places: INVEST_PLACES,
      sectors: INVEST_SECTORS,
      korea: INVEST_KOREA,
      koreaImage: INVEST_KOREA_IMAGE,
      incentives: INVEST_INCENTIVES,
    };
  }
  if (slug === "scholarships") {
    return {
      programs: SCHOLARSHIP_PROGRAMS,
      steps: SCHOLARSHIP_STEPS,
    };
  }
  return {};
}
