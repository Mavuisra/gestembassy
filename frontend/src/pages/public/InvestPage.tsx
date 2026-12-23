import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
 ArrowUpRight,
 Building2,
 Cpu,
 ExternalLink,
 Landmark,
 Palmtree,
 Pickaxe,
 Wheat,
 Zap,
} from "lucide-react";
import {
 INVEST_HERO,
 INVEST_INCENTIVES,
 INVEST_KOREA,
 INVEST_KOREA_IMAGE,
 INVEST_LINKS,
 INVEST_PLACES,
 INVEST_SECTORS,
 investText,
 type InvestLocale,
} from "../../shared/content/invest";
import { payloadList, payloadLocaleBlock, payloadLocaleItems, useEditorialPage } from "../../shared/hooks/useEditorialPage";
import { usePageTitle } from "../../shared/hooks/usePageTitle";
import { PageShell } from "../../shared/ui/PageShell";
import { Reveal } from "../../shared/ui/Reveal";

const SECTOR_ICONS = {
 mining: Pickaxe,
 energy: Zap,
 infra: Building2,
 agriculture: Wheat,
 tech: Cpu,
 tourism: Palmtree,
} as const;

export function InvestPage() {
 const { t, i18n } = useTranslation();
 usePageTitle("invest.title");
 const locale: InvestLocale = i18n.language.startsWith("ko")
 ? "ko"
 : i18n.language.startsWith("en")
 ? "en"
 : "fr";
 const editorial = useEditorialPage("invest", locale);
 const hero = payloadList(editorial?.payload, "hero", INVEST_HERO);
 const places = payloadList(editorial?.payload, "places", INVEST_PLACES);
 const sectors = payloadList(editorial?.payload, "sectors", INVEST_SECTORS);
 const incentives = payloadLocaleItems(editorial?.payload, "incentives", locale, INVEST_INCENTIVES[locale]);
 const korea = payloadLocaleBlock(editorial?.payload, "korea", locale, INVEST_KOREA);
 const koreaImageRaw = editorial?.payload?.koreaImage;
 const koreaImage =
 koreaImageRaw &&
 typeof koreaImageRaw === "object" &&
 !Array.isArray(koreaImageRaw) &&
 typeof (koreaImageRaw as { image?: unknown }).image === "string"
 ? (koreaImageRaw as typeof INVEST_KOREA_IMAGE)
 : INVEST_KOREA_IMAGE;

 return (
 <PageShell
 eyebrow={t("invest.eyebrow")}
 title={editorial?.title || t("invest.title")}
 subtitle={editorial?.intro || t("invest.intro")}
 crumbs={[
 { label: t("nav.home"), to: "/" },
 { label: t("invest.title") },
 ]}
 >
 <section className="mb-10 grid gap-3 md:grid-cols-2">
 {hero.map((shot, index) => (
 <Reveal key={shot.image} delay={(index + 1) as 1 | 2}>
 <figure className="invest-hero-frame border border-line bg-white">
 <img
 src={shot.image}
 alt={investText(locale, shot.altFr, shot.altEn, shot.altKo)}
 className="invest-kenburns h-56 w-full object-cover md:h-72"
 />
 <figcaption className="px-3 py-2 text-[11px] text-muted">{shot.credit}</figcaption>
 </figure>
 </Reveal>
 ))}
 </section>

 <section className="mb-12">
 <Reveal>
 <h2 className="text-xl font-bold text-navy">{t("invest.galleryTitle")}</h2>
 <p className="mt-2 max-w-3xl text-sm text-muted">{t("invest.galleryIntro")}</p>
 </Reveal>
 <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
 {places.map((place, index) => (
 <Reveal key={place.key} delay={((index % 3) + 1) as 1 | 2 | 3} className="h-full">
 <article className="invest-card h-full border border-line bg-white">
 <div className="invest-photo overflow-hidden">
 <img
 src={place.image}
 alt={investText(locale, place.titleFr, place.titleEn, place.titleKo)}
 className="h-44 w-full object-cover"
 loading="lazy"
 decoding="async"
 />
 </div>
 <div className="p-5">
 <p className="text-xs font-semibold uppercase tracking-wide text-muted">
 {investText(locale, place.placeFr, place.placeEn, place.placeKo)}
 </p>
 <h3 className="mt-1 text-base font-extrabold text-navy">
 {investText(locale, place.titleFr, place.titleEn, place.titleKo)}
 </h3>
 <p className="mt-2 text-sm leading-relaxed text-muted">
 {investText(locale, place.bodyFr, place.bodyEn, place.bodyKo)}
 </p>
 <p className="mt-3 text-[11px] text-muted">{place.credit}</p>
 </div>
 </article>
 </Reveal>
 ))}
 </div>
 </section>

 <section className="mb-12">
 <Reveal>
 <h2 className="text-xl font-bold text-navy">{t("invest.sectors")}</h2>
 <p className="mt-2 max-w-3xl text-sm text-muted">{t("invest.sectorsIntro")}</p>
 </Reveal>
 <div className="mt-6 grid gap-4 md:grid-cols-2">
 {sectors.map((sector, index) => {
 const Icon = SECTOR_ICONS[sector.key as keyof typeof SECTOR_ICONS] ?? Pickaxe;
 return (
 <Reveal key={sector.key} delay={((index % 2) + 1) as 1 | 2}>
 <article className="invest-card h-full border border-line border-l-4 border-l-gold bg-white">
 <div className="invest-photo overflow-hidden">
 <img
 src={sector.image}
 alt={investText(locale, sector.altFr, sector.altEn, sector.altKo)}
 className="h-44 w-full object-cover"
 loading="lazy"
 decoding="async"
 />
 </div>
 <div className="flex items-start gap-3 p-5">
 <div className="invest-icon grid h-10 w-10 shrink-0 place-items-center bg-[rgba(74,143,212,0.1)] text-navy">
 <Icon size={20} aria-hidden />
 </div>
 <div>
 <h3 className="text-base font-extrabold text-navy">
 {investText(locale, sector.titleFr, sector.titleEn, sector.titleKo)}
 </h3>
 <p className="mt-2 text-sm leading-relaxed text-muted">
 {investText(locale, sector.bodyFr, sector.bodyEn, sector.bodyKo)}
 </p>
 <p className="mt-3 text-[11px] text-muted">{sector.credit}</p>
 </div>
 </div>
 </article>
 </Reveal>
 );
 })}
 </div>
 </section>

 <Reveal as="section" className="mb-12 overflow-hidden border border-line bg-[rgba(74,143,212,0.05)]">
 <div className="grid md:grid-cols-2">
 <div className="invest-photo h-56 overflow-hidden md:h-auto md:min-h-72">
 <img
 src={koreaImage.image}
 alt={investText(
 locale,
 koreaImage.altFr,
 koreaImage.altEn,
 koreaImage.altKo,
 )}
 className="h-full w-full object-cover"
 loading="lazy"
 decoding="async"
 />
 </div>
 <div className="p-5 md:p-6">
 <div className="mb-3 inline-flex h-10 w-10 items-center justify-center bg-navy text-white">
 <Landmark size={20} aria-hidden />
 </div>
 <h2 className="text-xl font-bold text-navy">{korea.title}</h2>
 <p className="mt-3 text-sm leading-relaxed text-muted">{korea.body}</p>
 <p className="mt-4 text-[11px] text-muted">{koreaImage.credit}</p>
 </div>
 </div>
 </Reveal>

 <section className="mb-12">
 <Reveal>
 <h2 className="text-xl font-bold text-navy">{incentives.title}</h2>
 <p className="mt-2 text-sm text-muted">{t("invest.incentivesIntro")}</p>
 </Reveal>
 <ul className="mt-5 space-y-3">
 {incentives.items.map((item, index) => (
 <Reveal key={item} delay={((index % 6) + 1) as 1 | 2 | 3 | 4 | 5 | 6} as="li">
 <div className="invest-incentive border border-line bg-white px-4 py-3 text-sm leading-relaxed text-ink">
 {item}
 </div>
 </Reveal>
 ))}
 </ul>
 <p className="mt-4 text-xs text-muted">{t("invest.incentivesNote")}</p>
 </section>

 <section className="mb-10">
 <Reveal>
 <h2 className="text-xl font-bold text-navy">{t("invest.linksTitle")}</h2>
 </Reveal>
 <ul className="mt-4 space-y-3">
 <li>
 <a
 href={INVEST_LINKS.anapi}
 target="_blank"
 rel="noopener noreferrer"
 className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:underline"
 >
 ANAPI anapi.cd <ExternalLink size={14} aria-hidden />
 </a>
 </li>
 <li>
 <a
 href={INVEST_LINKS.anapiPotentialites}
 target="_blank"
 rel="noopener noreferrer"
 className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:underline"
 >
 {t("invest.linkPotentialites")} <ExternalLink size={14} aria-hidden />
 </a>
 </li>
 </ul>
 </section>

 <div className="flex flex-wrap items-center gap-4 border-t border-line pt-8">
 <Link to="/contact" className="btn-navy invest-cta">
 {t("invest.contactCta")} <ArrowUpRight size={16} />
 </Link>
 <p className="text-sm text-muted">{t("invest.contactHint")}</p>
 </div>

 <p className="mt-8 text-xs leading-relaxed text-muted">{t("invest.sources")}</p>
 <p className="mt-2 text-xs leading-relaxed text-muted">{t("invest.creditsNote")}</p>
 </PageShell>
 );
}
