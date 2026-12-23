import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, ExternalLink, Landmark, MapPinned, Trees } from "lucide-react";
import {
 TOURISM_HERO,
 TOURISM_HIGHLIGHTS,
 TOURISM_LINKS,
 TOURISM_PLACES,
 TOURISM_PRACTICAL,
 UNESCO_SITES,
 tourismText,
 type TourismLocale,
} from "../../shared/content/tourism";
import { payloadList, payloadLocaleItems, useEditorialPage } from "../../shared/hooks/useEditorialPage";
import { usePageTitle } from "../../shared/hooks/usePageTitle";
import { PageShell } from "../../shared/ui/PageShell";
import { ProvisionalBadge } from "../../shared/ui/ProvisionalBadge";

export function TourismPage() {
 const { t, i18n } = useTranslation();
 usePageTitle("tourism.title");
 const locale: TourismLocale = i18n.language.startsWith("ko")
 ? "ko"
 : i18n.language.startsWith("en")
 ? "en"
 : "fr";
 const editorial = useEditorialPage("tourism", locale);
 const hero = payloadList(editorial?.payload, "hero", TOURISM_HERO);
 const unesco = payloadList(editorial?.payload, "unesco", UNESCO_SITES);
 const places = payloadList(editorial?.payload, "places", TOURISM_PLACES);
 const highlights = payloadList(editorial?.payload, "highlights", TOURISM_HIGHLIGHTS);
 const practical = payloadLocaleItems(editorial?.payload, "practical", locale, {
 title: TOURISM_PRACTICAL[locale].title,
 items: [...TOURISM_PRACTICAL[locale].items],
 });

 return (
 <PageShell
 eyebrow={t("tourism.eyebrow")}
 title={editorial?.title || t("tourism.title")}
 subtitle={editorial?.intro || t("tourism.intro")}
 crumbs={[
 { label: t("nav.home"), to: "/" },
 { label: t("tourism.title") },
 ]}
 >
 <p className="mb-8 inline-flex items-center gap-2 text-sm text-muted">
 <ProvisionalBadge />
 <span>{t("tourism.provisionalNote")}</span>
 </p>

 <section className="mb-10 grid gap-3 md:grid-cols-2">
 {hero.map((shot) => (
 <figure key={shot.image} className="border border-line bg-white">
 <img
 src={shot.image}
 alt={tourismText(locale, shot.altFr, shot.altEn, shot.altKo)}
 className="h-56 w-full object-cover md:h-72"
 />
 </figure>
 ))}
 </section>

 <section className="mb-12">
 <h2 className="text-xl font-bold text-navy">{t("tourism.unescoTitle")}</h2>
 <p className="mt-2 max-w-3xl text-sm text-muted">{t("tourism.unescoIntro")}</p>
 <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
 {unesco.map((site) => (
 <article key={site.key} className="border border-line bg-white">
 <img
 src={site.image}
 alt={tourismText(locale, site.titleFr, site.titleEn, site.titleKo)}
 className="h-44 w-full object-cover"
 />
 <div className="border-l-4 border-l-rdc-red p-5">
 <p className="text-xs font-semibold uppercase tracking-wide text-muted">UNESCO {site.year}</p>
 <h3 className="mt-1 text-base font-extrabold text-navy">
 {tourismText(locale, site.titleFr, site.titleEn, site.titleKo)}
 </h3>
 <p className="mt-2 text-sm leading-relaxed text-muted">
 {tourismText(locale, site.bodyFr, site.bodyEn, site.bodyKo)}
 </p>
 <p className="mt-3 text-[11px] text-muted">{site.credit}</p>
 </div>
 </article>
 ))}
 </div>
 </section>

 <section className="mb-12">
 <h2 className="text-xl font-bold text-navy">{t("tourism.galleryTitle")}</h2>
 <p className="mt-2 max-w-3xl text-sm text-muted">{t("tourism.galleryIntro")}</p>
 <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
 {places.map((place) => (
 <article key={place.key} className="border border-line bg-white">
 <img
 src={place.image}
 alt={tourismText(locale, place.titleFr, place.titleEn, place.titleKo)}
 className="h-44 w-full object-cover"
 />
 <div className="p-5">
 <p className="text-xs font-semibold uppercase tracking-wide text-muted">
 {tourismText(locale, place.placeFr, place.placeEn, place.placeKo)}
 </p>
 <h3 className="mt-1 text-base font-extrabold text-navy">
 {tourismText(locale, place.titleFr, place.titleEn, place.titleKo)}
 </h3>
 <p className="mt-2 text-sm leading-relaxed text-muted">
 {tourismText(locale, place.bodyFr, place.bodyEn, place.bodyKo)}
 </p>
 <p className="mt-3 text-[11px] text-muted">{place.credit}</p>
 </div>
 </article>
 ))}
 </div>
 </section>

 <section className="mb-12">
 <h2 className="text-xl font-bold text-navy">{t("tourism.highlights")}</h2>
 <p className="mt-2 max-w-3xl text-sm text-muted">{t("tourism.highlightsIntro")}</p>
 <div className="mt-6 grid gap-4 md:grid-cols-2">
 {highlights.map((item) => (
 <article key={item.key} className="border border-line border-l-4 border-l-gold bg-white p-5">
 <div className="flex items-start gap-3">
 <div className="grid h-10 w-10 shrink-0 place-items-center bg-[rgba(74,143,212,0.1)] text-navy">
 {item.key === "iccn" || item.key === "biodiversity" ? (
 <MapPinned size={20} aria-hidden />
 ) : item.key === "kinshasa" ? (
 <Landmark size={20} aria-hidden />
 ) : (
 <Trees size={20} aria-hidden />
 )}
 </div>
 <div>
 <h3 className="text-base font-extrabold text-navy">
 {tourismText(locale, item.titleFr, item.titleEn, item.titleKo)}
 </h3>
 <p className="mt-2 text-sm leading-relaxed text-muted">
 {tourismText(locale, item.bodyFr, item.bodyEn, item.bodyKo)}
 </p>
 </div>
 </div>
 </article>
 ))}
 </div>
 </section>

 <section className="mb-12 border border-line bg-[rgba(74,143,212,0.05)] p-5 md:p-6">
 <h2 className="text-xl font-bold text-navy">{practical.title}</h2>
 <ul className="mt-5 space-y-3">
 {practical.items.map((item) => (
 <li key={item} className="border border-line bg-white px-4 py-3 text-sm leading-relaxed text-ink">
 {item}
 </li>
 ))}
 </ul>
 </section>

 <section className="mb-10">
 <h2 className="text-xl font-bold text-navy">{t("tourism.linksTitle")}</h2>
 <ul className="mt-4 space-y-3">
 {(
 [
 { href: TOURISM_LINKS.evisa, label: t("tourism.linkEvisa") },
 { href: TOURISM_LINKS.ont, label: t("tourism.linkOnt") },
 { href: TOURISM_LINKS.iccn, label: t("tourism.linkIccn") },
 { href: TOURISM_LINKS.unesco, label: t("tourism.linkUnesco") },
 { href: TOURISM_LINKS.anapiTourism, label: t("tourism.linkAnapi") },
 ] as const
 ).map((link) => (
 <li key={link.href}>
 <a
 href={link.href}
 target="_blank"
 rel="noopener noreferrer"
 className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:underline"
 >
 {link.label} <ExternalLink size={14} aria-hidden />
 </a>
 </li>
 ))}
 <li>
 <Link to="/visas" className="inline-flex items-center gap-2 text-sm font-semibold text-navy hover:underline">
 {t("tourism.linkVisas")} <ArrowUpRight size={14} aria-hidden />
 </Link>
 </li>
 </ul>
 </section>

 <div className="flex flex-wrap items-center gap-4 border-t border-line pt-8">
 <Link to="/contact" className="btn-navy">
 {t("tourism.contactCta")} <ArrowUpRight size={16} />
 </Link>
 <p className="text-sm text-muted">{t("tourism.contactHint")}</p>
 </div>

 <p className="mt-8 text-xs leading-relaxed text-muted">{t("tourism.sources")}</p>
 <p className="mt-2 text-xs leading-relaxed text-muted">{t("tourism.creditsNote")}</p>
 </PageShell>
 );
}
