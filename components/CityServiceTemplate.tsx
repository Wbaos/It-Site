import Link from "next/link";
import Image from "next/image";
import Hero from "@/components/sections/Hero";
import QuickLeadForm from "@/components/QuickLeadForm";
import GoogleReviewsCTA from "@/components/sections/GoogleReviewsCTA";
import { serviceHref } from "@/lib/serviceTwins";
import { cityHref } from "@/lib/cityTwins";
import { sanityImageUrl, type City } from "@/lib/sanityCities";
import {
  resolveSiteSettings,
  substitutePhonePlaceholders,
} from "@/lib/sanitySettings";
import {
  getGoogleRatingSummary,
  formatGoogleRating,
} from "@/lib/google-reviews";
import {
  cityServiceHref,
  cityServiceLabel,
  cityServicesForCity,
  type CityServiceEntry,
} from "@/lib/cityServicePages";
import type { CityService } from "@/lib/sanityCityServices";

// Single template for every city x service landing page (pilot: Davie,
// Pembroke Pines and Miramar x new installation / new well). Renders one
// Sanity `cityService` document in English or Spanish, following the
// same conventions as CityTemplate: shared chrome copy lives here as
// locale maps, per-page copy comes from the document, and the gallery
// only ever shows real photos taken in that city.

type Locale = "en" | "es";

// Same split as CityTemplate's extra sections: "Label — body",
// "Label: body" or "First sentence. Body" items render as cards with a
// bold lead-in. The words never change; only the presentation splits.
function splitExtraItem(item: string): { title: string | null; body: string } {
  const dash = item.indexOf(" \u2014 ");
  if (dash > 0 && dash <= 120) {
    return { title: item.slice(0, dash).trim(), body: item.slice(dash + 3).trim() };
  }
  const colon = item.indexOf(": ");
  if (colon > 0 && colon <= 60) {
    return { title: item.slice(0, colon).trim(), body: item.slice(colon + 2).trim() };
  }
  const dot = item.indexOf(". ");
  if (dot > 0 && dot <= 120) {
    return { title: item.slice(0, dot + 1).trim(), body: item.slice(dot + 2).trim() };
  }
  return { title: null, body: item };
}

function pick(
  en: string | undefined,
  es: string | undefined,
  locale: Locale,
): string {
  if (locale === "es" && es) return es;
  return en ?? "";
}

const ES_STATS = [
  { value: "", label: "Calificación en Google" },
  { value: "Mismo Día", label: "Citas Disponibles" },
];

const SERVICE_SHORT: Record<string, Record<Locale, string>> = {
  installation: { en: "Sprinkler Installation", es: "Instalación de Sprinklers" },
  well: { en: "New Well Installation", es: "Instalación de Pozo Nuevo" },
};

export default async function CityServiceTemplate({
  doc,
  entry,
  city,
  locale,
}: {
  doc: CityService;
  entry: CityServiceEntry;
  city: City | null;
  locale: Locale;
}) {
  const isEs = locale === "es";
  const ratingSummary = await getGoogleRatingSummary();
  const googleRating = ratingSummary
    ? formatGoogleRating(ratingSummary.rating)
    : undefined;
  const settings = await resolveSiteSettings();
  const sub = (s: string) => substitutePhonePlaceholders(s, settings);

  const cityName = entry.cityName;
  const county = city?.county ?? "Broward";
  const canonical = `https://www.calltechcare.com${cityServiceHref(entry, locale)}`;
  const cityPageHref = cityHref(entry.citySlug, locale);
  const cityPageUrl = `https://www.calltechcare.com${cityPageHref}`;

  const heroTitle1 = pick(doc.heroTitle1, doc.heroTitle1Es, locale);
  const heroTitle2 = pick(doc.heroTitle2, doc.heroTitle2Es, locale);
  const heroSubtitle = sub(pick(doc.heroSubtitle, doc.heroSubtitleEs, locale));
  const heroBadge = pick(doc.heroBadge, doc.heroBadgeEs, locale);
  const heroImageAlt =
    pick(doc.heroImageAlt, doc.heroImageAltEs, locale) ||
    (isEs ? "Sistema de sprinklers funcionando" : "Sprinkler system working");
  const seoIntroTitle = pick(doc.seoIntroTitle, doc.seoIntroTitleEs, locale);
  const introP1 = sub(pick(doc.introP1, doc.introP1Es, locale));

  const faqs = (isEs && doc.localFaqsEs?.length ? doc.localFaqsEs : doc.localFaqs ?? [])
    .map((f) => ({ q: sub(f.q ?? ""), a: sub(f.a ?? "") }))
    .filter((f) => f.q);

  const siblings = cityServicesForCity(entry.citySlug).filter(
    (e) => e.serviceKey !== entry.serviceKey,
  );
  const serviceShort = SERVICE_SHORT[entry.serviceKey][locale];
  const faqHeading = isEs
    ? `Preguntas Frecuentes Sobre ${serviceShort} en ${cityName}`
    : `Frequently Asked Questions About ${serviceShort} in ${cityName}`;
  const relatedRows: { href: string; label: string }[] = [
    {
      href: cityPageHref,
      label: isEs
        ? `Reparación de sprinklers en ${cityName}`
        : `Sprinkler repair in ${cityName}`,
    },
    ...siblings.map((e) => ({
      href: cityServiceHref(e, locale),
      label: cityServiceLabel(e, locale),
    })),
    {
      href: serviceHref(entry.serviceSlug, locale),
      label:
        entry.serviceKey === "installation"
          ? isEs
            ? "Instalación nueva de irrigación — todas las áreas"
            : "New irrigation installation — all service areas"
          : isEs
            ? "Instalación de pozos nuevos — todas las áreas"
            : "New irrigation well installation — all service areas",
    },
  ];

  return (
    <div className="heritage-city-page">
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        }}
      />
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            name: heroTitle1,
            areaServed: {
              "@type": "City",
              name: cityName,
              address: {
                "@type": "PostalAddress",
                addressLocality: cityName,
                addressRegion: "FL",
                postalCode: city?.zipCodes ?? [],
              },
            },
            url: canonical,
          }),
        }}
      />
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: "https://www.calltechcare.com",
              },
              {
                "@type": "ListItem",
                position: 2,
                name: isEs
                  ? `Reparación de sprinklers en ${cityName}`
                  : `Sprinkler Repair ${cityName}`,
                item: cityPageUrl,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: heroTitle1,
                item: canonical,
              },
            ],
          }),
        }}
      />

      <Hero
        titleLine1={heroTitle1}
        titleLine2={heroTitle2}
        subtitle={heroSubtitle}
        badgeText={heroBadge}
        primaryCtaText={isEs ? "Llama Ahora" : "Call Now"}
        primaryCtaHref={`tel:${settings.phoneTel}`}
        secondaryCtaText={isEs ? "Pide tu inspección gratis" : "Get your free inspection"}
        secondaryCtaHref="#quick-lead"
        secondaryCtaAriaLabel={
          isEs
            ? `Envíanos un mensaje rápido para ${serviceShort.toLowerCase()} en ${cityName}`
            : `Send us a quick message for ${serviceShort.toLowerCase()} in ${cityName}`
        }
        imageAlt={heroImageAlt}
        showCallButton={false}
        googleRating={googleRating}
        {...(isEs ? { stats: ES_STATS } : {})}
      />

      <section className="seo-intro-section">
        <div className="seo-intro">
          <div className="seo-trust-chips">
            <span>{isEs ? "Inspección gratis" : "Free inspection"}</span>
            <span>{isEs ? "Mismo día dentro del horario" : "Same-day within business hours"}</span>
          </div>
          <h2 className="seo-intro-title">{seoIntroTitle}</h2>
          {introP1.split("\n\n").map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
          <Link
            href={cityPageHref}
            className="spr-detailsLink"
            aria-label={
              isEs
                ? `Ver reparación de sprinklers en ${cityName}`
                : `See sprinkler repair in ${cityName}`
            }
          >
            {isEs
              ? `¿Solo necesitas una reparación? Ver reparación de sprinklers en ${cityName}`
              : `Only need a repair? See sprinkler repair in ${cityName}`}
          </Link>
          <p>
            {isEs
              ? "Garantía: 1 año de garantía de mano de obra cuando CallTechCare hace el trabajo y provee los materiales."
              : "Warranty: 1-year workmanship warranty when CallTechCare performs the work and provides the materials."}
          </p>
        </div>
      </section>

      {/* Gallery right after the intro, same as the city pages:
          real job photos before the long text sections. */}
      {(doc.gallery ?? []).length ? (
        <section
          className="spr-landing-section"
          aria-label={isEs ? "Nuestro trabajo" : "Our work"}
        >
          <div className="spr-landing">
            <h2 className="spr-landing-title">
              {isEs ? `Trabajos reales en ${cityName}` : `Real work in ${cityName}`}
            </h2>
            <p className="spr-landing-sub">
              {isEs
                ? `Trabajos reales de CallTechCare en ${cityName} y ${county}.`
                : `Real CallTechCare work across ${cityName} and ${county}.`}
            </p>
            <div
              className="spr-gallery-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "16px",
              }}
            >
              {(doc.gallery ?? []).map((img, i) => {
                const src = sanityImageUrl(img.asset?._ref);
                if (!src) return null;
                const alt = pick(img.alt, img.altEs, locale);
                const caption = pick(img.caption, img.captionEs, locale);
                return (
                  <figure key={`${src}-${i}`} style={{ margin: 0 }}>
                    <Image
                      src={src}
                      alt={alt}
                      width={900}
                      height={675}
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      style={{ width: "100%", height: "auto", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: "12px", display: "block" }}
                    />
                    <figcaption>{caption}</figcaption>
                  </figure>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {(doc.sections ?? []).map((sec, i) => {
        const heading = pick(sec.heading, sec.headingEs, locale);
        const intro = pick(sec.intro, sec.introEs, locale);
        const items = isEs && sec.itemsEs?.length ? sec.itemsEs : sec.items ?? [];
        if (!heading && !intro && !items.length) return null;
        return (
          <section key={sec._key ?? i} className="spr-landing-section">
            <div className="spr-landing">
              {heading ? <h2 className="spr-landing-title">{heading}</h2> : null}
              {intro ? <p className="spr-landing-sub">{sub(intro)}</p> : null}
              {items.length ? (
                <div className="spr-extra-cards">
                  {items.map((item, j) => {
                    const parts = splitExtraItem(sub(item));
                    return (
                      <article key={j} className="spr-extra-card">
                        <span className="spr-extra-num" aria-hidden="true">
                          {String(j + 1).padStart(2, "0")}
                        </span>
                        <div className="spr-extra-card-text">
                          {parts.title ? (
                            <h3 className="spr-extra-card-title">{parts.title}</h3>
                          ) : null}
                          <p>{parts.body}</p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </section>
        );
      })}

      <GoogleReviewsCTA locale={locale} />

      <QuickLeadForm
        locale={locale}
        service={{ service: entry.serviceSlug }}
        cityName={cityName}
        phoneTel={settings.phoneTel}
        phoneDisplay={settings.phoneDisplay}
      />

      <section
        className="spr-landing-section"
        aria-label={isEs ? "Más servicios en esta ciudad" : "More services in this city"}
      >
        <div className="spr-landing">
          <div className="related-services-box">
            <h2>
              {isEs
                ? `Más servicios de sprinklers en ${cityName}`
                : `More sprinkler services in ${cityName}`}
            </h2>
            <p className="related-services-intro">
              {isEs
                ? `Todo lo que hacemos en ${cityName}, cada servicio con su propia página:`
                : `Everything we do in ${cityName}, each service with its own page:`}
            </p>
            <ol className="heritage-related-list">
              {relatedRows.map((row, i) => (
                <li key={row.href} className="heritage-related-row">
                  <Link href={row.href} className="heritage-related-link">
                    <span className="heritage-related-num" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="heritage-related-text">
                      <span className="heritage-related-title">{row.label}</span>
                    </span>
                    <span className="heritage-related-arrow" aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {faqs.length ? (
        <section
          className="spr-landing-section"
          aria-label={isEs ? "Preguntas frecuentes" : "Frequently asked questions"}
        >
          <div className="spr-landing">
            <div className="service-faq">
              <h2 className="faq-heading">{faqHeading}</h2>
              <div className="faq-list">
                {faqs.map((f) => (
                  <details key={f.q} className="faq-item">
                    <summary className="faq-question">
                      <span>{f.q}</span>
                      <span className="faq-toggle" aria-hidden="true">+</span>
                    </summary>
                    <p className="faq-answer">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
