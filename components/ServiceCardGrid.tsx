"use client";

import Link from "next/link";
import { serviceHref } from "@/lib/serviceTwins";

// Desktop navbar group submenu: services as photo cards, 3 across.
// Replaces the narrow checklist column (ServiceGroupList) inside the
// navbar dropdown only; the mobile panel and the service-detail
// sidebar keep using ServiceGroupList.
export default function ServiceCardGrid({
  items,
  onSelect,
  locale = "en",
}: {
  items: any[];
  onSelect?: (service?: any) => void;
  locale?: "en" | "es";
}) {
  const isSpanish = locale === "es";
  return (
    <div className="submenu-cards">
      {items.map((s, i) => {
        const key =
          typeof s.slug === "object" ? s.slug.current : s.slug || i;
        const slug = typeof s.slug === "object" ? s.slug.current : s.slug;
        const displayTitle =
          isSpanish && s?.titleEs ? s.titleEs : s.title;
        const displayNav =
          isSpanish && s?.navDescriptionEs
            ? s.navDescriptionEs
            : s.navDescription;
        const isHourly = s?.pricingModel === "hourly";
        const hasNumericPrice = typeof s?.price === "number";
        const photoUrl = s?.image?.asset?.url;
        const iconUrl = s?.icon?.asset?.url;

        return (
          <Link
            key={key}
            href={serviceHref(slug, locale)}
            className="submenu-card"
            onClick={() => onSelect?.(s)}
          >
            <div className="submenu-card-photo">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={s.image.alt || displayTitle}
                  loading="lazy"
                />
              ) : (
                <div className="submenu-card-photo-fallback">
                  {iconUrl && (
                    <img src={iconUrl} alt={s.icon.alt || ""} loading="lazy" />
                  )}
                </div>
              )}
            </div>
            <div className="submenu-card-body">
              <div className="submenu-card-title-row">
                <span className="submenu-card-title">{displayTitle}</span>
                {s.popular && <span className="svc-badge">Popular</span>}
              </div>
              {displayNav && <p className="submenu-card-desc">{displayNav}</p>}
              <div className="submenu-card-footer">
                <span className="submenu-card-link">
                  {isSpanish ? "Ver detalles →" : "View details →"}
                </span>
                {s.showPrice && hasNumericPrice && (
                  <span className="submenu-card-price">
                    ${s.price}
                    {isHourly ? "/hr" : ""}
                  </span>
                )}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
