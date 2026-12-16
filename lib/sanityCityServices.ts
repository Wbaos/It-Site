import { sanity } from "@/lib/sanity";
import type { CityServiceKey } from "@/lib/cityServicePages";

// Sanity fetchers for the `cityService` documents (city x service
// landing pages). Like the `city` documents, one document carries both
// languages: plain fields for English and *Es twins for Spanish, and a
// single template renders both.

export type CityServiceSection = {
  _key?: string;
  heading?: string;
  headingEs?: string;
  intro?: string;
  introEs?: string;
  items?: string[];
  itemsEs?: string[];
};

export type CityServiceFaq = { q?: string; a?: string };

export type CityServiceGalleryImage = {
  asset?: { _ref?: string; _type?: string };
  alt?: string;
  altEs?: string;
  caption?: string;
  captionEs?: string;
};

export type CityService = {
  citySlug?: string;
  cityName?: string;
  serviceKey?: string;
  slug?: { current?: string };
  esSlug?: string;
  heroTitle1?: string;
  heroTitle2?: string;
  heroSubtitle?: string;
  heroBadge?: string;
  heroImageAlt?: string;
  seoIntroTitle?: string;
  introP1?: string;
  sections?: CityServiceSection[];
  localFaqs?: CityServiceFaq[];
  gallery?: CityServiceGalleryImage[];
  metaTitle?: string;
  metaDescription?: string;
  heroTitle1Es?: string;
  heroTitle2Es?: string;
  heroSubtitleEs?: string;
  heroBadgeEs?: string;
  heroImageAltEs?: string;
  seoIntroTitleEs?: string;
  introP1Es?: string;
  localFaqsEs?: CityServiceFaq[];
  metaTitleEs?: string;
  metaDescriptionEs?: string;
  _updatedAt?: string;
};

const CITY_SERVICE_FIELDS = `citySlug, cityName, serviceKey, slug, esSlug,
  heroTitle1, heroTitle2, heroSubtitle, heroBadge, heroImageAlt,
  seoIntroTitle, introP1,
  sections[]{_key, heading, headingEs, intro, introEs, items, itemsEs},
  localFaqs[]{q, a}, gallery[]{asset, alt, altEs, caption, captionEs},
  metaTitle, metaDescription,
  heroTitle1Es, heroTitle2Es, heroSubtitleEs, heroBadgeEs, heroImageAltEs,
  seoIntroTitleEs, introP1Es, localFaqsEs[]{q, a},
  metaTitleEs, metaDescriptionEs, _updatedAt`;

export async function getCityService(
  citySlug: string,
  serviceKey: CityServiceKey,
): Promise<CityService | null> {
  return sanity.fetch<CityService | null>(
    `*[_type == "cityService" && citySlug == $citySlug && serviceKey == $serviceKey][0]{${CITY_SERVICE_FIELDS}}`,
    { citySlug, serviceKey },
  );
}

export type CityServiceListItem = {
  slug?: { current?: string };
  esSlug?: string;
  _updatedAt?: string;
};

export async function getAllCityServices(): Promise<CityServiceListItem[]> {
  const items = await sanity.fetch<CityServiceListItem[]>(
    `*[_type == "cityService" && defined(slug.current)]{ slug, esSlug, _updatedAt }`,
  );
  return items?.length ? items : [];
}
