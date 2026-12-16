import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CityServiceTemplate from "@/components/CityServiceTemplate";
import { getCityBySlug } from "@/lib/sanityCities";
import { getCityService } from "@/lib/sanityCityServices";
import { getCityServiceEntry } from "@/lib/cityServicePages";

const entry = getCityServiceEntry("southwest-ranches", "installation")!;
const PAGE_URL = `https://www.calltechcare.com${entry.enPath}`;
const ES_PAGE_URL = `https://www.calltechcare.com${entry.esPath}`;

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const doc = await getCityService("southwest-ranches", "installation");
  if (!doc) return {};
  return {
    title: doc.metaTitle,
    description: doc.metaDescription,
    alternates: {
      canonical: PAGE_URL,
      languages: { en: PAGE_URL, es: ES_PAGE_URL, "x-default": PAGE_URL },
    },
    openGraph: {
      title: doc.metaTitle,
      description: doc.metaDescription,
      url: PAGE_URL,
      siteName: "CallTechCare",
      images: [
        {
          url: "https://www.calltechcare.com/logo-og.png",
          width: 1200,
          height: 630,
          alt: `CallTechCare - ${doc.heroTitle1 ?? ""}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: doc.metaTitle,
      description: doc.metaDescription,
      images: ["https://www.calltechcare.com/logo-og.png"],
    },
  };
}

// Thin route: renders the shared city x service template with the Sanity
// document for this city and service. No page copy lives here.
export default async function SouthwestRanchesInstallationPage() {
  const doc = await getCityService("southwest-ranches", "installation");
  if (!doc) notFound();
  const city = await getCityBySlug("southwest-ranches");
  return <CityServiceTemplate doc={doc} entry={entry} city={city} locale="en" />;
}
