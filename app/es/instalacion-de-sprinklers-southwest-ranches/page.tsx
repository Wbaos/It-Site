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
    title: doc.metaTitleEs,
    description: doc.metaDescriptionEs,
    alternates: {
      canonical: ES_PAGE_URL,
      languages: { en: PAGE_URL, es: ES_PAGE_URL, "x-default": PAGE_URL },
    },
    openGraph: {
      title: doc.metaTitleEs,
      description: doc.metaDescriptionEs,
      url: ES_PAGE_URL,
      siteName: "CallTechCare",
      images: [
        {
          url: "https://www.calltechcare.com/logo-og.png",
          width: 1200,
          height: 630,
          alt: `CallTechCare - ${doc.heroTitle1Es ?? ""}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: doc.metaTitleEs,
      description: doc.metaDescriptionEs,
      images: ["https://www.calltechcare.com/logo-og.png"],
    },
  };
}

// Ruta delgada: renderiza la plantilla compartida ciudad x servicio con
// el documento de Sanity de esta ciudad y servicio. Sin copy aquí.
export default async function SouthwestRanchesInstallationPage() {
  const doc = await getCityService("southwest-ranches", "installation");
  if (!doc) notFound();
  const city = await getCityBySlug("southwest-ranches");
  return <CityServiceTemplate doc={doc} entry={entry} city={city} locale="es" />;
}
