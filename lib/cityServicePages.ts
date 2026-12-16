// Registry for the city x service landing pages (Davie, Pembroke Pines,
// Miramar, Weston, Hollywood, Sunrise, Cooper City, Plantation and
// Southwest Ranches). One Sanity `cityService` document backs each entry,
// in English and Spanish; the routes are thin folders that render the
// shared CityServiceTemplate with the registry entry for their page.
//
// The third service intent per city, sprinkler repair, is NOT listed
// here: the city page itself (/sprinkler-repair-<city>) is already the
// repair landing for its city, so a second repair URL would compete
// with it. The registry only carries the two dedicated subpages per
// city (new system installation and new well installation). To extend
// the pilot to another city, add its two entries here, create the two
// Sanity documents and the four thin route files.

export type CityServiceKey = "installation" | "well";

export type CityServiceEntry = {
  citySlug: string;
  cityName: string;
  serviceKey: CityServiceKey;
  // English path, e.g. /sprinkler-installation-davie
  enPath: string;
  // Spanish path, e.g. /es/instalacion-de-sprinklers-davie
  esPath: string;
  // Slug of the global service document, used for the lead form so
  // requests from these pages are tagged with the right service.
  serviceSlug: string;
};

export const CITY_SERVICE_PAGES: CityServiceEntry[] = [
  {
    citySlug: "davie",
    cityName: "Davie",
    serviceKey: "installation",
    enPath: "/sprinkler-installation-davie",
    esPath: "/es/instalacion-de-sprinklers-davie",
    serviceSlug: "new-irrigation-installation",
  },
  {
    citySlug: "davie",
    cityName: "Davie",
    serviceKey: "well",
    enPath: "/new-well-installation-davie",
    esPath: "/es/pozo-nuevo-davie",
    serviceSlug: "new-irrigation-well-installation",
  },
  {
    citySlug: "pembroke-pines",
    cityName: "Pembroke Pines",
    serviceKey: "installation",
    enPath: "/sprinkler-installation-pembroke-pines",
    esPath: "/es/instalacion-de-sprinklers-pembroke-pines",
    serviceSlug: "new-irrigation-installation",
  },
  {
    citySlug: "pembroke-pines",
    cityName: "Pembroke Pines",
    serviceKey: "well",
    enPath: "/new-well-installation-pembroke-pines",
    esPath: "/es/pozo-nuevo-pembroke-pines",
    serviceSlug: "new-irrigation-well-installation",
  },
  {
    citySlug: "miramar",
    cityName: "Miramar",
    serviceKey: "installation",
    enPath: "/sprinkler-installation-miramar",
    esPath: "/es/instalacion-de-sprinklers-miramar",
    serviceSlug: "new-irrigation-installation",
  },
  {
    citySlug: "miramar",
    cityName: "Miramar",
    serviceKey: "well",
    enPath: "/new-well-installation-miramar",
    esPath: "/es/pozo-nuevo-miramar",
    serviceSlug: "new-irrigation-well-installation",
  },
  {
    citySlug: "weston",
    cityName: "Weston",
    serviceKey: "installation",
    enPath: "/sprinkler-installation-weston",
    esPath: "/es/instalacion-de-sprinklers-weston",
    serviceSlug: "new-irrigation-installation",
  },
  {
    citySlug: "weston",
    cityName: "Weston",
    serviceKey: "well",
    enPath: "/new-well-installation-weston",
    esPath: "/es/pozo-nuevo-weston",
    serviceSlug: "new-irrigation-well-installation",
  },
  {
    citySlug: "hollywood",
    cityName: "Hollywood",
    serviceKey: "installation",
    enPath: "/sprinkler-installation-hollywood",
    esPath: "/es/instalacion-de-sprinklers-hollywood",
    serviceSlug: "new-irrigation-installation",
  },
  {
    citySlug: "hollywood",
    cityName: "Hollywood",
    serviceKey: "well",
    enPath: "/new-well-installation-hollywood",
    esPath: "/es/pozo-nuevo-hollywood",
    serviceSlug: "new-irrigation-well-installation",
  },
  {
    citySlug: "sunrise",
    cityName: "Sunrise",
    serviceKey: "installation",
    enPath: "/sprinkler-installation-sunrise",
    esPath: "/es/instalacion-de-sprinklers-sunrise",
    serviceSlug: "new-irrigation-installation",
  },
  {
    citySlug: "sunrise",
    cityName: "Sunrise",
    serviceKey: "well",
    enPath: "/new-well-installation-sunrise",
    esPath: "/es/pozo-nuevo-sunrise",
    serviceSlug: "new-irrigation-well-installation",
  },
  {
    citySlug: "cooper-city",
    cityName: "Cooper City",
    serviceKey: "installation",
    enPath: "/sprinkler-installation-cooper-city",
    esPath: "/es/instalacion-de-sprinklers-cooper-city",
    serviceSlug: "new-irrigation-installation",
  },
  {
    citySlug: "cooper-city",
    cityName: "Cooper City",
    serviceKey: "well",
    enPath: "/new-well-installation-cooper-city",
    esPath: "/es/pozo-nuevo-cooper-city",
    serviceSlug: "new-irrigation-well-installation",
  },
  {
    citySlug: "plantation",
    cityName: "Plantation",
    serviceKey: "installation",
    enPath: "/sprinkler-installation-plantation",
    esPath: "/es/instalacion-de-sprinklers-plantation",
    serviceSlug: "new-irrigation-installation",
  },
  {
    citySlug: "plantation",
    cityName: "Plantation",
    serviceKey: "well",
    enPath: "/new-well-installation-plantation",
    esPath: "/es/pozo-nuevo-plantation",
    serviceSlug: "new-irrigation-well-installation",
  },
  {
    citySlug: "southwest-ranches",
    cityName: "Southwest Ranches",
    serviceKey: "installation",
    enPath: "/sprinkler-installation-southwest-ranches",
    esPath: "/es/instalacion-de-sprinklers-southwest-ranches",
    serviceSlug: "new-irrigation-installation",
  },
  {
    citySlug: "southwest-ranches",
    cityName: "Southwest Ranches",
    serviceKey: "well",
    enPath: "/new-well-installation-southwest-ranches",
    esPath: "/es/pozo-nuevo-southwest-ranches",
    serviceSlug: "new-irrigation-well-installation",
  },
];

export function getCityServiceEntry(
  citySlug: string,
  serviceKey: CityServiceKey,
): CityServiceEntry | undefined {
  return CITY_SERVICE_PAGES.find(
    (e) => e.citySlug === citySlug && e.serviceKey === serviceKey,
  );
}

export function cityServicesForCity(citySlug: string): CityServiceEntry[] {
  return CITY_SERVICE_PAGES.filter((e) => e.citySlug === citySlug);
}

export function cityServiceHref(
  entry: CityServiceEntry,
  locale: "en" | "es",
): string {
  return locale === "es" ? entry.esPath : entry.enPath;
}

// Link labels for the cross-link lists (city page -> subpages, and
// between the subpages of the same city).
export function cityServiceLabel(
  entry: CityServiceEntry,
  locale: "en" | "es",
): string {
  if (entry.serviceKey === "installation") {
    return locale === "es"
      ? `Instalación de sprinklers nuevos en ${entry.cityName}`
      : `New sprinkler system installation in ${entry.cityName}`;
  }
  return locale === "es"
    ? `Instalación de pozo nuevo en ${entry.cityName}`
    : `New irrigation well installation in ${entry.cityName}`;
}
