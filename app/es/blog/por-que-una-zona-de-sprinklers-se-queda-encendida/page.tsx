import type { Metadata } from "next";
import { sanity } from "@/lib/sanity";
import BlogPost from "@/app/blog/[slug]/page";

const ES_PAGE_URL = "https://www.calltechcare.com/es/blog/por-que-una-zona-de-sprinklers-se-queda-encendida";
const EN_POST_URL = "https://www.calltechcare.com/blog/why-one-sprinkler-zone-stays-on";

export async function generateMetadata(): Promise<Metadata> {
  const post = await sanity.fetch(
    `*[_type == "post" && slug.current == "why-one-sprinkler-zone-stays-on"][0]{
      title,
      titleEs,
      metaTitleEs,
      metaDescriptionEs,
      excerptEs,
      mainImage { asset->{ url }, alt },
      ogImage { asset->{ url }, alt }
    }`
  );
  const title =
    post?.metaTitleEs ||
    post?.titleEs ||
    "Por qué una zona de sprinklers se queda encendida y no se apaga";
  const description =
    post?.metaDescriptionEs ||
    post?.excerptEs ||
    "¿Una zona de sprinklers no se apaga? Conoce las causas en la válvula, la suciedad y el controlador, revisiones seguras y cuándo llamar en Miami y Broward.";
  const image = post?.ogImage?.asset?.url || post?.mainImage?.asset?.url;
  return {
    title,
    description,
    alternates: {
      canonical: ES_PAGE_URL,
      languages: {
        es: ES_PAGE_URL,
        en: EN_POST_URL,
        "x-default": EN_POST_URL,
      },
    },
    openGraph: {
      title,
      description,
      url: ES_PAGE_URL,
      siteName: "CallTechCare",
      images: image ? [{ url: image, alt: post?.mainImage?.alt || title }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : [],
    },
  };
}

// Thin Spanish route: it renders the SAME blog post template as the
// English page, with locale="es". No duplicated page copy lives here:
// structure, sections and icons come from the shared template, only the
// text changes (Spanish fields from Sanity, English fallback when empty).
// Same single-template pattern as the service and city twins.
export default function PorQueUnaZonaDeSprinklersSeQuedaEncendidaPage() {
  return (
    <BlogPost
      params={Promise.resolve({ slug: "why-one-sprinkler-zone-stays-on" })}
      locale="es"
    />
  );
}
